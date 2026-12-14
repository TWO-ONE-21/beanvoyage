import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import CatalogExplorer from '@/components/CatalogExplorer';
import { getServerCatalog } from '@/lib/catalogServer';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Katalog Kopi Nusantara',
  description:
    'Jelajahi koleksi biji kopi single-origin Indonesia di BeanVoyage lengkap dengan profil keasaman, kekentalan, petani, dan ketinggian panen.',
};

export default async function CatalogPage() {
  const products = await getServerCatalog();

  return (
    <section className="bv-paper-texture pb-12">
      <div className="border-b border-[var(--line)] bg-[var(--surface)]/65">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-10">
          <Link
            href="/"
            className="bv-inline-link px-2 font-mono text-xs uppercase tracking-[0.14em] mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1.5" /> Kembali ke Beranda
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-8 space-y-3">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--accent)] font-medium">
                Arsip Biji Pilihan
              </p>
              <h1 className="font-serif text-[var(--t-xl)] font-bold leading-tight text-[var(--ink)]">
                Katalog Biji Kopi Nusantara
              </h1>
            </div>
            <p className="lg:col-span-4 text-sm sm:text-base text-[var(--ink-soft)] leading-relaxed">
              Dari dataran tinggi Sumatera hingga pegunungan Sulawesi, setiap origin dicatat dengan karakter seduh dan stok sangrai terkini.
            </p>
          </div>
        </div>
      </div>

      <CatalogExplorer initialProducts={products} />
    </section>
  );
}
