'use client';

import dynamic from 'next/dynamic';

const MapInner = dynamic(() => import('./MapInner'), {
  ssr: false,
  loading: () => <div className="h-96 w-full bg-slate-100 animate-pulse rounded-xl flex items-center justify-center text-slate-400">Loading Map...</div>,
});

export default function LiveMap({ workers }: { workers?: any[] }) {
  return <MapInner />;
}
