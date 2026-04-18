import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { DM_Sans, Sora } from 'next/font/google';

import '@/app/globals.css';
import { Providers } from '@/components/layout/Providers';

const sora = Sora({ subsets: ['latin'], variable: '--font-sora' });
const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-dm-sans' });

export const metadata: Metadata = {
  title: 'EcoTrack - AI Carbon Footprint Tracker',
  description: 'AI-powered carbon analytics and recommendations by Team Code Cracker.',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body className={`${sora.variable} ${dmSans.variable}`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
