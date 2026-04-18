'use client';

import { motion } from 'framer-motion';
import { Doughnut } from 'react-chartjs-2';

export function EmissionGauge({ score }: { score: number }) {
  const data = {
    labels: ['Score', 'Remaining'],
    datasets: [
      {
        data: [score, 100 - score],
        backgroundColor: ['#52B788', 'rgba(255,255,255,0.08)'],
        borderWidth: 0,
        cutout: '72%',
        circumference: 180,
        rotation: 270,
      },
    ],
  };

  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="relative mx-auto h-52 w-full max-w-xs">
      <Doughnut data={data} options={{ responsive: true, plugins: { legend: { display: false }, tooltip: { enabled: false } } }} />
      <div className="absolute inset-0 flex flex-col items-center justify-center pt-12">
        <p className="font-display text-5xl font-semibold text-white">{score}</p>
        <p className="mt-2 text-sm uppercase tracking-[0.25em] text-emerald-200">Carbon Score</p>
      </div>
    </motion.div>
  );
}

