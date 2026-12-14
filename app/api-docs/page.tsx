'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';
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

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH';

interface EndpointSpec {
  id: string;
  domain: 'System' | 'Product' | 'E-CRM' | 'Payment' | 'Logistics';
  method: HttpMethod;
  path: string;
  auth: 'Public' | 'Bearer Token (Member)' | 'Bearer Token (Admin)';
  summary: string;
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
    summary: 'Cek status arsitektur RESTful API & kesiapan Midtrans / Biteship Sandbox.',
    externalProvider: 'Midtrans & Biteship Env Check',
  },
  {
    id: 'products-list',
    domain: 'Product',
    method: 'GET',
    path: '/api/products',
    auth: 'Public',
    summary: 'Daftar lengkap 13 single-origin kopi Indonesia beserta metadata rasa & cerita petani.',
  },
  {
    id: 'products-detail',
    domain: 'Product',
    method: 'GET',
    path: '/api/products/coffee-001',
    auth: 'Public',
    summary: 'Detail stok, profil keasaman/body, dan histori asal-usul origin berdasarkan ID.',
  },
  {
    id: 'recommendations-post',
    domain: 'Product',
    method: 'POST',
    path: '/api/recommendations',
    auth: 'Public',
    summary: 'Kalkulator Match Score Manhattan Distance berdasarkan input preferensi keasaman & body.',
    defaultBody: JSON.stringify({ acidity: 4, body: 2, roast: 'Light' }, null, 2),
  },
  {
    id: 'recommendations-get',
    domain: 'Product',
    method: 'GET',
    path: '/api/recommendations',
    auth: 'Bearer Token (Member)',
    summary: 'Hitung Match Score terpersonalisasi dari profil_rasa_user akun yang sedang login.',
  },
  {
    id: 'crm-profile-get',
    domain: 'E-CRM',
    method: 'GET',
    path: '/api/crm/profile',
    auth: 'Bearer Token (Member)',
    summary: 'Ambil data identitas pelanggan & profil rasa Palate Quiz aktif.',
  },
  {
    id: 'crm-profile-put',
    domain: 'E-CRM',
    method: 'PUT',
    path: '/api/crm/profile',
    auth: 'Bearer Token (Member)',
    summary: 'Simpan atau kalibrasi ulang preferensi rasa pelanggan (acidity, body, roast).',
    defaultBody: JSON.stringify(
      { pref_roast: 'Medium', pref_acidity: 3, pref_body: 4, catatan_preferensi: 'Cokelat & Karamel' },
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
    summary: 'Sinkronisasi tabel User & penggabungan otomatis profil rasa Guest ke akun Member.',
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
    summary: 'Agregator KPI dasbor Customer (paket aktif, kurir, perfect match) atau Admin (MRR).',
  },
  {
    id: 'crm-subscription',
    domain: 'E-CRM',
    method: 'PATCH',
    path: '/api/crm/subscription',
    auth: 'Bearer Token (Member)',
    summary: 'Retensi pelanggan: ubah status langganan menjadi Active, Paused, atau Cancelled.',
    defaultBody: JSON.stringify({ status_aktif: 'Active' }, null, 2),
  },
  {
    id: 'crm-reviews',
    domain: 'E-CRM',
    method: 'POST',
    path: '/api/crm/reviews',
    auth: 'Bearer Token (Member)',
    summary: 'Kirim ulasan Tasting Journal (rating 1-5) & deteksi pemicu kalibrasi ulang.',
    defaultBody: JSON.stringify(
      { delivery_id: 'DELIV-UUID', skor_rating: 5, review_text: 'Aroma floral sangat terasa!' },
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
    summary: 'Ambil daftar paket langganan & saluran pembayaran Midtrans Sandbox.',
    externalProvider: 'Midtrans Core API v2',
  },
  {
    id: 'checkout',
    domain: 'Payment',
    method: 'POST',
    path: '/api/checkout',
    auth: 'Bearer Token (Member)',
    summary: 'Validasi harga server, hitung ongkir Biteship, charge Midtrans /v2/charge & buat resi.',
    externalProvider: 'Midtrans Sandbox + Biteship',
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
    summary: 'Cek status pembayaran transaksi dari Midtrans Sandbox /v2/{order_id}/status.',
    externalProvider: 'Midtrans Core API v2',
  },
  {
    id: 'payment-webhook',
    domain: 'Payment',
    method: 'POST',
    path: '/api/payment/webhook',
    auth: 'Public',
    summary: 'Penerima notifikasi asinkron Midtrans dengan verifikasi signature SHA-512.',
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
    summary: 'Cari ID area pengiriman Indonesia via Biteship /v1/maps/areas atau emsifa fallback.',
    externalProvider: 'Biteship API v1 / Emsifa',
  },
  {
    id: 'logistics-rates',
    domain: 'Logistics',
    method: 'GET',
    path: '/api/logistics/rates?tierId=tier-1&province=Sumatera%20Utara',
    auth: 'Public',
    summary: 'Kalkulasi ongkos kirim multi-kurir + aturan Gratis Ongkir sesuai Tier langganan.',
    externalProvider: 'Biteship Rates API v1',
  },
  {
    id: 'logistics-tracking',
    domain: 'Logistics',
    method: 'GET',
    path: '/api/logistics/tracking/PROSES-PACKING',
    auth: 'Bearer Token (Member)',
    summary: 'Lacak riwayat perjalanan resi pengiriman melalui Biteship /v1/trackings/{id}.',
    externalProvider: 'Biteship Tracking API v1',
  },
  {
    id: 'logistics-list',
    domain: 'Logistics',
    method: 'GET',
    path: '/api/logistics',
    auth: 'Bearer Token (Admin)',
    summary: 'Daftar seluruh antrean pengiriman pelanggan untuk Admin Logistics Command Center.',
  },
  {
    id: 'logistics-patch',
    domain: 'Logistics',
    method: 'PATCH',
    path: '/api/logistics/DELIV-UUID',
    auth: 'Bearer Token (Admin)',
    summary: 'Perbarui status pengiriman (Processing -> Shipped -> Delivered) & nomor resi.',
    defaultBody: JSON.stringify({ status: 'Shipped', nomor_resi: 'JNE-BV-2026001' }, null, 2),
  },
];

const METHOD_BADGE: Record<HttpMethod, string> = {
  GET: 'bg-emerald-950/60 text-emerald-300 border-emerald-700/60',
  POST: 'bg-amber-950/60 text-[#D4AF37] border-[#D4AF37]/60',
  PUT: 'bg-sky-950/60 text-sky-300 border-sky-700/60',
  PATCH: 'bg-purple-950/60 text-purple-300 border-purple-700/60',
};

const DOMAIN_ICON: Record<EndpointSpec['domain'], React.ReactNode> = {
  System: <Activity className="w-4 h-4 text-[#D4AF37]" />,
  Product: <Package className="w-4 h-4 text-[#D4AF37]" />,
  'E-CRM': <Users className="w-4 h-4 text-[#D4AF37]" />,
  Payment: <CreditCard className="w-4 h-4 text-[#D4AF37]" />,
  Logistics: <Truck className="w-4 h-4 text-[#D4AF37]" />,
};

export default function ApiDocsPage() {
  const [selectedId, setSelectedId] = useState<string>('health');
  const [customPath, setCustomPath] = useState<string>('/api/health');
  const [requestBody, setRequestBody] = useState<string>('');
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [healthStatus, setHealthStatus] = useState<{
    midtrans: boolean;
    biteship: boolean;
  } | null>(null);
  const [running, setRunning] = useState(false);
  const [responseMeta, setResponseMeta] = useState<{
    status: number;
    latencyMs: number;
    body: string;
  } | null>(null);

  const activeSpec = ENDPOINTS.find((e) => e.id === selectedId) || ENDPOINTS[0];

  useEffect(() => {
    const loadSessionAndHealth = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session) {
        setAccessToken(session.access_token);
        setUserEmail(session.user.email || null);
      }

      try {
        const res = await fetch('/api/health', { cache: 'no-store' });
        const json = await res.json();
        if (json?.data?.integrations) {
          setHealthStatus({
            midtrans: Boolean(json.data.integrations.midtrans_sandbox?.configured),
            biteship: Boolean(json.data.integrations.biteship_sandbox?.configured),
          });
        }
      } catch {
        // Ignore initial health check error
      }
    };
    loadSessionAndHealth();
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
    <div className="min-h-screen bg-[#0a0a0a] text-gray-100 font-sans p-6 md:p-10">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2a2a2a] pb-6 mb-8">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-gray-400 hover:text-[#D4AF37] mb-3"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda
            </Link>
            <h1 className="font-serif text-3xl md:text-4xl text-[#D4AF37]">
              BeanVoyage RESTful API Explorer
            </h1>
            <p className="text-sm text-gray-400 mt-1">
              Dokumentasi & konsol uji langsung Next.js Route Handlers (Product, E-CRM, Midtrans
              Payment Gateway, & Biteship Logistics).
            </p>
          </div>

          <div className="flex flex-wrap gap-3 text-xs">
            <div className="px-3.5 py-2 rounded border border-[#333] bg-[#141414] flex items-center gap-2">
              <ShieldCheck
                className={`w-4 h-4 ${accessToken ? 'text-emerald-400' : 'text-amber-400'}`}
              />
              <span>
                {accessToken ? `Login: ${userEmail || 'Member'}` : 'Guest (Belum Login)'}
              </span>
            </div>
            {healthStatus && (
              <>
                <div className="px-3.5 py-2 rounded border border-[#333] bg-[#141414] flex items-center gap-2">
                  <CheckCircle2
                    className={`w-4 h-4 ${
                      healthStatus.midtrans ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  />
                  <span>
                    Midtrans: {healthStatus.midtrans ? 'Sandbox Live' : 'Simulasi Fallback'}
                  </span>
                </div>
                <div className="px-3.5 py-2 rounded border border-[#333] bg-[#141414] flex items-center gap-2">
                  <CheckCircle2
                    className={`w-4 h-4 ${
                      healthStatus.biteship ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  />
                  <span>
                    Biteship: {healthStatus.biteship ? 'Sandbox Live' : 'Fallback Matrix'}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Endpoint Catalog Sidebar */}
          <div className="lg:col-span-5 space-y-2 max-h-[75vh] overflow-y-auto pr-1">
            {ENDPOINTS.map((spec) => {
              const isSelected = spec.id === activeSpec.id;
              return (
                <button
                  key={spec.id}
                  onClick={() => handleSelectEndpoint(spec)}
                  className={`w-full text-left p-3.5 rounded-sm border transition-colors ${
                    isSelected
                      ? 'bg-[#1a1608] border-[#D4AF37]'
                      : 'bg-[#121212] border-[#262626] hover:border-[#444]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                          METHOD_BADGE[spec.method]
                        }`}
                      >
                        {spec.method}
                      </span>
                      <span className="font-mono text-xs text-white truncate">{spec.path}</span>
                    </div>
                    <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-gray-400">
                      {DOMAIN_ICON[spec.domain]}
                      {spec.domain}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed">{spec.summary}</p>
                </button>
              );
            })}
          </div>

          {/* Interactive Runner */}
          <div className="lg:col-span-7 bg-[#121212] border border-[#2a2a2a] rounded-sm p-6 flex flex-col gap-5 h-fit">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#262626] pb-4">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-[#D4AF37] font-bold">
                  {activeSpec.domain} Module · {activeSpec.auth}
                </span>
                <h2 className="font-serif text-xl text-white mt-1">{activeSpec.summary}</h2>
                {activeSpec.externalProvider && (
                  <p className="text-xs text-emerald-400 mt-1">
                    Integrasi Eksternal: {activeSpec.externalProvider}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="px-4 py-3 bg-[#1a1a1a] border border-[#333] rounded-sm font-mono text-xs font-bold text-[#D4AF37] flex items-center justify-center">
                {activeSpec.method}
              </div>
              <input
                type="text"
                value={customPath}
                onChange={(e) => setCustomPath(e.target.value)}
                className="flex-1 bg-[#1a1a1a] border border-[#333] px-4 py-3 rounded-sm font-mono text-xs text-white focus:border-[#D4AF37] outline-none"
              />
              <button
                onClick={handleExecute}
                disabled={running}
                className="px-6 py-3 bg-[#D4AF37] hover:bg-[#b5952f] text-black font-bold text-xs uppercase tracking-widest rounded-sm flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                {running ? 'Memproses...' : 'Kirim Request'}
              </button>
            </div>

            {activeSpec.method !== 'GET' && (
              <div>
                <label className="block text-[11px] uppercase tracking-widest text-gray-400 mb-2">
                  JSON Request Body
                </label>
                <textarea
                  value={requestBody}
                  onChange={(e) => setRequestBody(e.target.value)}
                  rows={7}
                  className="w-full bg-[#0d0d0d] border border-[#333] p-4 rounded-sm font-mono text-xs text-emerald-200 focus:border-[#D4AF37] outline-none"
                />
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] uppercase tracking-widest text-gray-400">
                  HTTP Response
                </span>
                {responseMeta && (
                  <div className="flex items-center gap-3 font-mono text-xs">
                    <span
                      className={
                        responseMeta.status >= 200 && responseMeta.status < 300
                          ? 'text-emerald-400'
                          : 'text-red-400'
                      }
                    >
                      Status: {responseMeta.status}
                    </span>
                    <span className="text-gray-400">{responseMeta.latencyMs} ms</span>
                  </div>
                )}
              </div>
              <pre className="w-full min-h-[260px] max-h-[420px] overflow-auto bg-[#080808] border border-[#262626] p-4 rounded-sm font-mono text-xs text-gray-200 whitespace-pre-wrap">
                {responseMeta
                  ? responseMeta.body
                  : '// Klik "Kirim Request" untuk mengeksekusi endpoint dan melihat respons JSON.'}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
