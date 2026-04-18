'use client';

import { Bar } from 'react-chartjs-2';

export function GlobalComparison({ userAnnual, indiaAvg = 1.9, worldAvg = 4.4, parisTarget = 2.0 }: { userAnnual: number; indiaAvg?: number; worldAvg?: number; parisTarget?: number }) {
  return (
    <Bar
      data={{
        labels: ['You', 'India Avg', 'World Avg', 'Paris Target'],
        datasets: [{ data: [userAnnual, indiaAvg, worldAvg, parisTarget], backgroundColor: ['#52B788', '#16A34A', '#F59E0B', '#38BDF8'], borderRadius: 14 }],
      }}
      options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: '#E5E7EB' }, grid: { display: false } }, y: { ticks: { color: '#94A3B8' }, grid: { color: 'rgba(255,255,255,0.05)' } } } }}
    />
  );
}

