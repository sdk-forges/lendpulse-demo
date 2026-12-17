import React, { useState } from 'react';
import { formatCurrency } from '../data/seedData.js';

export function Sparkline({ data = [], color = '#2563EB', height = 34, width = 88 }) {
  if (!data.length) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const points = data
    .map((val, i) => {
      const x = (i / Math.max(1, data.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - 8) - 4;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const areaPoints = `0,${height} ${points} ${width},${height}`;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <defs>
        <linearGradient id={`spark-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.24" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={areaPoints} fill={`url(#spark-${color.replace('#', '')})`} />
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

export function ProgressRing({ percent = 0, size = 76, stroke = 7, color = '#10B981' }) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 0.45s ease' }}
        />
      </svg>
      <div
        className="mono"
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: size > 70 ? '0.92rem' : '0.74rem',
          fontWeight: 700,
          color: '#0F172A',
        }}
      >
        {clamped}%
      </div>
    </div>
  );
}

export function CashFlowChart({ data = [] }) {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const viewWidth = 640;
  const viewHeight = 230;
  const padLeft = 46;
  const padRight = 14;
  const padTop = 18;
  const padBottom = 30;

  const plotW = viewWidth - padLeft - padRight;
  const plotH = viewHeight - padTop - padBottom;
  const maxVal = Math.max(...data.map((d) => d.principal + d.interest), 10000) * 1.12;
  const slotW = plotW / Math.max(1, data.length);
  const barW = Math.min(28, slotW * 0.56);

  const gridLevels = [0, 0.25, 0.5, 0.75, 1];
  const hoveredItem = hoveredIndex !== null ? data[hoveredIndex] : null;

  return (
    <div className="chart-wrap">
      {hoveredItem && (
        <div
          className="chart-tooltip"
          style={{
            left: `${((padLeft + hoveredIndex * slotW + slotW / 2) / viewWidth) * 100}%`,
            top: '26%',
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: 4 }}>{hoveredItem.month} 2026 Collections</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 8, height: 8, borderRadius: 3, background: '#2563EB', display: 'inline-block' }} />
            <span>Principal:</span>
            <strong className="mono">{formatCurrency(hoveredItem.principal)}</strong>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
            <span style={{ width: 8, height: 8, borderRadius: 3, background: '#10B981', display: 'inline-block' }} />
            <span>Interest:</span>
            <strong className="mono">{formatCurrency(hoveredItem.interest)}</strong>
          </div>
        </div>
      )}

      <svg
        viewBox={`0 0 ${viewWidth} ${viewHeight}`}
        style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
        role="img"
        aria-label="Monthly principal and interest collections bar chart"
      >
        {gridLevels.map((ratio) => {
          const y = padTop + plotH * (1 - ratio);
          const val = Math.round((maxVal * ratio) / 1000);
          return (
            <g key={ratio}>
              <line
                x1={padLeft}
                x2={viewWidth - padRight}
                y1={y}
                y2={y}
                stroke="#EEF2F6"
                strokeDasharray={ratio === 0 ? undefined : '4 4'}
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="10.5"
                fill="#94A3B8"
                fontFamily="JetBrains Mono, monospace"
              >
                ${val}k
              </text>
            </g>
          );
        })}

        {data.map((d, i) => {
          const xCenter = padLeft + i * slotW + slotW / 2;
          const x = xCenter - barW / 2;
          const principalH = (d.principal / maxVal) * plotH;
          const interestH = (d.interest / maxVal) * plotH;
          const principalY = padTop + plotH - principalH;
          const interestY = principalY - interestH;
          const isHovered = hoveredIndex === i;

          return (
            <g
              key={d.month}
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
              style={{ cursor: 'pointer' }}
            >
              <rect
                x={padLeft + i * slotW}
                y={padTop}
                width={slotW}
                height={plotH}
                fill={isHovered ? 'rgba(37, 99, 235, 0.05)' : 'transparent'}
                rx="8"
              />
              <rect
                x={x}
                y={principalY}
                width={barW}
                height={Math.max(2, principalH)}
                rx="4"
                fill={isHovered ? '#1D4ED8' : '#2563EB'}
                style={{ transition: 'fill 0.15s ease' }}
              />
              <rect
                x={x}
                y={interestY - 2}
                width={barW}
                height={Math.max(2, interestH)}
                rx="4"
                fill={isHovered ? '#059669' : '#10B981'}
                style={{ transition: 'fill 0.15s ease' }}
              />
              <text
                x={xCenter}
                y={viewHeight - 8}
                textAnchor="middle"
                fontSize="11"
                fontWeight={isHovered ? '700' : '500'}
                fill={isHovered ? '#0F172A' : '#64748B'}
              >
                {d.month}
              </text>
            </g>
          );
        })}
      </svg>

      <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 10, fontSize: '0.78rem', color: '#475569' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: 3, background: '#2563EB' }} />
          Principal Collected
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: 3, background: '#10B981' }} />
          Interest Earned
        </span>
      </div>
    </div>
  );
}

export function PortfolioDonutChart({ slices = [], total = 0 }) {
  const [activeId, setActiveId] = useState(null);
  const size = 178;
  const stroke = 24;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulative = 0;
  const activeSlice = slices.find((s) => s.id === activeId);

  return (
    <div className="donut-layout">
      <div style={{ position: 'relative', width: size, height: size, flexShrink: 0, margin: '0 auto' }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#F1F5F9"
            strokeWidth={stroke}
          />
          {slices.map((slice) => {
            const fraction = total > 0 ? slice.value / total : 0;
            const dash = Math.max(0, fraction * circumference - 3);
            const dashOffset = -cumulative * circumference;
            cumulative += fraction;
            const isActive = activeId === slice.id;

            return (
              <circle
                key={slice.id}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={slice.color}
                strokeWidth={isActive ? stroke + 4 : stroke}
                strokeDasharray={`${dash} ${circumference}`}
                strokeDashoffset={dashOffset}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
                style={{ cursor: 'pointer', transition: 'stroke-width 0.16s ease' }}
                onMouseEnter={() => setActiveId(slice.id)}
                onMouseLeave={() => setActiveId(null)}
              />
            );
          })}
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            pointerEvents: 'none',
            padding: 20,
          }}
        >
          <span style={{ fontSize: '0.72rem', color: '#64748B', fontWeight: 600 }}>
            {activeSlice ? activeSlice.label : 'Total Volume'}
          </span>
          <strong className="mono" style={{ fontSize: '1.08rem', color: '#0F172A', marginTop: 2 }}>
            {formatCurrency(activeSlice ? activeSlice.value : total, true)}
          </strong>
          {activeSlice && (
            <span style={{ fontSize: '0.72rem', color: activeSlice.color, fontWeight: 700, marginTop: 2 }}>
              {Math.round((activeSlice.value / Math.max(1, total)) * 100)}%
            </span>
          )}
        </div>
      </div>

      <div className="donut-legend">
        {slices.map((slice) => {
          const pct = total > 0 ? Math.round((slice.value / total) * 100) : 0;
          return (
            <div
              key={slice.id}
              className={`legend-item ${activeId === slice.id ? 'active' : ''}`}
              onMouseEnter={() => setActiveId(slice.id)}
              onMouseLeave={() => setActiveId(null)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <span
                  style={{
                    width: 11,
                    height: 11,
                    borderRadius: 4,
                    background: slice.color,
                    flexShrink: 0,
                  }}
                />
                <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#0F172A' }}>
                  {slice.label}
                </span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span className="mono" style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0F172A' }}>
                  {formatCurrency(slice.value, true)}
                </span>
                <span style={{ fontSize: '0.74rem', color: '#64748B', marginLeft: 6 }}>{pct}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PayoffComparisonChart({ baseSchedule = [], turboSchedule = [], principal = 0 }) {
  const viewW = 580;
  const viewH = 205;
  const padL = 48;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const plotW = viewW - padL - padR;
  const plotH = viewH - padT - padB;

  const maxMonths = Math.max(baseSchedule.length, 1);
  const maxBal = Math.max(principal, 1);

  const toPath = (schedule) => {
    if (!schedule.length) return '';
    const pts = [{ month: 0, balance: principal }, ...schedule];
    return pts
      .map((pt, idx) => {
        const x = padL + (pt.month / maxMonths) * plotW;
        const y = padT + plotH - (pt.balance / maxBal) * plotH;
        return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  };

  const basePath = toPath(baseSchedule);
  const turboPath = toPath(turboSchedule);

  const turboEndX = padL + (turboSchedule.length / maxMonths) * plotW;
  const turboArea = `${turboPath} L${turboEndX.toFixed(1)},${padT + plotH} L${padL},${padT + plotH} Z`;

  return (
    <svg
      viewBox={`0 0 ${viewW} ${viewH}`}
      style={{ width: '100%', height: 'auto', display: 'block' }}
      role="img"
      aria-label="Standard vs accelerated loan payoff balance curve"
    >
      <defs>
        <linearGradient id="turboFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#10B981" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#10B981" stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {[0, 0.5, 1].map((r) => {
        const y = padT + plotH * (1 - r);
        return (
          <g key={r}>
            <line x1={padL} x2={viewW - padR} y1={y} y2={y} stroke="#EEF2F6" strokeDasharray={r === 0 ? undefined : '4 4'} />
            <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="10.5" fill="#94A3B8" fontFamily="JetBrains Mono, monospace">
              {formatCurrency(maxBal * r, true)}
            </text>
          </g>
        );
      })}

      <path d={turboArea} fill="url(#turboFill)" />
      <path d={basePath} fill="none" stroke="#94A3B8" strokeWidth="2.5" strokeDasharray="6 5" />
      <path d={turboPath} fill="none" stroke="#10B981" strokeWidth="3" strokeLinecap="round" />

      <text x={padL} y={viewH - 6} fontSize="10.5" fill="#64748B">
        Month 0
      </text>
      <text x={padL + plotW / 2} y={viewH - 6} textAnchor="middle" fontSize="10.5" fill="#64748B">
        Month {Math.round(maxMonths / 2)}
      </text>
      <text x={viewW - padR} y={viewH - 6} textAnchor="end" fontSize="10.5" fill="#64748B">
        Month {maxMonths}
      </text>
    </svg>
  );
}
