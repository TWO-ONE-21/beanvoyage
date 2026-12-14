'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Coffee, Search, SlidersHorizontal } from 'lucide-react';
import type { CoffeeProduct } from '@/lib/matchingEngine';
import { STORY_DATA } from '@/lib/storyData';

export default function CatalogExplorer({
  initialProducts,
}: {
  initialProducts: CoffeeProduct[];
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [processFilter, setProcessFilter] = useState<'ALL' | 'WASHED' | 'GILING_BASAH' | 'NATURAL_HONEY'>('ALL');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return initialProducts.filter((item) => {
      const story = item.story || STORY_DATA[item.coffee_id];
      const processText = (story?.process || '').toLowerCase();

      const matchesProcess =
        processFilter === 'ALL'
          ? true
          : processFilter === 'GILING_BASAH'
            ? processText.includes('giling basah')
            : processFilter === 'WASHED'
              ? processText.includes('cuci') || processText.includes('washed')
              : processText.includes('natural') || processText.includes('madu') || processText.includes('honey') || processText.includes('maserasi');

      if (!matchesProcess) return false;
      if (!q) return true;

      return (
        item.nama_origin.toLowerCase().includes(q) ||
        item.coffee_id.toLowerCase().includes(q) ||
        (story?.region || '').toLowerCase().includes(q) ||
        (story?.farmer || '').toLowerCase().includes(q) ||
        (item.metadata_rasa_kopi?.[0]?.tasting_notes || '').toLowerCase().includes(q)
      );
    });
  }, [initialProducts, searchQuery, processFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Filter & Search Bar */}
      <div className="bg-[var(--surface-card)] border border-[var(--line)] rounded-[4px] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex-1 max-w-xl relative">
          <label htmlFor="catalog-search" className="sr-only">
            Cari origin, wilayah, petani, atau catatan rasa kopi
          </label>
          <Search
            className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="catalog-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari origin, wilayah, petani, atau profil rasa..."
            className="w-full min-h-[44px] bg-[var(--ground)] border border-[var(--line)] focus:border-[var(--ink)] rounded-[4px] pl-10 pr-4 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] outline-none transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)] flex items-center gap-1.5 mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" /> Metode:
          </span>
          {[
            { id: 'ALL' as const, label: 'Semua' },
            { id: 'GILING_BASAH' as const, label: 'Giling Basah' },
            { id: 'WASHED' as const, label: 'Washed' },
            { id: 'NATURAL_HONEY' as const, label: 'Natural / Madu' },
          ].map((tab) => {
            const active = processFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setProcessFilter(tab.id)}
                aria-pressed={active}
                className={`min-h-[44px] px-3.5 py-2 rounded-[4px] border text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[var(--ink)] text-[var(--ground)] border-[var(--ink)]'
                    : 'bg-[var(--ground)] text-[var(--ink-soft)] border-[var(--line)] hover:border-[var(--ink)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Inventory Count Line */}
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[var(--muted)] border-b border-[var(--line)] pb-3">
        <span className="bv-tabular uppercase tracking-[0.14em]">
          Menampilkan {filteredProducts.length} dari {initialProducts.length} Origin Kopi Nusantara
        </span>
        <span className="uppercase tracking-[0.14em] text-[var(--botanical)] font-medium">
          Data Sinkron Basis Data
        </span>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bv-card rounded-[4px] p-12 text-center space-y-4">
          <p className="font-serif text-2xl font-bold text-[var(--ink)]">
            Tidak ada origin yang cocok dengan pencarian Anda
          </p>
          <p className="text-sm text-[var(--muted)]">
            Coba kata kunci wilayah lain seperti Gayo, Kintamani, atau Toraja.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setProcessFilter('ALL');
            }}
            className="bv-btn-outline px-5 py-2.5 rounded-[4px] text-xs font-semibold uppercase tracking-[0.14em]"
          >
            Reset Filter Pencarian
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredProducts.map((item) => {
            const data = item.story || STORY_DATA[item.coffee_id];
            if (!data) return null;
            const meta = item.metadata_rasa_kopi?.[0];

            return (
              <Link
                href={`/story/${item.coffee_id}`}
                key={item.coffee_id}
                className="bv-card group rounded-[4px] overflow-hidden flex flex-col"
              >
                <div className="relative h-60 w-full overflow-hidden bg-[var(--surface)]">
                  <Image
                    src={data.img}
                    alt={`${item.nama_origin || data.region} (${data.altitude})`}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute top-3.5 left-3.5">
                    <span className="px-2.5 py-1 rounded-[3px] bg-[var(--ground)]/95 border border-[var(--line)] font-mono text-[11px] font-medium text-[var(--ink)] bv-tabular">
                      {item.coffee_id.toUpperCase()} · {data.altitude}
                    </span>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
                      <span className="flex items-center gap-1.5 text-[var(--ink-soft)]">
                        <Coffee className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                        {data.process}
                      </span>
                      <span className="text-[var(--botanical)] font-semibold bv-tabular">
                        Stok: {item.jumlah_stok_kg} kg
                      </span>
                    </div>

                    <h2 className="font-serif text-2xl font-bold text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                      {item.nama_origin || data.region.split(',')[0]}
                    </h2>

                    <p className="text-xs text-[var(--muted)]">
                      Wilayah: <strong className="font-medium text-[var(--ink-soft)]">{data.region}</strong> · Petani: {data.farmer}
                    </p>

                    {meta?.tasting_notes && (
                      <p className="text-sm text-[var(--ink-soft)] leading-relaxed pt-1">
                        {meta.tasting_notes}
                      </p>
                    )}

                    {meta && (
                      <div className="flex gap-4 pt-1 font-mono text-[11px] text-[var(--muted)] bv-tabular">
                        <span>Keasaman {meta.level_acidity}/5</span>
                        <span>Kekentalan {meta.level_body}/5</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[var(--line)] flex items-center justify-between text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
                    <span>Baca Cerita Lengkap</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
