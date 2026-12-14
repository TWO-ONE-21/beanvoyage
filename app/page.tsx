import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Compass, Layers, ShieldCheck, Sprout } from 'lucide-react';
import HeroTasteCalibrator from '@/components/HeroTasteCalibrator';
import { getServerCatalog } from '@/lib/catalogServer';
import { STORY_DATA } from '@/lib/storyData';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'BeanVoyage | Kurasi Kopi Spesialti Nusantara',
  description:
    'Temukan biji kopi single-origin Indonesia terbaik sesuai profil selera Anda melalui kuis kalibrasi rasa, kisah petani lokal, dan sistem pengiriman terpadu.',
};

const WORKFLOW_PILLARS = [
  {
    code: '01',
    title: 'Kalibrasi Jarak Rasa',
    text: 'Skor kecocokan dihitung dari tingkat keasaman, kekentalan bodi, dan karakter sangrai Anda memakai rumus Manhattan Distance terhadap profil panen terbaru.',
  },
  {
    code: '02',
    title: 'Jejak Kebun Terbuka',
    text: 'Setiap kemasan mencantumkan nama petani, ketinggian tanam dalam satuan MDPL, metode pascapanen, serta musim panen daerah asal di Nusantara.',
  },
  {
    code: '03',
    title: 'Pembayaran & Resi Langsung',
    text: 'Langganan terhubung langsung ke QRIS dinamis sesuai nominal pesanan, tarif ekspedisi otomatis Biteship, dan pelacakan pengiriman di dasbor pelanggan.',
  },
];

export default async function HomePage() {
  const coffees = await getServerCatalog();
  const featuredCoffees = coffees.slice(0, 6);
  const totalStories = Object.keys(STORY_DATA).length;

  return (
    <div className="bv-paper-texture">
      {/* HERO: Split Roastery Field Ledger */}
      <section className="border-b border-[var(--line)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--ink-soft)]">
              <Sprout className="w-3.5 h-3.5 text-[var(--botanical)]" />
              <span>Buku Lapangan Kurator Kopi Indonesia</span>
            </div>

            <h1 className="font-serif text-[var(--t-mega)] font-bold leading-[0.94] tracking-[-0.035em] text-[var(--ink)]">
              Merangkai Rasa{' '}
              <span className="italic font-normal text-[var(--accent)]">Kopi Nusantara</span>
            </h1>

            <p className="text-[var(--ink-soft)] text-base sm:text-lg leading-[1.6] max-w-[56ch]">
              Setiap biji membawa catatan tentang tanah vulkanik, metode pascapanen, dan dedikasi petani lokal. Ukur preferensi rasa Anda lalu temukan origin Indonesia yang paling selaras.
            </p>

            <div className="flex flex-col sm:flex-row gap-3.5 pt-2">
              <Link
                href="/quiz"
                className="bv-btn px-7 py-3.5 rounded-[4px] text-xs font-semibold uppercase tracking-[0.15em] group"
              >
                <span>Mulai Kuis Selera</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/catalog"
                className="bv-btn-outline px-7 py-3.5 rounded-[4px] text-xs font-semibold uppercase tracking-[0.15em]"
              >
                Jelajahi Katalog ({coffees.length} Origin)
              </Link>
            </div>

            <dl className="grid grid-cols-3 gap-4 pt-6 border-t border-[var(--line)] max-w-xl">
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
                  Stok Aktif
                </dt>
                <dd className="font-serif text-2xl sm:text-3xl font-bold text-[var(--ink)] mt-1 bv-tabular">
                  {coffees.length} Origin
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
                  Arsip Daerah
                </dt>
                <dd className="font-serif text-2xl sm:text-3xl font-bold text-[var(--ink)] mt-1 bv-tabular">
                  {totalStories} Kebun
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
                  Rentang Elevasi
                </dt>
                <dd className="font-serif text-2xl sm:text-3xl font-bold text-[var(--ink)] mt-1 bv-tabular">
                  1.100+ MDPL
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-5">
            <HeroTasteCalibrator coffees={coffees} />
          </div>
        </div>
      </section>

      {/* SECTION 2: Featured Origin Ledger */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[var(--line)] pb-6 mb-10">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--accent)] mb-2">
              Koleksi Panen Terpilih
            </p>
            <h2 className="font-serif text-[var(--t-xl)] font-bold leading-tight text-[var(--ink)]">
              Catatan Origin Siap Seduh
            </h2>
          </div>
          <Link
            href="/catalog"
            className="bv-inline-link px-2 font-mono text-xs uppercase tracking-[0.14em] font-medium shrink-0"
          >
            Buka seluruh katalog <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredCoffees.map((item) => {
            const story = item.story || STORY_DATA[item.coffee_id];
            if (!story) return null;
            const notes = item.metadata_rasa_kopi?.[0]?.tasting_notes;

            return (
              <Link
                key={item.coffee_id}
                href={`/story/${item.coffee_id}`}
                className="bv-card group rounded-[4px] overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--surface)]">
                  <Image
                    src={story.img}
                    alt={`${item.nama_origin} dari ${story.region}`}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute top-3 left-3">
                    <span className="px-2.5 py-1 rounded-[3px] bg-[var(--ground)]/95 border border-[var(--line)] font-mono text-[11px] font-medium text-[var(--ink)] bv-tabular">
                      {story.altitude}
                    </span>
                  </div>
                  <div className="absolute top-3 right-3">
                    <span className="px-2.5 py-1 rounded-[3px] bg-[var(--ink)]/90 text-[var(--ground)] font-mono text-[11px] uppercase tracking-wider bv-tabular">
                      Stok {item.jumlah_stok_kg} kg
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--muted)] mb-2">
                      <span>{story.process}</span>
                      <span>Petani: {story.farmer}</span>
                    </div>
                    <h3 className="font-serif text-2xl font-bold text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                      {item.nama_origin}
                    </h3>
                    <p className="text-xs text-[var(--muted)] mt-1">{story.region}</p>
                    {notes && (
                      <p className="text-sm text-[var(--ink-soft)] mt-3 leading-relaxed">
                        {notes}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[var(--line)] flex items-center justify-between text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
                    <span>Baca Kisah Panen</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* SECTION 3: Workflow & API Architecture Overview */}
      <section className="border-t border-[var(--line)] bg-[var(--surface)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-4">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--botanical)] font-medium">
              Alur Kurasi &amp; Sistem
            </p>
            <h2 className="font-serif text-[var(--t-xl)] font-bold leading-tight text-[var(--ink)]">
              Dari Selera Anda ke Pintu Rumah
            </h2>
            <p className="text-sm sm:text-base text-[var(--ink-soft)] leading-relaxed">
              Seluruh proses pemilihan biji, penggabungan profil E-CRM, pembayaran QRIS, hingga pengiriman kurir terhubung otomatis.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/quiz"
                className="bv-btn px-5 py-2.5 rounded-[4px] text-xs font-semibold uppercase tracking-[0.14em]"
              >
                <Compass className="w-4 h-4" /> Mulai Kuis Rasa
              </Link>
              <Link
                href="/api-docs"
                className="bv-btn-outline px-5 py-2.5 rounded-[4px] text-xs font-semibold uppercase tracking-[0.14em]"
              >
                <Layers className="w-4 h-4" /> Buka API Explorer
              </Link>
            </div>
          </div>

          <div className="lg:col-span-8 divide-y divide-[var(--line)] border-y border-[var(--line)] bg-[var(--surface-card)] rounded-[4px]">
            {WORKFLOW_PILLARS.map((pillar) => (
              <div
                key={pillar.code}
                className="p-6 sm:p-7 grid grid-cols-1 sm:grid-cols-12 gap-4 items-start"
              >
                <span className="sm:col-span-2 font-mono text-sm font-medium text-[var(--accent)] bv-tabular">
                  [{pillar.code}]
                </span>
                <div className="sm:col-span-10 space-y-1.5">
                  <h3 className="font-serif text-xl font-bold text-[var(--ink)]">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-[var(--ink-soft)] leading-relaxed">{pillar.text}</p>
                </div>
              </div>
            ))}
            <div className="p-6 sm:p-7 flex flex-wrap items-center justify-between gap-4 bg-[var(--ground)]/60">
              <div className="flex items-center gap-2.5 text-xs font-medium text-[var(--botanical)]">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Mendukung integrasi Supabase Auth, Midtrans QRIS Dinamis, dan Biteship v1.</span>
              </div>
              <Link
                href="/auth/register"
                className="bv-inline-link px-2 font-mono text-xs uppercase tracking-[0.12em] font-medium"
              >
                Buat Akun Langganan <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
