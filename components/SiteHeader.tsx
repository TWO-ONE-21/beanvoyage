'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { ADMIN_EMAILS } from '@/lib/constants';

const NAV_ITEMS = [
  { href: '/', label: 'Beranda' },
  { href: '/catalog', label: 'Katalog Kopi' },
  { href: '/quiz', label: 'Kuis Rasa' },
  { href: '/api-docs', label: 'API Docs' },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [openedForPath, setOpenedForPath] = useState<string | null>(null);
  const menuOpen = openedForPath === pathname;
  const [accountTarget, setAccountTarget] = useState<{ href: string; label: string }>({
    href: '/auth/login',
    label: 'Masuk Akun',
  });

  useEffect(() => {
    let active = true;
    const syncAuth = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!active) return;
        const email = session?.user?.email?.toLowerCase().trim();
        if (session && email) {
          setAccountTarget({
            href: ADMIN_EMAILS.includes(email) ? '/admin' : '/dashboard',
            label: ADMIN_EMAILS.includes(email) ? 'Panel Admin' : 'Dasbor Saya',
          });
        } else {
          setAccountTarget({ href: '/auth/login', label: 'Masuk Akun' });
        }
      } catch {
        // Leave default guest CTA silently
      }
    };

    syncAuth();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      const email = session?.user?.email?.toLowerCase().trim();
      if (session && email) {
        setAccountTarget({
          href: ADMIN_EMAILS.includes(email) ? '/admin' : '/dashboard',
          label: ADMIN_EMAILS.includes(email) ? 'Panel Admin' : 'Dasbor Saya',
        });
      } else {
        setAccountTarget({ href: '/auth/login', label: 'Masuk Akun' });
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenedForPath(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--line)] bg-[var(--ground)]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-3 min-h-[44px] pr-2 group focus-visible:outline-none"
          aria-label="BeanVoyage Beranda"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 512 512"
            fill="none"
            aria-hidden="true"
            className="shrink-0 transition-transform duration-300 group-hover:rotate-[-6deg]"
          >
            <path
              d="M 378.32 113.79 C 370.23 105.26, 361.06 97.88, 351.04 91.72 C 339.89 84.87, 327.93 79.59, 315.48 75.55 C 304.05 71.84, 292.24 69.51, 280.25 68.82 C 268.64 68.16, 257.01 69.02, 245.62 71.36 C 234.01 73.74, 222.81 77.61, 212.13 82.75 C 200.97 88.12, 190.56 94.78, 180.88 102.50 C 170.63 110.67, 161.37 119.88, 152.97 129.95 C 143.99 140.73, 136.17 152.26, 129.29 164.49 C 121.44 178.45, 115.02 192.97, 109.46 207.99 C 104.30 221.92, 100.22 236.08, 97.50 250.69 C 95.01 264.08, 93.70 277.57, 93.78 291.20 C 93.87 304.00, 95.18 316.69, 97.95 329.19 C 102.54 349.96, 106.41 351.09, 127.29 346.98 C 140.55 344.37, 153.45 340.04, 165.37 333.66 C 176.08 327.92, 185.84 320.61, 194.61 312.20 C 203.55 303.63, 211.35 294.12, 218.61 284.08 C 226.27 273.47, 233.15 262.54, 240.04 251.40 C 247.44 239.43, 254.62 227.57, 262.46 215.89 C 270.37 204.12, 278.74 192.84, 288.27 182.35 C 298.32 171.30, 309.49 161.38, 321.94 153.12 C 335.72 143.97, 350.84 137.02, 366.68 132.25 C 379.64 128.35, 387.63 123.61, 378.32 113.79 Z"
              fill="#1A1410"
            />
            <path
              d="M 133.68 398.21 C 141.77 406.74, 150.94 414.12, 160.96 420.28 C 172.11 427.13, 184.07 432.41, 196.52 436.45 C 207.95 440.16, 219.76 442.49, 231.75 443.18 C 243.36 443.84, 254.99 442.98, 266.38 440.64 C 277.99 438.26, 289.19 434.39, 299.87 429.25 C 311.03 423.88, 321.44 417.22, 331.12 409.50 C 341.37 401.33, 350.63 392.12, 359.03 382.05 C 368.01 371.27, 375.83 359.74, 382.71 347.51 C 390.56 333.55, 396.98 319.03, 402.54 304.01 C 407.70 290.08, 411.78 275.92, 414.50 261.31 C 416.99 247.92, 418.30 234.43, 418.22 220.80 C 418.13 208.00, 416.82 195.31, 414.05 182.81 C 409.46 162.04, 405.59 160.91, 384.71 165.02 C 371.45 167.63, 358.55 171.96, 346.63 178.34 C 335.92 184.08, 326.16 191.39, 317.39 199.80 C 308.45 208.37, 300.65 217.88, 293.39 227.92 C 285.73 238.53, 278.85 249.46, 271.96 260.60 C 264.56 272.57, 257.38 284.43, 249.54 296.11 C 241.63 307.88, 233.26 319.16, 223.73 329.65 C 213.68 340.70, 202.51 350.62, 190.06 358.88 C 176.28 368.03, 161.16 374.98, 145.32 379.75 C 132.36 383.65, 124.37 388.39, 133.68 398.21 Z"
              fill="#B38520"
            />
          </svg>
          <span className="font-serif text-xl font-bold tracking-tight text-[var(--ink)]">
            Bean<span className="text-[var(--brass)]">Voyage</span>
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--ink-soft)]">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === '/'
                ? pathname === '/'
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className="bv-nav-link px-1"
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Link
            href={accountTarget.href}
            className="bv-btn-outline px-5 py-2 rounded-[4px] text-xs font-semibold uppercase tracking-[0.14em]"
          >
            {accountTarget.label}
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpenedForPath((prev) => (prev === pathname ? null : pathname))}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          className="md:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-[4px] border border-[var(--line)] bg-[var(--surface-card)] text-[var(--ink)] hover:border-[var(--ink)] transition-colors"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden border-t border-[var(--line)] bg-[var(--ground)] px-4 py-5 space-y-2 shadow-lg"
        >
          <nav aria-label="Navigasi mobile" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === '/'
                  ? pathname === '/'
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`flex items-center justify-between min-h-[44px] px-3 rounded-[4px] font-medium text-base transition-colors ${
                    active
                      ? 'bg-[var(--surface)] text-[var(--accent)] font-semibold'
                      : 'text-[var(--ink)] hover:bg-[var(--surface)]'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span className="font-mono text-[11px] uppercase tracking-widest text-[var(--accent)]">
                      Aktif
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
          <div className="pt-3 border-t border-[var(--line)]">
            <Link
              href={accountTarget.href}
              className="bv-btn w-full py-3 rounded-[4px] text-xs font-semibold uppercase tracking-[0.14em]"
            >
              {accountTarget.label}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
