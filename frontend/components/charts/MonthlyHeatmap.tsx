'use client';

import { Scatter } from 'react-chartjs-2';

export function MonthlyHeatmap({ days }: { days: { date: string; totalKg: number }[] }) {
  const points = days.map((day, index) => ({ x: index % 7, y: Math.floor(index / 7), value: day.totalKg }));
  return (
    <Scatter
      data={{
        datasets: [
          {
            label: 'Monthly Emissions',
            data: points,
            pointRadius: 16,
            pointHoverRadius: 16,
            pointBackgroundColor: points.map((point) => (point.value > 10 ? '#E63946' : point.value > 6 ? '#F59E0B' : point.value > 3 ? '#52B788' : '#A7F3D0')),
          },
        ],
      }}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: (ctx) => `${days[ctx.dataIndex]?.date}: ${days[ctx.dataIndex]?.totalKg.toFixed(2)} kg` } } },
        scales: {
          x: { min: -0.5, max: 6.5, ticks: { display: false }, grid: { display: false } },
          y: { min: -0.5, max: 5.5, ticks: { display: false }, grid: { display: false }, reverse: true },
        },
      }}
    />
  );
}

