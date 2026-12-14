'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Package,
  Play,
  ShieldCheck,
  Truck,
  Users,
} from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH';

interface EndpointSpec {
  id: string;
  domain: 'System' | 'Product' | 'E-CRM' | 'Payment' | 'Logistics';
  method: HttpMethod;
  path: string;
  auth: 'Public' | 'Bearer Token (Member)' | 'Bearer Token (Admin)';
  shortTitle: string;
  detailDescription: string;
  defaultBody?: string;
  externalProvider?: string;
}

const ENDPOINTS: EndpointSpec[] = [
  {
    id: 'health',
    domain: 'System',
    method: 'GET',
    path: '/api/health',
    auth: 'Public',
    shortTitle: 'Pemeriksaan kesehatan sistem API',
    detailDescription:
      'Memeriksa status arsitektur Next.js RESTful API, koneksi database Supabase, serta kesiapan payment gateway dan layanan ekspedisi.',
    externalProvider: 'Midtrans & Biteship Env Check',
  },
  {
    id: 'products-list',
    domain: 'Product',
    method: 'GET',
    path: '/api/products',
    auth: 'Public',
    shortTitle: 'Katalog origin kopi Nusantara',
    detailDescription:
      'Mengambil koleksi single-origin kopi Indonesia aktif dari basis data lengkap dengan metadata rasa dan kisah petani.',
  },
  {
    id: 'products-detail',
    domain: 'Product',
    method: 'GET',
    path: '/api/products/coffee-001',
    auth: 'Public',
    shortTitle: 'Detail origin & stok per ID',
    detailDescription:
      'Menampilkan rincian stok sangrai, nilai keasaman dan kekentalan, serta catatan historis asal kebun berdasarkan ID kopi.',
  },
  {
    id: 'recommendations-post',
    domain: 'Product',
    method: 'POST',
    path: '/api/recommendations',
    auth: 'Public',
    shortTitle: 'Kalkulasi skor kecocokan tamu',
    detailDescription:
      'Menghitung Match Score Manhattan Distance langsung dari parameter keasaman, bodi, dan sangrai yang dikirim klien.',
    defaultBody: JSON.stringify({ acidity: 4, body: 2, roast: 'Light' }, null, 2),
  },
  {
    id: 'recommendations-get',
    domain: 'Product',
    method: 'GET',
    path: '/api/recommendations',
    auth: 'Bearer Token (Member)',
    shortTitle: 'Rekomendasi personal akun aktif',
    detailDescription:
      'Menghitung pemeringkatan Match Score otomatis berbasis profil_rasa_user milik pelanggan yang sedang terautentikasi.',
  },
  {
    id: 'crm-profile-get',
    domain: 'E-CRM',
    method: 'GET',
    path: '/api/crm/profile',
    auth: 'Bearer Token (Member)',
    shortTitle: 'Ambil profil rasa pelanggan',
    detailDescription:
      'Mengembalikan data identitas akun pelanggan beserta preferensi Palate Quiz aktif dari E-CRM.',
  },
  {
    id: 'crm-profile-put',
    domain: 'E-CRM',
    method: 'PUT',
    path: '/api/crm/profile',
    auth: 'Bearer Token (Member)',
    shortTitle: 'Kalibrasi ulang profil rasa',
    detailDescription:
      'Memperbarui preferensi keasaman, kekentalan, sangrai, serta catatan pribadi pelanggan terautentikasi.',
    defaultBody: JSON.stringify(
      {
        pref_roast: 'Medium',
        pref_acidity: 3,
        pref_body: 4,
        catatan_preferensi: 'Cokelat & Karamel',
      },
      null,
      2
    ),
  },
  {
    id: 'crm-smart-merge',
    domain: 'E-CRM',
    method: 'POST',
    path: '/api/crm/smart-merge',
    auth: 'Bearer Token (Member)',
    shortTitle: 'Penggabungan profil Guest ke Member',
    detailDescription:
      'Menyelaraskan data pengguna saat login/registrasi dan memindahkan hasil kuis tamu ke akun pelanggan secara atomik.',
    defaultBody: JSON.stringify(
      { guestPreference: { roast: 'Light', acidity: 4, body: 2, notes: 'Floral' } },
      null,
      2
    ),
  },
  {
    id: 'crm-dashboard',
    domain: 'E-CRM',
    method: 'GET',
    path: '/api/crm/dashboard',
    auth: 'Bearer Token (Member)',
    shortTitle: 'Agregator KPI dasbor E-CRM',
    detailDescription:
      'Menghimpun ringkasan paket langganan, kurir terakhir, kecocokan kopi tertinggi (Customer), atau statistik MRR (Admin).',
  },
  {
    id: 'crm-subscription',
    domain: 'E-CRM',
    method: 'PATCH',
    path: '/api/crm/subscription',
    auth: 'Bearer Token (Member)',
    shortTitle: 'Kontrol retensi status langganan',
    detailDescription:
      'Memungkinkan pelanggan mengubah status langganan menjadi Active, Paused, atau Cancelled secara mandiri.',
    defaultBody: JSON.stringify({ status_aktif: 'Active' }, null, 2),
  },
  {
    id: 'crm-reviews',
    domain: 'E-CRM',
    method: 'POST',
    path: '/api/crm/reviews',
    auth: 'Bearer Token (Member)',
    shortTitle: 'Ulasan Tasting Journal & kalibrasi',
    detailDescription:
      'Mencatat rating (1 sampai 5) atas pengiriman diterima sekaligus mendeteksi pemicu rekomendasi kalibrasi ulang.',
    defaultBody: JSON.stringify(
      {
        delivery_id: 'DELIV-UUID',
        skor_rating: 5,
        review_text: 'Aroma bunga sangat terasa!',
      },
      null,
      2
    ),
  },
  {
    id: 'payment-methods',
    domain: 'Payment',
    method: 'GET',
    path: '/api/payment/methods',
    auth: 'Public',
    shortTitle: 'Daftar paket & kanal pembayaran',
    detailDescription:
      'Mengirimkan daftar paket langganan beserta kanal pembayaran yang didukung oleh gateway Midtrans.',
    externalProvider: 'Midtrans Core API v2',
  },
  {
    id: 'checkout',
    domain: 'Payment',
    method: 'POST',
    path: '/api/checkout',
    auth: 'Bearer Token (Member)',
    shortTitle: 'Transaksi checkout & pembuatan resi',
    detailDescription:
      'Memvalidasi harga di server, menghitung ongkir Biteship, memproses tagihan Midtrans/QRIS dinamis, dan mencatat pesanan.',
    externalProvider: 'Midtrans + Biteship',
    defaultBody: JSON.stringify(
      {
        tierId: 'tier-2',
        address: 'Jl. Jenderal Ahmad Yani No. 10, Kisaran, Sumatera Utara',
        paymentMethod: 'qris',
        courierCode: 'jne',
        destinationProvince: 'Sumatera Utara',
      },
      null,
      2
    ),
  },
  {
    id: 'payment-status',
    domain: 'Payment',
    method: 'GET',
    path: '/api/payment/status/BV-SAMPLE-ORDER',
    auth: 'Bearer Token (Member)',
    shortTitle: 'Status penyelesaian transaksi',
    detailDescription:
      'Memeriksa status settlement atau pending transaksi pesanan langsung dari Midtrans Core API.',
    externalProvider: 'Midtrans Core API v2',
  },
  {
    id: 'payment-webhook',
    domain: 'Payment',
    method: 'POST',
    path: '/api/payment/webhook',
    auth: 'Public',
    shortTitle: 'Webhook notifikasi asinkron Midtrans',
    detailDescription:
      'Menerima callback pembaruan status pembayaran dengan verifikasi kriptografi tanda tangan SHA-512.',
    externalProvider: 'Midtrans Webhook Signature',
    defaultBody: JSON.stringify(
      {
        order_id: 'BV-SAMPLE-001',
        status_code: '200',
        gross_amount: '289000.00',
        transaction_status: 'settlement',
        payment_type: 'qris',
        signature_key: 'test-signature',
      },
      null,
      2
    ),
  },
  {
    id: 'logistics-regions',
    domain: 'Logistics',
    method: 'GET',
    path: '/api/logistics/regions?q=Jakarta',
    auth: 'Public',
    shortTitle: 'Pencarian wilayah pengiriman',
    detailDescription:
      'Menemukan kode area tujuan Indonesia via layanan peta Biteship atau fallback wilayah administratif.',
    externalProvider: 'Biteship API v1 / Emsifa',
  },
  {
    id: 'logistics-rates',
    domain: 'Logistics',
    method: 'GET',
    path: '/api/logistics/rates?tierId=tier-1&province=Sumatera%20Utara',
    auth: 'Public',
    shortTitle: 'Kalkulator tarif kurir multi-ekspedisi',
    detailDescription:
      'Menghitung ongkos kirim ekspedisi beserta aturan bebas ongkir sesuai tingkatan langganan.',
    externalProvider: 'Biteship Rates API v1',
  },
  {
    id: 'logistics-tracking',
    domain: 'Logistics',
    method: 'GET',
    path: '/api/logistics/tracking/PROSES-PACKING',
    auth: 'Bearer Token (Member)',
    shortTitle: 'Pelacakan perjalanan resi pengiriman',
    detailDescription:
      'Melacak histori status perjalanan paket berdasarkan nomor resi via integrasi Biteship Tracking.',
    externalProvider: 'Biteship Tracking API v1',
  },
  {
    id: 'logistics-list',
    domain: 'Logistics',
    method: 'GET',
    path: '/api/logistics',
    auth: 'Bearer Token (Admin)',
    shortTitle: 'Antrean pengiriman logistik admin',
    detailDescription:
      'Menampilkan seluruh antrean pengiriman pelanggan untuk kebutuhan monitoring dan pengisian resi oleh Admin.',
  },
  {
    id: 'logistics-patch',
    domain: 'Logistics',
    method: 'PATCH',
    path: '/api/logistics/DELIV-UUID',
    auth: 'Bearer Token (Admin)',
    shortTitle: 'Pembaruan status & nomor resi',
    detailDescription:
      'Memperbarui status kiriman (Processing, Shipped, Delivered) sekaligus menyematkan nomor resi ekspedisi.',
    defaultBody: JSON.stringify({ status: 'Shipped', nomor_resi: 'JNE-BV-2026001' }, null, 2),
  },
];

const METHOD_BADGE: Record<HttpMethod, string> = {
  GET: 'bg-[#2E5238]/12 text-[#1E3A26] border-[#2E5238]/35',
  POST: 'bg-[#A64B2A]/12 text-[#82361A] border-[#A64B2A]/35',
  PUT: 'bg-[#8C6414]/15 text-[#66460B] border-[#8C6414]/35',
  PATCH: 'bg-[#1A1410]/10 text-[#1A1410] border-[#1A1410]/30',
};

const DOMAIN_ICON: Record<EndpointSpec['domain'], React.ReactNode> = {
  System: <Activity className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />,
  Product: <Package className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />,
  'E-CRM': <Users className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />,
  Payment: <CreditCard className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />,
  Logistics: <Truck className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />,
};

export default function ApiDocsClient() {
  const [selectedId, setSelectedId] = useState<string>('health');
  const [customPath, setCustomPath] = useState<string>('/api/health');
  const [requestBody, setRequestBody] = useState<string>('');
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [healthStatus, setHealthStatus] = useState<{
    loaded: boolean;
    midtrans: boolean;
    biteship: boolean;
  }>({ loaded: false, midtrans: false, biteship: false });
  const [running, setRunning] = useState(false);
  const [responseMeta, setResponseMeta] = useState<{
    status: number;
    latencyMs: number;
    body: string;
  } | null>(null);

  const activeSpec = ENDPOINTS.find((e) => e.id === selectedId) || ENDPOINTS[0];

  useEffect(() => {
    let active = true;
    const loadSessionAndHealth = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (active && session) {
          setAccessToken(session.access_token);
          setUserEmail(session.user.email || null);
        }

        const res = await fetch('/api/health', { cache: 'no-store' });
        const json = await res.json();
        if (active && json?.data?.integrations) {
          setHealthStatus({
            loaded: true,
            midtrans: Boolean(json.data.integrations.midtrans_sandbox?.configured),
            biteship: Boolean(json.data.integrations.biteship_sandbox?.configured),
          });
        }
      } catch {
        if (active) {
          setHealthStatus({ loaded: true, midtrans: false, biteship: false });
        }
      }
    };

    loadSessionAndHealth();
    return () => {
      active = false;
    };
  }, []);

  const handleSelectEndpoint = (spec: EndpointSpec) => {
    setSelectedId(spec.id);
    setCustomPath(spec.path);
    setRequestBody(spec.defaultBody || '');
    setResponseMeta(null);
  };

  const handleExecute = async () => {
    setRunning(true);
    const start = performance.now();
    try {
      const headers: Record<string, string> = {};
      if (accessToken) {
        headers.Authorization = `Bearer ${accessToken}`;
      }
      const init: RequestInit = {
        method: activeSpec.method,
        headers,
      };
      if (activeSpec.method !== 'GET' && requestBody.trim()) {
        headers['Content-Type'] = 'application/json';
        init.body = requestBody;
      }

      const res = await fetch(customPath, init);
      const text = await res.text();
      let formatted = text;
      try {
        formatted = JSON.stringify(JSON.parse(text), null, 2);
      } catch {
        // Leave non-JSON body raw
      }
      setResponseMeta({
        status: res.status,
        latencyMs: Math.round(performance.now() - start),
        body: formatted,
      });
    } catch (err) {
      setResponseMeta({
        status: 0,
        latencyMs: Math.round(performance.now() - start),
        body: JSON.stringify({ error: (err as Error).message }, null, 2),
      });
    } finally {
      setRunning(false);
    }
  };

  return (
    <section className="bv-paper-texture py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header Strip (fixed status layout prevents CLS) */}
        <div className="border-b border-[var(--line)] pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3">
            <Link
              href="/"
              className="bv-inline-link px-2 font-mono text-xs uppercase tracking-[0.14em]"
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1.5" /> Kembali ke Beranda
            </Link>
            <h1 className="font-serif text-[var(--t-xl)] font-bold leading-tight text-[var(--ink)]">
              BeanVoyage RESTful API Explorer
            </h1>
            <p className="text-sm sm:text-base text-[var(--ink-soft)] max-w-2xl leading-relaxed">
              Dokumentasi dan konsol pengujian langsung Route Handler Next.js untuk modul Produk, E-CRM, Pembayaran Midtrans/QRIS, dan Logistik Biteship.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 text-xs shrink-0">
            <div className="min-h-[40px] px-3.5 py-2 rounded-[4px] border border-[var(--line)] bg-[var(--surface-card)] flex items-center gap-2 font-mono text-[11px] text-[var(--ink)]">
              <ShieldCheck
                className={`w-4 h-4 ${accessToken ? 'text-[var(--botanical)]' : 'text-[var(--brass)]'}`}
                aria-hidden="true"
              />
              <span>{accessToken ? `Sesi: ${userEmail || 'Member'}` : 'Status: Guest'}</span>
            </div>

            <div className="min-h-[40px] px-3.5 py-2 rounded-[4px] border border-[var(--line)] bg-[var(--surface-card)] flex items-center gap-2 font-mono text-[11px] text-[var(--ink)]">
              <CheckCircle2
                className={`w-4 h-4 ${
                  !healthStatus.loaded
                    ? 'text-[var(--muted)]'
                    : healthStatus.midtrans
                      ? 'text-[var(--botanical)]'
                      : 'text-[var(--accent)]'
                }`}
                aria-hidden="true"
              />
              <span>
                Midtrans:{' '}
                {!healthStatus.loaded
                  ? 'Memeriksa...'
                  : healthStatus.midtrans
                    ? 'Terhubung'
                    : 'Mode Cadangan'}
              </span>
            </div>

            <div className="min-h-[40px] px-3.5 py-2 rounded-[4px] border border-[var(--line)] bg-[var(--surface-card)] flex items-center gap-2 font-mono text-[11px] text-[var(--ink)]">
              <CheckCircle2
                className={`w-4 h-4 ${
                  !healthStatus.loaded
                    ? 'text-[var(--muted)]'
                    : healthStatus.biteship
                      ? 'text-[var(--botanical)]'
                      : 'text-[var(--accent)]'
                }`}
                aria-hidden="true"
              />
              <span>
                Biteship:{' '}
                {!healthStatus.loaded
                  ? 'Memeriksa...'
                  : healthStatus.biteship
                    ? 'Terhubung'
                    : 'Matriks Lokal'}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Endpoint Sidebar (no nested height clipping on mobile) */}
          <div className="lg:col-span-5 space-y-2.5 lg:max-h-[76vh] lg:overflow-y-auto lg:pr-1">
            {ENDPOINTS.map((spec) => {
              const isSelected = spec.id === activeSpec.id;
              return (
                <button
                  type="button"
                  key={spec.id}
                  onClick={() => handleSelectEndpoint(spec)}
                  aria-pressed={isSelected}
                  className={`w-full text-left p-4 rounded-[4px] border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#1A1410] text-[#FAF7F0] border-[#1A1410] shadow-md hover:bg-[#2A211B] hover:-translate-y-0.5'
                      : 'bg-[var(--surface-card)] text-[var(--ink)] border-[var(--line)] hover:border-[var(--ink)] hover:bg-[var(--surface)] hover:-translate-y-0.5'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border shrink-0 ${
                          isSelected
                            ? 'bg-[#FAF7F0] text-[#1A1410] border-[#FAF7F0]'
                            : METHOD_BADGE[spec.method]
                        }`}
                      >
                        {spec.method}
                      </span>
                      <span
                        className={`font-mono text-xs truncate ${
                          isSelected ? 'text-[#FFFDF8]' : 'text-[var(--ink)]'
                        }`}
                      >
                        {spec.path}
                      </span>
                    </div>
                    <span
                      className={`flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider shrink-0 ${
                        isSelected ? 'text-[#F2D98A]' : 'text-[var(--muted)]'
                      }`}
                    >
                      {DOMAIN_ICON[spec.domain]}
                      {spec.domain}
                    </span>
                  </div>
                  <p
                    className={`text-xs leading-relaxed ${
                      isSelected ? 'text-[#D9CEBC]' : 'text-[var(--ink-soft)]'
                    }`}
                  >
                    {spec.shortTitle}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Interactive Runner Console */}
          <div className="lg:col-span-7 bv-card rounded-[4px] p-6 sm:p-8 flex flex-col gap-6">
            <div className="border-b border-[var(--line)] pb-5 space-y-2">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--accent)] font-semibold">
                {activeSpec.domain} Module · {activeSpec.auth}
              </p>
              <h2 className="font-serif text-2xl font-bold text-[var(--ink)]">
                {activeSpec.shortTitle}
              </h2>
              <p className="text-sm text-[var(--ink-soft)] leading-relaxed">
                {activeSpec.detailDescription}
              </p>
              {activeSpec.externalProvider && (
                <p className="font-mono text-xs text-[var(--botanical)] font-medium pt-1">
                  Integrasi Eksternal: {activeSpec.externalProvider}
                </p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="min-h-[44px] px-4 py-2.5 bg-[var(--surface)] border border-[var(--line)] rounded-[4px] font-mono text-xs font-bold text-[var(--ink)] flex items-center justify-center shrink-0">
                {activeSpec.method}
              </div>
              <div className="flex-1">
                <label htmlFor="api-custom-path" className="sr-only">
                  Path Endpoint RESTful API
                </label>
                <input
                  id="api-custom-path"
                  type="text"
                  value={customPath}
                  onChange={(e) => setCustomPath(e.target.value)}
                  className="w-full min-h-[44px] bg-[var(--ground)] border border-[var(--line)] focus:border-[var(--ink)] px-4 py-2.5 rounded-[4px] font-mono text-xs text-[var(--ink)] outline-none transition-colors"
                />
              </div>
              <button
                type="button"
                onClick={handleExecute}
                disabled={running}
                className="bv-btn px-6 py-2.5 rounded-[4px] font-semibold text-xs uppercase tracking-[0.14em] disabled:opacity-50 cursor-pointer shrink-0"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{running ? 'Memproses...' : 'Kirim Request'}</span>
              </button>
            </div>

            {activeSpec.method !== 'GET' && (
              <div className="space-y-2">
                <label
                  htmlFor="api-json-body"
                  className="block font-mono text-xs uppercase tracking-[0.14em] font-semibold text-[var(--ink)]"
                >
                  JSON Request Body
                </label>
                <textarea
                  id="api-json-body"
                  value={requestBody}
                  onChange={(e) => setRequestBody(e.target.value)}
                  rows={7}
                  className="w-full bg-[#1A1410] border border-[var(--line)] p-4 rounded-[4px] font-mono text-xs text-[#F2D98A] focus:border-[var(--accent)] outline-none"
                />
              </div>
            )}

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--muted)] font-medium">
                  HTTP Response
                </span>
                {responseMeta && (
                  <div className="flex items-center gap-3 font-mono text-xs bv-tabular">
                    <span
                      className={
                        responseMeta.status >= 200 && responseMeta.status < 300
                          ? 'text-[var(--botanical)] font-semibold'
                          : 'text-[var(--accent)] font-semibold'
                      }
                    >
                      Status: {responseMeta.status}
                    </span>
                    <span className="text-[var(--muted)]">{responseMeta.latencyMs} ms</span>
                  </div>
                )}
              </div>
              <pre className="w-full min-h-[260px] max-h-[420px] overflow-auto bg-[#1A1410] border border-[#3B2F27] p-4 rounded-[4px] font-mono text-xs text-[#FAF7F0] whitespace-pre-wrap leading-relaxed">
                {responseMeta
                  ? responseMeta.body
                  : '// Klik "Kirim Request" untuk mengeksekusi endpoint dan melihat respons JSON.'}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
