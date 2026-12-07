import React from 'react';
import { PARTIES, formatIndianNumber } from '../data/parties';

export function ProgressRing({ label, declared, total, pct, color }) {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, pct));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl px-4 py-3">
      <div className="relative w-20 h-20 flex-shrink-0">
        <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
          <circle cx="40" cy="40" r={radius} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="7" />
          <circle
            cx="40"
            cy="40"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center text-white font-bold text-sm">
          {Math.round(clamped)}%
        </div>
      </div>
      <div>
        <div className="text-xs uppercase tracking-wider text-slate-300 font-semibold">{label}</div>
        <div className="text-lg font-bold text-white mt-0.5 tabular-nums">
          {formatIndianNumber(declared)}
          <span className="text-slate-400 text-xs font-normal"> / {formatIndianNumber(total)}</span>
        </div>
        <div className="text-[11px] text-emerald-300 font-medium">Declared</div>
      </div>
    </div>
  );
}

export function StackedPartyBar({ segments, total, height = 'h-3' }) {
  const safeTotal = total > 0 ? total : 1;
  return (
    <div className={`w-full ${height} rounded-full overflow-hidden flex bg-gray-200 dark:bg-slate-700`}>
      {segments
        .filter((s) => s.value > 0)
        .map((seg) => (
          <div
            key={seg.party}
            title={`${seg.party}: ${formatIndianNumber(seg.value)}`}
            style={{
              width: `${(seg.value / safeTotal) * 100}%`,
              backgroundColor: PARTIES[seg.party]?.color || '#94A3B8',
            }}
            className="h-full transition-all duration-300"
          />
        ))}
    </div>
  );
}

export function PartyPill({ party, label, size = 'sm' }) {
  const badge = PARTIES[party]?.badge || 'bg-slate-400 text-white';
  const sizeCls = size === 'xs' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-xs';
  return (
    <span className={`inline-flex items-center gap-1 rounded-full font-bold whitespace-nowrap ${sizeCls} ${badge}`}>
      {label || party}
    </span>
  );
}
