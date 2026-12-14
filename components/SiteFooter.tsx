import Link from 'next/link';

export default function SiteFooter() {
  return (
    <footer className="border-t border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 space-y-4">
          <p className="font-serif text-3xl font-bold tracking-tight text-[var(--ink)]">
            Bean<span className="text-[var(--brass)]">Voyage</span>
          </p>
          <p className="text-sm text-[var(--ink-soft)] leading-relaxed max-w-md">
            Kurator kopi spesialti single-origin Nusantara. Menghubungkan kebun dataran tinggi petani Indonesia langsung ke ritual seduh harian Anda melalui kalibrasi rasa presisi.
          </p>
          <p className="font-mono text-xs text-[var(--muted)] bv-tabular">
            Asahan · Takengon · Kintamani · Toraja
          </p>
        </div>

        <div className="md:col-span-3 space-y-2">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--muted)] mb-3">
            Eksplorasi
          </p>
          <ul className="space-y-1 text-sm">
            <li>
              <Link href="/catalog" className="bv-nav-link text-[var(--ink)]">
                Katalog Origin
              </Link>
            </li>
            <li>
              <Link href="/quiz" className="bv-nav-link text-[var(--ink)]">
                Kuis Kalibrasi Rasa
              </Link>
            </li>
            <li>
              <Link href="/auth/login" className="bv-nav-link text-[var(--ink)]">
                Masuk Pelanggan
              </Link>
            </li>
            <li>
              <Link href="/auth/register" className="bv-nav-link text-[var(--ink)]">
                Daftar Langganan
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-4 space-y-2">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--muted)] mb-3">
            Ekosistem RESTful API
          </p>
          <ul className="space-y-1 text-sm">
            <li>
              <Link href="/api-docs" className="bv-nav-link text-[var(--ink)]">
                Konsol Dokumentasi API
              </Link>
            </li>
            <li>
              <Link href="/checkout" className="bv-nav-link text-[var(--ink)]">
                Halaman Pembayaran QRIS
              </Link>
            </li>
          </ul>
          <p className="text-xs text-[var(--muted)] pt-3 leading-relaxed">
            Terintegrasi dengan kalkulasi jarak rasa Manhattan Distance, E-CRM Smart Merge, ongkos kirim Biteship, dan QRIS Dinamis EMVCo.
          </p>
        </div>
      </div>

      <div className="border-t border-[var(--line)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--muted)]">
          <p className="bv-tabular">
            &copy; {new Date().getFullYear()} BeanVoyage Nusantara. Seluruh hak cipta dilindungi.
          </p>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em]">
            Tipografi Zodiak &amp; Switzer · Arsip Kurator Kopi
          </p>
        </div>
      </div>
    </footer>
  );
}
