'use client';

import type { ReactNode } from 'react';

import { Chart as ChartJS, ArcElement, BarElement, CategoryScale, Filler, Legend, LineElement, LinearScale, PointElement, Tooltip } from 'chart.js';

ChartJS.register(ArcElement, BarElement, CategoryScale, Filler, Legend, LineElement, LinearScale, PointElement, Tooltip);

export function ChartProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
