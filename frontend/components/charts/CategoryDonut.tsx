'use client';

import { Doughnut } from 'react-chartjs-2';

export function CategoryDonut({ travel, electricity, food }: { travel: number; electricity: number; food: number }) {
  return (
    <Doughnut
      data={{
        labels: ['Travel', 'Electricity', 'Food'],
        datasets: [{ data: [travel, electricity, food], backgroundColor: ['#52B788', '#0EA5E9', '#F59E0B'], borderWidth: 0 }],
      }}
      options={{ plugins: { legend: { labels: { color: '#E5E7EB' } } } }}
    />
  );
}

