'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { supabase } from '@/lib/supabaseClient';
import { apiFetch } from '@/lib/apiClient';
import type { CourierRateOption, ShippingArea } from '@/lib/biteshipClient';
import type { MidtransChargeResult } from '@/lib/midtransClient';
import { SUBSCRIPTION_TIERS, SubscriptionTier, formatRupiah } from '@/lib/constants';
import { CheckCircle2, RefreshCw, Search, ShieldCheck, Truck } from 'lucide-react';

const CHECKOUT_LOADING_FALLBACK = (
    <div className="min-h-screen bg-[#0a0a0a] text-[#D4AF37] flex items-center justify-center p-10 font-sans tracking-widest text-xs">
        MEMUAT DETAIL PESANAN...
    </div>
);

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
    const [midtransConfigured, setMidtransConfigured] = useState(false);

    // Logistics / Biteship Sandbox state
    const [areaQuery, setAreaQuery] = useState('Jakarta');
    const [areas, setAreas] = useState<ShippingArea[]>([]);
    const [areaProvider, setAreaProvider] = useState('loading');
    const [selectedArea, setSelectedArea] = useState<ShippingArea | null>(null);
    const [rates, setRates] = useState<CourierRateOption[]>([]);
    const [ratesProvider, setRatesProvider] = useState('fallback_matrix');
    const [selectedRateKey, setSelectedRateKey] = useState<string>('jne-reg');
    const [loadingRates, setLoadingRates] = useState(false);

    // Gateway transaction result state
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
                    setRatesProvider(res.data.provider);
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
                setAreaProvider(res.data.provider);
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
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.push('/auth/register');
                return;
            }

            try {
                const [methodsRes, profileRes, regionsRes] = await Promise.all([
                    apiFetch<{
                        tiers: SubscriptionTier[];
                        midtrans_sandbox_configured: boolean;
                    }>('/api/payment/methods'),
                    apiFetch<{
                        user: { nama_lengkap?: string; alamat_pengiriman?: string };
                    }>('/api/crm/profile'),
                    apiFetch<{ provider: string; areas: ShippingArea[] }>(
                        '/api/logistics/regions?q=Jakarta'
                    ),
                ]);

                const matchedTier =
                    methodsRes.data?.tiers?.find(
                        (row) => row.tier_id.toLowerCase() === requestedTierKey
                    ) || fallbackTier;
                setSelectedTier(matchedTier);
                setMidtransConfigured(Boolean(methodsRes.data?.midtrans_sandbox_configured));

                if (profileRes.data?.user?.alamat_pengiriman) {
                    setAddress(profileRes.data.user.alamat_pengiriman);
                }
                if (profileRes.data?.user?.nama_lengkap) {
                    setFullName(profileRes.data.user.nama_lengkap);
                }

                const initialAreas = regionsRes.data?.areas || [];
                setAreas(initialAreas);
                setAreaProvider(regionsRes.data?.provider || 'local_fallback');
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
        return (
            <div className="min-h-screen bg-[#0a0a0a] text-white p-6 md:p-12 font-sans flex items-center justify-center">
                <div className="w-full max-w-2xl bg-[#121212] border border-[#D4AF37] p-8 md:p-10 rounded-sm shadow-2xl space-y-6">
                    <div className="flex items-center justify-between border-b border-gray-800 pb-4">
                        <div className="flex items-center gap-3">
                            <CheckCircle2 className="w-7 h-7 text-emerald-400" />
                            <div>
                                <p className="text-[10px] uppercase tracking-[0.25em] text-[#D4AF37]">
                                    Respons Payment Gateway ({tx.provider})
                                </p>
                                <h1 className="font-serif text-2xl text-white">Transaksi Terdaftar</h1>
                            </div>
                        </div>
                        <span className="px-3 py-1 bg-[#D4AF37]/15 border border-[#D4AF37] text-[#D4AF37] text-xs font-mono uppercase rounded-sm">
                            {String(statusCheckResult?.transaction_status || tx.transaction_status)}
                        </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-xs bg-[#0b0b0b] border border-[#262626] p-4 rounded-sm font-mono">
                        <div>
                            <span className="text-gray-500 block">ORDER ID</span>
                            <span className="text-white">{checkoutResult.order_id}</span>
                        </div>
                        <div>
                            <span className="text-gray-500 block">TOTAL TAGIHAN</span>
                            <span className="text-[#D4AF37] font-bold">
                                {formatRupiah(checkoutResult.total_amount)}
                            </span>
                        </div>
                        <div>
                            <span className="text-gray-500 block">KURASI KOPI PERTAMA</span>
                            <span className="text-emerald-300">
                                {checkoutResult.recommended_coffee.nama_origin}
                            </span>
                        </div>
                        <div>
                            <span className="text-gray-500 block">KURIR ({checkoutResult.shipping.provider})</span>
                            <span className="text-white">
                                {checkoutResult.shipping.courier_name} · {checkoutResult.shipping.service_name}
                            </span>
                        </div>
                    </div>

                    {tx.qr_code_url && (
                        <div className="flex flex-col items-center bg-white text-black p-6 rounded-sm w-full max-w-sm mx-auto text-center space-y-2">
                            {tx.scannable_qris && (
                                <span className="px-2.5 py-1 bg-emerald-600 text-white text-[10px] font-bold uppercase tracking-wider rounded-sm">
                                    Siap Scan m-Banking &amp; e-Wallet
                                </span>
                            )}
                            <Image src={tx.qr_code_url} alt="QRIS Dinamis BeanVoyage" width={220} height={220} unoptimized className="w-52 h-52" />
                            <p className="text-sm font-bold uppercase tracking-wider">
                                {tx.merchant_name || 'BeanVoyage'}
                                {tx.merchant_city ? ` · ${tx.merchant_city}` : ''}
                            </p>
                            <p className="text-xs font-mono text-gray-700">
                                Nominal Terkunci: <span className="font-bold">{formatRupiah(checkoutResult.total_amount)}</span>
                            </p>
                            <p className="text-[10px] text-gray-500 uppercase tracking-wider">
                                {tx.scannable_qris
                                    ? 'QRIS Dinamis EMVCo (CRC-16 Valid)'
                                    : `Scan QRIS (${tx.provider})`}
                            </p>
                            {tx.midtrans_qr_code_url && (
                                <a
                                    href={tx.midtrans_qr_code_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-[10px] text-sky-700 underline pt-1"
                                >
                                    Buka URL QR Midtrans Sandbox Simulator
                                </a>
                            )}
                        </div>
                    )}

                    {tx.va_number && (
                        <div className="bg-[#1a1608] border border-[#D4AF37]/60 p-5 rounded-sm text-center">
                            <p className="text-xs uppercase tracking-widest text-gray-400">
                                Virtual Account {(tx.bank || bankCode).toUpperCase()}
                            </p>
                            <p className="font-mono text-2xl text-[#D4AF37] font-bold mt-1">
                                {tx.va_number}
                            </p>
                        </div>
                    )}

                    {tx.deeplink_url && (
                        <a
                            href={tx.deeplink_url}
                            target="_blank"
                            rel="noreferrer"
                            className="block text-center bg-sky-700 hover:bg-sky-600 text-white py-3 rounded-sm text-xs font-bold uppercase tracking-widest"
                        >
                            Buka Simulasi GoPay Sandbox →
                        </a>
                    )}

                    <div className="flex flex-col sm:flex-row gap-3 pt-2">
                        <button
                            onClick={handleCheckTransactionStatus}
                            disabled={checkingStatus}
                            className="flex-1 border border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37]/10 py-3.5 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer"
                        >
                            <RefreshCw className={`w-3.5 h-3.5 ${checkingStatus ? 'animate-spin' : ''}`} />
                            Cek Status Midtrans
                        </button>
                        <button
                            onClick={() => router.push('/dashboard')}
                            className="flex-1 bg-[#D4AF37] hover:bg-[#b5952f] text-black py-3.5 text-xs font-bold uppercase tracking-widest cursor-pointer"
                        >
                            Masuk ke Dasbor →
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const formattedBasePrice = formatRupiah(selectedTier.harga_bulanan);

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white p-6 md:p-12 font-sans flex items-center justify-center">
            <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-12">

                {/* LEFT: Shipping & Gateway Form */}
                <div>
                    <div className="flex items-center justify-between mb-6">
                        <h1 className="font-serif text-[#D4AF37] text-3xl">Penyelesaian Pesanan</h1>
                        <Link href="/dashboard" className="text-xs text-gray-500 hover:text-white underline">
                            Kembali
                        </Link>
                    </div>

                    {errorMsg && (
                        <div className="mb-5 p-3.5 bg-red-950/60 border border-red-500/60 text-red-200 text-xs rounded-sm">
                            {errorMsg}
                        </div>
                    )}

                    <div className="space-y-6">
                        {/* Region Search (Biteship / Emsifa) */}
                        <div className="bg-[#141414] p-5 border border-[#333] rounded-sm space-y-3">
                            <div className="flex items-center justify-between">
                                <label className="text-xs font-bold uppercase tracking-widest text-gray-400 flex items-center gap-2">
                                    <Truck className="w-4 h-4 text-[#D4AF37]" /> Tujuan Wilayah ({areaProvider})
                                </label>
                            </div>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={areaQuery}
                                    onChange={(e) => setAreaQuery(e.target.value)}
                                    placeholder="Cari kota / kecamatan / provinsi..."
                                    className="flex-1 bg-[#1a1a1a] border border-[#333] px-3 py-2.5 text-xs text-white focus:border-[#D4AF37] outline-none rounded-sm"
                                />
                                <button
                                    type="button"
                                    onClick={handleSearchRegions}
                                    className="px-4 py-2.5 bg-[#D4AF37]/20 border border-[#D4AF37] text-[#D4AF37] text-xs font-bold uppercase rounded-sm flex items-center gap-1.5 cursor-pointer"
                                >
                                    <Search className="w-3.5 h-3.5" /> Cari
                                </button>
                            </div>

                            {areas.length > 0 && (
                                <select
                                    value={selectedArea?.id || ''}
                                    onChange={async (e) => {
                                        const found = areas.find((a) => a.id === e.target.value) || null;
                                        setSelectedArea(found);
                                        await fetchCourierRates(selectedTier.tier_id, found);
                                    }}
                                    className="w-full bg-[#1a1a1a] border border-[#333] p-3 rounded-sm text-xs text-white focus:border-[#D4AF37] outline-none"
                                >
                                    {areas.map((a) => (
                                        <option key={a.id} value={a.id}>
                                            {a.name} ({a.province})
                                        </option>
                                    ))}
                                </select>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">
                                Alamat Pengiriman Lengkap
                            </label>
                            <textarea
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                placeholder="Jl. Kopi No. 123, Jakarta Selatan..."
                                className="w-full h-28 bg-[#1a1a1a] border border-[#333] p-4 text-[#D4AF37] focus:border-[#D4AF37] outline-none rounded-sm resize-none text-sm"
                            />
                        </div>

                        {/* Courier Rates */}
                        <div className="bg-[#1a1a1a]/50 p-6 border border-[#333] rounded-sm flex flex-col gap-3">
                            <div className="flex items-center justify-between">
                                <h3 className="text-gray-400 text-xs font-bold uppercase tracking-widest">
                                    Layanan Ekspedisi ({ratesProvider})
                                </h3>
                                {loadingRates && <span className="text-[10px] text-[#D4AF37]">Menghitung...</span>}
                            </div>
                            <select
                                value={selectedRateKey}
                                onChange={(e) => setSelectedRateKey(e.target.value)}
                                className="w-full bg-[#1a1a1a] border border-[#333] p-4 rounded-sm text-white text-sm focus:border-[#D4AF37] outline-none"
                            >
                                {rates.map((r) => {
                                    const key = `${r.courier_code}-${r.service_code}`;
                                    const priceLabel = r.free_shipping_applied
                                        ? 'GRATIS (Benefit Tier)'
                                        : formatRupiah(r.final_price);
                                    return (
                                        <option key={key} value={key}>
                                            {r.courier_name} - {r.service_name} ({r.duration}) — {priceLabel}
                                        </option>
                                    );
                                })}
                            </select>
                        </div>

                        {/* Payment Methods (Midtrans Sandbox) */}
                        <div className="bg-[#1a1a1a]/50 p-6 border border-[#333] rounded-sm flex flex-col gap-3">
                            <div className="flex items-center justify-between mb-1">
                                <h3 className="text-gray-400 text-xs font-bold uppercase tracking-widest">
                                    Metode Pembayaran
                                </h3>
                                <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                                    <ShieldCheck className="w-3.5 h-3.5" />
                                    {midtransConfigured ? 'Midtrans Live Sandbox' : 'Midtrans Mode Simulasi'}
                                </span>
                            </div>

                            {[
                                { id: 'qris', label: 'QRIS (Midtrans Core API Sandbox)' },
                                { id: 'bank_transfer', label: 'Transfer Bank (Virtual Account BCA / BNI / BRI)' },
                                { id: 'gopay', label: 'GoPay / E-Wallet Sandbox' },
                                { id: 'cod', label: 'Cash on Delivery (COD)' },
                            ].map((method) => (
                                <div
                                    key={method.id}
                                    onClick={() => setPaymentMethod(method.id)}
                                    className={`flex flex-col gap-2 p-3 border rounded-sm cursor-pointer transition-colors ${
                                        paymentMethod === method.id
                                            ? 'border-[#D4AF37] bg-[#D4AF37]/5'
                                            : 'border-[#333] hover:border-gray-500'
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div
                                            className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                                paymentMethod === method.id ? 'border-[#D4AF37]' : 'border-gray-500'
                                            }`}
                                        >
                                            {paymentMethod === method.id && (
                                                <div className="w-2 h-2 rounded-full bg-[#D4AF37]" />
                                            )}
                                        </div>
                                        <span
                                            className={
                                                paymentMethod === method.id
                                                    ? 'text-[#D4AF37] font-bold text-sm'
                                                    : 'text-gray-300 text-sm'
                                            }
                                        >
                                            {method.label}
                                        </span>
                                    </div>

                                    {paymentMethod === 'bank_transfer' && method.id === 'bank_transfer' && (
                                        <div
                                            className="ml-7 mt-1 text-xs text-gray-400"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <select
                                                value={bankCode}
                                                onChange={(e) => setBankCode(e.target.value)}
                                                className="w-full bg-[#1a1a1a] border border-[#333] p-2.5 rounded-sm text-white focus:border-[#D4AF37] outline-none"
                                            >
                                                <option value="bca">BCA Virtual Account</option>
                                                <option value="bni">BNI Virtual Account</option>
                                                <option value="bri">BRI Virtual Account</option>
                                            </select>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* RIGHT: Order Summary */}
                <div className="bg-[#1a1a1a] border border-[#D4AF37] p-8 md:p-10 rounded-sm shadow-xl shadow-[#D4AF37]/5 h-fit">
                    <h2 className="font-serif text-2xl text-white mb-6">Ringkasan Pesanan</h2>

                    <div className="flex gap-4 border-b border-gray-800 pb-6 mb-6">
                        <div className="w-20 h-20 bg-[#000] border border-[#333] flex items-center justify-center shrink-0">
                            <span className="text-[#D4AF37] text-2xl font-serif">BV</span>
                        </div>
                        <div>
                            <h3 className="text-[#D4AF37] font-bold">{selectedTier.nama_tier}</h3>
                            <p className="text-gray-500 text-xs mt-1">{selectedTier.deskripsi}</p>
                        </div>
                    </div>

                    <div className="space-y-3 text-sm mb-8">
                        <div className="flex justify-between text-gray-400">
                            <span>Subtotal Paket</span>
                            <span>{formattedBasePrice}</span>
                        </div>
                        <div className="flex justify-between text-gray-400">
                            <span>
                                Ongkir ({activeRate?.courier_name || 'JNE'} · {selectedArea?.province || 'DKI Jakarta'})
                            </span>
                            <span className={shippingCost === 0 ? 'text-emerald-400 font-bold' : ''}>
                                {shippingCost === 0 ? 'Gratis' : formatRupiah(shippingCost)}
                            </span>
                        </div>
                        <div className="border-t border-gray-800 my-4" />
                        <div className="flex justify-between text-xl font-serif text-[#D4AF37]">
                            <span>Total</span>
                            <span>{formatRupiah(totalAmount)}</span>
                        </div>
                    </div>

                    <button
                        onClick={handlePayment}
                        disabled={isProcessing}
                        className="w-full bg-[#D4AF37] hover:bg-[#b5952f] text-black py-4 font-bold uppercase tracking-widest transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                        {isProcessing ? 'Memproses via POST /api/checkout...' : 'Proses Pembayaran'}
                    </button>
                    <p className="text-center text-gray-500 text-[10px] mt-4 uppercase tracking-widest">
                        POST /api/checkout · {paymentMethod.replace('_', ' ').toUpperCase()}
                    </p>
                </div>
            </div>
        </div>
    );
}

export default function CheckoutPage() {
    return (
        <Suspense fallback={CHECKOUT_LOADING_FALLBACK}>
            <CheckoutContent />
        </Suspense>
    );
}
