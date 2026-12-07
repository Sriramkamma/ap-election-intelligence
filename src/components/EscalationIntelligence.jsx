import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Clock,
  Filter,
  Info,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  CartesianGrid,
  Legend,
} from 'recharts';
import RAW_ESCALATIONS from '../data/escalationsData.json';
import {
  AP_PCS,
  ALL_ACS,
  ISSUE_TYPES,
  PC_META_MAP,
  ZONES,
} from '../data/constituenciesMeta';
import { formatIndianNumber } from '../data/parties';
import {
  ISSUE_TYPE_COLORS,
  SEVERITY_COLORS,
  STATUS_COLORS,
  STATUS_LABELS,
  applyIssueOverrides,
  buildAnalyticsBundle,
  filterEscalations,
  validateEscalationDataset,
} from '../utils/escalationAnalytics';
import EscalationMap from './EscalationMap';

const OVERRIDES_STORAGE_KEY = 'ap_report_issue_type_overrides_v1';

const REPORTERS = ['STC', 'PAT', 'Others', 'EC', 'PC'];

function RiskBadge({ level, score }) {
  const cls =
    level === 'Critical'
      ? 'bg-red-600 text-white'
      : level === 'Elevated'
        ? 'bg-orange-500 text-white'
        : level === 'Moderate'
          ? 'bg-amber-400 text-gray-950'
          : level === 'Low'
            ? 'bg-emerald-600 text-white'
            : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200';
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${cls}`}>
      {level} {score > 0 ? `(${score})` : ''}
    </span>
  );
}

export default function EscalationIntelligence({ dark = false }) {
  // Manual Issue Type classification overrides (persisted in localStorage, never modifying original Category)
  const [issueOverrides, setIssueOverrides] = useState(() => {
    try {
      const saved = window.localStorage.getItem(OVERRIDES_STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(OVERRIDES_STORAGE_KEY, JSON.stringify(issueOverrides));
    } catch {
      // Ignore storage quota errors
    }
  }, [issueOverrides]);

  // Map & Drilldown state
  const [mapMode, setMapMode] = useState('pc'); // 'pc' | 'ac'

  // Global Filters
  const [zone, setZone] = useState('All');
  const [pc, setPc] = useState('All');
  const [ac, setAc] = useState('All');
  const [issueType, setIssueType] = useState('All');
  const [severity, setSeverity] = useState('All');
  const [status, setStatus] = useState('All');
  const [reportedBy, setReportedBy] = useState('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [duplicateMode, setDuplicateMode] = useState('all');
  const [search, setSearch] = useState('');

  // Intelligence tab & records pagination
  const [intelTab, setIntelTab] = useState('top_pcs');
  const [visibleRows, setVisibleRows] = useState(25);

  const enrichedRecords = useMemo(
    () => applyIssueOverrides(RAW_ESCALATIONS, issueOverrides),
    [issueOverrides]
  );

  const validationReport = useMemo(
    () => validateEscalationDataset(RAW_ESCALATIONS),
    []
  );

  // Cascading dropdown options
  const pcOptions = useMemo(() => {
    const list = zone === 'All' ? AP_PCS : AP_PCS.filter((p) => p.zone === zone);
    return list.map((p) => p.pc).sort();
  }, [zone]);

  const acOptions = useMemo(() => {
    if (pc !== 'All' && PC_META_MAP[pc]) {
      return [...PC_META_MAP[pc].acs].sort();
    }
    if (zone !== 'All') {
      return ALL_ACS.filter((a) => a.zone === zone)
        .map((a) => a.ac)
        .sort();
    }
    return ALL_ACS.map((a) => a.ac).sort();
  }, [zone, pc]);

  // Apply all global filters
  const filteredRecords = useMemo(
    () =>
      filterEscalations(enrichedRecords, {
        zone,
        pc,
        ac,
        issueType,
        severity,
        status,
        reportedBy,
        dateFrom,
        dateTo,
        duplicateMode,
        search,
      }),
    [
      enrichedRecords,
      zone,
      pc,
      ac,
      issueType,
      severity,
      status,
      reportedBy,
      dateFrom,
      dateTo,
      duplicateMode,
      search,
    ]
  );

  // Build map, KPI, chart, and intelligence bundles from filtered records
  const analytics = useMemo(() => buildAnalyticsBundle(filteredRecords), [filteredRecords]);

  // Also compute statewide/zone-filtered map metrics (so clicking a PC/AC doesn't hide sibling map colors)
  const mapRecords = useMemo(
    () =>
      filterEscalations(enrichedRecords, {
        zone,
        pc: 'All',
        ac: 'All',
        issueType,
        severity,
        status,
        reportedBy,
        dateFrom,
        dateTo,
        duplicateMode,
        search,
      }),
    [enrichedRecords, zone, issueType, severity, status, reportedBy, dateFrom, dateTo, duplicateMode, search]
  );
  const mapAnalytics = useMemo(() => buildAnalyticsBundle(mapRecords), [mapRecords]);

  const handleResetFilters = () => {
    setZone('All');
    setPc('All');
    setAc('All');
    setIssueType('All');
    setSeverity('All');
    setStatus('All');
    setReportedBy('All');
    setDateFrom('');
    setDateTo('');
    setDuplicateMode('all');
    setSearch('');
    setVisibleRows(25);
  };

  const handleManualOverride = (recordId, newType) => {
    setIssueOverrides((prev) => ({ ...prev, [recordId]: newType }));
  };

  const selectedPcData = pc !== 'All' ? mapAnalytics.pcMap[pc] : null;
  const selectedAcData = ac !== 'All' ? mapAnalytics.acMap[ac] : null;

  const cardCls = dark
    ? 'bg-slate-900/95 border border-slate-800 rounded-2xl shadow-sm'
    : 'bg-white border border-gray-200/80 rounded-2xl shadow-sm';
  const mutedText = dark ? 'text-slate-400' : 'text-gray-500';
  const subtleBg = dark ? 'bg-slate-800/70' : 'bg-gray-50';
  const inputCls = dark
    ? 'bg-slate-800 border-slate-700 text-slate-100 placeholder-slate-400'
    : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400';

  const hasActiveFilter =
    zone !== 'All' ||
    pc !== 'All' ||
    ac !== 'All' ||
    issueType !== 'All' ||
    severity !== 'All' ||
    status !== 'All' ||
    reportedBy !== 'All' ||
    dateFrom !== '' ||
    dateTo !== '' ||
    duplicateMode !== 'all' ||
    search.trim() !== '';

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-rose-950 text-white p-5 sm:p-7 shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-rose-200">
              <ShieldAlert className="w-3.5 h-3.5" />
              Andhra Pradesh Election Escalation Intelligence · 25 PCs · 175 ACs
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Historical Election Escalations &amp; Constituency Drilldown
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
              Reconciled directly from <code className="text-rose-200">issues_2026-12-07.xlsx</code> ({formatIndianNumber(validationReport.totalSourceRows)} records · Oct 15 – Dec 2, 2026). Navigate Andhra Pradesh → Zone → PC → AC → Mandal/Locality.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="bg-white/10 border border-white/15 rounded-2xl px-4 py-2.5 text-center">
              <div className="text-[11px] uppercase tracking-wider text-slate-300">Resolution Rate</div>
              <div className="text-xl font-extrabold text-emerald-300 tabular-nums">
                {analytics.kpis.resolutionRate}%
              </div>
            </div>
            <div className="bg-white/10 border border-white/15 rounded-2xl px-4 py-2.5 text-center">
              <div className="text-[11px] uppercase tracking-wider text-slate-300">Leadership Needed</div>
              <div className="text-xl font-extrabold text-amber-300 tabular-nums">
                {analytics.kpis.leadershipRequired}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Global Filters Bar */}
      <section className={`${cardCls} p-4 space-y-3`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-extrabold">
            <Filter className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            Global Filters
            {hasActiveFilter && (
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400">
                Filtered: {formatIndianNumber(filteredRecords.length)} / {formatIndianNumber(RAW_ESCALATIONS.length)}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {Object.keys(issueOverrides).length > 0 && (
              <button
                type="button"
                onClick={() => setIssueOverrides({})}
                className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline"
              >
                Reset manual classifications ({Object.keys(issueOverrides).length})
              </button>
            )}
            <button
              type="button"
              onClick={handleResetFilters}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                dark
                  ? 'border-slate-700 bg-slate-800 hover:bg-slate-700'
                  : 'border-gray-200 bg-gray-50 hover:bg-gray-100'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset filters
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-2.5">
          {/* Zone */}
          <select
            value={zone}
            onChange={(e) => {
              setZone(e.target.value);
              setPc('All');
              setAc('All');
            }}
            aria-label="Filter by Zone"
            className={`rounded-xl border px-3 py-2 text-xs font-semibold ${inputCls}`}
          >
            <option value="All">All 5 Zones</option>
            {ZONES.map((z) => (
              <option key={z} value={z}>{z}</option>
            ))}
          </select>

          {/* PC */}
          <select
            value={pc}
            onChange={(e) => {
              setPc(e.target.value);
              setAc('All');
            }}
            aria-label="Filter by Parliamentary Constituency"
            className={`rounded-xl border px-3 py-2 text-xs font-semibold ${inputCls}`}
          >
            <option value="All">All 25 PCs</option>
            {pcOptions.map((p) => (
              <option key={p} value={p}>
                {p} ({mapAnalytics.pcMap[p]?.total ?? 0})
              </option>
            ))}
          </select>

          {/* AC */}
          <select
            value={ac}
            onChange={(e) => {
              const val = e.target.value;
              setAc(val);
              if (val !== 'All') {
                const parent = mapAnalytics.acMap[val]?.pc;
                if (parent) setPc(parent);
                setMapMode('ac');
              }
            }}
            aria-label="Filter by Assembly Constituency"
            className={`rounded-xl border px-3 py-2 text-xs font-semibold ${inputCls}`}
          >
            <option value="All">All 175 ACs</option>
            {acOptions.map((a) => (
              <option key={a} value={a}>
                {a} ({mapAnalytics.acMap[a]?.total ?? 0})
              </option>
            ))}
          </select>

          {/* Issue Type */}
          <select
            value={issueType}
            onChange={(e) => setIssueType(e.target.value)}
            aria-label="Filter by Issue Type"
            className={`rounded-xl border px-3 py-2 text-xs font-semibold ${inputCls}`}
          >
            <option value="All">All Issue Types</option>
            {ISSUE_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>

          {/* Severity (Original Category) */}
          <select
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
            aria-label="Filter by Severity"
            className={`rounded-xl border px-3 py-2 text-xs font-semibold ${inputCls}`}
          >
            <option value="All">All Severities</option>
            <option value="high">High Severity</option>
            <option value="medium">Medium Severity</option>
            <option value="low">Low Severity</option>
          </select>

          {/* Status */}
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            aria-label="Filter by Resolution Status"
            className={`rounded-xl border px-3 py-2 text-xs font-semibold ${inputCls}`}
          >
            <option value="All">All Statuses</option>
            {Object.entries(STATUS_LABELS).map(([k, lbl]) => (
              <option key={k} value={k}>{lbl}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {/* Search */}
          <div className="relative lg:col-span-2">
            <Search className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 ${mutedText}`} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, issue details, mandal, village, reporter, remarks..."
              className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs ${inputCls}`}
            />
          </div>

          {/* Reported By */}
          <select
            value={reportedBy}
            onChange={(e) => setReportedBy(e.target.value)}
            aria-label="Filter by Reported By"
            className={`rounded-xl border px-3 py-2 text-xs font-semibold ${inputCls}`}
          >
            <option value="All">Reported By: All</option>
            {REPORTERS.map((r) => (
              <option key={r} value={r}>Reported By: {r}</option>
            ))}
          </select>

          {/* Date Range */}
          <div className="flex items-center gap-1.5">
            <input
              type="date"
              value={dateFrom}
              min="2026-10-15"
              max="2026-12-02"
              onChange={(e) => setDateFrom(e.target.value)}
              aria-label="Date from"
              className={`w-1/2 rounded-xl border px-2 py-2 text-xs ${inputCls}`}
            />
            <input
              type="date"
              value={dateTo}
              min="2026-10-15"
              max="2026-12-02"
              onChange={(e) => setDateTo(e.target.value)}
              aria-label="Date to"
              className={`w-1/2 rounded-xl border px-2 py-2 text-xs ${inputCls}`}
            />
          </div>

          {/* Duplicate Filter */}
          <select
            value={duplicateMode}
            onChange={(e) => setDuplicateMode(e.target.value)}
            aria-label="Duplicate record filter"
            className={`rounded-xl border px-3 py-2 text-xs font-semibold ${inputCls}`}
          >
            <option value="all">Duplicates: Include All (60 flagged)</option>
            <option value="hide">Duplicates: Hide Flagged</option>
            <option value="only">Duplicates: Flagged Only</option>
          </select>
        </div>
      </section>

      {/* 8 Dynamic KPI Cards */}
      <section className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {[
          { label: 'Total Escalations', value: formatIndianNumber(analytics.kpis.total), accent: 'text-blue-600 dark:text-blue-400' },
          { label: 'High Severity', value: formatIndianNumber(analytics.kpis.high), accent: 'text-red-600 dark:text-red-400' },
          { label: 'Medium Severity', value: formatIndianNumber(analytics.kpis.medium), accent: 'text-amber-600 dark:text-amber-400' },
          { label: 'Low Severity', value: formatIndianNumber(analytics.kpis.low), accent: 'text-emerald-600 dark:text-emerald-400' },
          { label: 'Affected PCs', value: `${analytics.kpis.affectedPcs} / 25`, accent: '' },
          { label: 'Affected ACs', value: `${analytics.kpis.affectedAcs} / 175`, accent: '' },
          { label: 'Resolved', value: formatIndianNumber(analytics.kpis.resolved), accent: 'text-emerald-600 dark:text-emerald-400' },
          { label: 'Unresolved', value: formatIndianNumber(analytics.kpis.unresolved), accent: 'text-purple-600 dark:text-purple-400' },
        ].map((kpi) => (
          <div key={kpi.label} className={`${cardCls} p-3.5`}>
            <div className={`text-[10px] uppercase tracking-wider font-bold ${mutedText}`}>
              {kpi.label}
            </div>
            <div className={`text-lg sm:text-xl font-extrabold mt-1 tabular-nums ${kpi.accent}`}>
              {kpi.value}
            </div>
          </div>
        ))}
      </section>

      {/* Primary Interactive Escalation Map + PC-to-AC Drilldown Panel */}
      <section className={`${cardCls} p-5`}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Map (8 cols) */}
          <div className="lg:col-span-8">
            <EscalationMap
              mapMode={mapMode}
              onChangeMapMode={setMapMode}
              pcMap={mapAnalytics.pcMap}
              acMap={mapAnalytics.acMap}
              selectedPc={pc}
              selectedAc={ac}
              onSelectPc={(nextPc) => setPc(nextPc)}
              onSelectAc={(nextAc) => setAc(nextAc)}
              dark={dark}
            />
          </div>

          {/* PC-to-AC Intelligence Drilldown Panel (4 cols) */}
          <div
            className={`lg:col-span-4 ${subtleBg} rounded-2xl p-4 border flex flex-col justify-between h-[520px] sm:h-[600px] ${
              dark ? 'border-slate-800' : 'border-gray-200'
            }`}
          >
            {selectedAcData ? (
              /* AC DRILLDOWN */
              <div className="flex flex-col h-full min-h-0 space-y-3">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setAc('All')}
                      className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      ← Back to {selectedAcData.pc} PC
                    </button>
                    <RiskBadge level={selectedAcData.riskLevel} score={selectedAcData.riskScore} />
                  </div>
                  <h3 className="text-lg font-extrabold mt-1">{selectedAcData.ac} AC</h3>
                  <p className={`text-xs ${mutedText}`}>
                    Parent PC: <strong>{selectedAcData.pc}</strong> · {selectedAcData.zone}
                  </p>
                </div>

                {/* AC Severity & Status Summary */}
                <div className="grid grid-cols-3 gap-2 flex-shrink-0">
                  <div className={`rounded-xl p-2 text-center ${dark ? 'bg-slate-900' : 'bg-white'} border ${dark ? 'border-slate-800' : 'border-gray-200'}`}>
                    <div className="text-[10px] uppercase font-semibold text-red-600 dark:text-red-400">High</div>
                    <div className="text-base font-extrabold tabular-nums">{selectedAcData.high}</div>
                  </div>
                  <div className={`rounded-xl p-2 text-center ${dark ? 'bg-slate-900' : 'bg-white'} border ${dark ? 'border-slate-800' : 'border-gray-200'}`}>
                    <div className="text-[10px] uppercase font-semibold text-amber-600 dark:text-amber-400">Medium</div>
                    <div className="text-base font-extrabold tabular-nums">{selectedAcData.medium}</div>
                  </div>
                  <div className={`rounded-xl p-2 text-center ${dark ? 'bg-slate-900' : 'bg-white'} border ${dark ? 'border-slate-800' : 'border-gray-200'}`}>
                    <div className="text-[10px] uppercase font-semibold text-emerald-600 dark:text-emerald-400">Low</div>
                    <div className="text-base font-extrabold tabular-nums">{selectedAcData.low}</div>
                  </div>
                </div>

                {/* Status Pills */}
                <div className="flex flex-wrap gap-1.5 flex-shrink-0">
                  {Object.entries(selectedAcData.statusCounts).map(([st, cnt]) => (
                    <span
                      key={st}
                      className="px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
                      style={{ backgroundColor: STATUS_COLORS[st] || '#64748B' }}
                    >
                      {STATUS_LABELS[st] || st}: {cnt}
                    </span>
                  ))}
                </div>

                {/* Scrollable AC Escalation Records Preview */}
                <div className="space-y-2 flex-1 overflow-y-auto pr-1 min-h-0">
                  {filteredRecords.length === 0 ? (
                    <div className={`text-xs p-4 rounded-xl border text-center ${dark ? 'border-slate-700' : 'border-gray-200'} ${mutedText}`}>
                      0 escalations recorded for {selectedAcData.ac} under current filters.
                    </div>
                  ) : (
                    filteredRecords.slice(0, 30).map((r) => (
                      <div
                        key={r.id}
                        style={{ borderLeftColor: SEVERITY_COLORS[r.category] || '#64748B', borderLeftWidth: '3px' }}
                        className={`p-2.5 rounded-xl border text-xs ${
                          dark ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-200'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-bold leading-snug">{r.title}</span>
                          <span className="text-[10px] font-mono whitespace-nowrap opacity-75">{r.date}</span>
                        </div>
                        <p className={`text-[11px] mt-1 line-clamp-2 ${mutedText}`}>{r.details}</p>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1.5 text-[10px]">
                          <span className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 font-semibold">
                            {r.issueType}
                          </span>
                          <span className="font-semibold" style={{ color: STATUS_COLORS[r.status] }}>
                            {STATUS_LABELS[r.status] || r.status}
                          </span>
                          <span className={mutedText}>· {r.reportedBy}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : selectedPcData ? (
              /* PC DRILLDOWN */
              <div className="flex flex-col h-full min-h-0 space-y-3">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setPc('All')}
                      className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      ← All 25 PCs
                    </button>
                    <RiskBadge level={selectedPcData.riskLevel} score={selectedPcData.riskScore} />
                  </div>
                  <h3 className="text-lg font-extrabold mt-1">{selectedPcData.pc} PC</h3>
                  <p className={`text-xs ${mutedText}`}>
                    {selectedPcData.zone} · <strong>{selectedPcData.total}</strong> escalations across 7 ACs
                  </p>
                </div>

                {/* Severity Breakdown */}
                <div className="grid grid-cols-4 gap-1.5 flex-shrink-0">
                  <div className={`rounded-xl p-2 text-center ${dark ? 'bg-slate-900' : 'bg-white'} border ${dark ? 'border-slate-800' : 'border-gray-200'}`}>
                    <div className="text-[10px] font-semibold text-red-600 dark:text-red-400">High</div>
                    <div className="text-sm font-extrabold tabular-nums">{selectedPcData.high}</div>
                  </div>
                  <div className={`rounded-xl p-2 text-center ${dark ? 'bg-slate-900' : 'bg-white'} border ${dark ? 'border-slate-800' : 'border-gray-200'}`}>
                    <div className="text-[10px] font-semibold text-amber-600 dark:text-amber-400">Med</div>
                    <div className="text-sm font-extrabold tabular-nums">{selectedPcData.medium}</div>
                  </div>
                  <div className={`rounded-xl p-2 text-center ${dark ? 'bg-slate-900' : 'bg-white'} border ${dark ? 'border-slate-800' : 'border-gray-200'}`}>
                    <div className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">Res</div>
                    <div className="text-sm font-extrabold tabular-nums">{selectedPcData.resolved}</div>
                  </div>
                  <div className={`rounded-xl p-2 text-center ${dark ? 'bg-slate-900' : 'bg-white'} border ${dark ? 'border-slate-800' : 'border-gray-200'}`}>
                    <div className="text-[10px] font-semibold text-purple-600 dark:text-purple-400">Open</div>
                    <div className="text-sm font-extrabold tabular-nums">{selectedPcData.unresolved}</div>
                  </div>
                </div>

                {/* Top Issue Types in PC */}
                <div className="flex flex-wrap gap-1 flex-shrink-0">
                  {Object.entries(selectedPcData.issueTypeCounts)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 4)
                    .map(([t, c]) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
                        style={{ backgroundColor: ISSUE_TYPE_COLORS[t] || '#64748B' }}
                      >
                        {t}: {c}
                      </span>
                    ))}
                </div>

                {/* All 7 Constituent ACs (Clickable to Drill Down!) */}
                <div className="text-[11px] font-bold uppercase tracking-wider flex-shrink-0 opacity-75">
                  7 Assembly Constituencies (Click to inspect)
                </div>
                <div className="space-y-1.5 flex-1 overflow-y-auto pr-1 min-h-0">
                  {selectedPcData.acs
                    .map((acName) => mapAnalytics.acMap[acName])
                    .filter(Boolean)
                    .sort((a, b) => b.total - a.total)
                    .map((acItem) => (
                      <button
                        key={acItem.ac}
                        type="button"
                        onClick={() => {
                          setAc(acItem.ac);
                          setMapMode('ac');
                        }}
                        className={`w-full text-left px-3 py-2.5 rounded-xl border flex items-center justify-between gap-2 transition-colors ${
                          dark
                            ? 'bg-slate-900 border-slate-800 hover:border-slate-600'
                            : 'bg-white border-gray-200 hover:border-gray-400'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-xs truncate">{acItem.ac}</div>
                          <div className={`text-[10px] ${mutedText}`}>
                            High {acItem.high} · Open {acItem.unresolved} · Res {acItem.resolved}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-extrabold tabular-nums ${
                              acItem.total === 0
                                ? 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                                : 'bg-rose-600/15 text-rose-700 dark:text-rose-300'
                            }`}
                          >
                            {acItem.total}
                          </span>
                          <ChevronRight className={`w-3.5 h-3.5 ${mutedText}`} />
                        </div>
                      </button>
                    ))}
                </div>
              </div>
            ) : (
              /* STATEWIDE PC OVERVIEW */
              <div className="flex flex-col h-full min-h-0 space-y-3">
                <div className="flex-shrink-0">
                  <div className={`text-[11px] font-semibold uppercase tracking-wider ${mutedText}`}>
                    PC-to-AC Intelligence Drilldown
                  </div>
                  <h3 className="text-base font-extrabold mt-0.5">
                    Select any PC or AC on the map
                  </h3>
                  <p className={`text-xs mt-0.5 ${mutedText}`}>
                    Ranked by escalation volume across all 25 Parliamentary Constituencies.
                  </p>
                </div>

                <div className="space-y-1.5 flex-1 overflow-y-auto pr-1 min-h-0">
                  {[...mapAnalytics.pcList]
                    .sort((a, b) => b.total - a.total)
                    .map((p) => (
                      <button
                        key={p.pc}
                        type="button"
                        onClick={() => setPc(p.pc)}
                        className={`w-full text-left px-3 py-2 rounded-xl border flex items-center justify-between gap-2 transition-colors ${
                          dark
                            ? 'bg-slate-900 border-slate-800 hover:border-slate-600'
                            : 'bg-white border-gray-200 hover:border-gray-400'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-xs truncate">{p.pc} PC</div>
                          <div className={`text-[10px] ${mutedText}`}>
                            High {p.high} · Open {p.unresolved} · {p.zone.split(' · ')[1]}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <RiskBadge level={p.riskLevel} score={p.riskScore} />
                          <span className="font-extrabold text-xs tabular-nums min-w-[26px] text-right">
                            {p.total}
                          </span>
                          <ChevronRight className={`w-3.5 h-3.5 ${mutedText}`} />
                        </div>
                      </button>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Analytics Charts Grid (All Responsive to Global Filters) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Escalations Over Time */}
        <section className={`${cardCls} p-5 lg:col-span-2`}>
          <h2 className="text-base font-extrabold mb-1">Escalations Over Time</h2>
          <p className={`text-xs mb-4 ${mutedText}`}>
            Daily escalation volume &amp; high-severity trend across the 2026 election cycle
          </p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.timelineChart} margin={{ top: 6, right: 12, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={dark ? '#334155' : '#E5E7EB'} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: dark ? '#CBD5E1' : '#374151' }} />
                <YAxis tick={{ fontSize: 11, fill: dark ? '#CBD5E1' : '#374151' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: dark ? '#0F172A' : '#FFFFFF',
                    borderColor: dark ? '#334155' : '#E5E7EB',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="total" name="Total Escalations" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="high" name="High Severity" fill="#DC2626" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* PC-wise Distribution */}
        <section className={`${cardCls} p-5`}>
          <h2 className="text-base font-extrabold mb-1">PC-wise Escalation Distribution (Top 12)</h2>
          <p className={`text-xs mb-4 ${mutedText}`}>Click any bar to drill into that PC</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[...analytics.pcList].sort((a, b) => b.total - a.total).slice(0, 12)}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 20, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={dark ? '#334155' : '#E5E7EB'} />
                <XAxis type="number" tick={{ fontSize: 11, fill: dark ? '#CBD5E1' : '#374151' }} />
                <YAxis type="category" dataKey="pc" width={100} tick={{ fontSize: 11, fill: dark ? '#CBD5E1' : '#374151' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: dark ? '#0F172A' : '#FFFFFF',
                    borderColor: dark ? '#334155' : '#E5E7EB',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="high" name="High" stackId="a" fill="#DC2626" />
                <Bar dataKey="medium" name="Medium" stackId="a" fill="#F59E0B" />
                <Bar dataKey="low" name="Low" stackId="a" fill="#16A34A" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* AC-wise Distribution */}
        <section className={`${cardCls} p-5`}>
          <h2 className="text-base font-extrabold mb-1">AC-wise Escalation Distribution (Top 12)</h2>
          <p className={`text-xs mb-4 ${mutedText}`}>Highest-volume Assembly Constituencies</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[...analytics.acList].sort((a, b) => b.total - a.total).slice(0, 12)}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 20, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={dark ? '#334155' : '#E5E7EB'} />
                <XAxis type="number" tick={{ fontSize: 11, fill: dark ? '#CBD5E1' : '#374151' }} />
                <YAxis type="category" dataKey="ac" width={120} tick={{ fontSize: 10, fill: dark ? '#CBD5E1' : '#374151' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: dark ? '#0F172A' : '#FFFFFF',
                    borderColor: dark ? '#334155' : '#E5E7EB',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="high" name="High" stackId="a" fill="#DC2626" />
                <Bar dataKey="medium" name="Medium" stackId="a" fill="#F59E0B" />
                <Bar dataKey="low" name="Low" stackId="a" fill="#16A34A" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Issue-Type Distribution */}
        <section className={`${cardCls} p-5`}>
          <h2 className="text-base font-extrabold mb-1">Analytical Issue-Type Distribution</h2>
          <p className={`text-xs mb-4 ${mutedText}`}>
            Classified from Details of Issue (separate from original Severity category)
          </p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analytics.issueTypeChart}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={dark ? '#334155' : '#E5E7EB'} />
                <XAxis type="number" tick={{ fontSize: 11, fill: dark ? '#CBD5E1' : '#374151' }} />
                <YAxis type="category" dataKey="name" width={155} tick={{ fontSize: 10, fill: dark ? '#CBD5E1' : '#374151' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: dark ? '#0F172A' : '#FFFFFF',
                    borderColor: dark ? '#334155' : '#E5E7EB',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Escalations" radius={[0, 6, 6, 0]}>
                  {analytics.issueTypeChart.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Zone, Severity & Status Distribution */}
        <section className={`${cardCls} p-5 flex flex-col justify-between gap-5`}>
          <div>
            <h2 className="text-base font-extrabold mb-1">Zone-wise Distribution</h2>
            <div className="h-44 mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.zoneChart} margin={{ top: 4, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={dark ? '#334155' : '#E5E7EB'} />
                  <XAxis dataKey="zone" tick={{ fontSize: 10, fill: dark ? '#CBD5E1' : '#374151' }} />
                  <YAxis tick={{ fontSize: 10, fill: dark ? '#CBD5E1' : '#374151' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: dark ? '#0F172A' : '#FFFFFF',
                      borderColor: dark ? '#334155' : '#E5E7EB',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="total" name="Total" fill="#2563EB" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="high" name="High" fill="#DC2626" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-gray-100 dark:border-slate-800">
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider mb-2">Severity Breakdown</h3>
              <div className="space-y-1.5">
                {analytics.severityChart.map((s) => (
                  <div key={s.key} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-semibold">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                      {s.name}
                    </span>
                    <span className="font-mono font-bold tabular-nums">{formatIndianNumber(s.count)}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider mb-2">Status Breakdown</h3>
              <div className="space-y-1.5">
                {analytics.statusChart.map((s) => (
                  <div key={s.key} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-semibold truncate">
                      <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: s.color }} />
                      <span className="truncate">{s.name}</span>
                    </span>
                    <span className="font-mono font-bold tabular-nums">{formatIndianNumber(s.count)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Advanced Operational Intelligence Section */}
      <section className={`${cardCls} p-5 space-y-4`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Advanced Operational Intelligence
            </h2>
            <p className={`text-xs ${mutedText}`}>
              Transparent risk indicator based on escalation volume, high-severity load, and unresolved status (operational metric only — not electoral performance).
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'top_pcs', label: 'Top 10 PCs' },
              { id: 'top_acs', label: 'Top 10 ACs' },
              { id: 'high_sev', label: 'High-Severity Focus' },
              { id: 'recurring', label: 'Recurring Issues' },
              { id: 'unresolved', label: 'Unresolved' },
              { id: 'leadership', label: 'Leadership Intervention' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setIntelTab(t.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  intelTab === t.id
                    ? 'bg-gray-900 text-white dark:bg-slate-100 dark:text-slate-950'
                    : dark
                      ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {intelTab === 'top_pcs' &&
            analytics.top10Pcs.map((item, idx) => (
              <button
                key={item.pc}
                type="button"
                onClick={() => {
                  setPc(item.pc);
                  setAc('All');
                  setMapMode('pc');
                }}
                className={`text-left p-3.5 rounded-xl border transition-colors ${
                  dark ? 'bg-slate-800/60 border-slate-700 hover:border-slate-500' : 'bg-gray-50 border-gray-200 hover:border-gray-400'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className={`text-[10px] font-bold ${mutedText}`}>#{idx + 1} PC</span>
                  <RiskBadge level={item.riskLevel} score={item.riskScore} />
                </div>
                <div className="font-extrabold text-sm mt-1">{item.pc}</div>
                <div className="text-lg font-extrabold mt-0.5 tabular-nums">{item.total} <span className={`text-[11px] font-normal ${mutedText}`}>issues</span></div>
                <div className={`text-[11px] mt-1 ${mutedText}`}>High {item.high} · Open {item.unresolved}</div>
              </button>
            ))}

          {intelTab === 'top_acs' &&
            analytics.top10Acs.map((item, idx) => (
              <button
                key={item.ac}
                type="button"
                onClick={() => {
                  setPc(item.pc);
                  setAc(item.ac);
                  setMapMode('ac');
                }}
                className={`text-left p-3.5 rounded-xl border transition-colors ${
                  dark ? 'bg-slate-800/60 border-slate-700 hover:border-slate-500' : 'bg-gray-50 border-gray-200 hover:border-gray-400'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className={`text-[10px] font-bold ${mutedText}`}>#{idx + 1} AC</span>
                  <RiskBadge level={item.riskLevel} score={item.riskScore} />
                </div>
                <div className="font-extrabold text-sm mt-1 truncate">{item.ac}</div>
                <div className={`text-[10px] ${mutedText}`}>{item.pc} PC</div>
                <div className="text-lg font-extrabold mt-0.5 tabular-nums">{item.total} <span className={`text-[11px] font-normal ${mutedText}`}>issues</span></div>
                <div className={`text-[11px] mt-0.5 ${mutedText}`}>High {item.high} · Open {item.unresolved}</div>
              </button>
            ))}

          {intelTab === 'high_sev' &&
            analytics.highSeverityAcs.map((item) => (
              <button
                key={item.ac}
                type="button"
                onClick={() => {
                  setPc(item.pc);
                  setAc(item.ac);
                  setMapMode('ac');
                }}
                className={`text-left p-3.5 rounded-xl border transition-colors ${
                  dark ? 'bg-slate-800/60 border-slate-700 hover:border-slate-500' : 'bg-gray-50 border-gray-200 hover:border-gray-400'
                }`}
              >
                <div className="font-extrabold text-sm truncate">{item.ac}</div>
                <div className={`text-[10px] ${mutedText}`}>{item.pc} PC</div>
                <div className="text-lg font-extrabold text-red-600 dark:text-red-400 mt-1 tabular-nums">
                  {item.high} <span className="text-xs font-semibold">high ({item.highSharePct}%)</span>
                </div>
                <div className={`text-[11px] mt-0.5 ${mutedText}`}>Out of {item.total} total</div>
              </button>
            ))}

          {intelTab === 'recurring' &&
            analytics.recurringAcs.map((item) => (
              <button
                key={item.ac}
                type="button"
                onClick={() => {
                  setPc(item.pc);
                  setAc(item.ac);
                  setMapMode('ac');
                }}
                className={`text-left p-3.5 rounded-xl border transition-colors ${
                  dark ? 'bg-slate-800/60 border-slate-700 hover:border-slate-500' : 'bg-gray-50 border-gray-200 hover:border-gray-400'
                }`}
              >
                <div className="font-extrabold text-sm truncate">{item.ac}</div>
                <div className={`text-[10px] ${mutedText}`}>{item.pc} PC</div>
                <div className="text-lg font-extrabold text-amber-600 dark:text-amber-400 mt-1 tabular-nums">
                  {item.activeDays} <span className="text-xs font-semibold">distinct days</span>
                </div>
                <div className={`text-[11px] mt-0.5 ${mutedText}`}>{item.total} escalations · {item.unresolved} open</div>
              </button>
            ))}

          {intelTab === 'unresolved' &&
            analytics.unresolvedAcs.map((item) => (
              <button
                key={item.ac}
                type="button"
                onClick={() => {
                  setPc(item.pc);
                  setAc(item.ac);
                  setMapMode('ac');
                }}
                className={`text-left p-3.5 rounded-xl border transition-colors ${
                  dark ? 'bg-slate-800/60 border-slate-700 hover:border-slate-500' : 'bg-gray-50 border-gray-200 hover:border-gray-400'
                }`}
              >
                <div className="font-extrabold text-sm truncate">{item.ac}</div>
                <div className={`text-[10px] ${mutedText}`}>{item.pc} PC</div>
                <div className="text-lg font-extrabold text-purple-600 dark:text-purple-400 mt-1 tabular-nums">
                  {item.unresolved} <span className="text-xs font-semibold">unresolved</span>
                </div>
                <div className={`text-[11px] mt-0.5 ${mutedText}`}>Resolved {item.resolved} / {item.total}</div>
              </button>
            ))}

          {intelTab === 'leadership' &&
            analytics.leadershipAreas.map((item) => (
              <button
                key={item.ac}
                type="button"
                onClick={() => {
                  setPc(item.pc);
                  setAc(item.ac);
                  setMapMode('ac');
                }}
                className={`text-left p-3.5 rounded-xl border transition-colors ${
                  dark ? 'bg-slate-800/60 border-slate-700 hover:border-slate-500' : 'bg-gray-50 border-gray-200 hover:border-gray-400'
                }`}
              >
                <div className="font-extrabold text-sm truncate">{item.ac}</div>
                <div className={`text-[10px] ${mutedText}`}>{item.pc} PC</div>
                <div className="text-sm font-extrabold text-purple-600 dark:text-purple-400 mt-1 tabular-nums">
                  {item.leadership} Leadership · {item.unableToResolve} Unable
                </div>
                <div className={`text-[11px] mt-0.5 ${mutedText}`}>Total {item.total} · High {item.high}</div>
              </button>
            ))}
        </div>
      </section>

      {/* Complete Escalation Records Explorer (Original Fields Preserved + Editable Issue Type) */}
      <section className={`${cardCls} overflow-hidden`}>
        <div className="p-5 border-b border-gray-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold">
              Escalation Records ({formatIndianNumber(filteredRecords.length)})
            </h2>
            <p className={`text-xs ${mutedText}`}>
              Original Title, Details, Severity, Attribution, and Remarks preserved verbatim. You can manually refine the analytical Issue Type below.
            </p>
          </div>
          <span className={`text-xs ${mutedText}`}>
            Showing {Math.min(visibleRows, filteredRecords.length)} of {formatIndianNumber(filteredRecords.length)}
          </span>
        </div>

        <div className="divide-y divide-gray-100 dark:divide-slate-800">
          {filteredRecords.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-bold text-sm">No escalation records match the current filters.</p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-3 px-4 py-2 rounded-xl bg-gray-900 text-white dark:bg-slate-100 dark:text-slate-950 text-xs font-bold"
              >
                Reset filters
              </button>
            </div>
          ) : (
            filteredRecords.slice(0, visibleRows).map((rec) => (
              <article key={rec.id} className="p-4 sm:p-5 space-y-2 hover:bg-gray-50/70 dark:hover:bg-slate-800/30 transition-colors">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase text-white"
                        style={{ backgroundColor: SEVERITY_COLORS[rec.category] || '#64748B' }}
                      >
                        {rec.category}
                      </span>
                      <span
                        className="px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
                        style={{ backgroundColor: STATUS_COLORS[rec.status] || '#64748B' }}
                      >
                        {STATUS_LABELS[rec.status] || rec.status}
                      </span>
                      {rec.isDuplicate && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300">
                          Flagged Duplicate {rec.duplicateGroup ? `(${rec.duplicateGroup})` : ''}
                        </span>
                      )}
                      <span className={`text-[11px] font-semibold ${mutedText}`}>
                        #{rec.id} · {rec.parliament} PC → {rec.assembly} AC
                        {rec.mandal ? ` → ${rec.mandal} Mandal` : ''}
                        {rec.locality ? ` · ${rec.locality}` : ''}
                      </span>
                    </div>
                    <h3 className="font-extrabold text-sm sm:text-base">{rec.title}</h3>
                  </div>

                  {/* Manual Analytical Issue Type Selector (Never overwrites original Category) */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <select
                      value={rec.issueType}
                      onChange={(e) => handleManualOverride(rec.id, e.target.value)}
                      aria-label={`Issue Type classification for record ${rec.id}`}
                      className={`rounded-lg border px-2 py-1 text-[11px] font-semibold ${inputCls}`}
                    >
                      {ISSUE_TYPES.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <p className={`text-xs sm:text-sm leading-relaxed whitespace-pre-line ${dark ? 'text-slate-300' : 'text-gray-700'}`}>
                  {rec.details}
                </p>

                {rec.remarks && (
                  <div className={`text-xs p-2.5 rounded-xl border ${dark ? 'bg-slate-800/60 border-slate-700 text-slate-300' : 'bg-emerald-50/60 border-emerald-200/80 text-emerald-950'}`}>
                    <strong>Remarks:</strong> {rec.remarks}
                  </div>
                )}

                <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] ${mutedText}`}>
                  <span>Date: <strong>{rec.date}</strong></span>
                  <span>Reported By: <strong>{rec.reportedBy}</strong></span>
                  {rec.userName && <span>User: <strong>{rec.userName}</strong></span>}
                  <span>Created (IST): <strong>{rec.createdOn}</strong></span>
                  {rec.manuallyClassified && (
                    <span className="text-blue-600 dark:text-blue-400 font-semibold">
                      Manually reclassified
                    </span>
                  )}
                </div>
              </article>
            ))
          )}
        </div>

        {visibleRows < filteredRecords.length && (
          <div className="p-4 text-center border-t border-gray-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setVisibleRows((n) => n + 25)}
              className={`px-5 py-2 rounded-xl border text-xs font-bold transition-colors ${
                dark ? 'border-slate-700 bg-slate-900 hover:bg-slate-800' : 'border-gray-300 bg-white hover:bg-gray-50'
              }`}
            >
              Load more records ({formatIndianNumber(filteredRecords.length - visibleRows)} remaining)
            </button>
          </div>
        )}
      </section>

      {/* Data Validation & Quality Control Reconciliation Card */}
      <section className={`${cardCls} p-5`}>
        <div className="flex items-center gap-2 mb-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          <h2 className="text-sm font-extrabold">Data Validation &amp; Source Reconciliation</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          <div className={`${subtleBg} rounded-xl p-3`}>
            <div className={mutedText}>Excel Rows Loaded</div>
            <div className="text-base font-extrabold tabular-nums mt-0.5">{formatIndianNumber(validationReport.totalSourceRows)}</div>
          </div>
          <div className={`${subtleBg} rounded-xl p-3`}>
            <div className={mutedText}>Verified PCs</div>
            <div className="text-base font-extrabold tabular-nums mt-0.5">{validationReport.verifiedPcs} / 25</div>
          </div>
          <div className={`${subtleBg} rounded-xl p-3`}>
            <div className={mutedText}>Verified ACs</div>
            <div className="text-base font-extrabold tabular-nums mt-0.5">{validationReport.verifiedAcs} / 175</div>
          </div>
          <div className={`${subtleBg} rounded-xl p-3`}>
            <div className={mutedText}>Unmatched Locations</div>
            <div className="text-base font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums mt-0.5">
              {validationReport.unmatchedPcs.length + validationReport.unmatchedAcs.length}
            </div>
          </div>
          <div className={`${subtleBg} rounded-xl p-3`}>
            <div className={mutedText}>PC→AC Mismatches</div>
            <div className="text-base font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums mt-0.5">
              {validationReport.pcAcMismatches.length}
            </div>
          </div>
          <div className={`${subtleBg} rounded-xl p-3`}>
            <div className={mutedText}>Flagged Duplicates</div>
            <div className="text-base font-extrabold text-amber-600 dark:text-amber-400 tabular-nums mt-0.5">
              {validationReport.flaggedDuplicates} (preserved)
            </div>
          </div>
        </div>
        <p className={`text-[11px] mt-3 ${mutedText}`}>
          <strong>Zero-escalation constituencies (visible on map with count 0):</strong>{' '}
          {validationReport.zeroEscalationAcs.join(' · ')}.
        </p>
      </section>
    </div>
  );
}
