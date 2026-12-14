'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';
import { apiFetch } from '@/lib/apiClient';
import { ADMIN_EMAILS } from '@/lib/constants';
import LogoutButton from '@/components/LogoutButton';
import { Package, Truck, CheckCircle, AlertCircle, RefreshCw, Search, X } from 'lucide-react';

interface Order {
    delivery_id: string;
    status: string;
    tanggal_kirim: string;
    nomor_resi: string | null;
    User: {
        nama_lengkap: string;
        email: string;
        alamat_pengiriman?: string | null;
    } | null;
    stok_kopi: {
        nama_origin: string;
    } | null;
}

export default function AdminPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [orders, setOrders] = useState<Order[]>([]);
    const [inputResi, setInputResi] = useState<Record<string, string>>({});
    const [updating, setUpdating] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [trackingData, setTrackingData] = useState<Record<string, unknown> | null>(null);
    const [trackingWaybill, setTrackingWaybill] = useState<string | null>(null);

    const fetchOrders = useCallback(async () => {
        setErrorMsg(null);
        try {
            const res = await apiFetch<{ orders: Order[] }>('/api/logistics');
            setOrders(res.data?.orders || []);
        } catch (err) {
            setErrorMsg(`Gagal memuat data: ${(err as Error).message}`);
        }
    }, []);

    useEffect(() => {
        const initAdmin = async () => {
            try {
                const { data: { user } } = await supabase.auth.getUser();
                const currentUserEmail = user?.email?.toLowerCase().trim();

                if (!user || !currentUserEmail || !ADMIN_EMAILS.includes(currentUserEmail)) {
                    router.push('/dashboard');
                    return;
                }

                await fetchOrders();
            } catch (err) {
                setErrorMsg((err as Error).message || 'Terjadi kesalahan sistem.');
            } finally {
                setLoading(false);
            }
        };

        initAdmin();
    }, [router, fetchOrders]);

    const updateStatus = async (id: string, newStatus: string, resi: string | null = null) => {
        setUpdating(id);
        try {
            await apiFetch(`/api/logistics/${encodeURIComponent(id)}`, {
                method: 'PATCH',
                body: JSON.stringify({
                    status: newStatus,
                    ...(resi ? { nomor_resi: resi } : {}),
                }),
            });

            setOrders((prev) =>
                prev.map((order) =>
                    order.delivery_id === id
                        ? { ...order, status: newStatus, ...(resi ? { nomor_resi: resi } : {}) }
                        : order
                )
            );

            if (resi) {
                setInputResi((prev) => {
                    const next = { ...prev };
                    delete next[id];
                    return next;
                });
            }
        } catch (err) {
            alert(`Gagal update status: ${(err as Error).message}`);
        } finally {
            setUpdating(null);
        }
    };

    const handleTrackWaybill = async (waybill: string) => {
        try {
            setTrackingWaybill(waybill);
            const res = await apiFetch<Record<string, unknown>>(
                `/api/logistics/tracking/${encodeURIComponent(waybill)}`
            );
            setTrackingData(res.data || null);
        } catch (err) {
            alert(`Gagal melacak resi: ${(err as Error).message}`);
            setTrackingWaybill(null);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center text-[#D4AF37]">
                <RefreshCw className="animate-spin mr-2" /> MEMVERIFIKASI AKSES ADMIN...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-gray-200 font-sans p-8">
            <header className="max-w-7xl mx-auto mb-12 border-b border-[#D4AF37]/30 pb-6 flex flex-wrap justify-between items-center gap-4">
                <div>
                    <h1 className="font-serif text-3xl text-[#D4AF37]">BeanVoyage Admin</h1>
                    <p className="text-gray-500 text-xs tracking-widest uppercase mt-1">
                        LOGISTIK & PENGIRIMAN (REST API)
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-6">
                    <Link
                        href="/dashboard"
                        className="text-gray-400 hover:text-[#D4AF37] text-xs font-bold uppercase tracking-widest flex items-center gap-2 transition-colors"
                    >
                        ← KEUANGAN & OPERASIONAL
                    </Link>

                    <Link
                        href="/api-docs"
                        className="text-gray-400 hover:text-[#D4AF37] text-xs font-mono uppercase tracking-widest"
                    >
                        API DOCS
                    </Link>

                    <button
                        onClick={fetchOrders}
                        className="flex items-center gap-2 text-xs uppercase tracking-widest text-[#D4AF37] hover:text-white transition-colors cursor-pointer"
                    >
                        <RefreshCw size={14} /> PERBARUI DATA
                    </button>

                    <div className="h-4 w-[1px] bg-gray-700 mx-2" />
                    <LogoutButton />
                </div>
            </header>

            {errorMsg && (
                <div className="max-w-7xl mx-auto mb-8 p-4 bg-red-900/20 border border-red-500/50 rounded flex items-center gap-3 text-red-200">
                    <AlertCircle size={20} />
                    <span>{errorMsg}</span>
                </div>
            )}

            <div className="max-w-7xl mx-auto">
                <div className="bg-[#111] border border-gray-800 rounded-sm overflow-hidden">
                    {orders.length === 0 ? (
                        <div className="p-20 text-center flex flex-col items-center text-gray-500">
                            <Package size={48} className="mb-4 opacity-20" />
                            <p className="font-serif text-xl mb-2">Belum ada pesanan masuk</p>
                            <p className="text-sm">Data log pengiriman masih kosong.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-[#0f0f0f] text-[#D4AF37] text-xs uppercase tracking-widest border-b border-gray-800">
                                    <tr>
                                        <th className="p-6 font-normal">ID & Tanggal</th>
                                        <th className="p-6 font-normal">Pelanggan</th>
                                        <th className="p-6 font-normal">Kopi Origin</th>
                                        <th className="p-6 font-normal">Status Pengiriman</th>
                                        <th className="p-6 font-normal text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-800/50">
                                    {orders.map((order) => {
                                        const currentStatus = (order.status || '').toLowerCase().trim();
                                        return (
                                            <tr key={order.delivery_id} className="hover:bg-white/5 transition-colors">
                                                <td className="p-6 align-top">
                                                    <div className="font-mono text-xs text-gray-500 mb-1">
                                                        #{order.delivery_id.slice(0, 8)}...
                                                    </div>
                                                    <div className="text-white text-sm">
                                                        {new Date(order.tanggal_kirim).toLocaleDateString('id-ID', {
                                                            day: 'numeric',
                                                            month: 'long',
                                                            year: 'numeric',
                                                        })}
                                                    </div>
                                                </td>

                                                <td className="p-6 align-top">
                                                    <div className="text-[#D4AF37] font-medium">
                                                        {order.User?.nama_lengkap || 'Pengguna Tidak Dikenal'}
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        {order.User?.email || '-'}
                                                    </div>
                                                </td>

                                                <td className="p-6 align-top">
                                                    <div className="flex items-center gap-2">
                                                        <Package size={14} className="text-gray-600" />
                                                        <span className="text-gray-300">
                                                            {order.stok_kopi?.nama_origin || 'Asal Tidak Diketahui'}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td className="p-6 align-top">
                                                    <div className="flex flex-col gap-2">
                                                        <StatusBadge status={order.status} />
                                                        {order.nomor_resi && (
                                                            <div className="flex items-center gap-2 flex-wrap">
                                                                <span className="text-xs font-mono text-gray-400 bg-black/40 px-2 py-1 rounded w-fit">
                                                                    Resi: {order.nomor_resi}
                                                                </span>
                                                                <button
                                                                    onClick={() => handleTrackWaybill(order.nomor_resi!)}
                                                                    className="text-[10px] font-mono uppercase text-[#D4AF37] hover:underline flex items-center gap-1 cursor-pointer"
                                                                >
                                                                    <Search size={11} /> Lacak
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>

                                                <td className="p-6 align-top text-right">
                                                    {currentStatus === 'processing' && (
                                                        <div className="flex flex-col items-end gap-2">
                                                            <input
                                                                type="text"
                                                                placeholder="Input No. Resi"
                                                                className="bg-black border border-gray-700 text-white text-xs p-2 rounded w-40 focus:border-[#D4AF37] outline-none transition-colors"
                                                                value={inputResi[order.delivery_id] || ''}
                                                                onChange={(e) =>
                                                                    setInputResi({
                                                                        ...inputResi,
                                                                        [order.delivery_id]: e.target.value,
                                                                    })
                                                                }
                                                            />
                                                            <button
                                                                onClick={() => {
                                                                    if (!inputResi[order.delivery_id]) {
                                                                        alert('Masukkan nomor resi terlebih dahulu.');
                                                                        return;
                                                                    }
                                                                    updateStatus(
                                                                        order.delivery_id,
                                                                        'Shipped',
                                                                        inputResi[order.delivery_id]
                                                                    );
                                                                }}
                                                                disabled={updating === order.delivery_id}
                                                                className="bg-[#D4AF37] text-black px-4 py-2 rounded text-xs font-bold uppercase tracking-wide hover:bg-[#b5952f] disabled:opacity-50 transition-colors flex items-center gap-2 cursor-pointer"
                                                            >
                                                                {updating === order.delivery_id ? (
                                                                    <RefreshCw className="animate-spin" size={12} />
                                                                ) : (
                                                                    <Truck size={14} />
                                                                )}
                                                                Kirim Barang
                                                            </button>
                                                        </div>
                                                    )}

                                                    {(currentStatus === 'shipped' || currentStatus === 'in transit') && (
                                                        <button
                                                            onClick={() => updateStatus(order.delivery_id, 'Delivered')}
                                                            disabled={updating === order.delivery_id}
                                                            className="bg-green-700/20 text-green-400 border border-green-700/50 px-4 py-2 rounded text-xs font-bold uppercase tracking-wide hover:bg-green-700/30 disabled:opacity-50 transition-colors flex items-center gap-2 ml-auto cursor-pointer"
                                                        >
                                                            {updating === order.delivery_id ? (
                                                                <RefreshCw className="animate-spin" size={12} />
                                                            ) : (
                                                                <CheckCircle size={14} />
                                                            )}
                                                            Tiba di Tujuan
                                                        </button>
                                                    )}

                                                    {currentStatus === 'delivered' && (
                                                        <span className="text-xs text-gray-600 italic">Pesanan Selesai</span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* BITESHIP WAYBILL TRACKING MODAL */}
            {trackingWaybill && (
                <div className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4">
                    <div className="bg-[#141414] border border-[#D4AF37] max-w-lg w-full p-6 rounded-sm space-y-4">
                        <div className="flex items-center justify-between border-b border-gray-800 pb-3">
                            <div>
                                <p className="text-[10px] uppercase tracking-widest text-[#D4AF37]">
                                    Biteship Logistics Tracking API
                                </p>
                                <h3 className="font-mono text-sm text-white">{trackingWaybill}</h3>
                            </div>
                            <button
                                onClick={() => {
                                    setTrackingWaybill(null);
                                    setTrackingData(null);
                                }}
                                className="text-gray-400 hover:text-white cursor-pointer"
                            >
                                <X size={18} />
                            </button>
                        </div>
                        <pre className="bg-[#080808] border border-gray-800 p-4 rounded-sm font-mono text-xs text-emerald-200 max-h-80 overflow-auto whitespace-pre-wrap">
                            {trackingData
                                ? JSON.stringify(trackingData, null, 2)
                                : 'Memuat pelacakan dari /api/logistics/tracking...'}
                        </pre>
                    </div>
                </div>
            )}
        </div>
    );
}

function StatusBadge({ status }: { status: string }) {
    const normalizedStatus = (status || '').toLowerCase().trim();
    switch (normalizedStatus) {
        case 'pending':
        case 'processing':
            return (
                <span className="inline-flex items-center gap-1 bg-yellow-900/20 text-yellow-500 border border-yellow-800/30 px-2 py-1 rounded text-[10px] uppercase tracking-wider font-medium w-fit">
                    {status}
                </span>
            );
        case 'shipped':
        case 'in transit':
            return (
                <span className="inline-flex items-center gap-1 bg-blue-900/20 text-blue-400 border border-blue-800/30 px-2 py-1 rounded text-[10px] uppercase tracking-wider font-medium w-fit">
                    DIKIRIM
                </span>
            );
        case 'delivered':
            return (
                <span className="inline-flex items-center gap-1 bg-green-900/20 text-green-500 border border-green-800/30 px-2 py-1 rounded text-[10px] uppercase tracking-wider font-medium w-fit">
                    DITERIMA
                </span>
            );
        default:
            return (
                <span className="inline-flex items-center gap-1 bg-gray-800 text-gray-400 px-2 py-1 rounded text-[10px] uppercase tracking-wider font-medium w-fit">
                    {status}
                </span>
            );
    }
}
