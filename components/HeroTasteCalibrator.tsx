'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Compass, MapPin, Sparkles } from 'lucide-react';
import type { CoffeeProduct } from '@/lib/matchingEngine';

interface TasteProfilePreset {
  id: string;
  label: string;
  roast: string;
  acidity: number;
  body: number;
  caption: string;
}

const PRESETS: TasteProfilePreset[] = [
  {
    id: 'bright',
    label: 'Cerah & Floral',
    roast: 'Light',
    acidity: 4,
    body: 2,
    caption: 'Aroma bunga, keasaman buah tropis segar, seduhan pour-over bersih.',
  },
  {
    id: 'balanced',
    label: 'Seimbang & Karamel',
    roast: 'Medium',
    acidity: 3,
    body: 3,
    caption: 'Harmoni jeruk manis, gula aren, serta kekentalan medium untuk harian.',
  },
  {
    id: 'bold',
    label: 'Pekat & Rempah',
    roast: 'Dark',
    acidity: 1,
    body: 5,
    caption: 'Cokelat hitam pekat, rempah hutan, dan bodi sirup khas Nusantara.',
  },
];

export default function HeroTasteCalibrator({ coffees }: { coffees: CoffeeProduct[] }) {
  const [selectedPresetId, setSelectedPresetId] = useState<string>('balanced');

  const activePreset = PRESETS.find((p) => p.id === selectedPresetId) || PRESETS[1];

  const matchedCoffee = useMemo(() => {
    const scored = coffees
      .filter((c) => c.metadata_rasa_kopi?.[0] && c.story)
      .map((coffee) => {
        const meta = coffee.metadata_rasa_kopi[0];
        const diff =
          Math.abs(activePreset.acidity - meta.level_acidity) +
          Math.abs(activePreset.body - meta.level_body);
        return {
          coffee,
          score: Math.max(0, 100 - diff * 10),
        };
      })
      .sort((a, b) => b.score - a.score);

    return scored[0] || null;
  }, [coffees, activePreset]);

  const story = matchedCoffee?.coffee.story;
  const meta = matchedCoffee?.coffee.metadata_rasa_kopi?.[0];

  return (
    <div className="bv-card rounded-[4px] p-5 sm:p-6 bg-[var(--surface-card)]">
      <div className="flex items-center justify-between border-b border-[var(--line)] pb-3 mb-4">
        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--muted)] flex items-center gap-2">
          <Compass className="w-3.5 h-3.5 text-[var(--accent)]" /> Simulasi Kalibrasi Rasa
        </span>
        <span className="font-mono text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[var(--botanical)]/10 text-[var(--botanical)] bv-tabular">
          Manhattan Score
        </span>
      </div>

      <div role="group" aria-label="Pilih profil rasa kopi" className="grid grid-cols-3 gap-2 mb-4">
        {PRESETS.map((preset) => {
          const active = preset.id === activePreset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => setSelectedPresetId(preset.id)}
              aria-pressed={active}
              className={`min-h-[44px] px-2.5 py-2 rounded-[4px] border text-xs font-semibold transition-all cursor-pointer text-center ${
                active
                  ? 'bg-[var(--ink)] text-[var(--ground)] border-[var(--ink)]'
                  : 'bg-[var(--surface)] text-[var(--ink-soft)] border-[var(--line)] hover:border-[var(--ink)]'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <p className="text-xs text-[var(--muted)] mb-4 leading-relaxed">{activePreset.caption}</p>

      {matchedCoffee && story && (
        <div className="border border-[var(--line)] rounded-[4px] overflow-hidden bg-[var(--ground)]">
          <div className="relative aspect-[16/10] w-full overflow-hidden">
            <Image
              src={story.img}
              alt={`${matchedCoffee.coffee.nama_origin} dari ${story.region}`}
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover transition-transform duration-700 hover:scale-105"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#1A1410]/85 via-[#1A1410]/20 to-transparent"
              aria-hidden="true"
            />
            <div className="absolute top-3 left-3 flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-full bg-[var(--ground)]/95 text-[var(--ink)] font-mono text-[11px] font-medium bv-tabular">
                {story.altitude}
              </span>
            </div>
            <div className="absolute top-3 right-3">
              <span className="px-3 py-1 rounded-full bg-[var(--botanical)] text-[#FFFDF8] font-mono text-xs font-medium flex items-center gap-1.5 bv-tabular">
                <Sparkles className="w-3 h-3" /> {matchedCoffee.score}% Cocok
              </span>
            </div>
            <div className="absolute bottom-3 left-4 right-4 text-[#FFFDF8]">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#F2ECE0]/90 flex items-center gap-1.5">
                <MapPin className="w-3 h-3" /> {story.region}
              </p>
              <p className="font-serif text-2xl font-bold text-[#FFFDF8] mt-0.5">
                {matchedCoffee.coffee.nama_origin}
              </p>
            </div>
          </div>

          <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs space-y-1">
              <p className="font-medium text-[var(--ink)]">
                Petani: {story.farmer} ({story.process})
              </p>
              {meta && (
                <p className="font-mono text-[11px] text-[var(--muted)] bv-tabular">
                  Acidity {meta.level_acidity}/5 · Body {meta.level_body}/5 · {meta.tasting_notes}
                </p>
              )}
            </div>
            <Link
              href={`/story/${matchedCoffee.coffee.coffee_id}`}
              className="bv-btn-outline px-4 py-2 rounded-[4px] text-xs font-semibold uppercase tracking-[0.12em] shrink-0 group"
            >
              Lihat Origin
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
