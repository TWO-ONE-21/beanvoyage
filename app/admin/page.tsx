'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  AlertCircle,
  CheckCircle,
  Package,
  RefreshCw,
  Search,
  Truck,
  X,
} from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { apiFetch } from '@/lib/apiClient';
import { ADMIN_EMAILS } from '@/lib/constants';
import LogoutButton from '@/components/LogoutButton';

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
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!session?.user) {
          router.push('/dashboard');
          return;
        }
        const {
          data: { user },
        } = await supabase.auth.getUser();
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
      alert(`Gagal memperbarui status: ${(err as Error).message}`);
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
      <section className="bv-paper-texture min-h-[70vh] flex items-center justify-center px-6">
        <div className="bv-card px-6 py-4 rounded-[4px] flex items-center gap-3 font-mono text-xs uppercase tracking-[0.16em] text-[var(--ink-soft)]">
          <RefreshCw className="animate-spin w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
          Memverifikasi Akses Admin...
        </div>
      </section>
    );
  }

  return (
    <section className="bv-paper-texture py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="border-b border-[var(--line)] pb-6 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--accent)] font-medium">
              Pusat Kendali Logistik &amp; Resi
            </p>
            <h1 className="font-serif text-[var(--t-xl)] font-bold text-[var(--ink)]">
              BeanVoyage Admin
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard"
              className="bv-btn-outline px-4 py-2 rounded-[4px] text-xs font-semibold uppercase tracking-[0.12em]"
            >
              Keuangan &amp; Operasional
            </Link>

            <button
              type="button"
              onClick={fetchOrders}
              className="bv-btn-outline px-4 py-2 rounded-[4px] text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer"
            >
              <RefreshCw size={14} aria-hidden="true" /> Perbarui Data
            </button>

            <LogoutButton />
          </div>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="p-4 bg-red-50 border border-red-300 rounded-[4px] flex items-center gap-3 text-red-900 text-sm"
          >
            <AlertCircle size={18} aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="bv-card rounded-[4px] overflow-hidden">
          {orders.length === 0 ? (
            <div className="p-16 text-center flex flex-col items-center text-[var(--muted)] space-y-3">
              <Package size={44} className="text-[var(--line)]" aria-hidden="true" />
              <h2 className="font-serif text-2xl font-bold text-[var(--ink)]">
                Belum Ada Pesanan Masuk
              </h2>
              <p className="text-sm">Antrean logistik pengiriman saat ini masih kosong.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[var(--surface)] text-[var(--ink)] font-mono text-[11px] uppercase tracking-[0.14em] border-b border-[var(--line)]">
                  <tr>
                    <th className="p-5 font-semibold">ID &amp; Tanggal</th>
                    <th className="p-5 font-semibold">Pelanggan</th>
                    <th className="p-5 font-semibold">Kopi Origin</th>
                    <th className="p-5 font-semibold">Status Pengiriman</th>
                    <th className="p-5 font-semibold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)] text-sm">
                  {orders.map((order) => {
                    const currentStatus = (order.status || '').toLowerCase().trim();
                    const resiInputId = `resi-${order.delivery_id}`;
                    return (
                      <tr
                        key={order.delivery_id}
                        className="hover:bg-[var(--surface)]/55 transition-colors"
                      >
                        <td className="p-5 align-top">
                          <div className="font-mono text-xs text-[var(--muted)] mb-1 bv-tabular">
                            #{order.delivery_id.slice(0, 8)}
                          </div>
                          <div className="text-[var(--ink)] font-medium bv-tabular">
                            {new Date(order.tanggal_kirim).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            })}
                          </div>
                        </td>

                        <td className="p-5 align-top">
                          <div className="text-[var(--ink)] font-semibold">
                            {order.User?.nama_lengkap || 'Pelanggan Tidak Diketahui'}
                          </div>
                          <div className="text-xs text-[var(--muted)] mt-0.5">
                            {order.User?.email || '-'}
                          </div>
                        </td>

                        <td className="p-5 align-top">
                          <div className="flex items-center gap-2 text-[var(--ink-soft)]">
                            <Package size={15} className="text-[var(--accent)]" aria-hidden="true" />
                            <span>{order.stok_kopi?.nama_origin || 'Origin Terpilih'}</span>
                          </div>
                        </td>

                        <td className="p-5 align-top">
                          <div className="flex flex-col gap-2">
                            <StatusBadge status={order.status} />
                            {order.nomor_resi && (
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-xs font-mono text-[var(--ink)] bg-[var(--surface)] border border-[var(--line)] px-2.5 py-1 rounded-[3px] bv-tabular">
                                  Resi: {order.nomor_resi}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleTrackWaybill(order.nomor_resi!)}
                                  className="bv-inline-link px-2 font-mono text-xs uppercase cursor-pointer"
                                >
                                  <Search size={12} className="mr-1" aria-hidden="true" /> Lacak
                                </button>
                              </div>
                            )}
                          </div>
                        </td>

                        <td className="p-5 align-top text-right">
                          {currentStatus === 'processing' && (
                            <div className="flex flex-col items-end gap-2">
                              <label htmlFor={resiInputId} className="sr-only">
                                Nomor resi untuk pesanan {order.delivery_id}
                              </label>
                              <input
                                id={resiInputId}
                                type="text"
                                placeholder="Input No. Resi"
                                className="min-h-[40px] bg-[var(--ground)] border border-[var(--line)] text-[var(--ink)] placeholder:text-[var(--muted)] text-xs px-3 py-2 rounded-[4px] w-44 focus:border-[var(--ink)] outline-none"
                                value={inputResi[order.delivery_id] || ''}
                                onChange={(e) =>
                                  setInputResi({
                                    ...inputResi,
                                    [order.delivery_id]: e.target.value,
                                  })
                                }
                              />
                              <button
                                type="button"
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
                                className="bv-btn px-4 py-2 rounded-[4px] text-xs font-semibold uppercase tracking-wide disabled:opacity-50 cursor-pointer"
                              >
                                {updating === order.delivery_id ? (
                                  <RefreshCw className="animate-spin" size={13} />
                                ) : (
                                  <Truck size={14} aria-hidden="true" />
                                )}
                                <span>Kirim Barang</span>
                              </button>
                            </div>
                          )}

                          {(currentStatus === 'shipped' || currentStatus === 'in transit') && (
                            <button
                              type="button"
                              onClick={() => updateStatus(order.delivery_id, 'Delivered')}
                              disabled={updating === order.delivery_id}
                              className="bv-btn-outline px-4 py-2 rounded-[4px] text-xs font-semibold uppercase tracking-wide disabled:opacity-50 ml-auto cursor-pointer border-[var(--botanical)] text-[var(--botanical)]"
                            >
                              {updating === order.delivery_id ? (
                                <RefreshCw className="animate-spin" size={13} />
                              ) : (
                                <CheckCircle size={14} aria-hidden="true" />
                              )}
                              <span>Tiba di Tujuan</span>
                            </button>
                          )}

                          {currentStatus === 'delivered' && (
                            <span className="font-mono text-xs text-[var(--muted)]">
                              Pesanan Selesai
                            </span>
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

      {trackingWaybill && (
        <div className="fixed inset-0 bg-[#1A1410]/70 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bv-card bg-[var(--surface-card)] max-w-lg w-full p-6 rounded-[4px] space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)] font-semibold">
                  Pelacakan Pengiriman Ekspedisi
                </p>
                <h2 className="font-mono text-sm font-bold text-[var(--ink)]">{trackingWaybill}</h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setTrackingWaybill(null);
                  setTrackingData(null);
                }}
                aria-label="Tutup detail pelacakan resi"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <pre className="bg-[#1A1410] border border-[#3B2F27] p-4 rounded-[4px] font-mono text-xs text-[#FAF7F0] max-h-80 overflow-auto whitespace-pre-wrap">
              {trackingData
                ? JSON.stringify(trackingData, null, 2)
                : 'Memuat pelacakan dari /api/logistics/tracking...'}
            </pre>
          </div>
        </div>
      )}
    </section>
  );
}

function StatusBadge({ status }: { status: string }) {
  const normalizedStatus = (status || '').toLowerCase().trim();
  switch (normalizedStatus) {
    case 'pending':
    case 'processing':
      return (
        <span className="inline-flex items-center bg-[#8C6414]/15 text-[#66460B] border border-[#8C6414]/35 px-2.5 py-1 rounded-full font-mono text-[10px] uppercase tracking-wider font-semibold w-fit">
          {status}
        </span>
      );
    case 'shipped':
    case 'in transit':
      return (
        <span className="inline-flex items-center bg-[#A64B2A]/12 text-[#82361A] border border-[#A64B2A]/35 px-2.5 py-1 rounded-full font-mono text-[10px] uppercase tracking-wider font-semibold w-fit">
          Dikirim
        </span>
      );
    case 'delivered':
      return (
        <span className="inline-flex items-center bg-[#2E5238]/12 text-[#1E3A26] border border-[#2E5238]/35 px-2.5 py-1 rounded-full font-mono text-[10px] uppercase tracking-wider font-semibold w-fit">
          Diterima
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center bg-[var(--surface)] text-[var(--ink-soft)] border border-[var(--line)] px-2.5 py-1 rounded-full font-mono text-[10px] uppercase tracking-wider font-semibold w-fit">
          {status}
        </span>
      );
  }
}
