'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';

export default function StoryBackLink({ variant = 'hero' }: { variant?: 'hero' | 'card' }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    let active = true;
    supabase.auth
      .getSession()
      .then(({ data: { session } }) => {
        if (active && session?.user) {
          setIsLoggedIn(true);
        }
      })
      .catch(() => {
        // Ignore guest session check errors
      });
    return () => {
      active = false;
    };
  }, []);

  const href = isLoggedIn ? '/dashboard' : '/catalog';
  const label = isLoggedIn ? 'Kembali ke Dasbor' : 'Kembali ke Katalog';

  if (variant === 'card') {
    return (
      <Link
        href={href}
        className="bv-btn w-full py-3 rounded-[4px] font-semibold uppercase text-xs tracking-[0.15em]"
      >
        <ArrowLeft className="w-4 h-4" /> {label}
      </Link>
    );
  }

  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full bg-[#1A1410]/85 hover:bg-[#1A1410] text-[#FAF7F0] border border-[#FAF7F0]/30 font-mono text-xs uppercase tracking-[0.14em] backdrop-blur-sm transition-colors"
    >
      <ArrowLeft className="w-3.5 h-3.5" /> {label}
    </Link>
  );
}
