'use client';

import dynamic from 'next/dynamic';

const BlackHistoryBook = dynamic(
  () => import('../black-history-book.jsx'),
  { ssr: false }
);

export default function Home() {
  return <BlackHistoryBook />;
}
