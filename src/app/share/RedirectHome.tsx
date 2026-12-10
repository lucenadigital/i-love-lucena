'use client';

import { useEffect } from 'react';

export default function RedirectHome() {
  useEffect(() => {
    window.location.replace('/');
  }, []);

  return <p className="p-6 text-center text-sm text-slate-600">Opening I Love Lucena…</p>;
}