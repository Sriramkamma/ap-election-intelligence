import React, { useMemo, useState } from 'react';

export default function HemicycleChart({ items, totalSeats, dark }) {
  const dots = useMemo(() => {
    const seats = [];
    items.forEach((item) => {
      for (let i = 0; i < item.seats; i++) {
        seats.push({ name: item.name, color: item.color });
      }
    });
    while (seats.length < totalSeats) {
      seats.push({ name: 'Unallocated', color: '#CBD5E1' });
    }

    const rows = totalSeats <= 30 ? 2 : 5;
    const minR = totalSeats <= 30 ? 78 : 66;
    const maxR = 142;
    const radii = Array.from({ length: rows }, (_, r) =>
      rows === 1 ? maxR : minR + ((maxR - minR) * r) / (rows - 1)
    );
    const totalRadiusWeight = radii.reduce((acc, r) => acc + r, 0);
    const countsPerRow = radii.map((r) => Math.round((r / totalRadiusWeight) * totalSeats));
    let diff = totalSeats - countsPerRow.reduce((a, b) => a + b, 0);
    let adjustIdx = rows - 1;
    while (diff !== 0) {
      countsPerRow[adjustIdx] += diff > 0 ? 1 : -1;
      diff += diff > 0 ? -1 : 1;
      adjustIdx = (adjustIdx - 1 + rows) % rows;
    }

    const coords = [];
    radii.forEach((radius, rowIdx) => {
      const n = countsPerRow[rowIdx];
      for (let j = 0; j < n; j++) {
        const angle = Math.PI - (n === 1 ? Math.PI / 2 : (j / (n - 1)) * Math.PI);
        coords.push({
          angle,
          x: 180 + radius * Math.cos(angle),
          y: 168 - radius * Math.sin(angle),
        });
      }
    });

    coords.sort((a, b) => b.angle - a.angle);
    return coords.map((pos, i) => ({
      ...pos,
      party: seats[i]?.name || 'Others',
      color: seats[i]?.color || '#CBD5E1',
      seatNo: i + 1,
    }));
  }, [items, totalSeats]);

  const [hovered, setHovered] = useState(null);

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 360 185"
        className="w-full max-w-md h-auto overflow-visible"
        role="img"
        aria-label="Seat distribution hemicycle chart"
      >
        <line
          x1="180"
          y1="14"
          x2="180"
          y2="170"
          stroke={dark ? '#475569' : '#CBD5E1'}
          strokeDasharray="4 4"
          strokeWidth="1.5"
        />
        {dots.map((d) => (
          <circle
            key={d.seatNo}
            cx={d.x}
            cy={d.y}
            r={totalSeats <= 30 ? 8.5 : 4.6}
            fill={d.color}
            opacity={hovered && hovered.party !== d.party ? 0.3 : 1}
            className="transition-opacity duration-150 cursor-pointer"
            onMouseEnter={() => setHovered(d)}
            onMouseLeave={() => setHovered(null)}
          />
        ))}
        <text
          x="180"
          y="156"
          textAnchor="middle"
          className={dark ? 'fill-slate-100' : 'fill-gray-900'}
          style={{ fontSize: '20px', fontWeight: 700 }}
        >
          {totalSeats}
        </text>
        <text
          x="180"
          y="174"
          textAnchor="middle"
          className={dark ? 'fill-slate-400' : 'fill-gray-500'}
          style={{ fontSize: '11px', fontWeight: 500 }}
        >
          {hovered ? `${hovered.party} · Seat #${hovered.seatNo}` : 'Hover any seat'}
        </text>
      </svg>
    </div>
  );
}
