import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Search,
  Moon,
  Sun,
  ArrowLeft,
  CheckCircle2,
  Building2,
  MapPin,
  History,
  LayoutDashboard,
  RotateCcw,
  ShieldCheck,
  X,
  ChevronRight,
  Radio,
  Info,
  Check,
  Play,
  Pause,
  Share2,
  ArrowUpDown,
  Clock,
  AlertTriangle,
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
import { PARTIES, formatIndianNumber } from './data/parties';
import {
  BASE_URBAN_SUMMARY,
  BASE_RURAL_SUMMARY,
  URBAN_BODIES,
  ZPTC_MANDALS,
  PAST_RESULTS,
  buildDivisionsForBody,
} from './data/electionData';
import AndhraPradeshMap from './components/AndhraPradeshMap';
import HemicycleChart from './components/HemicycleChart';
import { ProgressRing, StackedPartyBar } from './components/SharedUI';
import EscalationIntelligence from './components/EscalationIntelligence';

const VALID_TABS = ['home', 'rural', 'urban', 'past', 'escalations'];

function parseHashRoute() {
  if (typeof window === 'undefined') return { tab: 'urban', bodyId: null };
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return { tab: 'urban', bodyId: null };
  if (raw.startsWith('body/')) {
    const id = decodeURIComponent(raw.slice(5));
    const exists = URBAN_BODIES.some((b) => b.id === id);
    if (exists) return { tab: 'urban', bodyId: id };
    return { tab: 'urban', bodyId: null };
  }
  if (VALID_TABS.includes(raw)) {
    return { tab: raw, bodyId: null };
  }
  return { tab: 'urban', bodyId: null };
}

export default function App() {
  const initialRoute = useMemo(() => parseHashRoute(), []);
  const [dark, setDark] = useState(false);
  const [activeTab, setActiveTab] = useState(initialRoute.tab);
  const [selectedBodyId, setSelectedBodyId] = useState(initialRoute.bodyId);

  // Urban filters & sorting
  const [urbanSearch, setUrbanSearch] = useState('');
  const [urbanDistrict, setUrbanDistrict] = useState('All');
  const [urbanType, setUrbanType] = useState('All');
  const [urbanStatus, setUrbanStatus] = useState('All');
  const [urbanPartyFilter, setUrbanPartyFilter] = useState('All');
  const [urbanSort, setUrbanSort] = useState('margin');
  const [urbanVisibleCount, setUrbanVisibleCount] = useState(12);
  const [selectedMapDistrict, setSelectedMapDistrict] = useState('All');

  // Detail view filters & sorting
  const [detailPartyFilter, setDetailPartyFilter] = useState('All');
  const [detailSortField, setDetailSortField] = useState('number');
  const [detailSortDir, setDetailSortDir] = useState('asc');

  // Home / Results 2026
  const [homeSearch, setHomeSearch] = useState('');
  const [homeDistrictMode, setHomeDistrictMode] = useState('Municipal');
  const [homeMapDistrict, setHomeMapDistrict] = useState('All');
  const [homePartyFilter, setHomePartyFilter] = useState('All');

  // Rural (ZPTC / MPTC)
  const [ruralSearch, setRuralSearch] = useState('');
  const [ruralDistrict, setRuralDistrict] = useState('All');
  const [ruralConstituency, setRuralConstituency] = useState('All');
  const [ruralStatus, setRuralStatus] = useState('All');
  const [ruralMapDistrict, setRuralMapDistrict] = useState('All');
  const [ruralPartyFilter, setRuralPartyFilter] = useState('All');

  // Past Results
  const [pastChamber, setPastChamber] = useState('assembly');
  const [pastGrouping, setPastGrouping] = useState('alliances');
  const [pastYear, setPastYear] = useState(2024);

  // Footer & Global Interactive States
  const [countingDemo, setCountingDemo] = useState(false);
  const [demoTick, setDemoTick] = useState(0);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminForm, setAdminForm] = useState({ setupCode: '', name: '', phone: '', pin: '' });
  const [adminMessage, setAdminMessage] = useState('');
  const [toast, setToast] = useState('');
  const [justDeclaredFeed, setJustDeclaredFeed] = useState([
    { id: 'f1', time: 'Phase 1', title: 'Visakhapatnam (GVMC)', detail: 'Mukka Sravani (TDP) wins Mayor by 2,44,644 Â· 64/120 wards', party: 'TDP' },
    { id: 'f2', time: 'Phase 1', title: 'Vijayawada Corporation', detail: 'Vangaveeti Radha Krishna (JSP) wins Mayor by 1,30,872', party: 'Janasena' },
    { id: 'f3', time: 'Phase 2', title: 'Rajamahendravaram Corp.', detail: 'Relangi Sridevi (BJP) wins Mayor by 70,193 Â· 72 wards', party: 'BJP' },
    { id: 'f4', time: 'Phase 1', title: 'Ananthapuram Corporation', detail: 'B. C. Ramesh Goud (YSRCP) wins Mayor by 5,981', party: 'YSRCP' },
  ]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    window.clearTimeout(window.__apReportToastTimer);
    window.__apReportToastTimer = window.setTimeout(() => setToast(''), 3000);
  }, []);

  // Sync Tailwind dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  // Navigate helper that keeps window.location.hash in sync
  const navigateToTab = useCallback((tab) => {
    setActiveTab(tab);
    setSelectedBodyId(null);
    setDetailPartyFilter('All');
    const nextHash = `#${tab}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateToBody = useCallback((bodyId) => {
    setSelectedBodyId(bodyId);
    setDetailPartyFilter('All');
    setDetailSortField('number');
    setDetailSortDir('asc');
    const nextHash = `#body/${encodeURIComponent(bodyId)}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Respond to browser Back/Forward & direct hash edits
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute();
      setActiveTab(parsed.tab);
      setSelectedBodyId(parsed.bodyId);
    };
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('popstate', onHashChange);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('popstate', onHashChange);
    };
  }, []);

  // Counting Demo live simulation
  useEffect(() => {
    if (!countingDemo) return undefined;
    const sampleEvents = [
      { title: 'Tenali Ward 18', detail: 'Janasena wins by 842 votes', party: 'Janasena' },
      { title: 'Vijayawada Division 41', detail: 'TDP wins by 1,290 votes', party: 'TDP' },
      { title: 'Kurnool Division 29', detail: 'TDP wins by 615 votes', party: 'TDP' },
      { title: 'Dharmavaram Ward 12', detail: 'BJP wins by 490 votes', party: 'BJP' },
      { title: 'Kadapa Division 14', detail: 'YSRCP wins by 710 votes', party: 'YSRCP' },
    ];
    const intervalId = window.setInterval(() => {
      setDemoTick((prev) => {
        const next = prev + 1;
        const ev = sampleEvents[next % sampleEvents.length];
        setJustDeclaredFeed((feed) => [
          { id: `demo-${Date.now()}`, time: 'Just now', ...ev },
          ...feed.slice(0, 7),
        ]);
        return next;
      });
    }, 2800);
    return () => window.clearInterval(intervalId);
  }, [countingDemo]);

  // Dynamic live-adjusted counts when Counting Demo runs
  const liveWardsDeclared = Math.min(
    BASE_URBAN_SUMMARY.wards.total,
    BASE_URBAN_SUMMARY.wards.declared + demoTick * 3
  );
  const liveKutamiWards = BASE_URBAN_SUMMARY.wards.kutami + demoTick * 2;
  const liveZptcDeclared = Math.min(
    BASE_RURAL_SUMMARY.zptc.total,
    BASE_RURAL_SUMMARY.zptc.declared + (demoTick > 0 ? 1 : 0)
  );

  const allUrbanDistricts = useMemo(() => {
    const set = new Set(URBAN_BODIES.map((b) => b.district));
    return ['All', ...Array.from(set).sort()];
  }, []);

  const allRuralDistricts = useMemo(() => {
    const set = new Set(ZPTC_MANDALS.map((z) => z.district));
    return ['All', ...Array.from(set).sort()];
  }, []);

  const ruralConstituencies = useMemo(() => {
    const filtered =
      ruralDistrict === 'All'
        ? ZPTC_MANDALS
        : ZPTC_MANDALS.filter((z) => z.district === ruralDistrict);
    const set = new Set(filtered.map((z) => z.constituency));
    return ['All', ...Array.from(set).sort()];
  }, [ruralDistrict]);

  const filteredUrbanBodies = useMemo(() => {
    const q = urbanSearch.trim().toLowerCase();
    const list = URBAN_BODIES.filter((b) => {
      if (urbanDistrict !== 'All' && b.district !== urbanDistrict) return false;
      if (urbanType !== 'All' && b.type !== urbanType) return false;
      if (urbanStatus !== 'All' && b.status !== urbanStatus) return false;
      if (urbanPartyFilter !== 'All' && b.winnerParty !== urbanPartyFilter) return false;
      if (
        q &&
        !b.name.toLowerCase().includes(q) &&
        !b.district.toLowerCase().includes(q) &&
        !b.type.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (urbanSort === 'name') return a.name.localeCompare(b.name);
      if (urbanSort === 'wards') return b.totalWards - a.totalWards;
      return (b.margin ?? -1) - (a.margin ?? -1);
    });
  }, [urbanSearch, urbanDistrict, urbanType, urbanStatus, urbanPartyFilter, urbanSort]);

  const filteredRuralMandals = useMemo(() => {
    const q = ruralSearch.trim().toLowerCase();
    return ZPTC_MANDALS.filter((z) => {
      if (ruralDistrict !== 'All' && z.district !== ruralDistrict) return false;
      if (ruralConstituency !== 'All' && z.constituency !== ruralConstituency) return false;
      if (ruralStatus !== 'All' && z.status !== ruralStatus) return false;
      if (ruralPartyFilter !== 'All' && z.party !== ruralPartyFilter) return false;
      if (
        q &&
        !z.mandal.toLowerCase().includes(q) &&
        !z.constituency.toLowerCase().includes(q) &&
        !z.district.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [ruralSearch, ruralDistrict, ruralConstituency, ruralStatus, ruralPartyFilter]);

  const ruralStatusCounts = useMemo(() => {
    return {
      All: ZPTC_MANDALS.length,
      Won: ZPTC_MANDALS.filter((z) => z.status === 'Won').length,
      Unopposed: ZPTC_MANDALS.filter((z) => z.status === 'Unopposed').length,
      'Not started': ZPTC_MANDALS.filter((z) => z.status === 'Not started').length,
    };
  }, []);

  const homeSearchMatches = useMemo(() => {
    const q = homeSearch.trim().toLowerCase();
    if (!q) return [];
    const urbanHits = URBAN_BODIES.filter(
      (b) => b.name.toLowerCase().includes(q) || b.district.toLowerCase().includes(q)
    )
      .slice(0, 5)
      .map((b) => ({
        kind: 'Municipal',
        id: b.id,
        title: b.name,
        sub: `${b.type} Â· ${b.district}`,
        party: b.winnerParty,
      }));
    const ruralHits = ZPTC_MANDALS.filter(
      (z) =>
        z.mandal.toLowerCase().includes(q) ||
        z.constituency.toLowerCase().includes(q) ||
        z.district.toLowerCase().includes(q)
    )
      .slice(0, 4)
      .map((z) => ({
        kind: 'ZPTC',
        id: z.id,
        title: `${z.mandal} Mandal`,
        sub: `${z.constituency} AC Â· ${z.district}`,
        party: z.party,
      }));
    return [...urbanHits, ...ruralHits];
  }, [homeSearch]);

  const selectedBody = useMemo(
    () => URBAN_BODIES.find((b) => b.id === selectedBodyId) || null,
    [selectedBodyId]
  );

  const selectedBodyDivisions = useMemo(
    () => (selectedBody ? buildDivisionsForBody(selectedBody) : []),
    [selectedBody]
  );

  const sortedFilteredDivisions = useMemo(() => {
    const list = selectedBodyDivisions.filter(
      (d) => detailPartyFilter === 'All' || d.party === detailPartyFilter
    );
    return [...list].sort((a, b) => {
      let cmp = 0;
      if (detailSortField === 'number') cmp = a.number - b.number;
      else if (detailSortField === 'party') cmp = a.party.localeCompare(b.party);
      else if (detailSortField === 'margin') cmp = (a.margin ?? -1) - (b.margin ?? -1);
      return detailSortDir === 'asc' ? cmp : -cmp;
    });
  }, [selectedBodyDivisions, detailPartyFilter, detailSortField, detailSortDir]);

  const handleToggleDetailSort = (field) => {
    if (detailSortField === field) {
      setDetailSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setDetailSortField(field);
      setDetailSortDir(field === 'margin' ? 'desc' : 'asc');
    }
  };

  const handleResetAll = () => {
    setCountingDemo(false);
    setDemoTick(0);
    setUrbanSearch('');
    setUrbanDistrict('All');
    setUrbanType('All');
    setUrbanStatus('All');
    setUrbanPartyFilter('All');
    setUrbanSort('margin');
    setUrbanVisibleCount(12);
    setSelectedMapDistrict('All');
    setRuralSearch('');
    setRuralDistrict('All');
    setRuralConstituency('All');
    setRuralStatus('All');
    setRuralMapDistrict('All');
    setRuralPartyFilter('All');
    setHomeSearch('');
    setHomeMapDistrict('All');
    setHomePartyFilter('All');
    navigateToTab(activeTab);
    showToast('Dashboard reset to baseline figures');
  };

  const handleShareLink = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      showToast('Page link copied to clipboard');
    } catch {
      showToast('Link ready: ' + url);
    }
  };

  const handleAdminSubmit = (e) => {
    e.preventDefault();
    if (!adminForm.setupCode.trim() || !adminForm.name.trim()) {
      setAdminMessage('Please enter both setup code and owner name.');
      return;
    }
    if (!/^\d{10}$/.test(adminForm.phone.trim())) {
      setAdminMessage('Enter a valid 10-digit phone number.');
      return;
    }
    if (!/^\d{6,8}$/.test(adminForm.pin.trim())) {
      setAdminMessage('PIN must be 6 to 8 digits.');
      return;
    }
    setAdminMessage('');
    setAdminOpen(false);
    setAdminForm({ setupCode: '', name: '', phone: '', pin: '' });
    showToast('Owner setup validated (connect backend API on Vercel to persist)');
  };

  // Theme helper classes
  const pageBg = dark
    ? 'bg-slate-950 text-slate-100'
    : 'bg-[#F8FAFC] text-gray-900';
  const cardCls = dark
    ? 'bg-slate-900/95 border border-slate-800 rounded-2xl shadow-sm'
    : 'bg-white border border-gray-200/80 rounded-2xl shadow-sm';
  const mutedText = dark ? 'text-slate-400' : 'text-gray-500';
  const subtleBg = dark ? 'bg-slate-800/70' : 'bg-gray-50';
  const inputCls = dark
    ? 'bg-slate-800 border-slate-700 text-slate-100 placeholder-slate-400'
    : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400';

  const pastDataset = PAST_RESULTS[pastChamber].years[pastYear];
  const pastRows = pastGrouping === 'alliances' ? pastDataset.alliances : pastDataset.parties;

  // Kutami aggregate rows for Results 2026 scoreboards
  const getKutamiRow = (rows) => {
    const kRows = rows.filter((r) => ['TDP', 'Janasena', 'BJP'].includes(r.party));
    return {
      party: 'Kutami (TDP+JSP+BJP)',
      unopposed: kRows.reduce((s, r) => s + r.unopposed, 0),
      countingWon: kRows.reduce((s, r) => s + r.countingWon, 0),
      total: kRows.reduce((s, r) => s + r.total, 0),
    };
  };

  return (
    <div className={`min-h-screen ${pageBg} font-sans transition-colors duration-200 pb-20`}>
      {/* Top Data Provenance Notice */}
      <div
        className={
          dark
            ? 'bg-amber-950/50 border-b border-amber-900/60 text-amber-200'
            : 'bg-amber-50 border-b border-amber-200 text-amber-900'
        }
      >
        <div className="max-w-7xl mx-auto px-4 py-1.5 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <Info className="w-3.5 h-3.5 flex-shrink-0" />
            <span>
              <strong>Verified 2026 AP SEC Local Body Results</strong> (Phase 1: 1 Nov Â· Phase 2: 26 Nov Â· 123 ULBs, 4,945 wards Â· 61.18% turnout) &amp; official ECI 2014â€“2024 totals.
            </span>
          </div>
          {countingDemo && (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-rose-600 text-white font-semibold text-[11px] flex-shrink-0">
              <Radio className="w-3 h-3 animate-pulse" />
              Demo Counting Active
            </span>
          )}
        </div>
      </div>

      {/* Sticky Header (English Only Â· News Excluded) */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md ${
          dark ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-gray-200'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4">
          <div className="h-14 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigateToTab('urban')}
              className="flex items-center gap-2 text-left focus:outline-none"
            >
              <img
                src="/showtime-logo.svg"
                alt="Showtime Consulting"
                className="h-10 w-auto max-w-[190px] object-contain sm:h-11"
              />            </button>

            <div className="flex items-center gap-2 sm:gap-3">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-bold">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                LIVE
              </div>
              <span className={`hidden md:inline text-xs ${mutedText}`}>
                {countingDemo ? 'Updating live' : 'Updated just now'}
              </span>
              <button
                type="button"
                onClick={() => setDark((d) => !d)}
                aria-label="Toggle dark mode"
                className={`p-2 rounded-xl border transition-colors ${
                  dark
                    ? 'border-slate-700 bg-slate-800 hover:bg-slate-700 text-amber-300'
                    : 'border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-700'
                }`}
              >
                {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Primary Navigation Tabs (Strictly excluding News) */}
          <nav className="flex items-center gap-1 overflow-x-auto -mx-1 px-1" aria-label="Election sections">
            {[
              { id: 'home', label: 'Results 2026', icon: LayoutDashboard },
              { id: 'rural', label: 'MPTC / ZPTC', icon: MapPin },
              { id: 'urban', label: 'Municipal', icon: Building2 },
              { id: 'past', label: 'Past results', icon: History },
              { id: 'escalations', label: 'Escalations', icon: AlertTriangle },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id && !selectedBodyId;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => navigateToTab(tab.id)}
                  className={`relative inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                    isActive
                      ? dark
                        ? 'text-white'
                        : 'text-gray-950'
                      : dark
                        ? 'text-slate-400 hover:text-slate-200'
                        : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                  {isActive && (
                    <span
                      className={`absolute bottom-0 left-2 right-2 h-0.5 rounded-full ${
                        dark ? 'bg-white' : 'bg-gray-950'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 pt-6 space-y-6">
        {/* ================= INDIVIDUAL BODY DETAIL VIEW (#body/{ID}) ================= */}
        {selectedBody ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => navigateToTab('urban')}
                className={`inline-flex items-center gap-1.5 text-sm font-semibold px-3 py-1.5 rounded-xl border transition-colors ${
                  dark
                    ? 'border-slate-700 hover:bg-slate-800'
                    : 'border-gray-200 bg-white hover:bg-gray-50'
                }`}
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Municipal results
              </button>
              <span className={`text-xs px-2.5 py-1 rounded-full border ${dark ? 'border-slate-700 text-slate-300' : 'border-gray-200 text-gray-600 bg-white'}`}>
                {selectedBody.sourceStatus}
              </span>
            </div>

            {/* Body Header Card */}
            <section className={`${cardCls} p-5 sm:p-6`}>
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        PARTIES[selectedBody.winnerParty]?.badge
                      }`}
                    >
                      {selectedBody.status === 'Pending'
                        ? `${selectedBody.winnerParty} Leading (Pending)`
                        : `${selectedBody.winnerParty} Won`}
                    </span>
                    <span className={`text-xs font-medium ${mutedText}`}>
                      {selectedBody.type} Â· {selectedBody.district} District Â· {selectedBody.region}
                    </span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold mt-2">{selectedBody.name}</h1>
                  <p className={`text-sm mt-1 ${mutedText}`}>
                    {selectedBody.role}:{' '}
                    <strong className={dark ? 'text-slate-100' : 'text-gray-900'}>
                      {selectedBody.winnerName || `${selectedBody.winnerParty} (${selectedBody.status})`}
                    </strong>
                    {selectedBody.winnerVotes ? ` (${formatIndianNumber(selectedBody.winnerVotes)} votes Â· ${selectedBody.winnerPct}%)` : ''}
                    {' Â· '}
                    {selectedBody.margin === 0 ? (
                      <strong className="text-emerald-600 dark:text-emerald-400">Elected Unanimously</strong>
                    ) : selectedBody.margin !== null ? (
                      <>
                        Margin:{' '}
                        <strong className={dark ? 'text-slate-100' : 'text-gray-900'}>
                          {formatIndianNumber(selectedBody.margin)} votes
                        </strong>
                      </>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold">
                        <Clock className="w-3.5 h-3.5" />
                        Chairperson margin not published yet
                      </span>
                    )}
                  </p>
                  {(selectedBody.runnerUpName || selectedBody.turnoutPct) && (
                    <p className={`text-xs mt-1 ${mutedText}`}>
                      {selectedBody.runnerUpName && (
                        <>
                          Runner-up: <strong>{selectedBody.runnerUpName}</strong> ({selectedBody.runnerUpParty})
                          {selectedBody.runnerUpVotes ? ` Â· ${formatIndianNumber(selectedBody.runnerUpVotes)} votes` : ''}
                        </>
                      )}
                      {selectedBody.runnerUpName && selectedBody.turnoutPct ? ' Â· ' : ''}
                      {selectedBody.turnoutPct && <>Turnout: <strong>{selectedBody.turnoutPct}%</strong></>}
                      {selectedBody.phase && <> Â· {selectedBody.phase}</>}
                    </p>
                  )}
                </div>
              </div>

              {/* 4 KPI Tiles */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
                {[
                  { label: 'Declared', value: `${selectedBody.declaredWards}/${selectedBody.totalWards}` },
                  { label: 'Remaining', value: `${selectedBody.totalWards - selectedBody.declaredWards}` },
                  {
                    label: 'Kutami',
                    value: `${
                      (selectedBody.wards.TDP || 0) +
                      (selectedBody.wards.Janasena || 0) +
                      (selectedBody.wards.BJP || 0)
                    }`,
                  },
                  { label: 'Majority mark', value: selectedBody.totalWards > 0 ? `${Math.floor(selectedBody.totalWards / 2) + 1}` : 'â€”' },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className={`${subtleBg} rounded-xl p-3.5 border ${
                      dark ? 'border-slate-700/60' : 'border-gray-100'
                    }`}
                  >
                    <div className={`text-xs font-medium uppercase tracking-wider ${mutedText}`}>
                      {kpi.label}
                    </div>
                    <div className="text-xl font-extrabold mt-1 tabular-nums">{kpi.value}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* Divisions Tally & Vote Share */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <section className={`${cardCls} p-5`}>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-bold text-base">
                    {selectedBody.type === 'Corporation' ? 'Divisions' : 'Wards'} Â·{' '}
                    {selectedBody.declaredWards}/{selectedBody.totalWards}
                  </h2>
                  <span className={`text-xs ${mutedText}`}>Party-wise tally</span>
                </div>
                <StackedPartyBar
                  total={selectedBody.totalWards}
                  height="h-3.5"
                  segments={Object.entries(selectedBody.wards).map(([party, value]) => ({
                    party,
                    value,
                  }))}
                />
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mt-4">
                  {Object.entries(selectedBody.wards).map(([party, count]) => (
                    <div key={party} className={`${subtleBg} rounded-xl p-2.5 text-center`}>
                      <div className="flex items-center justify-center gap-1.5 text-xs font-semibold">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: PARTIES[party]?.color }}
                        />
                        {party}
                      </div>
                      <div className="text-lg font-extrabold mt-0.5 tabular-nums">{count}</div>
                    </div>
                  ))}
                </div>
              </section>

              <section className={`${cardCls} p-5`}>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-bold text-base">Vote Share</h2>
                  <span className={`text-xs ${mutedText}`}>Valid votes percentage</span>
                </div>
                {selectedBody.voteShare ? (
                  <>
                    <StackedPartyBar
                      total={100}
                      height="h-3.5"
                      segments={Object.entries(selectedBody.voteShare).map(([party, value]) => ({
                        party,
                        value,
                      }))}
                    />
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mt-4">
                      {Object.entries(selectedBody.voteShare).map(([party, pct]) => (
                        <div key={party} className={`${subtleBg} rounded-xl p-2.5 text-center`}>
                          <div className="text-xs font-semibold">{party}</div>
                          <div className="text-lg font-extrabold mt-0.5 tabular-nums">{pct}%</div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div
                    className={`${subtleBg} rounded-xl p-6 text-center border border-dashed ${
                      dark ? 'border-slate-700' : 'border-gray-300'
                    }`}
                  >
                    <Clock className={`w-6 h-6 mx-auto mb-2 ${mutedText}`} />
                    <p className="text-sm font-bold">Candidate-wise vote share not reported yet</p>
                    <p className={`text-xs mt-1 ${mutedText}`}>
                      Vote totals for {selectedBody.name} are pending release in the State Election Commission report.
                    </p>
                  </div>
                )}
              </section>
            </div>

            {/* Numbered Wards / Divisions Map Grid */}
            <section className={`${cardCls} p-5`}>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="font-bold text-base">
                    {selectedBody.type === 'Corporation' ? 'Divisions' : 'Wards'} Map Grid
                  </h2>
                  <p className={`text-xs ${mutedText}`}>
                    Click a party filter below to highlight winning wards
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {['All', 'TDP', 'Janasena', 'BJP', 'YSRCP', 'Others', ...(selectedBody.declaredWards < selectedBody.totalWards ? ['Pending'] : [])].map(
                    (p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setDetailPartyFilter(p)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                          detailPartyFilter === p
                            ? 'bg-gray-900 text-white dark:bg-slate-100 dark:text-slate-900'
                            : dark
                              ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {p}
                      </button>
                    )
                  )}
                </div>
              </div>

              {selectedBodyDivisions.length === 0 ? (<p className={`text-xs py-6 text-center ${mutedText}`}>No ward elections were scheduled for this local body in 2026.</p>) : (<div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-12 gap-2">
                {selectedBodyDivisions.map((div) => {
                  const dimmed = detailPartyFilter !== 'All' && div.party !== detailPartyFilter;
                  const partyColor = PARTIES[div.party]?.color || '#94A3B8';
                  const darkText = div.party === 'TDP' || div.party === 'Pending';
                  return (
                    <div
                      key={div.number}
                      title={`${div.label}: ${div.party}${
                        div.margin !== null ? ` (Margin: +${formatIndianNumber(div.margin)})` : ' (Pending)'
                      }`}
                      style={{ backgroundColor: partyColor }}
                      className={`rounded-lg py-2 text-center text-xs font-bold transition-opacity tabular-nums ${
                        darkText ? 'text-gray-950' : 'text-white'
                      } ${dimmed ? 'opacity-20' : 'opacity-100'}`}
                    >
                      {div.number}
                    </div>
                  );
                })}
              </div>)}
            </section>

            {/* Sortable Ward / Division Results Table */}
            <section className={`${cardCls} overflow-hidden`}>
              <div className="p-5 border-b border-gray-200 dark:border-slate-800 flex items-center justify-between">
                <h2 className="font-bold text-base">
                  {selectedBody.type === 'Corporation' ? 'Division' : 'Ward'} Results
                </h2>
                <span className={`text-xs ${mutedText}`}>
                  Showing {sortedFilteredDivisions.length} of {selectedBody.totalWards}
                </span>
              </div>
              <div className="overflow-x-auto max-h-96 overflow-y-auto">
                <table className="w-full text-sm text-left">
                  <thead
                    className={`text-xs uppercase sticky top-0 ${
                      dark ? 'bg-slate-800 text-slate-300' : 'bg-gray-50 text-gray-500'
                    }`}
                  >
                    <tr>
                      <th className="px-4 py-3 font-semibold">
                        <button
                          type="button"
                          onClick={() => handleToggleDetailSort('number')}
                          className="inline-flex items-center gap-1 hover:underline"
                        >
                          Ward / Division <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 font-semibold">
                        <button
                          type="button"
                          onClick={() => handleToggleDetailSort('party')}
                          className="inline-flex items-center gap-1 hover:underline"
                        >
                          Party <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="px-4 py-3 font-semibold text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleDetailSort('margin')}
                          className="inline-flex items-center gap-1 hover:underline ml-auto"
                        >
                          Majority <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                    {sortedFilteredDivisions.map((div) => (
                      <tr
                        key={div.number}
                        className={dark ? 'hover:bg-slate-800/40' : 'hover:bg-gray-50'}
                      >
                        <td className="px-4 py-2.5 font-semibold">{div.label}</td>
                        <td className={`px-4 py-2.5 ${mutedText}`}>{div.status}</td>
                        <td className="px-4 py-2.5">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-full text-xs font-bold ${
                              PARTIES[div.party]?.badge
                            }`}
                          >
                            {div.party}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono font-semibold tabular-nums">
                          {div.margin !== null ? `+${formatIndianNumber(div.margin)}` : 'â€”'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        ) : (
          <>
            {/* ================= TAB 1: MUNICIPAL (#urban â€” DEFAULT) ================= */}
            {activeTab === 'urban' && (
              <div className="space-y-6">
                {/* Top Summary Cards: 2-Column Row */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Mayor & Chairperson Summary */}
                  <section className={`${cardCls} p-5 flex flex-col justify-between gap-4`}>
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h1 className="text-lg font-extrabold">Mayor &amp; Chairperson</h1>
                          <p className={`text-xs mt-0.5 ${mutedText}`}>123 urban local bodies Â· Phase 1 (100) + Phase 2 (23) Â· Turnout {BASE_URBAN_SUMMARY.turnoutPct}%</p>
                        </div>
                        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                          {BASE_URBAN_SUMMARY.bodies.declared}/{BASE_URBAN_SUMMARY.bodies.total} declared
                        </span>
                      </div>

                      <div className="mt-4">
                        <StackedPartyBar
                          total={BASE_URBAN_SUMMARY.bodies.total}
                          height="h-3.5"
                          segments={BASE_URBAN_SUMMARY.bodies.breakdown.map((b) => ({
                            party: b.party,
                            value: b.count,
                          }))}
                        />
                      </div>

                      {/* Kutami Box */}
                      <div
                        className={`mt-4 p-3.5 rounded-xl border ${
                          dark
                            ? 'bg-slate-800/80 border-slate-700'
                            : 'bg-gray-50 border-gray-200'
                        } flex flex-wrap items-center justify-between gap-2`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-gray-900 text-white dark:bg-slate-100 dark:text-slate-950">
                            Kutami
                          </span>
                          <span className="text-xl font-extrabold tabular-nums">
                            {BASE_URBAN_SUMMARY.bodies.kutami}
                          </span>
                          <span className={`text-xs font-medium ${mutedText}`}>Won</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] font-bold">
                          <span className="px-2 py-0.5 rounded-full bg-yellow-400 text-gray-950">
                            TDP 86
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-red-600 text-white">
                            JSP 24
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-orange-500 text-white">
                            BJP 5
                          </span>
                        </div>
                      </div>

                      {/* 4x2 Party Count Grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4">
                        {BASE_URBAN_SUMMARY.bodies.breakdown.map((row) => (
                          <div
                            key={row.party}
                            className={`${subtleBg} rounded-xl p-2.5 border ${
                              dark ? 'border-slate-800' : 'border-gray-100'
                            }`}
                          >
                            <div className="flex items-center gap-1.5 text-xs font-semibold">
                              <span
                                className="w-2.5 h-2.5 rounded-full"
                                style={{ backgroundColor: PARTIES[row.party]?.color }}
                              />
                              {row.party}
                            </div>
                            <div className="text-lg font-extrabold mt-0.5 tabular-nums">
                              {formatIndianNumber(row.count)}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between text-xs">
                      <span className={`inline-flex items-center gap-1.5 ${mutedText}`}>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        Final won tally Â· {BASE_URBAN_SUMMARY.sourceStatus}
                      </span>
                    </div>
                  </section>

                  {/* Wards Summary */}
                  <section className={`${cardCls} p-5 flex flex-col justify-between gap-4`}>
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h2 className="text-lg font-extrabold">Wards</h2>
                          <p className={`text-xs mt-0.5 ${mutedText}`}>
                            4,945 wards across 123 urban bodies Â· AP State Election Commission
                          </p>
                        </div>
                        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400">
                          {formatIndianNumber(liveWardsDeclared)}/
                          {formatIndianNumber(BASE_URBAN_SUMMARY.wards.total)} declared
                        </span>
                      </div>

                      <div className="mt-4">
                        <StackedPartyBar
                          total={BASE_URBAN_SUMMARY.wards.total}
                          height="h-3.5"
                          segments={BASE_URBAN_SUMMARY.wards.breakdown.map((b) => ({
                            party: b.party,
                            value: b.party === 'TDP' ? b.count + demoTick * 2 : b.count,
                          }))}
                        />
                      </div>

                      {/* Kutami Wards Box */}
                      <div
                        className={`mt-4 p-3.5 rounded-xl border ${
                          dark
                            ? 'bg-slate-800/80 border-slate-700'
                            : 'bg-gray-50 border-gray-200'
                        } flex flex-wrap items-center justify-between gap-2`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-gray-900 text-white dark:bg-slate-100 dark:text-slate-950">
                            Kutami
                          </span>
                          <span className="text-xl font-extrabold tabular-nums">
                            {formatIndianNumber(liveKutamiWards)}
                          </span>
                          <span className={`text-xs font-medium ${mutedText}`}>Won</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] font-bold">
                          <span className="px-2 py-0.5 rounded-full bg-yellow-400 text-gray-950">
                            TDP {formatIndianNumber(3183 + demoTick * 2)}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-red-600 text-white">
                            JSP 643
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-orange-500 text-white">
                            BJP 196
                          </span>
                        </div>
                      </div>

                      {/* 4x2 Ward Party Grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4">
                        {BASE_URBAN_SUMMARY.wards.breakdown.map((row) => (
                          <div
                            key={row.party}
                            className={`${subtleBg} rounded-xl p-2.5 border ${
                              dark ? 'border-slate-800' : 'border-gray-100'
                            }`}
                          >
                            <div className="flex items-center gap-1.5 text-xs font-semibold">
                              <span
                                className="w-2.5 h-2.5 rounded-full"
                                style={{ backgroundColor: PARTIES[row.party]?.color }}
                              />
                              {row.party}
                            </div>
                            <div className="text-lg font-extrabold mt-0.5 tabular-nums">
                              {formatIndianNumber(
                                row.party === 'TDP' ? row.count + demoTick * 2 : row.count
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between text-xs">
                      <span className={mutedText}>
                        {formatIndianNumber(BASE_URBAN_SUMMARY.wards.total - liveWardsDeclared)}{' '}
                        wards awaiting update
                      </span>
                    </div>
                  </section>
                </div>

                {/* Full-Width Vote Share Card */}
                <section className={`${cardCls} p-5`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-extrabold">Vote share Â· wards</h2>
                      <p className={`text-xs mt-0.5 ${mutedText}`}>
                        {formatIndianNumber(BASE_URBAN_SUMMARY.voteShare.contestedWards)} contested
                        wards Â·{' '}
                        {formatIndianNumber(BASE_URBAN_SUMMARY.voteShare.unopposedWards)} unopposed
                        (no vote)
                      </p>
                    </div>
                    <div className="text-sm font-bold tabular-nums">
                      {formatIndianNumber(BASE_URBAN_SUMMARY.voteShare.validVotes)}{' '}
                      <span className={`text-xs font-normal ${mutedText}`}>valid votes</span>
                    </div>
                  </div>

                  <div className="mt-4">
                    <StackedPartyBar
                      total={100}
                      height="h-3.5"
                      segments={BASE_URBAN_SUMMARY.voteShare.breakdown.map((b) => ({
                        party: b.party,
                        value: b.pct,
                      }))}
                    />
                  </div>

                  <div
                    className={`mt-4 p-3 rounded-xl border ${
                      dark ? 'bg-slate-800/70 border-slate-700' : 'bg-gray-50 border-gray-200'
                    } inline-flex items-center gap-2.5`}
                  >
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-gray-900 text-white dark:bg-slate-100 dark:text-slate-950">
                      Kutami
                    </span>
                    <span className="text-lg font-extrabold tabular-nums">
                      {BASE_URBAN_SUMMARY.voteShare.kutamiPct}%
                    </span>
                    <span className={`text-xs ${mutedText}`}>of the vote</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 mt-4">
                    {BASE_URBAN_SUMMARY.voteShare.breakdown.map((item) => (
                      <div
                        key={item.party}
                        className={`${subtleBg} rounded-xl p-2.5 border ${
                          dark ? 'border-slate-800' : 'border-gray-100'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-xs font-semibold">
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: PARTIES[item.party]?.color }}
                          />
                          <span className="truncate">{item.party}</span>
                        </div>
                        <div className="text-base font-extrabold mt-1 tabular-nums">{item.pct}%</div>
                        <div className={`text-[11px] font-mono tabular-nums ${mutedText}`}>
                          {formatIndianNumber(item.votes)}
                        </div>
                      </div>
                    ))}
                  </div>

                  <p className={`text-[11px] mt-4 ${mutedText}`}>
                    Source: State Election Commission candidate-wise vote report Â· NOTA{' '}
                    {BASE_URBAN_SUMMARY.voteShare.notaPct}% Â·{' '}
                    {BASE_URBAN_SUMMARY.voteShare.pendingNote}.
                  </p>
                </section>

                {/* Interactive Andhra Pradesh 26-District Map */}
                <section className={`${cardCls} p-5`}>
                  <AndhraPradeshMap
                    mode="urban"
                    urbanBodies={URBAN_BODIES}
                    dark={dark}
                    selectedDistrict={selectedMapDistrict}
                    onSelectDistrict={setSelectedMapDistrict}
                    onSelectBody={navigateToBody}
                    activePartyFilter={urbanPartyFilter}
                    onTogglePartyFilter={setUrbanPartyFilter}
                    onFilterGridByDistrict={(dist) => {
                      setUrbanDistrict(dist);
                      setUrbanVisibleCount(24);
                    }}
                  />
                </section>

                {/* Mayor & Chairperson Filterable Grid */}
                <section className="space-y-4">
                  <div className={`${cardCls} p-4 space-y-3`}>
                    <div className="flex flex-col md:flex-row gap-3">
                      <div className="relative flex-1">
                        <Search
                          className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${mutedText}`}
                        />
                        <input
                          type="text"
                          value={urbanSearch}
                          onChange={(e) => setUrbanSearch(e.target.value)}
                          placeholder="Search a city, municipality, or district... (Vijayawada, Tenali, Amalapuram)"
                          className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputCls}`}
                        />
                      </div>
                      <select
                        value={urbanDistrict}
                        onChange={(e) => {
                          setUrbanDistrict(e.target.value);
                          setSelectedMapDistrict(e.target.value);
                        }}
                        aria-label="Filter by district"
                        className={`rounded-xl border px-3.5 py-2.5 text-sm font-medium ${inputCls}`}
                      >
                        {allUrbanDistricts.map((d) => (
                          <option key={d} value={d}>
                            {d === 'All' ? 'All 26 districts' : d}
                          </option>
                        ))}
                      </select>
                      <select
                        value={urbanSort}
                        onChange={(e) => setUrbanSort(e.target.value)}
                        aria-label="Sort urban local bodies"
                        className={`rounded-xl border px-3.5 py-2.5 text-sm font-medium ${inputCls}`}
                      >
                        <option value="margin">Sort: Margin (High â†’ Low)</option>
                        <option value="wards">Sort: Wards (High â†’ Low)</option>
                        <option value="name">Sort: Name (A â†’ Z)</option>
                      </select>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {['All', 'Corporation', 'Municipality', 'Nagar Panchayat'].map((type) => (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setUrbanType(type)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                              urbanType === type
                                ? dark
                                  ? 'bg-slate-100 text-slate-950'
                                  : 'bg-gray-900 text-white'
                                : dark
                                  ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                          >
                            {type}
                          </button>
                        ))}

                        <span className={`mx-1 hidden sm:inline ${mutedText}`}>|</span>

                        {['All', 'Declared', 'Pending'].map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setUrbanStatus(st)}
                            className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                              urbanStatus === st
                                ? 'bg-blue-600 text-white'
                                : dark
                                  ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                          >
                            {st === 'All' ? 'All statuses' : st}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-2 text-xs">
                        {urbanPartyFilter !== 'All' && (
                          <button
                            type="button"
                            onClick={() => setUrbanPartyFilter('All')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 font-semibold"
                          >
                            Party: {urbanPartyFilter} <X className="w-3 h-3" />
                          </button>
                        )}
                        <span className={mutedText}>
                          Showing {Math.min(urbanVisibleCount, filteredUrbanBodies.length)} of{' '}
                          {filteredUrbanBodies.length} tracked ULBs
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 3-Column Card Grid */}
                  {filteredUrbanBodies.length === 0 ? (
                    <div className={`${cardCls} p-10 text-center`}>
                      <p className="font-bold text-base">No urban local bodies match your filters</p>
                      <button
                        type="button"
                        onClick={() => {
                          setUrbanSearch('');
                          setUrbanDistrict('All');
                          setUrbanType('All');
                          setUrbanStatus('All');
                          setUrbanPartyFilter('All');
                          setSelectedMapDistrict('All');
                        }}
                        className="mt-3 px-4 py-2 rounded-xl bg-gray-900 text-white dark:bg-slate-100 dark:text-slate-950 text-xs font-semibold"
                      >
                        Clear filters
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredUrbanBodies.slice(0, urbanVisibleCount).map((body) => {
                          const accent = PARTIES[body.winnerParty]?.color || '#6B7280';
                          return (
                            <article
                              key={body.id}
                              style={{ borderLeftColor: accent, borderLeftWidth: '4px' }}
                              className={`${cardCls} p-4 flex flex-col justify-between gap-3 hover:shadow-md transition-shadow`}
                            >
                              <div>
                                <div className="flex items-start justify-between gap-2">
                                  <button
                                    type="button"
                                    onClick={() => navigateToBody(body.id)}
                                    className="text-left group focus:outline-none"
                                  >
                                    <h3 className="font-extrabold text-base group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                      {body.name}
                                    </h3>
                                    <p className={`text-xs ${mutedText}`}>
                                      {body.type} Â· {body.district}
                                    </p>
                                  </button>
                                </div>

                                <div className="mt-3 flex items-center justify-between gap-2">
                                  <span
                                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                      PARTIES[body.winnerParty]?.badge
                                    }`}
                                  >
                                    {body.status === 'Pending'
                                      ? `${body.winnerParty} Leading`
                                      : `${body.winnerParty} Won`}
                                  </span>
                                  <span className={`text-xs font-semibold ${mutedText}`}>
                                    {body.margin !== null ? (
                                      <>
                                        by{' '}
                                        <strong className={dark ? 'text-slate-100' : 'text-gray-900'}>
                                          {formatIndianNumber(body.margin)}
                                        </strong>
                                      </>
                                    ) : (
                                      <span className={mutedText}>
                                        {body.phase || 'Official wards'}
                                      </span>
                                    )}
                                  </span>
                                </div>

                                <p className={`text-xs mt-1.5 ${mutedText} truncate`}>
                                  {body.role}: <strong className={dark ? 'text-slate-200' : 'text-gray-800'}>{body.winnerName || body.winnerParty}</strong>
                                  {body.turnoutPct ? ` Â· ${body.turnoutPct}% turnout` : ''}
                                </p>
                              </div>

                              <div className="space-y-2 pt-2 border-t border-gray-100 dark:border-slate-800">
                                <StackedPartyBar
                                  total={body.totalWards}
                                  height="h-2.5"
                                  segments={Object.entries(body.wards).map(([party, value]) => ({
                                    party,
                                    value,
                                  }))}
                                />
                                <div className="flex items-center justify-between text-xs">
                                  <span className={mutedText}>
                                    {body.declaredWards}/{body.totalWards} wards
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => navigateToBody(body.id)}
                                    className="font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-0.5"
                                  >
                                    Ward details <ChevronRight className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            </article>
                          );
                        })}
                      </div>

                      {urbanVisibleCount < filteredUrbanBodies.length && (
                        <div className="text-center pt-2">
                          <button
                            type="button"
                            onClick={() => setUrbanVisibleCount((c) => c + 12)}
                            className={`px-5 py-2.5 rounded-xl border text-sm font-bold transition-colors ${
                              dark
                                ? 'border-slate-700 bg-slate-900 hover:bg-slate-800'
                                : 'border-gray-300 bg-white hover:bg-gray-50'
                            }`}
                          >
                            Show more ({filteredUrbanBodies.length - urbanVisibleCount} remaining)
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </section>
              </div>
            )}

            {/* ================= TAB 2: RESULTS 2026 (#home) ================= */}
            {activeTab === 'home' && (
              <div className="space-y-6">
                {/* Dark Gradient Hero Banner */}
                <section className="rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white p-6 sm:p-8 shadow-lg">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                    <div className="lg:col-span-7 space-y-4">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-slate-200">
                        <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                        Andhra Pradesh Local Body Elections 2026
                      </div>
                      <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                        Results{' '}
                        <span className="bg-gradient-to-r from-rose-400 to-amber-300 bg-clip-text text-transparent">
                          live
                        </span>{' '}
                        scoreboard
                      </h1>
                      <p className="text-sm text-slate-300 max-w-xl">
                        Track ZPTC, MPTC, Municipal Corporations, Municipalities, and Nagar Panchayats across all 26 Andhra Pradesh districts.
                      </p>

                      {/* Global Search */}
                      <div className="relative max-w-lg">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={homeSearch}
                          onChange={(e) => setHomeSearch(e.target.value)}
                          placeholder="Search your mandal, municipality, or district..."
                          className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white/10 border border-white/20 text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"
                        />
                        {homeSearchMatches.length > 0 && (
                          <div className="absolute left-0 right-0 mt-2 rounded-2xl bg-slate-900 border border-slate-700 shadow-xl overflow-hidden z-20">
                            {homeSearchMatches.map((m) => (
                              <button
                                key={`${m.kind}-${m.id}`}
                                type="button"
                                onClick={() => {
                                  if (m.kind === 'Municipal') {
                                    navigateToBody(m.id);
                                  } else {
                                    setRuralSearch(m.title.replace(' Mandal', ''));
                                    navigateToTab('rural');
                                  }
                                  setHomeSearch('');
                                }}
                                className="w-full px-4 py-2.5 text-left hover:bg-slate-800 flex items-center justify-between gap-2 text-sm border-b border-slate-800 last:border-b-0"
                              >
                                <div>
                                  <div className="font-semibold text-white">{m.title}</div>
                                  <div className="text-xs text-slate-400">
                                    {m.kind} Â· {m.sub}
                                  </div>
                                </div>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                    PARTIES[m.party]?.badge
                                  }`}
                                >
                                  {m.party}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3">
                      <ProgressRing
                        label="ZPTC"
                        declared={liveZptcDeclared}
                        total={BASE_RURAL_SUMMARY.zptc.total}
                        pct={(liveZptcDeclared / BASE_RURAL_SUMMARY.zptc.total) * 100}
                        color="#FACC15"
                      />
                      <ProgressRing
                        label="MPTC"
                        declared={BASE_RURAL_SUMMARY.mptc.declared}
                        total={BASE_RURAL_SUMMARY.mptc.total}
                        pct={(BASE_RURAL_SUMMARY.mptc.declared / BASE_RURAL_SUMMARY.mptc.total) * 100}
                        color="#38BDF8"
                      />
                    </div>
                  </div>
                </section>

                {/* Parishad Scoreboard (Side-by-Side ZPTC & MPTC) */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {[
                    { title: 'ZPTC Scoreboard', data: BASE_RURAL_SUMMARY.zptc },
                    { title: 'MPTC Scoreboard', data: BASE_RURAL_SUMMARY.mptc },
                  ].map((panel) => {
                    const kutami = getKutamiRow(panel.data.rows);
                    return (
                      <section key={panel.title} className={`${cardCls} p-5`}>
                        <div className="flex items-center justify-between mb-4">
                          <h2 className="text-lg font-extrabold">{panel.title}</h2>
                          <button
                            type="button"
                            onClick={() => navigateToTab('rural')}
                            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                          >
                            Explore mandals â†’
                          </button>
                        </div>

                        <div className="grid grid-cols-3 gap-2.5 mb-4">
                          <div className={`${subtleBg} rounded-xl p-3`}>
                            <div className={`text-[11px] uppercase font-semibold ${mutedText}`}>
                              Unopposed
                            </div>
                            <div className="text-lg font-extrabold mt-0.5 tabular-nums">
                              {formatIndianNumber(panel.data.unopposed)}
                            </div>
                          </div>
                          <div className={`${subtleBg} rounded-xl p-3`}>
                            <div className={`text-[11px] uppercase font-semibold ${mutedText}`}>
                              Counting
                            </div>
                            <div className="text-lg font-extrabold mt-0.5 tabular-nums">
                              {formatIndianNumber(panel.data.counting)}
                            </div>
                          </div>
                          <div className={`${subtleBg} rounded-xl p-3`}>
                            <div className={`text-[11px] uppercase font-semibold ${mutedText}`}>
                              Declared
                            </div>
                            <div className="text-lg font-extrabold mt-0.5 tabular-nums">
                              {formatIndianNumber(panel.data.declared)}
                            </div>
                          </div>
                        </div>

                        <div className="overflow-x-auto">
                          <table className="w-full text-xs sm:text-sm text-left">
                            <thead
                              className={`text-[11px] uppercase ${mutedText} border-b border-gray-200 dark:border-slate-800`}
                            >
                              <tr>
                                <th className="py-2 font-semibold">Party</th>
                                <th className="py-2 font-semibold text-right">Unopposed</th>
                                <th className="py-2 font-semibold text-right">Won in counting</th>
                                <th className="py-2 font-semibold text-right">Total won</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                              {/* Kutami Alliance Summary Row */}
                              <tr className={dark ? 'bg-slate-800/60' : 'bg-gray-50'}>
                                <td className="py-2.5 pl-2 font-extrabold flex items-center gap-2">
                                  <span className="w-2.5 h-2.5 rounded-full bg-gray-900 dark:bg-slate-100" />
                                  {kutami.party}
                                </td>
                                <td className="py-2.5 text-right font-mono font-bold tabular-nums">
                                  {formatIndianNumber(kutami.unopposed)}
                                </td>
                                <td className="py-2.5 text-right font-mono font-bold tabular-nums">
                                  {formatIndianNumber(kutami.countingWon)}
                                </td>
                                <td className="py-2.5 pr-2 text-right font-mono font-extrabold tabular-nums">
                                  {formatIndianNumber(kutami.total)}
                                </td>
                              </tr>
                              {panel.data.rows.map((r) => (
                                <tr key={r.party}>
                                  <td className="py-2.5 font-semibold flex items-center gap-2">
                                    <span
                                      className="w-2.5 h-2.5 rounded-full"
                                      style={{ backgroundColor: PARTIES[r.party]?.color }}
                                    />
                                    {r.party}
                                  </td>
                                  <td className="py-2.5 text-right font-mono tabular-nums">
                                    {formatIndianNumber(r.unopposed)}
                                  </td>
                                  <td className="py-2.5 text-right font-mono tabular-nums">
                                    {formatIndianNumber(r.countingWon)}
                                  </td>
                                  <td className="py-2.5 text-right font-mono font-extrabold tabular-nums">
                                    {formatIndianNumber(r.total)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </section>
                    );
                  })}
                </div>

                {/* By District Interactive Map + Toggle */}
                <section className={`${cardCls} p-5 space-y-4`}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-extrabold">By district</h2>
                      <p className={`text-xs ${mutedText}`}>
                        Switch between Municipal and ZPTC district performance across Andhra Pradesh
                      </p>
                    </div>
                    <div
                      className={`inline-flex p-1 rounded-xl ${subtleBg} border ${
                        dark ? 'border-slate-700' : 'border-gray-200'
                      }`}
                    >
                      {['Municipal', 'ZPTC'].map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => {
                            setHomeDistrictMode(mode);
                            setHomeMapDistrict('All');
    setHomePartyFilter('All');
                          }}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                            homeDistrictMode === mode
                              ? 'bg-gray-900 text-white dark:bg-slate-100 dark:text-slate-950'
                              : mutedText
                          }`}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>

                  <AndhraPradeshMap
                    mode={homeDistrictMode === 'Municipal' ? 'urban' : 'zptc'}
                    urbanBodies={URBAN_BODIES}
                    zptcMandals={ZPTC_MANDALS}
                    dark={dark}
                    selectedDistrict={homeMapDistrict}
                    onSelectDistrict={setHomeMapDistrict}
                    activePartyFilter={homePartyFilter}
                    onTogglePartyFilter={setHomePartyFilter}
                    onSelectBody={navigateToBody}
                    onSelectMandal={(z) => {
                      setRuralDistrict(z.district);
                      setRuralSearch(z.mandal);
                      navigateToTab('rural');
                    }}
                    onFilterGridByDistrict={(dist) => {
                      if (homeDistrictMode === 'Municipal') {
                        setUrbanDistrict(dist);
                        setSelectedMapDistrict(dist);
                        navigateToTab('urban');
                      } else {
                        setRuralDistrict(dist);
                        setRuralMapDistrict(dist);
                        navigateToTab('rural');
                      }
                    }}
                  />
                </section>

                {/* Just Declared Live Feed */}
                <section className={`${cardCls} p-5`}>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-lg font-extrabold flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                      Just declared
                    </h2>
                    <button
                      type="button"
                      onClick={() => setCountingDemo((v) => !v)}
                      className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      {countingDemo ? 'Pause demo' : 'Run counting demo'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {justDeclaredFeed.slice(0, 8).map((item) => (
                      <div
                        key={item.id}
                        className={`${subtleBg} rounded-xl p-3 border ${
                          dark ? 'border-slate-800' : 'border-gray-100'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-xs sm:text-sm truncate">{item.title}</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex-shrink-0 ${
                              PARTIES[item.party]?.badge
                            }`}
                          >
                            {item.party}
                          </span>
                        </div>
                        <p className={`text-xs mt-1 ${mutedText}`}>{item.detail}</p>
                        <div className={`text-[10px] mt-1 ${mutedText}`}>{item.time}</div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* ================= TAB 3: MPTC / ZPTC (#rural) ================= */}
            {activeTab === 'rural' && (
              <div className="space-y-6">
                {/* Summary Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <section className={`${cardCls} p-5`}>
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h1 className="text-lg font-extrabold">ZPTC Seats</h1>
                        <p className={`text-xs ${mutedText}`}>
                          659 total ZPTC seats Â· 77 unanimous Â· 70.72% turnout
                        </p>
                      </div>
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                        {liveZptcDeclared}/659 declared
                      </span>
                    </div>
                    <StackedPartyBar
                      total={659}
                      height="h-3.5"
                      segments={BASE_RURAL_SUMMARY.zptc.rows.map((r) => ({
                        party: r.party,
                        value: r.total,
                      }))}
                    />
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mt-4">
                      {BASE_RURAL_SUMMARY.zptc.rows.slice(0, 5).map((r) => (
                        <div key={r.party} className={`${subtleBg} rounded-xl p-2 text-center`}>
                          <div className="text-[11px] font-semibold">{r.party}</div>
                          <div className="text-base font-extrabold tabular-nums">{r.total}</div>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className={`${cardCls} p-5`}>
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h2 className="text-lg font-extrabold">MPTC Seats</h2>
                        <p className={`text-xs ${mutedText}`}>
                          9,821 rural wards Â· 2,051 unanimous Â· 70.72% turnout
                        </p>
                      </div>
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400">
                        {formatIndianNumber(BASE_RURAL_SUMMARY.mptc.declared)}/9,821 declared
                      </span>
                    </div>
                    <StackedPartyBar
                      total={9821}
                      height="h-3.5"
                      segments={BASE_RURAL_SUMMARY.mptc.rows.map((r) => ({
                        party: r.party,
                        value: r.total,
                      }))}
                    />
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mt-4">
                      {BASE_RURAL_SUMMARY.mptc.rows.slice(0, 5).map((r) => (
                        <div key={r.party} className={`${subtleBg} rounded-xl p-2 text-center`}>
                          <div className="text-[11px] font-semibold">{r.party}</div>
                          <div className="text-base font-extrabold tabular-nums">
                            {formatIndianNumber(r.total)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>

                {/* Interactive ZPTC Map */}
                <section className={`${cardCls} p-5`}>
                  <AndhraPradeshMap
                    mode="zptc"
                    zptcMandals={ZPTC_MANDALS}
                    dark={dark}
                    selectedDistrict={ruralMapDistrict}
                    onSelectDistrict={(dist) => {
                      setRuralMapDistrict(dist);
                      setRuralDistrict(dist);
                      setRuralConstituency('All');
                    }}
                    activePartyFilter={ruralPartyFilter}
                    onTogglePartyFilter={setRuralPartyFilter}
                    onSelectMandal={(z) => setRuralSearch(z.mandal)}
                    onFilterGridByDistrict={(dist) => {
                      setRuralDistrict(dist);
                      setRuralConstituency('All');
                    }}
                  />
                </section>

                {/* Filters */}
                <section className={`${cardCls} p-4 space-y-3`}>
                  <div className="flex flex-col md:flex-row gap-3">
                    <div className="relative flex-1">
                      <Search
                        className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${mutedText}`}
                      />
                      <input
                        type="text"
                        value={ruralSearch}
                        onChange={(e) => setRuralSearch(e.target.value)}
                        placeholder="Search mandal, constituency, or district..."
                        className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputCls}`}
                      />
                    </div>
                    <select
                      value={ruralDistrict}
                      onChange={(e) => {
                        setRuralDistrict(e.target.value);
                        setRuralMapDistrict(e.target.value);
                        setRuralConstituency('All');
                      }}
                      aria-label="Filter ZPTC by district"
                      className={`rounded-xl border px-3.5 py-2.5 text-sm font-medium ${inputCls}`}
                    >
                      {allRuralDistricts.map((d) => (
                        <option key={d} value={d}>
                          {d === 'All' ? 'All 26 districts' : d}
                        </option>
                      ))}
                    </select>
                    <select
                      value={ruralConstituency}
                      onChange={(e) => setRuralConstituency(e.target.value)}
                      aria-label="Filter ZPTC by Assembly constituency"
                      className={`rounded-xl border px-3.5 py-2.5 text-sm font-medium ${inputCls}`}
                    >
                      {ruralConstituencies.map((c) => (
                        <option key={c} value={c}>
                          {c === 'All' ? 'All constituencies' : `${c} AC`}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {['All', 'Won', 'Unopposed', 'Not started'].map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setRuralStatus(status)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                            ruralStatus === status
                              ? dark
                                ? 'bg-slate-100 text-slate-950'
                                : 'bg-gray-900 text-white'
                              : dark
                                ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          {status} ({ruralStatusCounts[status] ?? 0})
                        </button>
                      ))}
                    </div>

                    <span className={`text-xs ${mutedText}`}>
                      Showing {filteredRuralMandals.length} mandals
                    </span>
                  </div>
                </section>

                {/* ZPTC 3-Column Grid */}
                {filteredRuralMandals.length === 0 ? (
                  <div className={`${cardCls} p-10 text-center`}>
                    <p className="font-bold text-base">No mandals match your filters</p>
                    <button
                      type="button"
                      onClick={() => {
                        setRuralSearch('');
                        setRuralDistrict('All');
                        setRuralConstituency('All');
                        setRuralStatus('All');
                        setRuralMapDistrict('All');
                        setRuralPartyFilter('All');
                      }}
                      className="mt-3 px-4 py-2 rounded-xl bg-gray-900 text-white dark:bg-slate-100 dark:text-slate-950 text-xs font-semibold"
                    >
                      Clear filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredRuralMandals.map((z) => {
                      const accent = PARTIES[z.party]?.color || '#94A3B8';
                      return (
                        <article
                          key={z.id}
                          style={{ borderLeftColor: accent, borderLeftWidth: '4px' }}
                          className={`${cardCls} p-4 flex flex-col justify-between gap-3`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="font-extrabold text-base">{z.mandal}</h3>
                              <p className={`text-xs ${mutedText}`}>
                                {z.constituency} AC Â· {z.district}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-xs">
                            <span
                              className={`px-2.5 py-0.5 rounded-full font-bold ${
                                PARTIES[z.party]?.badge
                              }`}
                            >
                              {z.status === 'Not started'
                                ? 'Polling postponed'
                                : `${z.party} Â· ${z.status}`}
                            </span>
                            <span className={mutedText}>
                              {z.margin > 0
                                ? `Margin: ${formatIndianNumber(z.margin)}`
                                : z.status}
                            </span>
                          </div>

                          <div className="pt-2 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between text-xs">
                            <span className={mutedText}>MPTC wards won</span>
                            <span className="font-bold tabular-nums">
                              {z.mptcWon} / {z.mptcTotal}
                            </span>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ================= TAB 4: PAST RESULTS (#past) ================= */}
            {activeTab === 'past' && (
              <div className="space-y-6">
                {/* Segmented Controls Bar */}
                <section
                  className={`${cardCls} p-4 flex flex-wrap items-center justify-between gap-3`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Chamber */}
                    <div
                      className={`inline-flex p-1 rounded-xl ${subtleBg} border ${
                        dark ? 'border-slate-700' : 'border-gray-200'
                      }`}
                    >
                      {[
                        { id: 'assembly', label: 'Assembly Â· 175' },
                        { id: 'loksabha', label: 'Lok Sabha Â· 25' },
                      ].map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setPastChamber(c.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                            pastChamber === c.id
                              ? 'bg-gray-900 text-white dark:bg-slate-100 dark:text-slate-950'
                              : mutedText
                          }`}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>

                    {/* Grouping */}
                    <div
                      className={`inline-flex p-1 rounded-xl ${subtleBg} border ${
                        dark ? 'border-slate-700' : 'border-gray-200'
                      }`}
                    >
                      {[
                        { id: 'alliances', label: 'Alliances' },
                        { id: 'parties', label: 'Parties' },
                      ].map((g) => (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => setPastGrouping(g.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                            pastGrouping === g.id
                              ? 'bg-gray-900 text-white dark:bg-slate-100 dark:text-slate-950'
                              : mutedText
                          }`}
                        >
                          {g.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Year */}
                  <div
                    className={`inline-flex p-1 rounded-xl ${subtleBg} border ${
                      dark ? 'border-slate-700' : 'border-gray-200'
                    }`}
                  >
                    {[2014, 2019, 2024].map((yr) => (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => setPastYear(yr)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                          pastYear === yr ? 'bg-blue-600 text-white' : mutedText
                        }`}
                      >
                        {yr}
                      </button>
                    ))}
                  </div>
                </section>

                {/* Hero Card with Hemicycle Chart */}
                <section className={`${cardCls} p-6`}>
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                    <div className="lg:col-span-6 space-y-4">
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                          Andhra Pradesh {PAST_RESULTS[pastChamber].label} Â· {pastYear} Â· Official ECI
                        </span>
                        <h1 className="text-2xl font-extrabold mt-1">{pastDataset.headline}</h1>
                        <p className={`text-xs mt-1 ${mutedText}`}>
                          {PAST_RESULTS[pastChamber].majorityMark} seats needed for majority Â· Voter
                          turnout {pastDataset.turnout} ({pastDataset.totalVotes} votes)
                        </p>
                      </div>

                      <div className="space-y-2.5">
                        {pastRows.map((row) => (
                          <div
                            key={row.name}
                            className={`${subtleBg} rounded-xl p-3 flex items-center justify-between gap-3 border ${
                              dark ? 'border-slate-800' : 'border-gray-100'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className="w-3 h-3 rounded-full flex-shrink-0"
                                style={{ backgroundColor: row.color }}
                              />
                              <div className="truncate">
                                <div className="font-bold text-sm">{row.name}</div>
                                {row.sub && (
                                  <div className={`text-[11px] truncate ${mutedText}`}>
                                    {row.sub}
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-4 flex-shrink-0">
                              <div className="text-right">
                                <div className="text-xs font-semibold tabular-nums">
                                  {row.voteShare}%
                                </div>
                                <div className={`text-[10px] ${mutedText}`}>Vote share</div>
                              </div>
                              <div className="text-right min-w-[54px]">
                                <div className="text-lg font-extrabold tabular-nums">
                                  {row.seats}
                                </div>
                                {row.swing !== 0 && (
                                  <div
                                    className={`text-[11px] font-bold inline-flex items-center gap-0.5 ${
                                      row.swing > 0
                                        ? 'text-emerald-600 dark:text-emerald-400'
                                        : 'text-rose-600 dark:text-rose-400'
                                    }`}
                                  >
                                    {row.swing > 0 ? 'â–²' : 'â–¼'} {Math.abs(row.swing)}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="lg:col-span-6">
                      <HemicycleChart
                        items={pastRows}
                        totalSeats={PAST_RESULTS[pastChamber].totalSeats}
                        dark={dark}
                      />
                    </div>
                  </div>
                </section>

                {/* Seat Flip Flow & Seat Tally Bar Chart */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <section className={`${cardCls} p-5`}>
                    <h2 className="text-base font-extrabold mb-1">How seats changed hands</h2>
                    <p className={`text-xs mb-4 ${mutedText}`}>
                      Comparison against the previous {PAST_RESULTS[pastChamber].label} election cycle
                    </p>
                    <div className="space-y-3">
                      {pastDataset.flips.map((f) => (
                        <div key={f.label} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs font-semibold">
                            <span>{f.label}</span>
                            <span className="font-extrabold tabular-nums">{f.seats} seats</span>
                          </div>
                          <div className="w-full h-3 rounded-full bg-gray-200 dark:bg-slate-800 overflow-hidden">
                            <div
                              style={{
                                width: `${
                                  (f.seats / PAST_RESULTS[pastChamber].totalSeats) * 100
                                }%`,
                                background: `linear-gradient(90deg, ${f.fromColor}, ${f.toColor})`,
                              }}
                              className="h-full rounded-full"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className={`${cardCls} p-5`}>
                    <h2 className="text-base font-extrabold mb-1">
                      Seat Tally Breakdown ({pastYear})
                    </h2>
                    <p className={`text-xs mb-4 ${mutedText}`}>
                      {pastGrouping === 'alliances' ? 'By alliance bloc' : 'By individual party'}
                    </p>
                    <div className="relative h-60">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={pastRows}
                          margin={{ top: 8, right: 16, left: -12, bottom: 4 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke={dark ? '#334155' : '#E5E7EB'}
                          />
                          <XAxis
                            dataKey="name"
                            tick={{ fontSize: 12, fill: dark ? '#CBD5E1' : '#374151' }}
                          />
                          <YAxis
                            tick={{ fontSize: 12, fill: dark ? '#CBD5E1' : '#374151' }}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: dark ? '#0F172A' : '#FFFFFF',
                              borderColor: dark ? '#334155' : '#E5E7EB',
                              borderRadius: '12px',
                              fontSize: '12px',
                            }}
                          />
                          <Bar dataKey="seats" radius={[8, 8, 0, 0]}>
                            {pastRows.map((entry) => (
                              <Cell key={entry.name} fill={entry.color} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </section>
                </div>

                {/* Regional Seats & Margin Distribution (Matching Reference Analytics) */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <section className={`${cardCls} p-5`}>
                    <h2 className="text-base font-extrabold mb-1">Seats by region ({pastYear})</h2>
                    <p className={`text-xs mb-4 ${mutedText}`}>
                      Party-wise seat distribution across Andhra Pradesh regional belts
                    </p>
                    <div className="relative h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={pastDataset.districtSeats}
                          layout="vertical"
                          margin={{ top: 4, right: 16, left: 24, bottom: 4 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke={dark ? '#334155' : '#E5E7EB'}
                          />
                          <XAxis
                            type="number"
                            tick={{ fontSize: 11, fill: dark ? '#CBD5E1' : '#374151' }}
                          />
                          <YAxis
                            type="category"
                            dataKey="district"
                            width={130}
                            tick={{ fontSize: 11, fill: dark ? '#CBD5E1' : '#374151' }}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: dark ? '#0F172A' : '#FFFFFF',
                              borderColor: dark ? '#334155' : '#E5E7EB',
                              borderRadius: '12px',
                              fontSize: '12px',
                            }}
                          />
                          <Legend wrapperStyle={{ fontSize: '11px' }} />
                          <Bar dataKey="TDP" stackId="a" fill={PARTIES.TDP.color} />
                          <Bar dataKey="Janasena" stackId="a" fill={PARTIES.Janasena.color} />
                          <Bar dataKey="BJP" stackId="a" fill={PARTIES.BJP.color} />
                          <Bar dataKey="YSRCP" stackId="a" fill={PARTIES.YSRCP.color} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </section>

                  <section className={`${cardCls} p-5`}>
                    <h2 className="text-base font-extrabold mb-1">
                      How big were the wins? ({pastYear})
                    </h2>
                    <p className={`text-xs mb-4 ${mutedText}`}>
                      Distribution of winning vote margins across all{' '}
                      {PAST_RESULTS[pastChamber].totalSeats} constituencies
                    </p>
                    <div className="relative h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={pastDataset.marginBuckets}
                          margin={{ top: 8, right: 16, left: -12, bottom: 4 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke={dark ? '#334155' : '#E5E7EB'}
                          />
                          <XAxis
                            dataKey="range"
                            tick={{ fontSize: 12, fill: dark ? '#CBD5E1' : '#374151' }}
                          />
                          <YAxis
                            tick={{ fontSize: 12, fill: dark ? '#CBD5E1' : '#374151' }}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: dark ? '#0F172A' : '#FFFFFF',
                              borderColor: dark ? '#334155' : '#E5E7EB',
                              borderRadius: '12px',
                              fontSize: '12px',
                            }}
                          />
                          <Bar dataKey="count" name="Seats" fill="#2563EB" radius={[8, 8, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </section>
                </div>
              </div>
            )}
            {/* ================= TAB 5: ESCALATIONS (#escalations) ================= */}
            {activeTab === 'escalations' && <EscalationIntelligence dark={dark} />}
          </>
        )}
      </main>

      {/* Footer with Counting Demo, Reset, Admin Page */}
      <footer
        className={`mt-12 border-t ${
          dark ? 'border-slate-800 bg-slate-900/60' : 'border-gray-200 bg-white'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className={`text-xs space-y-1 ${mutedText}`}>
            <p>
              <strong>Results source:</strong> State Election Commission, Andhra Pradesh &amp;
              Election Commission of India. Official declarations are final.
            </p>
            <p>
              This election results dashboard is published by Showtime Consulting and is not affiliated with
              any political party.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setCountingDemo((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
                countingDemo
                  ? 'bg-rose-600 text-white border-rose-600'
                  : dark
                    ? 'border-slate-700 bg-slate-800 hover:bg-slate-700'
                    : 'border-gray-200 bg-gray-50 hover:bg-gray-100'
              }`}
            >
              {countingDemo ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              Counting demo: {countingDemo ? 'ON' : 'OFF'}
            </button>

            <button
              type="button"
              onClick={handleResetAll}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
                dark
                  ? 'border-slate-700 bg-slate-800 hover:bg-slate-700'
                  : 'border-gray-200 bg-gray-50 hover:bg-gray-100'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>

            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
                dark
                  ? 'border-slate-700 bg-slate-800 hover:bg-slate-700'
                  : 'border-gray-200 bg-gray-50 hover:bg-gray-100'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin page
            </button>
          </div>
        </div>
      </footer>

      {/* Floating Share Pill Button (matching reference) */}
      <button
        type="button"
        onClick={handleShareLink}
        aria-label="Share current view link"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-gray-900 text-white dark:bg-slate-100 dark:text-slate-950 text-xs font-bold shadow-lg hover:scale-105 transition-transform"
      >
        <Share2 className="w-3.5 h-3.5" />
        Share
      </button>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-16 right-5 z-50 px-4 py-2.5 rounded-xl bg-gray-900 text-white text-xs font-semibold shadow-xl flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* Admin Setup Modal */}
      {adminOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`${cardCls} w-full max-w-md p-6 relative`}>
            <button
              type="button"
              onClick={() => {
                setAdminOpen(false);
                setAdminMessage('');
              }}
              aria-label="Close admin modal"
              className={`absolute top-4 right-4 p-1.5 rounded-lg ${mutedText} hover:bg-gray-100 dark:hover:bg-slate-800`}
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <h2 className="text-lg font-extrabold">Admin Owner Setup</h2>
            </div>
            <p className={`text-xs mb-4 ${mutedText}`}>
              Configure the initial results-entry administrator account for your Vercel deployment.
            </p>

            <form onSubmit={handleAdminSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Setup code</label>
                <input
                  type="text"
                  value={adminForm.setupCode}
                  onChange={(e) => setAdminForm({ ...adminForm, setupCode: e.target.value })}
                  placeholder="Enter one-time setup code"
                  className={`w-full px-3.5 py-2 rounded-xl border text-sm ${inputCls}`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Your name</label>
                <input
                  type="text"
                  value={adminForm.name}
                  onChange={(e) => setAdminForm({ ...adminForm, name: e.target.value })}
                  placeholder="Full name"
                  className={`w-full px-3.5 py-2 rounded-xl border text-sm ${inputCls}`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">10-digit phone</label>
                <input
                  type="tel"
                  value={adminForm.phone}
                  onChange={(e) => setAdminForm({ ...adminForm, phone: e.target.value })}
                  placeholder="9876543210"
                  className={`w-full px-3.5 py-2 rounded-xl border text-sm ${inputCls}`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">PIN (6â€“8 digits)</label>
                <input
                  type="password"
                  value={adminForm.pin}
                  onChange={(e) => setAdminForm({ ...adminForm, pin: e.target.value })}
                  placeholder="â€¢â€¢â€¢â€¢â€¢â€¢"
                  className={`w-full px-3.5 py-2 rounded-xl border text-sm ${inputCls}`}
                />
              </div>

              {adminMessage && (
                <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                  {adminMessage}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-gray-900 text-white dark:bg-slate-100 dark:text-slate-950 text-sm font-bold hover:opacity-95 transition-opacity"
              >
                Create owner
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

