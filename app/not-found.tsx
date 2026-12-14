import Link from 'next/link';
import { ArrowLeft, Compass } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Halaman Tidak Ditemukan',
  description: 'Koordinat asal kopi atau halaman yang Anda cari belum tercatat di arsip BeanVoyage.',
};

export default function NotFound() {
  return (
    <section className="bv-paper-texture min-h-[75vh] flex items-center justify-center px-6 py-20">
      <div className="max-w-2xl w-full bv-card p-8 md:p-14 rounded-[4px] relative">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-4 mb-8 font-mono text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
          <span className="inline-flex items-center gap-2 text-[var(--accent)] font-medium">
            <Compass className="w-4 h-4" /> Arsip 404
          </span>
          <span className="bv-tabular">Koordinat Tidak Tercatat</span>
        </div>

        <h1 className="font-serif text-5xl md:text-7xl font-bold text-[var(--ink)] tracking-tight leading-none mb-5">
          404
        </h1>

        <h2 className="font-serif text-2xl md:text-3xl text-[var(--ink-soft)] mb-4">
          Koordinat panen ini belum tersimpan di buku lapangan kami.
        </h2>

        <p className="text-[var(--muted)] text-base leading-relaxed max-w-lg mb-10">
          Tautan mungkin sudah dipindahkan atau belum tersedia dalam koleksi musim panen kali ini. Mari kembali ke katalog origin atau mulai kalibrasi cita rasa Anda.
        </p>

        <div className="flex flex-wrap gap-4">
          <Link
            href="/"
            className="bv-btn px-7 py-3 rounded-[4px] text-xs font-semibold uppercase tracking-[0.16em]"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali ke Beranda
          </Link>
          <Link
            href="/catalog"
            className="bv-btn-outline px-7 py-3 rounded-[4px] text-xs font-semibold uppercase tracking-[0.16em]"
          >
            Lihat Katalog Kopi
          </Link>
        </div>
      </div>
    </section>
  );
}
