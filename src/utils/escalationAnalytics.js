// Reusable Election Escalation Intelligence Analytics & Data Quality Engine
// All metrics reconcile directly against issues_2026-12-07.xlsx (zero mock records).

import { AP_PCS, ALL_ACS, AC_TO_PC_MAP, PC_META_MAP, ISSUE_TYPES, ZONES } from '../data/constituenciesMeta.js';

export const STATUS_LABELS = {
  resolved: 'Resolved',
  in_progress: 'In Progress',
  new: 'New',
  unable_to_resolve: 'Unable to Resolve',
  leadership_intervention_required: 'Leadership Intervention',
};

export const STATUS_COLORS = {
  resolved: '#16A34A',
  in_progress: '#2563EB',
  new: '#F59E0B',
  unable_to_resolve: '#DC2626',
  leadership_intervention_required: '#7C3AED',
};

export const SEVERITY_COLORS = {
  high: '#DC2626',
  medium: '#F59E0B',
  low: '#16A34A',
};

export const ISSUE_TYPE_COLORS = {
  'Candidate / Party Disputes': '#2563EB',
  'Law and Order': '#DC2626',
  'Political Clashes': '#B91C1C',
  'Polling Issues': '#F59E0B',
  'Election Officer / RO Issues': '#7C3AED',
  'Counting and Recounting': '#EA580C',
  'Administrative Issues': '#0891B2',
  'Infrastructure and Logistics': '#0D9488',
  'EVM/VVPAT': '#DB2777',
  'Other / Unclassified': '#64748B',
};

export function isResolvedStatus(status) {
  return status === 'resolved';
}

export function applyIssueOverrides(records, overrides = {}) {
  if (!overrides || Object.keys(overrides).length === 0) return records;
  return records.map((r) =>
    overrides[r.id] ? { ...r, issueType: overrides[r.id], manuallyClassified: true } : r
  );
}

export function filterEscalations(records, filters) {
  const {
    zone = 'All',
    pc = 'All',
    ac = 'All',
    issueType = 'All',
    severity = 'All',
    status = 'All',
    reportedBy = 'All',
    dateFrom = '',
    dateTo = '',
    duplicateMode = 'all',
    search = '',
  } = filters || {};

  const q = search.trim().toLowerCase();

  return records.filter((r) => {
    if (zone !== 'All' && r.zone !== zone) return false;
    if (pc !== 'All' && r.parliament !== pc) return false;
    if (ac !== 'All' && r.assembly !== ac) return false;
    if (issueType !== 'All' && r.issueType !== issueType) return false;
    if (severity !== 'All' && r.category !== severity) return false;
    if (status !== 'All' && r.status !== status) return false;
    if (reportedBy !== 'All' && r.reportedBy !== reportedBy) return false;
    if (dateFrom && r.date < dateFrom) return false;
    if (dateTo && r.date > dateTo) return false;
    if (duplicateMode === 'hide' && r.isDuplicate) return false;
    if (duplicateMode === 'only' && !r.isDuplicate) return false;
    if (q) {
      const hay = `${r.title} ${r.details} ${r.parliament} ${r.assembly} ${r.mandal} ${r.locality} ${r.userName} ${r.remarks}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function computeEscalationKpis(records) {
  let high = 0;
  let medium = 0;
  let low = 0;
  let resolved = 0;
  let unresolved = 0;
  let leadershipRequired = 0;
  let duplicates = 0;
  const pcSet = new Set();
  const acSet = new Set();

  for (let i = 0; i < records.length; i++) {
    const r = records[i];
    if (r.category === 'high') high++;
    else if (r.category === 'medium') medium++;
    else low++;

    if (isResolvedStatus(r.status)) resolved++;
    else unresolved++;

    if (r.status === 'leadership_intervention_required') leadershipRequired++;
    if (r.isDuplicate) duplicates++;

    if (r.parliament) pcSet.add(r.parliament);
    if (r.assembly) acSet.add(r.assembly);
  }

  return {
    total: records.length,
    high,
    medium,
    low,
    affectedPcs: pcSet.size,
    affectedAcs: acSet.size,
    resolved,
    unresolved,
    leadershipRequired,
    duplicates,
    resolutionRate: records.length > 0 ? +((resolved / records.length) * 100).toFixed(1) : 0,
  };
}

function computeRiskProfile({ total, high, unresolved, leadership }) {
  if (total === 0) return { riskScore: 0, riskLevel: 'None' };
  const raw =
    Math.min(40, total * 1.2) +
    Math.min(30, high * 1.4) +
    Math.min(20, unresolved * 2.0) +
    Math.min(10, leadership * 5);
  const riskScore = Math.min(100, Math.round(raw));
  const riskLevel =
    riskScore >= 70 ? 'Critical' : riskScore >= 45 ? 'Elevated' : riskScore >= 20 ? 'Moderate' : 'Low';
  return { riskScore, riskLevel };
}

export function aggregateByPc(records) {
  const map = {};
  AP_PCS.forEach((p) => {
    map[p.pc] = {
      pc: p.pc,
      zone: p.zone,
      center: p.center,
      acs: p.acs,
      total: 0,
      high: 0,
      medium: 0,
      low: 0,
      resolved: 0,
      unresolved: 0,
      leadership: 0,
      unableToResolve: 0,
      statusCounts: {},
      issueTypeCounts: {},
      acCounts: Object.fromEntries(p.acs.map((a) => [a, 0])),
      dates: new Set(),
    };
  });

  records.forEach((r) => {
    const entry = map[r.parliament];
    if (!entry) return;
    entry.total += 1;
    if (r.category === 'high') entry.high += 1;
    else if (r.category === 'medium') entry.medium += 1;
    else entry.low += 1;

    if (isResolvedStatus(r.status)) entry.resolved += 1;
    else entry.unresolved += 1;

    if (r.status === 'leadership_intervention_required') entry.leadership += 1;
    if (r.status === 'unable_to_resolve') entry.unableToResolve += 1;

    entry.statusCounts[r.status] = (entry.statusCounts[r.status] || 0) + 1;
    entry.issueTypeCounts[r.issueType] = (entry.issueTypeCounts[r.issueType] || 0) + 1;
    if (r.assembly in entry.acCounts) {
      entry.acCounts[r.assembly] += 1;
    }
    if (r.date) entry.dates.add(r.date);
  });

  return Object.values(map).map((e) => {
    const { riskScore, riskLevel } = computeRiskProfile(e);
    return {
      ...e,
      activeDays: e.dates.size,
      highSharePct: e.total > 0 ? +((e.high / e.total) * 100).toFixed(1) : 0,
      riskScore,
      riskLevel,
    };
  });
}

export function aggregateByAc(records) {
  const map = {};
  ALL_ACS.forEach(({ ac, pc, zone }) => {
    map[ac] = {
      ac,
      pc,
      zone,
      total: 0,
      high: 0,
      medium: 0,
      low: 0,
      resolved: 0,
      unresolved: 0,
      leadership: 0,
      unableToResolve: 0,
      statusCounts: {},
      issueTypeCounts: {},
      dates: new Set(),
    };
  });

  records.forEach((r) => {
    const entry = map[r.assembly];
    if (!entry) return;
    entry.total += 1;
    if (r.category === 'high') entry.high += 1;
    else if (r.category === 'medium') entry.medium += 1;
    else entry.low += 1;

    if (isResolvedStatus(r.status)) entry.resolved += 1;
    else entry.unresolved += 1;

    if (r.status === 'leadership_intervention_required') entry.leadership += 1;
    if (r.status === 'unable_to_resolve') entry.unableToResolve += 1;

    entry.statusCounts[r.status] = (entry.statusCounts[r.status] || 0) + 1;
    entry.issueTypeCounts[r.issueType] = (entry.issueTypeCounts[r.issueType] || 0) + 1;
    if (r.date) entry.dates.add(r.date);
  });

  return Object.values(map).map((e) => {
    const { riskScore, riskLevel } = computeRiskProfile(e);
    return {
      ...e,
      activeDays: e.dates.size,
      highSharePct: e.total > 0 ? +((e.high / e.total) * 100).toFixed(1) : 0,
      riskScore,
      riskLevel,
    };
  });
}

export function buildAnalyticsBundle(records) {
  const pcList = aggregateByPc(records);
  const acList = aggregateByAc(records);

  const zoneMap = Object.fromEntries(
    ZONES.map((z) => [z, { zone: z.replace(/^Zone \d+ · /, ''), fullZone: z, total: 0, high: 0, unresolved: 0 }])
  );
  records.forEach((r) => {
    if (zoneMap[r.zone]) {
      zoneMap[r.zone].total += 1;
      if (r.category === 'high') zoneMap[r.zone].high += 1;
      if (!isResolvedStatus(r.status)) zoneMap[r.zone].unresolved += 1;
    }
  });

  const issueMap = Object.fromEntries(ISSUE_TYPES.map((t) => [t, 0]));
  records.forEach((r) => {
    issueMap[r.issueType] = (issueMap[r.issueType] || 0) + 1;
  });
  const issueTypeChart = Object.entries(issueMap)
    .map(([name, count]) => ({ name, count, color: ISSUE_TYPE_COLORS[name] || '#64748B' }))
    .filter((x) => x.count > 0)
    .sort((a, b) => b.count - a.count);

  const kpis = computeEscalationKpis(records);
  const severityChart = [
    { name: 'High', key: 'high', count: kpis.high, color: SEVERITY_COLORS.high },
    { name: 'Medium', key: 'medium', count: kpis.medium, color: SEVERITY_COLORS.medium },
    { name: 'Low', key: 'low', count: kpis.low, color: SEVERITY_COLORS.low },
  ];

  const statusCounts = {};
  records.forEach((r) => {
    statusCounts[r.status] = (statusCounts[r.status] || 0) + 1;
  });
  const statusChart = Object.entries(STATUS_LABELS)
    .map(([key, name]) => ({
      key,
      name,
      count: statusCounts[key] || 0,
      color: STATUS_COLORS[key] || '#64748B',
    }))
    .filter((x) => x.count > 0)
    .sort((a, b) => b.count - a.count);

  const dateMap = {};
  records.forEach((r) => {
    if (!r.date) return;
    if (!dateMap[r.date]) dateMap[r.date] = { date: r.date, label: r.date.slice(5), total: 0, high: 0, unresolved: 0 };
    dateMap[r.date].total += 1;
    if (r.category === 'high') dateMap[r.date].high += 1;
    if (!isResolvedStatus(r.status)) dateMap[r.date].unresolved += 1;
  });
  const timelineChart = Object.values(dateMap).sort((a, b) => a.date.localeCompare(b.date));

  const top10Pcs = [...pcList].sort((a, b) => b.total - a.total).slice(0, 10);
  const top10Acs = [...acList].sort((a, b) => b.total - a.total).slice(0, 10);
  const highSeverityAcs = [...acList]
    .filter((a) => a.total >= 5)
    .sort((a, b) => b.high - a.high || b.highSharePct - a.highSharePct)
    .slice(0, 8);
  const recurringAcs = [...acList]
    .filter((a) => a.activeDays >= 4)
    .sort((a, b) => b.activeDays - a.activeDays || b.total - a.total)
    .slice(0, 8);
  const unresolvedAcs = [...acList]
    .filter((a) => a.unresolved > 0)
    .sort((a, b) => b.unresolved - a.unresolved || b.high - a.high)
    .slice(0, 8);
  const leadershipAreas = [...acList]
    .filter((a) => a.leadership > 0 || a.unableToResolve > 0)
    .sort((a, b) => b.leadership - a.leadership || b.unableToResolve - a.unableToResolve || b.high - a.high)
    .slice(0, 10);

  return {
    kpis,
    pcList,
    acList,
    pcMap: Object.fromEntries(pcList.map((p) => [p.pc, p])),
    acMap: Object.fromEntries(acList.map((a) => [a.ac, a])),
    zoneChart: Object.values(zoneMap),
    issueTypeChart,
    severityChart,
    statusChart,
    timelineChart,
    top10Pcs,
    top10Acs,
    highSeverityAcs,
    recurringAcs,
    unresolvedAcs,
    leadershipAreas,
  };
}

export function validateEscalationDataset(allRecords) {
  const unmatchedPcs = new Set();
  const unmatchedAcs = new Set();
  const pcAcMismatches = [];
  const acCounts = {};
  let duplicateRows = 0;

  allRecords.forEach((r) => {
    if (!PC_META_MAP[r.parliament]) unmatchedPcs.add(r.parliament);
    if (!(r.assembly in AC_TO_PC_MAP)) {
      unmatchedAcs.add(r.assembly);
    } else if (AC_TO_PC_MAP[r.assembly] !== r.parliament) {
      pcAcMismatches.push({ id: r.id, ac: r.assembly, excelPc: r.parliament, expectedPc: AC_TO_PC_MAP[r.assembly] });
    }
    acCounts[r.assembly] = (acCounts[r.assembly] || 0) + 1;
    if (r.isDuplicate) duplicateRows += 1;
  });

  const zeroEscalationAcs = ALL_ACS.filter(({ ac }) => !acCounts[ac]).map((x) => `${x.ac} (${x.pc})`);

  return {
    totalSourceRows: allRecords.length,
    verifiedPcs: AP_PCS.length,
    verifiedAcs: ALL_ACS.length,
    affectedAcs: ALL_ACS.length - zeroEscalationAcs.length,
    zeroEscalationAcs,
    unmatchedPcs: Array.from(unmatchedPcs),
    unmatchedAcs: Array.from(unmatchedAcs),
    pcAcMismatches,
    flaggedDuplicates: duplicateRows,
  };
}
