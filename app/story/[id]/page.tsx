import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Calendar, Compass, Mountain, Sprout } from 'lucide-react';
import StoryBackLink from '@/components/StoryBackLink';
import { getServerCatalog, getServerCoffeeById } from '@/lib/catalogServer';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const coffee = await getServerCoffeeById(id);

  if (!coffee || !coffee.story) {
    return {
      title: 'Cerita Origin Tidak Ditemukan',
      description: 'Kisah panen untuk origin kopi ini belum tercatat di arsip BeanVoyage.',
    };
  }

  return {
    title: `${coffee.nama_origin} (${coffee.story.region})`,
    description: `Kisah panen ${coffee.nama_origin} oleh petani ${coffee.story.farmer} di ketinggian ${coffee.story.altitude} dengan metode ${coffee.story.process}.`,
  };
}

export default async function StoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const coffeeData = await getServerCoffeeById(id);

  if (!coffeeData || !coffeeData.story) {
    notFound();
  }

  const story = coffeeData.story;
  const meta = coffeeData.metadata_rasa_kopi?.[0] || {
    level_acidity: 3,
    level_body: 3,
    tasting_notes: 'Kaya Rasa, Autentik, Rempah Nusantara',
  };

  const catalog = await getServerCatalog();
  const nextCoffee =
    catalog.find((c) => c.coffee_id !== coffeeData.coffee_id && c.story) || null;

  return (
    <article className="bv-paper-texture pb-16">
      {/* HERO PHOTO WITH SCRIM */}
      <div className="relative min-h-[54vh] sm:min-h-[60vh] w-full overflow-hidden border-b border-[var(--line)] bg-[#1A1410]">
        <Image
          src={story.img}
          alt={`${coffeeData.nama_origin} di kebun kopi ${story.region}`}
          fill
          loading="eager"
          fetchPriority="high"
          sizes="100vw"
          className="object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#1A1410]/92 via-[#1A1410]/50 to-[#1A1410]/20"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 flex flex-col justify-between min-h-[54vh] sm:min-h-[60vh]">
          <div>
            <StoryBackLink variant="hero" />
          </div>

          <div className="max-w-3xl space-y-4 pt-12">
            <span className="inline-block px-3 py-1 rounded-[3px] bg-[var(--accent)] text-[#FFFDF8] font-mono text-xs uppercase tracking-[0.16em] bv-tabular">
              {coffeeData.coffee_id.toUpperCase()} · {story.altitude}
            </span>
            <h1 className="font-serif text-[var(--t-mega)] font-bold leading-[0.96] text-[#FFFDF8] drop-shadow-sm">
              Jiwa dari {coffeeData.nama_origin}
            </h1>
            <p className="font-serif italic text-lg sm:text-2xl text-[#FAF7F0]/95 max-w-2xl leading-relaxed">
              &ldquo;Sebuah perjalanan dari tanah vulkanik {story.region} menuju seduhan harian Anda.&rdquo;
            </p>
          </div>
        </div>
      </div>

      {/* CONTENT LEDGER */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-14">
        {/* 3 Agronomic Coordinate Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bv-card p-6 rounded-[4px] space-y-2">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
              <Mountain className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
              <span>Wilayah &amp; Ketinggian</span>
            </div>
            <h2 className="font-serif text-xl font-bold text-[var(--ink)]">{story.region}</h2>
            <p className="font-mono text-xs text-[var(--botanical)] font-medium bv-tabular">
              {story.altitude}
            </p>
          </div>

          <div className="bv-card p-6 rounded-[4px] space-y-2">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
              <Sprout className="w-4 h-4 text-[var(--botanical)]" aria-hidden="true" />
              <span>Metode Pascapanen</span>
            </div>
            <h2 className="font-serif text-xl font-bold text-[var(--ink)]">{story.process}</h2>
            <p className="text-xs text-[var(--muted)]">Pengolahan khas petani {story.farmer}</p>
          </div>

          <div className="bv-card p-6 rounded-[4px] space-y-2">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
              <Calendar className="w-4 h-4 text-[var(--brass)]" aria-hidden="true" />
              <span>Musim Panen</span>
            </div>
            <h2 className="font-serif text-xl font-bold text-[var(--ink)]">{story.harvest}</h2>
            <p className="font-mono text-xs text-[var(--ink-soft)] bv-tabular">
              Stok terkini: {coffeeData.jumlah_stok_kg} kg
            </p>
          </div>
        </div>

        {/* 2-Column Editorial Narrative & Taste Spec */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.18em] text-[var(--accent)] font-medium">
              <span className="w-8 h-[1.5px] bg-[var(--accent)]" aria-hidden="true" />
              <span>Catatan Perjalanan Kebun</span>
            </div>

            <div className="text-[var(--ink)] text-base sm:text-lg leading-[1.75] font-serif space-y-5">
              <p>
                <span className="float-left font-serif text-6xl font-bold text-[var(--accent)] leading-[0.82] mr-2.5 mt-1 select-none">
                  {story.story.charAt(0)}
                </span>
                {story.story.slice(1)}
              </p>

              <p className="font-sans text-sm sm:text-base text-[var(--ink-soft)] leading-relaxed pt-2 border-t border-[var(--line)]">
                Dibudidayakan oleh{' '}
                <strong className="font-semibold text-[var(--ink)]">{story.farmer}</strong>,
                koleksi ini dipilih langsung karena konsistensi rasanya. Ceri kopi dipetik selektif pada puncak kematangan agar hanya biji terbaik yang masuk ke stasiun penyangraian BeanVoyage.
              </p>
            </div>
          </div>

          <aside className="lg:col-span-5 bv-card p-6 sm:p-8 rounded-[4px] space-y-7">
            <div className="border-b border-[var(--line)] pb-3 flex items-center justify-between">
              <h2 className="font-serif text-2xl font-bold text-[var(--ink)]">Profil Rasa</h2>
              <span className="font-mono text-xs text-[var(--muted)] bv-tabular">Skala 1 sampai 5</span>
            </div>

            <div className="space-y-5">
              <div>
                <div className="flex justify-between font-mono text-xs uppercase tracking-[0.12em] text-[var(--ink-soft)] mb-2 bv-tabular">
                  <span>Tingkat Keasaman</span>
                  <span className="font-semibold text-[var(--ink)]">{meta.level_acidity} / 5</span>
                </div>
                <div className="h-2.5 w-full bg-[var(--surface)] border border-[var(--line)] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent)] rounded-full"
                    style={{ width: `${(meta.level_acidity / 5) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between font-mono text-xs uppercase tracking-[0.12em] text-[var(--ink-soft)] mb-2 bv-tabular">
                  <span>Kekentalan Bodi</span>
                  <span className="font-semibold text-[var(--ink)]">{meta.level_body} / 5</span>
                </div>
                <div className="h-2.5 w-full bg-[var(--surface)] border border-[var(--line)] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[var(--botanical)] rounded-full"
                    style={{ width: `${(meta.level_body / 5) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--muted)]">
                Catatan Aroma &amp; Rasa
              </p>
              <div className="flex flex-wrap gap-2">
                {meta.tasting_notes.split(',').map((note, idx) => (
                  <span
                    key={idx}
                    className="px-3.5 py-1.5 rounded-full border border-[var(--line)] bg-[var(--ground)] text-xs font-medium text-[var(--ink)]"
                  >
                    {note.trim()}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--line)] space-y-3">
              <StoryBackLink variant="card" />
              <Link
                href="/quiz"
                className="bv-btn-outline w-full py-3 rounded-[4px] text-xs font-semibold uppercase tracking-[0.14em]"
              >
                <Compass className="w-4 h-4" /> Cek Kecocokan di Kuis Rasa
              </Link>
            </div>
          </aside>
        </div>

        {nextCoffee && nextCoffee.story && (
          <div className="pt-8 border-t border-[var(--line)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
                Jelajahi Origin Berikutnya
              </p>
              <p className="font-serif text-2xl font-bold text-[var(--ink)]">
                {nextCoffee.nama_origin} · {nextCoffee.story.region}
              </p>
            </div>
            <Link
              href={`/story/${nextCoffee.coffee_id}`}
              className="bv-btn-outline px-6 py-3 rounded-[4px] text-xs font-semibold uppercase tracking-[0.14em] shrink-0"
            >
              Lanjut ke Origin Ini
            </Link>
          </div>
        )}
      </div>
    </article>
  );
}
