'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, CheckCircle2, Sprout } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { apiFetch } from '@/lib/apiClient';

export default function RegisterClient() {
  const router = useRouter();
  const [isQuizDataFound, setIsQuizDataFound] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [accountExistsMode, setAccountExistsMode] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
  });

  useEffect(() => {
    const quizData = localStorage.getItem('guest_preference_data');
    if (quizData) {
      setIsQuizDataFound(true);
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const cleanEmail = formData.email.trim();
    const cleanFullName = formData.fullName.trim();

    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: cleanEmail,
        password: formData.password,
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error('Registrasi gagal, silakan coba kembali.');

      const quizDataStr = isQuizDataFound ? localStorage.getItem('guest_preference_data') : null;
      const guestPreference = quizDataStr ? JSON.parse(quizDataStr) : null;

      if (authData.session?.access_token) {
        await apiFetch('/api/crm/smart-merge', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${authData.session.access_token}`,
          },
          body: JSON.stringify({
            fullName: cleanFullName,
            email: cleanEmail,
            guestPreference,
          }),
        });

        if (guestPreference) {
          localStorage.removeItem('guest_preference_data');
        }
      }

      router.push('/dashboard');
    } catch (err) {
      const errMsg = (err as Error).message || '';
      if (errMsg.includes('User already registered') || errMsg.includes('already registered')) {
        setAccountExistsMode(true);
        setError('');
      } else {
        console.error('Registration Error:', err);
        setError(errMsg || 'Terjadi kesalahan saat menyimpan pendaftaran Anda.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="bv-paper-texture py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-5">
        <Link
          href="/"
          className="bv-inline-link px-2 font-mono text-xs uppercase tracking-[0.14em]"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-1.5" /> Kembali ke Beranda
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 border border-[var(--line)] rounded-[4px] overflow-hidden bg-[var(--surface-card)]">
          {/* Left Manifesto Panel */}
          <div className="lg:col-span-5 bg-[#1A1410] text-[#FAF7F0] p-8 sm:p-10 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-[#F2D98A]">
                <Sprout className="w-4 h-4" aria-hidden="true" /> Keanggotaan Kurator
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold leading-tight text-[#FFFDF8]">
                Seni Menyeduh Kopi Nusantara
              </h2>
              <p className="text-sm text-[#D9CEBC] leading-relaxed">
                Simpan hasil kalibrasi selera Anda agar setiap pengiriman bulanan selalu sesuai karakter biji yang Anda gemari.
              </p>
            </div>

            <div className="border-t border-[#463A31] pt-5 font-mono text-xs text-[#D9CEBC] space-y-1.5">
              <p>Dikurasi sesuai preferensi Anda</p>
              <p className="text-[#F2D98A]">Gayo · Kintamani · Toraja</p>
            </div>
          </div>

          {/* Right Form / Existing Account Panel */}
          <div className="lg:col-span-7 p-7 sm:p-10 md:p-12 flex items-center">
            <div className="w-full space-y-6">
              {isQuizDataFound && !accountExistsMode && (
                <div className="p-4 rounded-[4px] border border-[var(--botanical)]/40 bg-[var(--botanical)]/10 flex items-start gap-3">
                  <CheckCircle2
                    className="w-5 h-5 text-[var(--botanical)] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-serif text-base font-bold text-[var(--botanical)]">
                      Profil Rasa Anda Sudah Siap
                    </p>
                    <p className="text-xs text-[var(--ink-soft)] leading-relaxed mt-0.5">
                      Daftar akun di bawah ini untuk langsung menggabungkan hasil kuis rasa Anda ke dasbor pelanggan.
                    </p>
                  </div>
                </div>
              )}

              {accountExistsMode ? (
                <div className="p-6 sm:p-8 rounded-[4px] border border-[var(--line)] bg-[var(--ground)] text-center space-y-5">
                  <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--ink)]">
                    Email Sudah Terdaftar
                  </h1>
                  <p className="text-sm text-[var(--ink-soft)] leading-relaxed">
                    Anda sudah pernah mendaftar dengan email{' '}
                    <strong className="text-[var(--ink)]">{formData.email}</strong>. Silakan masuk agar hasil kuis terakhir Anda otomatis tersimpan ke akun tersebut.
                  </p>
                  <Link
                    href="/auth/login"
                    className="bv-btn w-full py-3.5 rounded-[4px] font-semibold uppercase tracking-[0.15em] text-xs"
                  >
                    Masuk ke Akun Sekarang <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setAccountExistsMode(false)}
                    className="bv-inline-link px-2 text-xs font-medium cursor-pointer"
                  >
                    Salah alamat email? Daftar dengan email lain
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-2 border-b border-[var(--line)] pb-5">
                    <h1 className="font-serif text-3xl font-bold text-[var(--ink)]">
                      {isQuizDataFound ? 'Simpan Profil & Gabung' : 'Daftar Langganan Baru'}
                    </h1>
                    <p className="text-sm text-[var(--muted)]">
                      Buat akun untuk menikmati kurasi single-origin terbaik Indonesia.
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="reg-fullname"
                        className="block font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ink)]"
                      >
                        Nama Lengkap
                      </label>
                      <input
                        id="reg-fullname"
                        type="text"
                        name="fullName"
                        required
                        value={formData.fullName}
                        onChange={handleChange}
                        placeholder="Ardi Pratama"
                        className="w-full min-h-[44px] bg-[var(--ground)] border border-[var(--line)] focus:border-[var(--ink)] rounded-[4px] px-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] outline-none transition-colors"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="reg-email"
                        className="block font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ink)]"
                      >
                        Alamat Email
                      </label>
                      <input
                        id="reg-email"
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="ardi@domain.id"
                        className="w-full min-h-[44px] bg-[var(--ground)] border border-[var(--line)] focus:border-[var(--ink)] rounded-[4px] px-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] outline-none transition-colors"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="reg-password"
                        className="block font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ink)]"
                      >
                        Kata Sandi (Min. 6 Karakter)
                      </label>
                      <input
                        id="reg-password"
                        type="password"
                        name="password"
                        required
                        minLength={6}
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Minimal 6 karakter"
                        className="w-full min-h-[44px] bg-[var(--ground)] border border-[var(--line)] focus:border-[var(--ink)] rounded-[4px] px-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] outline-none transition-colors"
                      />
                    </div>

                    {error && (
                      <div
                        role="alert"
                        className="p-3.5 rounded-[4px] border border-red-300 bg-red-50 text-red-800 text-xs font-medium"
                      >
                        {error}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="bv-btn w-full py-3.5 rounded-[4px] font-semibold uppercase tracking-[0.15em] text-xs disabled:opacity-50 cursor-pointer"
                    >
                      <span>
                        {loading
                          ? isQuizDataFound
                            ? 'Menyimpan Profil Rasa...'
                            : 'Mendaftarkan Akun...'
                          : isQuizDataFound
                            ? 'Simpan Profil & Lihat Hasil'
                            : 'Daftar Sekarang'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>

                  <p className="text-center text-xs text-[var(--muted)] pt-2">
                    Sudah punya akun?{' '}
                    <Link href="/auth/login" className="bv-inline-link px-1 font-semibold">
                      Masuk di sini
                    </Link>
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
