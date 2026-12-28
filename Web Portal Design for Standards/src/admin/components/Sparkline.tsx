import React from 'react';

export default function Sparkline({ data = [], width = 120, height = 36, stroke = '#60A5FA' }: { data?: number[]; width?: number; height?: number; stroke?: string }) {
  if (!data || data.length === 0) return <svg width={width} height={height} />;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const step = width / (data.length - 1 || 1);
  const points = data.map((v, i) => `${i * step},${height - ((v - min) / range) * height}`);
  const path = `M${points.join(' L')}`;
  return (
    <svg width={width} height={height}>
      <defs>
        <linearGradient id="g1" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.18" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={path} fill="none" stroke={stroke} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      <path d={`${path} L ${width},${height} L 0,${height} Z`} fill="url(#g1)" opacity={0.85} />
    </svg>
  );
}
