'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RefreshCw,
  Search,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { apiFetch } from '@/lib/apiClient';
import BeanVoyageQrisCard from '@/components/BeanVoyageQrisCard';
import type { CourierRateOption, ShippingArea } from '@/lib/biteshipClient';
import type { MidtransChargeResult } from '@/lib/midtransClient';
import { SUBSCRIPTION_TIERS, SubscriptionTier, formatRupiah } from '@/lib/constants';

const CHECKOUT_LOADING_FALLBACK = (
  <section className="bv-paper-texture min-h-[70vh] flex items-center justify-center p-10">
    <div className="bv-card px-6 py-4 rounded-[4px] font-mono text-xs uppercase tracking-[0.18em] text-[var(--ink-soft)]">
      Memuat Detail Pesanan...
    </div>
  </section>
);

function formatPaymentStatus(raw: string): string {
  const normalized = raw.toLowerCase().trim();
  if (normalized === 'settlement' || normalized === 'capture') return 'Lunas';
  if (normalized === 'pending') return 'Menunggu Pembayaran';
  if (normalized === 'expire' || normalized === 'cancel' || normalized === 'deny') {
    return 'Dibatalkan / Kedaluwarsa';
  }
  return raw;
}

interface CheckoutSuccessPayload {
  order_id: string;
  tier: { tier_id: string; nama_tier: string; base_price: number };
  shipping: {
    provider: string;
    province: string;
    courier_code: string;
    courier_name: string;
    service_name: string;
    shipping_cost: number;
    free_shipping_applied: boolean;
  };
  total_amount: number;
  transaction: MidtransChargeResult;
  recommended_coffee: { coffee_id: string; nama_origin: string };
}

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedTierKey = (searchParams.get('tier') || 'tier-1').toLowerCase();
  const fallbackTier = SUBSCRIPTION_TIERS[requestedTierKey] || SUBSCRIPTION_TIERS['tier-1'];

  const [loading, setLoading] = useState(true);
  const [address, setAddress] = useState('');
  const [fullName, setFullName] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('qris');
  const [bankCode, setBankCode] = useState('bca');
  const [selectedTier, setSelectedTier] = useState<SubscriptionTier>(fallbackTier);

  const [areaQuery, setAreaQuery] = useState('Jakarta');
  const [areas, setAreas] = useState<ShippingArea[]>([]);
  const [selectedArea, setSelectedArea] = useState<ShippingArea | null>(null);
  const [rates, setRates] = useState<CourierRateOption[]>([]);
  const [selectedRateKey, setSelectedRateKey] = useState<string>('jne-reg');
  const [loadingRates, setLoadingRates] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [checkoutResult, setCheckoutResult] = useState<CheckoutSuccessPayload | null>(null);
  const [statusCheckResult, setStatusCheckResult] = useState<Record<string, unknown> | null>(null);
  const [checkingStatus, setCheckingStatus] = useState(false);

  const fetchCourierRates = useCallback(
    async (tierId: string, area?: ShippingArea | null) => {
      setLoadingRates(true);
      try {
        const params = new URLSearchParams({
          tierId,
          province: area?.province || 'DKI Jakarta',
        });
        if (area?.id) params.set('areaId', area.id);
        if (area?.postal_code) params.set('postalCode', String(area.postal_code));

        const res = await apiFetch<{ provider: string; rates: CourierRateOption[] }>(
          `/api/logistics/rates?${params.toString()}`
        );
        if (res.data?.rates && res.data.rates.length > 0) {
          setRates(res.data.rates);
          const first = res.data.rates[0];
          setSelectedRateKey(`${first.courier_code}-${first.service_code}`);
        }
      } catch (err) {
        console.error('Failed loading courier rates:', err);
      } finally {
        setLoadingRates(false);
      }
    },
    []
  );

  const handleSearchRegions = async () => {
    try {
      const res = await apiFetch<{ provider: string; areas: ShippingArea[] }>(
        `/api/logistics/regions?q=${encodeURIComponent(areaQuery || 'Jakarta')}`
      );
      if (res.data?.areas) {
        setAreas(res.data.areas);
        if (res.data.areas.length > 0) {
          const firstArea = res.data.areas[0];
          setSelectedArea(firstArea);
          await fetchCourierRates(selectedTier.tier_id, firstArea);
        }
      }
    } catch (err) {
      console.error('Region search error:', err);
    }
  };

  useEffect(() => {
    async function loadData() {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.user) {
        router.push('/auth/register');
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push('/auth/register');
        return;
      }

      try {
        const [methodsRes, profileRes, regionsRes] = await Promise.all([
          apiFetch<{ tiers: SubscriptionTier[] }>('/api/payment/methods'),
          apiFetch<{ user: { nama_lengkap?: string; alamat_pengiriman?: string } }>(
            '/api/crm/profile'
          ),
          apiFetch<{ areas: ShippingArea[] }>('/api/logistics/regions?q=Jakarta'),
        ]);

        const matchedTier =
          methodsRes.data?.tiers?.find((row) => row.tier_id.toLowerCase() === requestedTierKey) ||
          fallbackTier;
        setSelectedTier(matchedTier);

        if (profileRes.data?.user?.alamat_pengiriman) {
          setAddress(profileRes.data.user.alamat_pengiriman);
        }
        if (profileRes.data?.user?.nama_lengkap) {
          setFullName(profileRes.data.user.nama_lengkap);
        }

        const initialAreas = regionsRes.data?.areas || [];
        setAreas(initialAreas);
        const defaultArea = initialAreas[0] || null;
        setSelectedArea(defaultArea);

        await fetchCourierRates(matchedTier.tier_id, defaultArea);
      } catch (err) {
        console.error('Checkout load error:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [router, requestedTierKey, fallbackTier, fetchCourierRates]);

  const activeRate =
    rates.find((r) => `${r.courier_code}-${r.service_code}` === selectedRateKey) || rates[0];
  const shippingCost = activeRate ? activeRate.final_price : 0;
  const totalAmount = selectedTier.harga_bulanan + shippingCost;

  const handlePayment = async () => {
    setErrorMsg(null);
    if (!address || address.trim().length < 5) {
      setErrorMsg('Mohon isi alamat pengiriman lengkap (minimal 5 karakter).');
      return;
    }

    setIsProcessing(true);
    try {
      const res = await apiFetch<CheckoutSuccessPayload>('/api/checkout', {
        method: 'POST',
        body: JSON.stringify({
          tierId: selectedTier.tier_id,
          address,
          fullName,
          paymentMethod,
          bankCode: paymentMethod === 'bank_transfer' ? bankCode : undefined,
          courierCode: activeRate?.courier_code || 'jne',
          courierService: activeRate?.service_code || 'reg',
          destinationProvince: selectedArea?.province || 'DKI Jakarta',
          destinationAreaId: selectedArea?.id,
          destinationPostalCode: selectedArea?.postal_code,
        }),
      });

      if (res.data) {
        setCheckoutResult(res.data);
      }
    } catch (error) {
      setErrorMsg((error as Error).message || 'Terjadi kesalahan saat memproses pembayaran.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCheckTransactionStatus = async () => {
    if (!checkoutResult?.order_id) return;
    setCheckingStatus(true);
    try {
      const res = await apiFetch<Record<string, unknown>>(
        `/api/payment/status/${encodeURIComponent(checkoutResult.order_id)}`
      );
      if (res.data) setStatusCheckResult(res.data);
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setCheckingStatus(false);
    }
  };

  if (loading) return CHECKOUT_LOADING_FALLBACK;

  if (checkoutResult) {
    const tx = checkoutResult.transaction;
    const displayStatus = formatPaymentStatus(
      String(statusCheckResult?.transaction_status || tx.transaction_status)
    );
    return (
      <section className="bv-paper-texture py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto bv-card p-6 sm:p-10 rounded-[4px] space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-5">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-7 h-7 text-[var(--botanical)] shrink-0" aria-hidden="true" />
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--accent)] font-semibold">
                  Konfirmasi Pesanan
                </p>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--ink)]">
                  Selesaikan Pembayaran
                </h1>
              </div>
            </div>
            <span className="px-3.5 py-1.5 bg-[var(--botanical)]/10 border border-[var(--botanical)]/35 text-[var(--botanical)] text-xs font-mono font-semibold uppercase rounded-full">
              {displayStatus}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-[var(--ground)] border border-[var(--line)] p-4 rounded-[4px] font-mono">
            <div>
              <span className="text-[var(--muted)] block uppercase mb-0.5">Nomor Pesanan</span>
              <span className="text-[var(--ink)] font-semibold bv-tabular">
                {checkoutResult.order_id}
              </span>
            </div>
            <div>
              <span className="text-[var(--muted)] block uppercase mb-0.5">Total Tagihan</span>
              <span className="text-[var(--accent)] font-bold bv-tabular">
                {formatRupiah(checkoutResult.total_amount)}
              </span>
            </div>
            <div>
              <span className="text-[var(--muted)] block uppercase mb-0.5">
                Kurasi Kopi Pertama
              </span>
              <span className="text-[var(--botanical)] font-semibold">
                {checkoutResult.recommended_coffee.nama_origin}
              </span>
            </div>
            <div>
              <span className="text-[var(--muted)] block uppercase mb-0.5">Ekspedisi</span>
              <span className="text-[var(--ink)] font-medium">
                {checkoutResult.shipping.courier_name} · {checkoutResult.shipping.service_name}
              </span>
            </div>
          </div>

          {tx.qr_string && (
            <BeanVoyageQrisCard
              qrString={tx.qr_string}
              merchantName={tx.merchant_name || 'BeanVoyage'}
              merchantCity={tx.merchant_city || 'Kab. Asahan'}
              nmid={tx.nmid}
              amountFormatted={formatRupiah(checkoutResult.total_amount)}
            />
          )}

          {tx.va_number && (
            <div className="bg-[var(--surface)] border border-[var(--line)] p-5 rounded-[4px] text-center space-y-1">
              <p className="font-mono text-xs uppercase tracking-widest text-[var(--muted)]">
                Nomor Virtual Account {(tx.bank || bankCode).toUpperCase()}
              </p>
              <p className="font-mono text-2xl text-[var(--ink)] font-bold bv-tabular">
                {tx.va_number}
              </p>
            </div>
          )}

          {tx.deeplink_url && (
            <a
              href={tx.deeplink_url}
              target="_blank"
              rel="noreferrer"
              className="bv-btn w-full py-3.5 rounded-[4px] text-xs font-semibold uppercase tracking-[0.15em]"
            >
              Lanjutkan Pembayaran GoPay <ArrowRight className="w-4 h-4" />
            </a>
          )}

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={handleCheckTransactionStatus}
              disabled={checkingStatus}
              className="bv-btn-outline flex-1 py-3.5 rounded-[4px] text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${checkingStatus ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Periksa Status Pembayaran</span>
            </button>
            <button
              type="button"
              onClick={() => router.push('/dashboard')}
              className="bv-btn flex-1 py-3.5 rounded-[4px] text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
            >
              <span>Masuk ke Dasbor</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    );
  }

  const formattedBasePrice = formatRupiah(selectedTier.harga_bulanan);

  return (
    <section className="bv-paper-texture py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <Link
          href="/dashboard"
          className="bv-inline-link px-2 font-mono text-xs uppercase tracking-[0.14em]"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-1.5" /> Kembali ke Dasbor
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Shipping & Gateway Form */}
          <div className="lg:col-span-7 space-y-6">
            <div className="border-b border-[var(--line)] pb-4">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--accent)] font-medium">
                Pengiriman &amp; Pembayaran
              </p>
              <h1 className="font-serif text-[var(--t-xl)] font-bold text-[var(--ink)] mt-1">
                Penyelesaian Pesanan
              </h1>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="p-3.5 bg-red-50 border border-red-300 text-red-900 text-xs font-medium rounded-[4px]"
              >
                {errorMsg}
              </div>
            )}

            {/* Region Search */}
            <div className="bv-card p-5 rounded-[4px] space-y-3">
              <label
                htmlFor="checkout-region-query"
                className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ink)] flex items-center gap-2"
              >
                <Truck className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                Tujuan Pengiriman
              </label>
              <div className="flex gap-2">
                <input
                  id="checkout-region-query"
                  type="text"
                  value={areaQuery}
                  onChange={(e) => setAreaQuery(e.target.value)}
                  placeholder="Cari kota / kecamatan / provinsi..."
                  className="flex-1 min-h-[44px] bg-[var(--ground)] border border-[var(--line)] px-3.5 py-2 text-xs text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--ink)] outline-none rounded-[4px]"
                />
                <button
                  type="button"
                  onClick={handleSearchRegions}
                  className="bv-btn-outline px-4 py-2 rounded-[4px] text-xs font-semibold uppercase cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" aria-hidden="true" /> Cari
                </button>
              </div>

              {areas.length > 0 && (
                <div>
                  <label htmlFor="checkout-area-select" className="sr-only">
                    Pilih Wilayah Tujuan Pengiriman
                  </label>
                  <select
                    id="checkout-area-select"
                    value={selectedArea?.id || ''}
                    onChange={async (e) => {
                      const found = areas.find((a) => a.id === e.target.value) || null;
                      setSelectedArea(found);
                      await fetchCourierRates(selectedTier.tier_id, found);
                    }}
                    className="w-full min-h-[44px] bg-[var(--ground)] border border-[var(--line)] p-3 rounded-[4px] text-xs text-[var(--ink)] focus:border-[var(--ink)] outline-none"
                  >
                    {areas.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.province})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Full Address */}
            <div className="space-y-2">
              <label
                htmlFor="checkout-address"
                className="block font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ink)]"
              >
                Alamat Pengiriman Lengkap
              </label>
              <textarea
                id="checkout-address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Jl. Merdeka No. 123, Medan, Sumatera Utara..."
                className="w-full h-28 bg-[var(--surface-card)] border border-[var(--line)] p-4 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--ink)] outline-none rounded-[4px] resize-y"
              />
            </div>

            {/* Courier Rates */}
            <div className="bv-card p-5 rounded-[4px] space-y-3">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="checkout-courier"
                  className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ink)]"
                >
                  Layanan Ekspedisi
                </label>
                {loadingRates && (
                  <span className="font-mono text-[11px] text-[var(--accent)]">Menghitung...</span>
                )}
              </div>
              <select
                id="checkout-courier"
                value={selectedRateKey}
                onChange={(e) => setSelectedRateKey(e.target.value)}
                className="w-full min-h-[44px] bg-[var(--ground)] border border-[var(--line)] px-3.5 py-2.5 rounded-[4px] text-[var(--ink)] text-sm focus:border-[var(--ink)] outline-none"
              >
                {rates.map((r) => {
                  const key = `${r.courier_code}-${r.service_code}`;
                  const priceLabel = r.free_shipping_applied
                    ? 'GRATIS (Benefit Paket)'
                    : formatRupiah(r.final_price);
                  return (
                    <option key={key} value={key}>
                      {r.courier_name} - {r.service_name} ({r.duration}) · {priceLabel}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Payment Methods */}
            <fieldset className="bv-card p-5 rounded-[4px] space-y-3">
              <div className="flex items-center justify-between mb-1">
                <legend className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ink)]">
                  Metode Pembayaran
                </legend>
                <span className="font-mono text-[11px] text-[var(--botanical)] flex items-center gap-1 font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  Pembayaran Aman
                </span>
              </div>

              {[
                { id: 'qris', label: 'QRIS (Scan GoPay / OVO / ShopeePay / Bank)' },
                { id: 'bank_transfer', label: 'Transfer Bank (Virtual Account BCA / BNI / BRI)' },
                { id: 'gopay', label: 'GoPay / E-Wallet' },
                { id: 'cod', label: 'Cash on Delivery (COD)' },
              ].map((method) => {
                const selected = paymentMethod === method.id;
                return (
                  <div
                    key={method.id}
                    className={`rounded-[4px] border transition-colors ${
                      selected
                        ? 'border-[var(--ink)] bg-[var(--surface)]'
                        : 'border-[var(--line)] bg-[var(--ground)] hover:border-[var(--ink)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setPaymentMethod(method.id)}
                      aria-pressed={selected}
                      className="w-full min-h-[44px] flex items-center gap-3 p-3.5 text-left cursor-pointer"
                    >
                      <span
                        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                          selected ? 'border-[var(--accent)]' : 'border-[var(--muted)]'
                        }`}
                      >
                        {selected && <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />}
                      </span>
                      <span
                        className={
                          selected
                            ? 'text-[var(--ink)] font-semibold text-sm'
                            : 'text-[var(--ink-soft)] text-sm'
                        }
                      >
                        {method.label}
                      </span>
                    </button>

                    {paymentMethod === 'bank_transfer' && method.id === 'bank_transfer' && (
                      <div className="px-3.5 pb-3.5 pl-10">
                        <label htmlFor="checkout-bank-va" className="sr-only">
                          Pilih Bank Virtual Account
                        </label>
                        <select
                          id="checkout-bank-va"
                          value={bankCode}
                          onChange={(e) => setBankCode(e.target.value)}
                          className="w-full min-h-[40px] bg-[var(--surface-card)] border border-[var(--line)] px-3 py-2 rounded-[4px] text-xs text-[var(--ink)] focus:border-[var(--ink)] outline-none"
                        >
                          <option value="bca">BCA Virtual Account</option>
                          <option value="bni">BNI Virtual Account</option>
                          <option value="bri">BRI Virtual Account</option>
                        </select>
                      </div>
                    )}
                  </div>
                );
              })}
            </fieldset>
          </div>

          {/* RIGHT: Order Summary */}
          <aside className="lg:col-span-5 bv-card p-6 sm:p-8 rounded-[4px] space-y-6">
            <h2 className="font-serif text-2xl font-bold text-[var(--ink)] border-b border-[var(--line)] pb-4">
              Ringkasan Pesanan
            </h2>

            <div className="flex gap-4 border-b border-[var(--line)] pb-5">
              <div className="w-16 h-16 bg-[#1A1410] rounded-[4px] flex items-center justify-center shrink-0">
                <span className="text-[#F2D98A] text-xl font-serif font-bold">BV</span>
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-[var(--ink)]">
                  {selectedTier.nama_tier}
                </h3>
                <p className="text-xs text-[var(--muted)] mt-1 leading-relaxed">
                  {selectedTier.deskripsi}
                </p>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-[var(--ink-soft)]">
                <span>Subtotal Paket</span>
                <span className="font-mono bv-tabular">{formattedBasePrice}</span>
              </div>
              <div className="flex justify-between text-[var(--ink-soft)]">
                <span>
                  Ongkir ({activeRate?.courier_name || 'JNE'} ·{' '}
                  {selectedArea?.province || 'DKI Jakarta'})
                </span>
                <span
                  className={`font-mono bv-tabular ${
                    shippingCost === 0 ? 'text-[var(--botanical)] font-semibold' : ''
                  }`}
                >
                  {shippingCost === 0 ? 'Gratis' : formatRupiah(shippingCost)}
                </span>
              </div>
              <div className="border-t border-[var(--line)] my-3" />
              <div className="flex justify-between items-baseline text-xl font-serif font-bold text-[var(--ink)]">
                <span>Total</span>
                <span className="text-[var(--accent)] bv-tabular">{formatRupiah(totalAmount)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handlePayment}
              disabled={isProcessing}
              className="bv-btn w-full py-3.5 rounded-[4px] font-semibold uppercase tracking-[0.15em] text-xs disabled:opacity-50 cursor-pointer"
            >
              <span>{isProcessing ? 'Memproses Pembayaran...' : 'Proses Pembayaran'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <p className="text-center font-mono text-[11px] text-[var(--muted)] uppercase tracking-[0.12em]">
              Pembayaran Terenkripsi · {paymentMethod.replace('_', ' ').toUpperCase()}
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={CHECKOUT_LOADING_FALLBACK}>
      <CheckoutContent />
    </Suspense>
  );
}
