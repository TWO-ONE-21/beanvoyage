'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, LockKeyhole } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { ADMIN_EMAILS } from '@/lib/constants';
import { apiFetch } from '@/lib/apiClient';

export default function LoginClient() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setInfoMsg(null);

    const cleanEmail = email.trim();

    try {
      const {
        data: { user, session },
        error,
      } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error) throw error;

      if (user) {
        const guestDataStr = localStorage.getItem('guest_preference_data');
        if (guestDataStr) {
          try {
            const guestData = JSON.parse(guestDataStr);
            const mergeRes = await apiFetch<{ merged: boolean; action: string }>(
              '/api/crm/smart-merge',
              {
                method: 'POST',
                headers: session?.access_token
                  ? { Authorization: `Bearer ${session.access_token}` }
                  : undefined,
                body: JSON.stringify({
                  email: user.email,
                  guestPreference: guestData,
                }),
              }
            );

            if (mergeRes.data?.action === 'updated') {
              setInfoMsg('Profil rasa Anda diperbarui sesuai hasil kuis terakhir.');
            } else if (mergeRes.data?.action === 'inserted') {
              setInfoMsg('Profil rasa baru Anda berhasil disinkronkan.');
            }
            localStorage.removeItem('guest_preference_data');
          } catch (mergeError) {
            console.error('Smart Merge Error:', mergeError);
          }
        }
      }

      const userEmail = cleanEmail.toLowerCase();
      if (ADMIN_EMAILS.includes(userEmail)) {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    } catch (error) {
      setErrorMsg(
        (error as Error).message || 'Gagal masuk. Periksa kembali alamat email dan kata sandi Anda.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bv-paper-texture py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto space-y-5">
        <Link
          href="/"
          className="bv-inline-link px-2 font-mono text-xs uppercase tracking-[0.14em]"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-1.5" /> Kembali ke Beranda
        </Link>

        <div className="bv-card rounded-[4px] p-7 sm:p-10 space-y-7">
          <div className="text-center border-b border-[var(--line)] pb-6 space-y-2">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--accent)] font-medium inline-flex items-center gap-1.5">
              <LockKeyhole className="w-3.5 h-3.5" aria-hidden="true" /> Akses Pelanggan
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--ink)]">
              Selamat Datang Kembali
            </h1>
            <p className="text-sm text-[var(--ink-soft)]">
              Masuk untuk melihat rekomendasi kopi dan status langganan Anda.
            </p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-3.5 rounded-[4px] border border-red-300 bg-red-50 text-red-800 text-xs font-medium text-center"
            >
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div
              role="status"
              className="p-3.5 rounded-[4px] border border-[var(--botanical)]/40 bg-[var(--botanical)]/10 text-[var(--botanical)] text-xs font-medium text-center"
            >
              {infoMsg}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <label
                htmlFor="login-email"
                className="block font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ink)]"
              >
                Alamat Email
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="nama@domain.id"
                className="w-full min-h-[44px] bg-[var(--ground)] border border-[var(--line)] focus:border-[var(--ink)] rounded-[4px] px-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] outline-none transition-colors"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="login-password"
                className="block font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ink)]"
              >
                Kata Sandi
              </label>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Masukkan kata sandi Anda"
                className="w-full min-h-[44px] bg-[var(--ground)] border border-[var(--line)] focus:border-[var(--ink)] rounded-[4px] px-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] outline-none transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="bv-btn w-full py-3.5 rounded-[4px] font-semibold uppercase tracking-[0.15em] text-xs disabled:opacity-50 cursor-pointer"
            >
              <span>{loading ? 'Memverifikasi Akun...' : 'Masuk ke Akun'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-4 border-t border-[var(--line)] text-center text-xs text-[var(--muted)] space-y-1">
            <p>
              Belum punya akun?{' '}
              <Link href="/quiz" className="bv-inline-link px-1 font-semibold">
                Mulai Kuis Rasa
              </Link>
            </p>
            <p>
              Atau{' '}
              <Link href="/auth/register" className="bv-inline-link px-1 font-medium">
                Daftar Akun Baru
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
