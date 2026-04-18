'use client';

import { Line } from 'react-chartjs-2';

export function TrendLineChart({ labels, travel, electricity, food }: { labels: string[]; travel: number[]; electricity: number[]; food: number[] }) {
  return (
    <Line
      data={{
        labels,
        datasets: [
          { label: 'Travel', data: travel, borderColor: '#52B788', backgroundColor: 'rgba(82,183,136,0.18)', fill: true, tension: 0.4 },
          { label: 'Electricity', data: electricity, borderColor: '#A7F3D0', backgroundColor: 'rgba(167,243,208,0.1)', fill: true, tension: 0.4 },
          { label: 'Food', data: food, borderColor: '#F59E0B', backgroundColor: 'rgba(245,158,11,0.08)', fill: true, tension: 0.4 },
        ],
      }}
      options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: '#E5E7EB' } } }, scales: { x: { ticks: { color: '#94A3B8' }, grid: { color: 'rgba(255,255,255,0.05)' } }, y: { ticks: { color: '#94A3B8' }, grid: { color: 'rgba(255,255,255,0.05)' } } } }}
    />
  );
}

