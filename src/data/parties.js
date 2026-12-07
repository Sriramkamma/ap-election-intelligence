// Party styling, alliance metadata, and Indian locale number formatting

export const PARTIES = {
  Kutami: {
    name: 'Kutami',
    short: 'Kutami',
    color: '#111827',
    bgLight: 'bg-gray-900',
    textLight: 'text-white',
    badge: 'bg-gray-900 text-white dark:bg-slate-100 dark:text-slate-950',
  },
  TDP: {
    name: 'TDP',
    short: 'TDP',
    color: '#EAB308',
    bgLight: 'bg-yellow-400',
    textLight: 'text-gray-950',
    badge: 'bg-yellow-400 text-gray-950',
  },
  Janasena: {
    name: 'Janasena',
    short: 'JSP',
    color: '#DC2626',
    bgLight: 'bg-red-600',
    textLight: 'text-white',
    badge: 'bg-red-600 text-white',
  },
  BJP: {
    name: 'BJP',
    short: 'BJP',
    color: '#F97316',
    bgLight: 'bg-orange-500',
    textLight: 'text-white',
    badge: 'bg-orange-500 text-white',
  },
  YSRCP: {
    name: 'YSRCP',
    short: 'YSRCP',
    color: '#1D4ED8',
    bgLight: 'bg-blue-700',
    textLight: 'text-white',
    badge: 'bg-blue-700 text-white',
  },
  Independent: {
    name: 'Independent',
    short: 'IND',
    color: '#6B7280',
    bgLight: 'bg-gray-500',
    textLight: 'text-white',
    badge: 'bg-gray-500 text-white',
  },
  Congress: {
    name: 'Congress',
    short: 'INC',
    color: '#16A34A',
    bgLight: 'bg-green-600',
    textLight: 'text-white',
    badge: 'bg-green-600 text-white',
  },
  Left: {
    name: 'Left',
    short: 'Left',
    color: '#7F1D1D',
    bgLight: 'bg-red-900',
    textLight: 'text-white',
    badge: 'bg-red-900 text-white',
  },
  Others: {
    name: 'Others',
    short: 'OTH',
    color: '#94A3B8',
    bgLight: 'bg-slate-400',
    textLight: 'text-white',
    badge: 'bg-slate-400 text-white',
  },
  Pending: {
    name: 'Pending',
    short: 'PND',
    color: '#94A3B8',
    bgLight: 'bg-slate-300',
    textLight: 'text-slate-900',
    badge: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200',
  },
};

export const KUTAMI_PARTIES = ['TDP', 'Janasena', 'BJP'];

export const PARTY_ORDER = ['TDP', 'Janasena', 'BJP', 'YSRCP', 'Independent', 'Congress', 'Left', 'Others'];

export function formatIndianNumber(num) {
  if (num === null || num === undefined || Number.isNaN(Number(num))) return '—';
  return Number(num).toLocaleString('en-IN');
}
