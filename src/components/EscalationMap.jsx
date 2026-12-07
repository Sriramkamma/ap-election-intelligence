import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Loader2,
  MapPin,
  Maximize2,
  Minus,
  Plus,
  RotateCcw,
} from 'lucide-react';
import {
  AP_CONSTITUENCY_GEO_SOURCES,
  AP_PCS,
  resolveGeoFeatureToAc,
} from '../data/constituenciesMeta';
import { FALLBACK_AP_DISTRICTS_GEOJSON } from '../data/apDistrictGeo';
import {
  computeGeoBounds,
  createProjector,
  geometryToSvgData,
} from '../utils/geoMap';

// Module-level cache for 175-AC GeoJSON
let cachedConstituencyGeo = null;
let cachedConstituencyLabel = '';

const SVG_W = 760;
const SVG_H = 640;

function getIntensityColor(count, maxCount, dark) {
  if (!count || count <= 0) return dark ? '#1E293B' : '#E2E8F0';
  const ratio = count / Math.max(1, maxCount);
  if (ratio >= 0.72) return '#991B1B'; // Crimson (Critical)
  if (ratio >= 0.48) return '#DC2626'; // Red (High)
  if (ratio >= 0.28) return '#EA580C'; // Orange (Elevated)
  if (ratio >= 0.12) return '#F59E0B'; // Amber (Moderate)
  return '#FDE047'; // Soft Yellow (Low)
}

export default function EscalationMap({
  mapMode = 'pc', // 'pc' | 'ac'
  onChangeMapMode,
  pcMap = {},
  acMap = {},
  selectedPc = 'All',
  selectedAc = 'All',
  onSelectPc,
  onSelectAc,
  dark = false,
}) {
  const [geoCollection, setGeoCollection] = useState(() => cachedConstituencyGeo);
  const [geoLabel, setGeoLabel] = useState(
    () => cachedConstituencyLabel || 'Loading 175 AC / 25 PC boundaries...'
  );
  const [loading, setLoading] = useState(!cachedConstituencyGeo);
  const [hoveredPc, setHoveredPc] = useState(null);
  const [hoveredAc, setHoveredAc] = useState(null);
  const [pointerPos, setPointerPos] = useState({ x: 0, y: 0 });

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const containerRef = useRef(null);

  // Fetch actual 175-AC GeoJSON boundaries (never substituting district or mandal polygons)
  useEffect(() => {
    if (cachedConstituencyGeo) return undefined;
    let cancelled = false;
    setLoading(true);

    async function loadConstituencies() {
      for (const src of AP_CONSTITUENCY_GEO_SOURCES) {
        try {
          const controller = new AbortController();
          const timer = window.setTimeout(() => controller.abort(), 14000);
          const res = await fetch(src.url, { signal: controller.signal });
          window.clearTimeout(timer);
          if (!res.ok) continue;
          const json = await res.json();
          if (json && Array.isArray(json.features) && json.features.length >= src.minFeatures) {
            if (!cancelled) {
              cachedConstituencyGeo = json;
              cachedConstituencyLabel = `${src.name} · ${json.features.length} ACs / 25 PCs`;
              setGeoCollection(json);
              setGeoLabel(cachedConstituencyLabel);
              setLoading(false);
            }
            return;
          }
        } catch {
          // Try next source
        }
      }
      if (!cancelled) {
        setGeoLabel('Offline PC/AC Spatial View (25 PCs · 175 ACs)');
        setLoading(false);
      }
    }

    loadConstituencies();
    return () => {
      cancelled = true;
    };
  }, []);

  // Project 175 AC polygons + compute exact 25 PC bounding boxes & centroids
  const { projectedAcs, pcGeometryMeta, fallbackOutline, projector } = useMemo(() => {
    const sourceForBounds = geoCollection || FALLBACK_AP_DISTRICTS_GEOJSON;
    const bounds = computeGeoBounds(sourceForBounds);
    const proj = createProjector(bounds, SVG_W, SVG_H, 26);

    const outlinePaths = FALLBACK_AP_DISTRICTS_GEOJSON.features.map((f, i) => ({
      key: `fb-${i}`,
      d: geometryToSvgData(f.geometry, proj.project, 0.5).d,
    }));

    if (!geoCollection?.features?.length) {
      return {
        projectedAcs: [],
        pcGeometryMeta: {},
        fallbackOutline: outlinePaths,
        projector: proj,
      };
    }

    const pcAgg = {};
    const acItems = geoCollection.features
      .map((f, idx) => {
        let sampleCoord = null;
        if (f.geometry?.type === 'Polygon' && f.geometry.coordinates?.[0]?.length) {
          const ring = f.geometry.coordinates[0];
          sampleCoord = ring[Math.floor(ring.length / 2)];
        } else if (f.geometry?.type === 'MultiPolygon' && f.geometry.coordinates?.[0]?.[0]?.length) {
          const ring = f.geometry.coordinates[0][0];
          sampleCoord = ring[Math.floor(ring.length / 2)];
        }

        const { ac, pc } = resolveGeoFeatureToAc(f.properties, sampleCoord);
        const { d, bbox, centroid } = geometryToSvgData(f.geometry, proj.project, 0.6);
        if (!d) return null;

        if (pc) {
          if (!pcAgg[pc]) {
            pcAgg[pc] = {
              minX: Infinity,
              minY: Infinity,
              maxX: -Infinity,
              maxY: -Infinity,
              cxSum: 0,
              cySum: 0,
              count: 0,
            };
          }
          const p = pcAgg[pc];
          if (bbox[0] < p.minX) p.minX = bbox[0];
          if (bbox[1] < p.minY) p.minY = bbox[1];
          if (bbox[2] > p.maxX) p.maxX = bbox[2];
          if (bbox[3] > p.maxY) p.maxY = bbox[3];
          p.cxSum += centroid[0];
          p.cySum += centroid[1];
          p.count += 1;
        }

        return {
          key: `${ac}-${idx}`,
          ac,
          pc: pc || 'Unmatched',
          d,
          bbox,
          centroid,
        };
      })
      .filter(Boolean);

    const pcMeta = {};
    Object.entries(pcAgg).forEach(([pc, v]) => {
      pcMeta[pc] = {
        bbox: [v.minX, v.minY, v.maxX, v.maxY],
        centroid: [v.cxSum / Math.max(1, v.count), v.cySum / Math.max(1, v.count)],
      };
    });

    return {
      projectedAcs: acItems,
      pcGeometryMeta: pcMeta,
      fallbackOutline: outlinePaths,
      projector: proj,
    };
  }, [geoCollection]);

  // Max intensity values for dynamic color scaling
  const maxPcCount = useMemo(
    () => Math.max(1, ...Object.values(pcMap).map((p) => p.total || 0)),
    [pcMap]
  );
  const maxAcCount = useMemo(
    () => Math.max(1, ...Object.values(acMap).map((a) => a.total || 0)),
    [acMap]
  );

  // Auto-zoom to selected AC or PC
  useEffect(() => {
    if (selectedAc && selectedAc !== 'All') {
      const feat = projectedAcs.find((a) => a.ac === selectedAc);
      if (feat) {
        const bw = Math.max(30, feat.bbox[2] - feat.bbox[0]);
        const bh = Math.max(30, feat.bbox[3] - feat.bbox[1]);
        const targetZoom = Math.min(4.8, Math.max(2.4, Math.min((SVG_W * 0.5) / bw, (SVG_H * 0.5) / bh)));
        setZoom(targetZoom);
        setPan({ x: SVG_W / 2 - feat.centroid[0], y: SVG_H / 2 - feat.centroid[1] });
        return;
      }
    }
    if (selectedPc && selectedPc !== 'All') {
      const meta = pcGeometryMeta[selectedPc];
      if (meta) {
        const bw = Math.max(50, meta.bbox[2] - meta.bbox[0]);
        const bh = Math.max(50, meta.bbox[3] - meta.bbox[1]);
        const targetZoom = Math.min(3.5, Math.max(1.85, Math.min((SVG_W * 0.58) / bw, (SVG_H * 0.58) / bh)));
        setZoom(targetZoom);
        setPan({ x: SVG_W / 2 - meta.centroid[0], y: SVG_H / 2 - meta.centroid[1] });
        return;
      }
    }
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [selectedPc, selectedAc, projectedAcs, pcGeometryMeta]);

  const viewBox = useMemo(() => {
    const vbW = SVG_W / zoom;
    const vbH = SVG_H / zoom;
    const cx = SVG_W / 2 - pan.x;
    const cy = SVG_H / 2 - pan.y;
    return `${(cx - vbW / 2).toFixed(1)} ${(cy - vbH / 2).toFixed(1)} ${vbW.toFixed(1)} ${vbH.toFixed(1)}`;
  }, [zoom, pan]);

  const handleZoomIn = () => setZoom((z) => Math.min(6, +(z * 1.35).toFixed(2)));
  const handleZoomOut = () => setZoom((z) => Math.max(1, +(z / 1.35).toFixed(2)));
  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    if (onSelectAc) onSelectAc('All');
    if (onSelectPc) onSelectPc('All');
  };

  const handleWheel = (e) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    if (e.deltaY < 0) handleZoomIn();
    else handleZoomOut();
  };

  const handlePointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
  };

  const handlePointerMove = (e) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setPointerPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    }
    if (!isDragging) return;
    const rect = containerRef.current?.getBoundingClientRect();
    const scaleFactor = rect ? SVG_W / Math.max(1, rect.width) / zoom : 1;
    setPan({
      x: dragStartRef.current.panX + (e.clientX - dragStartRef.current.x) * scaleFactor,
      y: dragStartRef.current.panY + (e.clientY - dragStartRef.current.y) * scaleFactor,
    });
  };

  const mutedText = dark ? 'text-slate-400' : 'text-gray-500';
  const subtleBg = dark ? 'bg-slate-800/70' : 'bg-gray-50';

  const activeHoverData =
    mapMode === 'ac' && hoveredAc
      ? { kind: 'ac', data: acMap[hoveredAc], name: hoveredAc }
      : hoveredPc
        ? { kind: 'pc', data: pcMap[hoveredPc], name: hoveredPc }
        : null;

  return (
    <div className="space-y-3">
      {/* Map Header & PC / AC Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold flex items-center gap-2">
            <MapPin className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            Andhra Pradesh Escalation Map · {mapMode === 'pc' ? '25 Parliamentary Constituencies' : '175 Assembly Constituencies'}
          </h2>
          <p className={`text-xs ${mutedText}`}>
            {mapMode === 'pc'
              ? 'Click any Parliamentary Constituency to zoom in and inspect its 7 Assembly Constituencies'
              : 'Click any Assembly Constituency to inspect its complete historical escalation records'}
          </p>
        </div>

        <div
          className={`inline-flex p-1 rounded-xl ${subtleBg} border ${
            dark ? 'border-slate-700' : 'border-gray-200'
          }`}
        >
          {[
            { id: 'pc', label: 'PC Mode · 25' },
            { id: 'ac', label: 'AC Mode · 175' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onChangeMapMode && onChangeMapMode(m.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                mapMode === m.id
                  ? 'bg-gray-900 text-white dark:bg-slate-100 dark:text-slate-950'
                  : mutedText
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Heatmap Intensity Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`font-semibold ${mutedText}`}>Escalation intensity:</span>
          {[
            { label: '0 (None)', color: dark ? '#1E293B' : '#E2E8F0' },
            { label: 'Low', color: '#FDE047' },
            { label: 'Moderate', color: '#F59E0B' },
            { label: 'Elevated', color: '#EA580C' },
            { label: 'High', color: '#DC2626' },
            { label: 'Critical', color: '#991B1B' },
          ].map((b) => (
            <span key={b.label} className="inline-flex items-center gap-1 font-medium">
              <span
                className="w-3 h-3 rounded-sm border border-black/15 inline-block"
                style={{ backgroundColor: b.color }}
              />
              <span className={mutedText}>{b.label}</span>
            </span>
          ))}
        </div>
        <span className={`text-[10px] ${mutedText}`}>
          Operational escalation load only (not electoral vulnerability)
        </span>
      </div>

      {/* Interactive SVG Container */}
      <div
        ref={containerRef}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={() => setIsDragging(false)}
        onPointerLeave={() => {
          setIsDragging(false);
          setHoveredPc(null);
          setHoveredAc(null);
        }}
        className={`relative rounded-2xl border overflow-hidden select-none touch-none h-[440px] sm:h-[520px] ${
          dark
            ? 'bg-[#0B1120] border-slate-800'
            : 'bg-gradient-to-br from-slate-50 via-white to-slate-100/80 border-gray-200'
        } ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      >
        {loading && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-900/90 text-white text-[11px] font-semibold shadow-md">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            Loading 175 AC / 25 PC boundaries...
          </div>
        )}

        {(selectedPc !== 'All' || selectedAc !== 'All') && (
          <button
            type="button"
            onClick={handleResetView}
            className={`absolute top-3 left-3 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold shadow-md border transition-colors ${
              dark
                ? 'bg-slate-900/95 border-slate-700 text-slate-100 hover:bg-slate-800'
                : 'bg-white/95 border-gray-200 text-gray-900 hover:bg-gray-50'
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Andhra Pradesh
          </button>
        )}

        <div className="absolute top-3 right-3 z-20 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={handleZoomIn}
            aria-label="Zoom in escalation map"
            className={`p-2 rounded-xl border shadow-sm transition-colors ${
              dark
                ? 'bg-slate-900/95 border-slate-700 text-slate-200 hover:bg-slate-800'
                : 'bg-white/95 border-gray-200 text-gray-800 hover:bg-gray-50'
            }`}
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            aria-label="Zoom out escalation map"
            className={`p-2 rounded-xl border shadow-sm transition-colors ${
              dark
                ? 'bg-slate-900/95 border-slate-700 text-slate-200 hover:bg-slate-800'
                : 'bg-white/95 border-gray-200 text-gray-800 hover:bg-gray-50'
            }`}
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleResetView}
            aria-label="Reset escalation map view"
            className={`p-2 rounded-xl border shadow-sm transition-colors ${
              dark
                ? 'bg-slate-900/95 border-slate-700 text-slate-200 hover:bg-slate-800'
                : 'bg-white/95 border-gray-200 text-gray-800 hover:bg-gray-50'
            }`}
          >
            {zoom > 1 ? <RotateCcw className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>

        <svg
          viewBox={viewBox}
          className="w-full h-full block pb-7"
          role="img"
          aria-label="Interactive Andhra Pradesh Election Escalation Map"
        >
          {projectedAcs.length > 0 ? (
            <>
              {/* Render all 175 actual AC polygons — shaded by PC in PC Mode or by AC in AC Mode */}
              <g>
                {projectedAcs.map((feat) => {
                  const pcStats = pcMap[feat.pc];
                  const acStats = acMap[feat.ac];
                  const count = mapMode === 'pc' ? pcStats?.total || 0 : acStats?.total || 0;
                  const maxVal = mapMode === 'pc' ? maxPcCount : maxAcCount;
                  const fill = getIntensityColor(count, maxVal, dark);

                  const isPcSelected = selectedPc !== 'All' && feat.pc === selectedPc;
                  const isAcSelected = selectedAc !== 'All' && feat.ac === selectedAc;
                  const isPcHovered = hoveredPc === feat.pc;
                  const isAcHovered = hoveredAc === feat.ac;

                  const dimmed =
                    (selectedAc !== 'All' && !isAcSelected) ||
                    (selectedAc === 'All' && selectedPc !== 'All' && !isPcSelected);

                  const strokeColor =
                    mapMode === 'ac'
                      ? isAcSelected || isAcHovered
                        ? '#FFFFFF'
                        : dark
                          ? '#0F172A'
                          : '#475569'
                      : isPcSelected || isPcHovered
                        ? '#FFFFFF'
                        : dark
                          ? 'rgba(15,23,42,0.35)'
                          : 'rgba(255,255,255,0.45)';

                  const strokeWidth =
                    mapMode === 'ac'
                      ? (isAcSelected ? 2.2 : isAcHovered ? 1.5 : 0.55) / Math.sqrt(zoom)
                      : (isPcSelected ? 1.1 : 0.35) / Math.sqrt(zoom);

                  return (
                    <path
                      key={feat.key}
                      d={feat.d}
                      fill={fill}
                      fillOpacity={dimmed ? 0.22 : isAcHovered || isPcHovered ? 1 : 0.88}
                      stroke={strokeColor}
                      strokeWidth={strokeWidth}
                      strokeLinejoin="round"
                      className="cursor-pointer transition-opacity duration-100"
                      onMouseEnter={() => {
                        setHoveredPc(feat.pc);
                        setHoveredAc(feat.ac);
                      }}
                      onMouseLeave={() => {
                        setHoveredPc(null);
                        setHoveredAc(null);
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (mapMode === 'pc') {
                          if (onSelectPc) onSelectPc(feat.pc);
                          if (onSelectAc) onSelectAc('All');
                        } else {
                          if (onSelectPc) onSelectPc(feat.pc);
                          if (onSelectAc) onSelectAc(feat.ac);
                        }
                      }}
                    />
                  );
                })}
              </g>

              {/* PC Labels & Counts in PC Mode */}
              {mapMode === 'pc' && (
                <g className="pointer-events-none">
                  {Object.entries(pcGeometryMeta).map(([pc, meta]) => {
                    const stats = pcMap[pc];
                    const isSelected = selectedPc === pc;
                    const dimmed = selectedPc !== 'All' && !isSelected;
                    const fontSize = Math.max(6.5, (isSelected ? 10.5 : 8.2) / Math.sqrt(zoom));

                    return (
                      <g key={`pc-lbl-${pc}`} opacity={dimmed ? 0.25 : 0.96}>
                        <text
                          x={meta.centroid[0]}
                          y={meta.centroid[1] - 3 / Math.sqrt(zoom)}
                          textAnchor="middle"
                          dominantBaseline="central"
                          style={{
                            fontSize: `${fontSize}px`,
                            fontWeight: 800,
                            paintOrder: 'stroke',
                            stroke: dark ? 'rgba(15,23,42,0.92)' : 'rgba(255,255,255,0.92)',
                            strokeWidth: `${2.4 / Math.sqrt(zoom)}px`,
                          }}
                          className={dark ? 'fill-slate-100' : 'fill-slate-900'}
                        >
                          {pc}
                        </text>
                        <text
                          x={meta.centroid[0]}
                          y={meta.centroid[1] + 8 / Math.sqrt(zoom)}
                          textAnchor="middle"
                          dominantBaseline="central"
                          style={{
                            fontSize: `${fontSize * 0.9}px`,
                            fontWeight: 700,
                            paintOrder: 'stroke',
                            stroke: dark ? 'rgba(15,23,42,0.9)' : 'rgba(255,255,255,0.9)',
                            strokeWidth: `${2 / Math.sqrt(zoom)}px`,
                          }}
                          className={dark ? 'fill-amber-300' : 'fill-rose-800'}
                        >
                          {stats?.total ?? 0}
                        </text>
                      </g>
                    );
                  })}
                </g>
              )}
            </>
          ) : (
            /* Offline spatial fallback: AP state silhouette + 25 clickable PC nodes at real WGS84 centroids */
            <>
              <g>
                {fallbackOutline.map((p) => (
                  <path
                    key={p.key}
                    d={p.d}
                    fill={dark ? '#1E293B' : '#F1F5F9'}
                    stroke={dark ? '#334155' : '#CBD5E1'}
                    strokeWidth={0.8}
                  />
                ))}
              </g>
              <g>
                {AP_PCS.map((p) => {
                  const [x, y] = projector.project(p.center);
                  const stats = pcMap[p.pc];
                  const fill = getIntensityColor(stats?.total || 0, maxPcCount, dark);
                  return (
                    <g
                      key={p.pc}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredPc(p.pc)}
                      onMouseLeave={() => setHoveredPc(null)}
                      onClick={() => {
                        if (onSelectPc) onSelectPc(p.pc);
                        if (onSelectAc) onSelectAc('All');
                      }}
                    >
                      <circle cx={x} cy={y} r={11} fill={fill} stroke="#FFFFFF" strokeWidth={1.8} />
                      <text
                        x={x}
                        y={y + 0.5}
                        textAnchor="middle"
                        dominantBaseline="central"
                        style={{ fontSize: '8px', fontWeight: 800 }}
                        className="fill-white pointer-events-none"
                      >
                        {stats?.total ?? 0}
                      </text>
                    </g>
                  );
                })}
              </g>
            </>
          )}
        </svg>

        {/* Rich Hover Tooltip */}
        {activeHoverData && activeHoverData.data && (
          <div
            className={`pointer-events-none absolute z-30 max-w-[250px] rounded-xl border px-3.5 py-2.5 shadow-xl text-xs ${
              dark
                ? 'bg-slate-900/95 border-slate-700 text-slate-100'
                : 'bg-white/95 border-gray-200 text-gray-900'
            }`}
            style={{
              left: Math.min(
                Math.max(12, pointerPos.x + 14),
                (containerRef.current?.clientWidth || 440) - 245
              ),
              top: Math.max(12, pointerPos.y - 20),
            }}
          >
            <div className="font-extrabold text-sm leading-tight">
              {activeHoverData.kind === 'pc' ? `${activeHoverData.name} PC` : `${activeHoverData.name} AC`}
            </div>
            <div className={`text-[11px] ${mutedText}`}>
              {activeHoverData.kind === 'ac'
                ? `${activeHoverData.data.pc} PC · ${activeHoverData.data.zone}`
                : `${activeHoverData.data.zone} · 7 Assembly Constituencies`}
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-2 font-bold">
              <span>Total Escalations</span>
              <span className="text-sm tabular-nums">{activeHoverData.data.total}</span>
            </div>
            <div className="mt-1 flex flex-wrap gap-1.5 text-[10px] font-bold">
              <span className="px-1.5 py-0.5 rounded bg-red-600/15 text-red-600 dark:text-red-400">
                High {activeHoverData.data.high}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300">
                Med {activeHoverData.data.medium}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-emerald-600/15 text-emerald-700 dark:text-emerald-400">
                Res {activeHoverData.data.resolved}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-purple-600/15 text-purple-700 dark:text-purple-300">
                Open {activeHoverData.data.unresolved}
              </span>
            </div>
            <div className={`mt-1 text-[10px] ${mutedText}`}>
              Operational Risk: <strong>{activeHoverData.data.riskLevel}</strong> ({activeHoverData.data.riskScore}/100) · Click to drill down
            </div>
          </div>
        )}

        {/* Bottom Attribution Bar */}
        <div
          className={`absolute bottom-2.5 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 text-[10px] pointer-events-none ${mutedText}`}
        >
          <span
            className={`px-2 py-0.5 rounded-md border ${
              dark ? 'bg-slate-900/90 border-slate-800' : 'bg-white/90 border-gray-200/80'
            }`}
          >
            Drag to pan · + / − or Ctrl + scroll to zoom
          </span>
          <span
            className={`px-2 py-0.5 rounded-md border ${
              dark ? 'bg-slate-900/90 border-slate-800' : 'bg-white/90 border-gray-200/80'
            }`}
          >
            {geoLabel}
          </span>
        </div>
      </div>
    </div>
  );
}
