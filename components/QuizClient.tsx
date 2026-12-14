'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, CheckCircle2, Sliders } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { apiFetch } from '@/lib/apiClient';

const ROAST_OPTIONS = [
  {
    id: 'Light',
    title: 'Light Roast',
    desc: 'Cerah, aroma bunga dan buah tropis segar.',
  },
  {
    id: 'Medium',
    title: 'Medium Roast',
    desc: 'Seimbang antara rasa manis karamel dan keasaman halus.',
  },
  {
    id: 'Dark',
    title: 'Dark Roast',
    desc: 'Pekat, cokelat hitam, dan sentuhan rempah Nusantara.',
  },
];

export default function QuizClient() {
  const router = useRouter();
  const [roast, setRoast] = useState<string>('');
  const [acidity, setAcidity] = useState<number>(3);
  const [body, setBody] = useState<number>(3);
  const [notes, setNotes] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [statusNote, setStatusNote] = useState<string>('');

  const [isMember, setIsMember] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    const syncMemberProfile = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session?.user || !active) return;

        setIsMember(true);
        setUserId(session.user.id);

        const res = await apiFetch<{
          taste_profile?: {
            pref_roast?: string;
            pref_acidity?: number | null;
            pref_body?: number | null;
            catatan_preferensi?: string;
          } | null;
        }>('/api/crm/profile');

        if (!active) return;
        const pref = res.data?.taste_profile;
        if (pref) {
          const dbRoast = pref.pref_roast || '';
          const matchedRoast =
            ROAST_OPTIONS.find((o) => o.id.toLowerCase() === dbRoast.toLowerCase())?.id || dbRoast;
          if (matchedRoast) setRoast(matchedRoast);
          if (typeof pref.pref_acidity === 'number') setAcidity(pref.pref_acidity);
          if (typeof pref.pref_body === 'number') setBody(pref.pref_body);
          if (pref.catatan_preferensi) setNotes(pref.catatan_preferensi);
        }
      } catch {
        // Keep editable defaults cleanly on profile sync failure
      }
    };

    syncMemberProfile();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roast) {
      setError('Mohon pilih tingkat roasting (sangrai) yang Anda sukai terlebih dahulu.');
      return;
    }

    setError('');
    setSubmitting(true);

    if (isMember && userId) {
      try {
        await apiFetch('/api/crm/profile', {
          method: 'PUT',
          body: JSON.stringify({
            pref_roast: roast,
            pref_acidity: acidity,
            pref_body: body,
            catatan_preferensi: notes,
          }),
        });
        setStatusNote('Profil rasa berhasil diperbarui. Mengarahkan ke dasbor Anda...');
        router.push('/dashboard');
      } catch (err) {
        setError(`Gagal memperbarui profil: ${(err as Error).message || 'Kesalahan jaringan'}`);
        setSubmitting(false);
      }
    } else {
      localStorage.setItem(
        'guest_preference_data',
        JSON.stringify({ roast, acidity, body, notes })
      );
      router.push('/auth/register');
    }
  };

  return (
    <section className="bv-paper-texture py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="bv-inline-link px-2 font-mono text-xs uppercase tracking-[0.14em]"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1.5" /> Kembali ke Beranda
          </Link>
          <span className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--botanical)] bg-[var(--botanical)]/10 px-3 py-1 rounded-full">
            {isMember ? 'Mode Pelanggan Aktif' : 'Mode Eksplorasi Tamu'}
          </span>
        </div>

        <div className="bv-card rounded-[4px] p-6 sm:p-10 md:p-12 space-y-9">
          <div className="border-b border-[var(--line)] pb-6 space-y-3 text-center sm:text-left">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--accent)] font-medium flex items-center justify-center sm:justify-start gap-2">
              <Sliders className="w-3.5 h-3.5" aria-hidden="true" /> Lembar Kalibrasi Palate
            </p>
            <h1 className="font-serif text-[var(--t-xl)] font-bold leading-tight text-[var(--ink)]">
              Tentukan Selera Kopi Anda
            </h1>
            <p className="text-sm sm:text-base text-[var(--ink-soft)] leading-relaxed max-w-xl">
              {isMember
                ? 'Kalibrasi ulang preferensi keasaman, kekentalan, dan sangrai untuk memperbarui kecocokan panen Anda.'
                : 'Bantu kami memetakan karakter biji kopi yang paling sesuai dengan selera Anda.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* 1. Roast Selector */}
            <fieldset className="space-y-3">
              <legend className="block font-mono text-xs uppercase tracking-[0.16em] font-semibold text-[var(--ink)]">
                1. Tingkat Sangrai (Roast Level)
              </legend>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                {ROAST_OPTIONS.map((option) => {
                  const selected = roast === option.id;
                  return (
                    <button
                      type="button"
                      key={option.id}
                      onClick={() => {
                        setRoast(option.id);
                        setError('');
                      }}
                      aria-pressed={selected}
                      className={`min-h-[112px] p-5 rounded-[4px] border text-left flex flex-col justify-between transition-all cursor-pointer ${
                        selected
                          ? 'bg-[var(--ink)] text-[var(--ground)] border-[var(--ink)] shadow-md'
                          : 'bg-[var(--ground)] text-[var(--ink)] border-[var(--line)] hover:border-[var(--ink)] hover:-translate-y-0.5'
                      }`}
                    >
                      <span className="font-serif text-xl font-bold flex items-center justify-between">
                        {option.title}
                        {selected && <CheckCircle2 className="w-4 h-4 text-[#D4AF37]" />}
                      </span>
                      <span
                        className={`text-xs leading-relaxed mt-2 ${
                          selected ? 'text-[#F2ECE0]' : 'text-[var(--muted)]'
                        }`}
                      >
                        {option.desc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* 2. Acidity Slider */}
            <div className="space-y-3 bg-[var(--ground)] border border-[var(--line)] rounded-[4px] p-5">
              <div className="flex justify-between items-center gap-3">
                <label
                  htmlFor="quiz-acidity"
                  className="font-mono text-xs uppercase tracking-[0.14em] font-semibold text-[var(--ink)]"
                >
                  2. Tingkat Keasaman (Acidity)
                </label>
                <span className="font-mono text-sm font-bold text-[var(--accent)] bv-tabular">
                  {acidity} / 5
                </span>
              </div>
              <input
                id="quiz-acidity"
                type="range"
                min={1}
                max={5}
                step={1}
                value={acidity}
                onChange={(e) => setAcidity(Number.parseInt(e.target.value, 10))}
                className="w-full h-2.5 bg-[var(--surface)] rounded-lg cursor-pointer accent-[var(--accent)]"
              />
              <div className="flex justify-between font-mono text-[11px] text-[var(--muted)] uppercase tracking-wider">
                <span>1 · Rendah &amp; Halus</span>
                <span>5 · Tinggi &amp; Cerah</span>
              </div>
            </div>

            {/* 3. Body Slider */}
            <div className="space-y-3 bg-[var(--ground)] border border-[var(--line)] rounded-[4px] p-5">
              <div className="flex justify-between items-center gap-3">
                <label
                  htmlFor="quiz-body"
                  className="font-mono text-xs uppercase tracking-[0.14em] font-semibold text-[var(--ink)]"
                >
                  3. Kekentalan Bodi (Body)
                </label>
                <span className="font-mono text-sm font-bold text-[var(--botanical)] bv-tabular">
                  {body} / 5
                </span>
              </div>
              <input
                id="quiz-body"
                type="range"
                min={1}
                max={5}
                step={1}
                value={body}
                onChange={(e) => setBody(Number.parseInt(e.target.value, 10))}
                className="w-full h-2.5 bg-[var(--surface)] rounded-lg cursor-pointer accent-[var(--botanical)]"
              />
              <div className="flex justify-between font-mono text-[11px] text-[var(--muted)] uppercase tracking-wider">
                <span>1 · Ringan Seperti Teh</span>
                <span>5 · Pekat Seperti Sirup</span>
              </div>
            </div>

            {/* 4. Personal Notes */}
            <div className="space-y-2">
              <label
                htmlFor="quiz-notes"
                className="block font-mono text-xs uppercase tracking-[0.14em] font-semibold text-[var(--ink)]"
              >
                4. Catatan Preferensi Pribadi (Opsional)
              </label>
              <textarea
                id="quiz-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="Contoh: Saya suka kopi dengan aroma bunga dan buah tropis tanpa rasa pahit menyengat."
                className="w-full bg-[var(--ground)] border border-[var(--line)] focus:border-[var(--ink)] rounded-[4px] p-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] outline-none transition-colors resize-y"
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

            {statusNote && (
              <div
                role="status"
                className="p-3.5 rounded-[4px] border border-[var(--botanical)]/40 bg-[var(--botanical)]/10 text-[var(--botanical)] text-xs font-medium"
              >
                {statusNote}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="bv-btn w-full py-3.5 rounded-[4px] font-semibold uppercase tracking-[0.16em] text-xs disabled:opacity-60 cursor-pointer"
            >
              <span>
                {submitting
                  ? 'Menyimpan Profil Rasa...'
                  : isMember
                    ? 'Simpan Kalibrasi ke Profil'
                    : 'Lihat Rekomendasi Kopi Saya'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
