'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  Check,
  DollarSign,
  Package,
  PauseCircle,
  Settings,
  Sparkles,
  Star,
  TrendingUp,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { apiFetch } from '@/lib/apiClient';
import { formatRupiah, SUBSCRIPTION_TIERS } from '@/lib/constants';
import LogoutButton from '@/components/LogoutButton';

interface UserData {
  nama_lengkap: string;
}
interface Subscription {
  status_aktif: string;
  tier_id: string;
  next_billing_date: string;
  paket_langganan?: { nama_tier: string };
}
interface Coffee {
  coffee_id: string;
  nama_origin: string;
  metadata_rasa_kopi: { level_acidity: number; level_body: number; tasting_notes: string }[];
}
interface PerfectMatch extends Coffee {
  score: number;
}
interface DeliveryForReview {
  delivery_id: string;
  status: string;
  tanggal_kirim: string;
  nomor_resi?: string | null;
  stok_kopi?: { nama_origin: string; coffee_id: string };
}
interface AdminStats {
  activeMembers: number;
  pendingShipments: number;
  completedDeliveries: number;
  mrr: number;
}
type DashboardApiResponse =
  | { role: 'admin'; adminStats: AdminStats }
  | {
      role: 'customer';
      userData: UserData | null;
      subscription: Subscription | null;
      lastShipment: DeliveryForReview | null;
      deliveryToReview: DeliveryForReview | null;
      perfectMatch: PerfectMatch | null;
      noProfile: boolean;
    };

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  const [userData, setUserData] = useState<UserData | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [lastShipment, setLastShipment] = useState<DeliveryForReview | null>(null);
  const [adminStats, setAdminStats] = useState({
    activeMembers: 0,
    pendingShipments: 0,
    completedDeliveries: 0,
    mrr: 0,
  });
  const [deliveryToReview, setDeliveryToReview] = useState<DeliveryForReview | null>(null);

  const [reviewRating, setReviewRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [isReviewSubmitted, setIsReviewSubmitted] = useState(false);
  const [showCalibrationPrompt, setShowCalibrationPrompt] = useState(false);

  const [perfectMatch, setPerfectMatch] = useState<PerfectMatch | null>(null);
  const [, setNoProfile] = useState(false);
  const [showManageModal, setShowManageModal] = useState(false);
  const [manageStep, setManageStep] = useState<'MENU' | 'CONFIRM_CANCEL'>('MENU');
  const [isUpdatingSub, setIsUpdatingSub] = useState(false);
  const [trackingInfo, setTrackingInfo] = useState<Record<string, unknown> | null>(null);
  const [trackingLoading, setTrackingLoading] = useState(false);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!session?.user) {
          router.push('/auth/register');
          return;
        }

        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();
        if (authError || !user || !user.email) {
          router.push('/auth/register');
          return;
        }

        const res = await apiFetch<DashboardApiResponse>('/api/crm/dashboard');
        if (!res.data) return;

        if (res.data.role === 'admin') {
          setIsAdmin(true);
          setAdminStats(res.data.adminStats);
          return;
        }

        setIsAdmin(false);
        setUserData(res.data.userData);
        setSubscription(res.data.subscription);
        setLastShipment(res.data.lastShipment);
        setDeliveryToReview(res.data.deliveryToReview);
        setPerfectMatch(res.data.perfectMatch);
        setNoProfile(res.data.noProfile);
      } catch (err) {
        console.error('Dashboard API Error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [router]);

  const handleSubmitReview = async (isPerfectMatch = false) => {
    if (!deliveryToReview) return;
    setSubmittingReview(true);
    const rating = isPerfectMatch ? 5 : reviewRating;
    const notes = isPerfectMatch ? 'Auto Perfect Match' : reviewText;

    if (rating === 0) {
      alert('Mohon berikan penilaian bintang terlebih dahulu.');
      setSubmittingReview(false);
      return;
    }

    try {
      const res = await apiFetch<{ triggerRecalibration: boolean }>('/api/crm/reviews', {
        method: 'POST',
        body: JSON.stringify({
          delivery_id: deliveryToReview.delivery_id,
          skor_rating: rating,
          review_text: notes,
        }),
      });

      if (res.data?.triggerRecalibration || rating <= 3) {
        setShowCalibrationPrompt(true);
      } else {
        setIsReviewSubmitted(true);
        setDeliveryToReview(null);
        alert('Ulasan terkirim. Terima kasih!');
        router.refresh();
      }
    } catch (err) {
      alert(`Gagal mengirim ulasan: ${(err as Error).message}`);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleCalibrationRedirect = () => {
    setShowCalibrationPrompt(false);
    router.push('/quiz');
  };

  const handleUpdateSubscription = async (newStatus: 'Paused' | 'Cancelled' | 'Active') => {
    if (!subscription) return;
    setIsUpdatingSub(true);
    try {
      await apiFetch('/api/crm/subscription', {
        method: 'PATCH',
        body: JSON.stringify({ status_aktif: newStatus }),
      });
      setSubscription((prev) => (prev ? { ...prev, status_aktif: newStatus } : null));
      setShowManageModal(false);
      setManageStep('MENU');
      router.refresh();
    } catch (err) {
      alert(`Gagal memperbarui status: ${(err as Error).message}`);
    } finally {
      setIsUpdatingSub(false);
    }
  };

  const handleTrackLastShipment = async () => {
    if (!lastShipment?.nomor_resi) return;
    setTrackingLoading(true);
    try {
      const res = await apiFetch<Record<string, unknown>>(
        `/api/logistics/tracking/${encodeURIComponent(lastShipment.nomor_resi)}`
      );
      setTrackingInfo(res.data || null);
    } catch (err) {
      alert(`Gagal melacak resi: ${(err as Error).message}`);
    } finally {
      setTrackingLoading(false);
    }
  };

  const getProgressWidth = (status: string | undefined) => {
    if (!status) return '0%';
    switch (status) {
      case 'Processing':
        return '15%';
      case 'Shipped':
        return '50%';
      case 'Delivered':
        return '100%';
      default:
        return '0%';
    }
  };

  const formatDate = (dateString: string | undefined, addDays = 0) => {
    const d = dateString ? new Date(dateString) : new Date();
    d.setDate(d.getDate() + addDays);
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  if (loading) {
    return (
      <section className="bv-paper-texture min-h-[70vh] flex items-center justify-center px-6">
        <div className="bv-card px-6 py-4 rounded-[4px] font-mono text-xs uppercase tracking-[0.18em] text-[var(--ink-soft)]">
          Memuat Data Dasbor Anda...
        </div>
      </section>
    );
  }

  // === ADMIN EXECUTIVE VIEW ===
  if (isAdmin) {
    return (
      <section className="bv-paper-texture py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="border-b border-[var(--line)] pb-6 flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--accent)] font-medium">
                Ringkasan Keuangan &amp; Operasional
              </p>
              <h1 className="font-serif text-[var(--t-xl)] font-bold text-[var(--ink)]">
                Dasbor Eksekutif BeanVoyage
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/admin"
                className="bv-btn px-5 py-2.5 rounded-[4px] text-xs font-semibold uppercase tracking-[0.14em]"
              >
                Kelola Logistik <ArrowRight className="w-4 h-4" />
              </Link>
              <LogoutButton />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bv-card p-6 rounded-[4px] border-l-4 border-l-[var(--accent)] space-y-3">
              <div className="flex justify-between items-start">
                <div className="p-2.5 bg-[var(--accent)]/10 rounded-full text-[var(--accent)]">
                  <DollarSign size={20} aria-hidden="true" />
                </div>
                <span className="font-mono text-[11px] font-semibold text-[var(--botanical)] bg-[var(--botanical)]/10 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 bv-tabular">
                  <TrendingUp size={11} aria-hidden="true" /> +12%
                </span>
              </div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
                Total Estimasi Pendapatan
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--ink)] bv-tabular">
                {new Intl.NumberFormat('id-ID', {
                  style: 'currency',
                  currency: 'IDR',
                  maximumFractionDigits: 0,
                }).format(adminStats.mrr)}
              </h2>
              <p className="text-xs text-[var(--muted)]">Pendapatan Bulanan Berulang (MRR)</p>
            </div>

            <div className="bv-card p-6 rounded-[4px] space-y-3">
              <div className="p-2.5 bg-[var(--surface)] rounded-full text-[var(--ink)] w-fit">
                <Users size={20} aria-hidden="true" />
              </div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
                Pelanggan Aktif
              </p>
              <h2 className="font-serif text-3xl font-bold text-[var(--ink)] bv-tabular">
                {adminStats.activeMembers}
              </h2>
              <p className="text-xs text-[var(--muted)]">Anggota Langganan Terverifikasi</p>
            </div>

            <div className="bv-card p-6 rounded-[4px] space-y-3">
              <div className="flex justify-between items-start">
                <div className="p-2.5 bg-[var(--accent)]/10 rounded-full text-[var(--accent)]">
                  <Package size={20} aria-hidden="true" />
                </div>
                {adminStats.pendingShipments > 0 && (
                  <span className="font-mono text-[10px] font-semibold text-[var(--accent)] bg-[var(--accent)]/10 px-2.5 py-0.5 rounded-full">
                    Butuh Proses
                  </span>
                )}
              </div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
                Antrean Pengiriman
              </p>
              <h2 className="font-serif text-3xl font-bold text-[var(--ink)] bv-tabular">
                {adminStats.pendingShipments}
              </h2>
              <p className="text-xs text-[var(--muted)]">Menunggu Resi &amp; Pengiriman</p>
            </div>

            <div className="bv-card p-6 rounded-[4px] space-y-3">
              <div className="p-2.5 bg-[var(--botanical)]/10 rounded-full text-[var(--botanical)] w-fit">
                <Star size={20} aria-hidden="true" />
              </div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
                Rata-Rata Kepuasan
              </p>
              <h2 className="font-serif text-3xl font-bold text-[var(--ink)] bv-tabular">
                4.8<span className="text-lg text-[var(--muted)] font-normal">/5.0</span>
              </h2>
              <p className="text-xs text-[var(--muted)]">Berdasarkan Ulasan Pelanggan</p>
            </div>
          </div>

          <div className="bv-card p-6 sm:p-8 rounded-[4px] space-y-6">
            <h2 className="font-serif text-2xl font-bold text-[var(--ink)] border-b border-[var(--line)] pb-3 inline-block">
              Tren Pertumbuhan Mingguan
            </h2>
            <div className="relative h-60 w-full border-b border-[var(--line)] flex items-end justify-between gap-3 px-2 sm:px-4 pt-6">
              {[45, 62, 38, 78, 55, 92, 70].map((h, i) => (
                <div key={i} className="group relative flex-1 h-full flex items-end cursor-pointer">
                  <div
                    className="w-full bg-[var(--accent)]/75 group-hover:bg-[var(--ink)] rounded-t-[3px] transition-all duration-300"
                    style={{ height: `${h}%` }}
                  >
                    <div className="absolute -top-9 left-1/2 -translate-x-1/2 bg-[var(--ink)] text-[var(--ground)] font-mono text-[10px] px-2.5 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap bv-tabular">
                      {h}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-between px-2 sm:px-4 font-mono text-[11px] text-[var(--muted)] uppercase tracking-widest">
              <span>Sen</span>
              <span>Sel</span>
              <span>Rab</span>
              <span>Kam</span>
              <span>Jum</span>
              <span>Sab</span>
              <span>Min</span>
            </div>
          </div>

          <Link
            href="/admin"
            className="bv-card group flex items-center justify-between p-6 sm:p-8 rounded-[4px]"
          >
            <div className="flex items-center gap-5">
              <div className="p-4 rounded-full bg-[var(--surface)] text-[var(--ink)] group-hover:bg-[var(--ink)] group-hover:text-[var(--ground)] transition-colors">
                <Activity size={26} aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-serif text-2xl font-bold text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                  Pusat Kendali Logistik
                </h2>
                <p className="text-sm text-[var(--ink-soft)] mt-1">
                  Kelola pesanan masuk, input nomor resi ekspedisi, dan pantau status pengiriman.
                </p>
              </div>
            </div>
            <ArrowRight
              size={24}
              className="text-[var(--ink)] group-hover:translate-x-1.5 transition-transform shrink-0"
              aria-hidden="true"
            />
          </Link>
        </div>
      </section>
    );
  }

  const isActiveMember = subscription?.status_aktif === 'Active';
  const isPaused = subscription?.status_aktif === 'Paused';
  const isCancelled = subscription?.status_aktif === 'Cancelled';

  // === CUSTOMER E-CRM VIEW ===
  return (
    <section className="bv-paper-texture py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-12">
        <div className="border-b border-[var(--line)] pb-6 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
              Paket Aktif:{' '}
              <strong className="text-[var(--botanical)] font-semibold">
                {subscription?.paket_langganan?.nama_tier ||
                  subscription?.tier_id ||
                  'Belum Berlangganan'}
              </strong>
            </p>
            <h1 className="font-serif text-[var(--t-xl)] font-bold text-[var(--ink)]">
              Selamat Datang,{' '}
              <span className="italic font-normal text-[var(--accent)]">
                {userData?.nama_lengkap || 'Pelanggan'}
              </span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!isAdmin && subscription && (
              <button
                type="button"
                onClick={() => {
                  setManageStep('MENU');
                  setShowManageModal(true);
                }}
                className="bv-btn-outline px-4 py-2 rounded-[4px] text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer"
              >
                <Settings size={14} aria-hidden="true" /> Atur Langganan
              </button>
            )}
            <LogoutButton />
          </div>
        </div>

        {isActiveMember ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Shipment Timeline & Tracking */}
            <div className="space-y-4">
              <h2 className="font-serif text-2xl font-bold text-[var(--ink)] flex items-center gap-3">
                <span className="w-6 h-[1.5px] bg-[var(--accent)]" aria-hidden="true" />
                Pengiriman Saat Ini
              </h2>

              <div className="bv-card p-6 sm:p-8 rounded-[4px] space-y-7">
                <div>
                  {lastShipment?.status !== 'Delivered' ? (
                    <>
                      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)] mb-1">
                        Estimasi Tiba
                      </p>
                      <p className="font-serif text-2xl font-bold text-[var(--ink)] bv-tabular">
                        {formatDate(lastShipment?.tanggal_kirim, 3)}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)] mb-1">
                        Status Pengiriman
                      </p>
                      <p className="font-serif text-2xl font-bold text-[var(--botanical)]">
                        Sudah Tiba · Siap Diseduh
                      </p>
                    </>
                  )}
                </div>

                <div className="space-y-4">
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
                    Tahap Pemrosesan
                  </p>
                  <div className="relative pt-6 pb-8">
                    <div className="absolute top-6 left-0 w-full h-[2px] bg-[var(--line)]" />
                    <div
                      className="absolute top-6 left-0 h-[2px] bg-[var(--accent)] transition-all duration-700"
                      style={{ width: getProgressWidth(lastShipment?.status) }}
                    />

                    <div className="absolute top-6 left-0 -translate-y-1/2">
                      <div className="w-4 h-4 rounded-full bg-[var(--accent)] border-2 border-[var(--ground)]" />
                      <span className="absolute top-6 left-0 font-mono text-[10px] uppercase font-semibold text-[var(--accent)]">
                        Dikemas
                      </span>
                    </div>

                    <div className="absolute top-6 left-1/2 -translate-x-1/2 -translate-y-1/2">
                      <div
                        className={`w-4 h-4 rounded-full border-2 ${
                          ['Shipped', 'Delivered'].includes(lastShipment?.status || '')
                            ? 'bg-[var(--accent)] border-[var(--accent)]'
                            : 'bg-[var(--ground)] border-[var(--line)]'
                        }`}
                      />
                      <span className="absolute top-6 left-1/2 -translate-x-1/2 font-mono text-[10px] uppercase font-semibold text-[var(--muted)]">
                        Dikirim
                      </span>
                    </div>

                    <div className="absolute top-6 right-0 -translate-y-1/2">
                      <div
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                          lastShipment?.status === 'Delivered'
                            ? 'bg-[var(--botanical)] border-[var(--botanical)] text-[#FFFDF8]'
                            : 'bg-[var(--ground)] border-[var(--line)]'
                        }`}
                      >
                        {lastShipment?.status === 'Delivered' && <Check className="w-3 h-3" />}
                      </div>
                      <span className="absolute top-6 right-0 font-mono text-[10px] uppercase font-semibold text-[var(--muted)]">
                        Diterima
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--line)]">
                  {lastShipment?.nomor_resi && (
                    <button
                      type="button"
                      onClick={handleTrackLastShipment}
                      disabled={trackingLoading}
                      className="bv-btn-outline px-4 py-2 rounded-[4px] font-mono text-xs cursor-pointer"
                    >
                      <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {trackingLoading ? 'Melacak...' : `Resi: ${lastShipment.nomor_resi}`}
                      </span>
                    </button>
                  )}

                  {lastShipment?.stok_kopi && (
                    <Link
                      href={`/story/${lastShipment.stok_kopi.coffee_id}`}
                      className="bv-btn px-4 py-2 rounded-[4px] text-xs font-semibold uppercase tracking-[0.12em] ml-auto"
                    >
                      Cerita: {lastShipment.stok_kopi.nama_origin}
                    </Link>
                  )}
                </div>

                {trackingInfo && (
                  <div className="p-4 bg-[var(--ground)] border border-[var(--line)] rounded-[4px] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
                        Status Pelacakan Resi
                      </span>
                      <button
                        type="button"
                        onClick={() => setTrackingInfo(null)}
                        className="bv-inline-link px-2 text-xs cursor-pointer"
                      >
                        Tutup
                      </button>
                    </div>
                    <p className="text-xs text-[var(--ink)]">
                      Resi:{' '}
                      <span className="font-mono font-semibold text-[var(--botanical)]">
                        {String(trackingInfo.waybill_id || lastShipment?.nomor_resi || '-')}
                      </span>
                    </p>
                    {Array.isArray(trackingInfo.history) && trackingInfo.history.length > 0 && (
                      <div className="space-y-1.5 pt-2 border-t border-[var(--line)]">
                        {(trackingInfo.history as Array<{ note?: string; status?: string }>)
                          .slice(0, 3)
                          .map((item, idx) => (
                            <p key={idx} className="text-xs text-[var(--ink-soft)]">
                              · {item.note || item.status}
                            </p>
                          ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Tasting Journal */}
            <div className="space-y-4">
              <h2 className="font-serif text-2xl font-bold text-[var(--ink)] flex items-center gap-3">
                <span className="w-6 h-[1.5px] bg-[var(--botanical)]" aria-hidden="true" />
                Jurnal Pencicipan
              </h2>

              {deliveryToReview && !isReviewSubmitted ? (
                <div className="bv-card p-6 sm:p-8 rounded-[4px] space-y-5 border-t-4 border-t-[var(--accent)]">
                  <div>
                    <h3 className="font-serif text-xl font-bold text-[var(--ink)]">
                      Penilaian Kopi Bulan Ini
                    </h3>
                    <p className="text-xs text-[var(--muted)] mt-1">
                      Pengiriman: {formatDate(deliveryToReview.tanggal_kirim)}
                    </p>
                  </div>

                  <div className="flex gap-2 justify-center py-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setReviewRating(star)}
                        aria-label={`Beri ${star} bintang`}
                        className={`min-w-[44px] min-h-[44px] text-2xl rounded-[4px] transition-transform hover:scale-110 cursor-pointer ${
                          star <= reviewRating ? 'text-[var(--accent)]' : 'text-[var(--line)]'
                        }`}
                      >
                        ★
                      </button>
                    ))}
                  </div>

                  <div>
                    <label htmlFor="review-notes" className="sr-only">
                      Catatan ulasan rasa kopi
                    </label>
                    <textarea
                      id="review-notes"
                      className="w-full bg-[var(--ground)] border border-[var(--line)] focus:border-[var(--ink)] rounded-[4px] p-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] h-24 outline-none"
                      placeholder="Ceritakan pengalaman rasa seduhan Anda..."
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                    />
                  </div>

                  <div className="flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleSubmitReview(false)}
                      disabled={submittingReview}
                      className="bv-btn w-full py-3 rounded-[4px] font-semibold uppercase text-xs tracking-[0.14em] cursor-pointer"
                    >
                      Kirim Ulasan
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSubmitReview(true)}
                      disabled={submittingReview}
                      className="bv-btn-outline w-full py-3 rounded-[4px] font-semibold uppercase text-xs tracking-[0.14em] cursor-pointer"
                    >
                      Sangat Cocok (5 Bintang)
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bv-card p-8 rounded-[4px] flex flex-col items-center justify-center text-center min-h-[280px] space-y-4">
                  <p className="font-serif italic text-lg text-[var(--ink-soft)]">
                    &ldquo;Setiap cangkir adalah catatan perjalanan kebun Nusantara.&rdquo;
                  </p>
                  <span className="px-4 py-1.5 rounded-full border border-[var(--line)] bg-[var(--ground)] font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--botanical)] font-medium">
                    Semua Jurnal Sudah Diperbarui
                  </span>
                  <Link
                    href="/quiz"
                    className="bv-inline-link px-2 text-xs font-semibold uppercase tracking-[0.12em]"
                  >
                    Kalibrasi Ulang Preferensi Rasa
                  </Link>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* LEAD / SUBSCRIPTION PICKER */
          <div className="space-y-14">
            <div className="space-y-5">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--ink)]">
                Rekomendasi Origin Paling Selaras
              </h2>

              {perfectMatch ? (
                <div className="bv-card rounded-[4px] overflow-hidden grid grid-cols-1 md:grid-cols-12">
                  <div className="p-7 sm:p-10 md:col-span-8 space-y-5">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.16em] text-[var(--accent)] font-semibold">
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" /> Hasil Kuis Palate Anda
                    </span>
                    <h3 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--ink)]">
                      {perfectMatch.nama_origin}
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {perfectMatch.metadata_rasa_kopi[0].tasting_notes
                        .split(',')
                        .map((note, idx) => (
                          <span
                            key={idx}
                            className="bg-[var(--ground)] text-[var(--ink-soft)] text-xs px-3 py-1 rounded-full border border-[var(--line)]"
                          >
                            {note.trim()}
                          </span>
                        ))}
                    </div>
                    <p className="text-sm text-[var(--ink-soft)] leading-relaxed max-w-lg">
                      Profil keasaman dan kekentalan origin ini memiliki jarak rasa terdekat dengan hasil kuis Anda.
                    </p>
                    <div className="flex flex-wrap gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          document
                            .getElementById('pricing-section')
                            ?.scrollIntoView({ behavior: 'smooth' })
                        }
                        className="bv-btn px-7 py-3 rounded-[4px] font-semibold uppercase tracking-[0.14em] text-xs cursor-pointer"
                      >
                        Mulai Berlangganan
                      </button>
                      <Link
                        href={`/story/${perfectMatch.coffee_id}`}
                        className="bv-btn-outline px-6 py-3 rounded-[4px] font-semibold uppercase tracking-[0.14em] text-xs"
                      >
                        Baca Kisah Origin
                      </Link>
                    </div>
                  </div>

                  <div className="md:col-span-4 bg-[#1A1410] text-[#FAF7F0] p-8 flex flex-col items-center justify-center text-center space-y-2">
                    <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#F2D98A]">
                      Skor Kecocokan
                    </span>
                    <span className="font-serif text-6xl font-bold text-[#FFFDF8] bv-tabular">
                      {perfectMatch.score}%
                    </span>
                  </div>
                </div>
              ) : (
                <div className="bv-card border-dashed p-10 text-center rounded-[4px] space-y-4">
                  <p className="text-sm text-[var(--ink-soft)]">
                    Anda belum menyimpan profil kalibrasi rasa kopi.
                  </p>
                  <button
                    type="button"
                    onClick={() => router.push('/quiz')}
                    className="bv-btn px-6 py-3 rounded-[4px] text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
                  >
                    Ikuti Kuis Rasa Sekarang
                  </button>
                </div>
              )}
            </div>

            {(isPaused || isCancelled) && (
              <div className="bv-card max-w-2xl mx-auto p-8 rounded-[4px] text-center space-y-4 border-l-4 border-l-[var(--brass)]">
                <PauseCircle size={40} className="mx-auto text-[var(--brass)]" aria-hidden="true" />
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--ink)]">
                  {isPaused ? 'Langganan Sedang Dijeda' : 'Langganan Tidak Aktif'}
                </h2>
                <button
                  type="button"
                  onClick={() => handleUpdateSubscription('Active')}
                  className="bv-btn px-7 py-3 rounded-[4px] text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
                >
                  Aktifkan Kembali Langganan
                </button>
              </div>
            )}

            {!isPaused && !isCancelled && (
              <div id="pricing-section" className="space-y-10 pt-4">
                <div className="text-center space-y-2">
                  <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--accent)] font-medium">
                    Paket Berlangganan Bulanan
                  </p>
                  <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--ink)]">
                    Pilih Ritme Pengiriman Anda
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                  {Object.values(SUBSCRIPTION_TIERS).map((tier) => {
                    const isPopular = tier.tier_id === 'tier-2';
                    const isCurator = tier.tier_id === 'tier-3';
                    return (
                      <div
                        key={tier.tier_id}
                        className={`bv-card p-7 sm:p-8 rounded-[4px] flex flex-col justify-between gap-6 ${
                          isPopular ? 'border-2 border-[var(--accent)] shadow-lg' : ''
                        }`}
                      >
                        <div className="space-y-3">
                          {isPopular && (
                            <span className="inline-block px-3 py-1 rounded-full bg-[var(--accent)] text-[#FFFDF8] font-mono text-[10px] font-semibold uppercase tracking-[0.14em]">
                              Paling Populer
                            </span>
                          )}
                          <h3 className="font-serif text-2xl font-bold text-[var(--ink)]">
                            {tier.nama_tier}
                          </h3>
                          <p className="text-sm text-[var(--ink-soft)]">{tier.deskripsi}</p>
                          <div className="pt-2 font-serif text-3xl font-bold text-[var(--ink)] bv-tabular">
                            {formatRupiah(tier.harga_bulanan)}
                            <span className="text-xs font-sans font-normal text-[var(--muted)]">
                              {' '}
                              / bulan
                            </span>
                          </div>
                          {isCurator && (
                            <div className="p-3 rounded-[4px] border border-dashed border-[var(--brass)] bg-[var(--surface)] text-xs text-[var(--ink)]">
                              <strong className="font-semibold text-[var(--brass)]">
                                Bonus Eksklusif:
                              </strong>{' '}
                              Termasuk paket tradisi seduhan Kawa Daun.
                            </div>
                          )}
                        </div>

                        <Link
                          href={`/checkout?tier=${tier.tier_id}`}
                          className={`${
                            isPopular ? 'bv-btn' : 'bv-btn-outline'
                          } w-full py-3.5 rounded-[4px] font-semibold uppercase tracking-[0.14em] text-xs`}
                        >
                          {isCurator ? 'Gabung ke Circle Ini' : 'Pilih Paket Ini'}
                        </Link>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* MANAGE SUBSCRIPTION MODAL */}
      {showManageModal && (
        <div className="fixed inset-0 bg-[#1A1410]/70 z-[60] flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bv-card bg-[var(--surface-card)] p-6 sm:p-8 max-w-md w-full relative rounded-[4px] space-y-6">
            <button
              type="button"
              onClick={() => setShowManageModal(false)}
              aria-label="Tutup pengaturan langganan"
              className="absolute top-4 right-4 min-w-[44px] min-h-[44px] flex items-center justify-center text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
            >
              <X size={20} />
            </button>

            {manageStep === 'MENU' ? (
              <>
                <div>
                  <h3 className="font-serif text-2xl font-bold text-[var(--ink)]">Atur Langganan</h3>
                  <p className="text-sm text-[var(--ink-soft)] mt-1">
                    Paket Aktif:{' '}
                    <strong className="text-[var(--accent)]">
                      {subscription?.paket_langganan?.nama_tier || 'Standar'}
                    </strong>
                  </p>
                </div>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => handleUpdateSubscription('Paused')}
                    disabled={isUpdatingSub}
                    className="bv-btn-outline w-full justify-start p-4 rounded-[4px] text-left cursor-pointer disabled:opacity-50"
                  >
                    <PauseCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <div>
                      <span className="block text-xs font-bold uppercase tracking-wider">
                        Jeda Langganan (Pause)
                      </span>
                      <span className="block text-[11px] opacity-80">
                        Lewati pengiriman bulan depan tanpa biaya tambahan.
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setManageStep('CONFIRM_CANCEL')}
                    disabled={isUpdatingSub}
                    className="w-full flex items-center gap-3 p-4 rounded-[4px] border border-red-300 bg-red-50 text-red-900 hover:bg-red-100 transition-colors text-left cursor-pointer disabled:opacity-50"
                  >
                    <X className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <div>
                      <span className="block text-xs font-bold uppercase tracking-wider">
                        Batalkan Langganan
                      </span>
                      <span className="block text-[11px] text-red-700">
                        Hentikan langganan bulanan Anda sepenuhnya.
                      </span>
                    </div>
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center space-y-5">
                <div className="w-14 h-14 bg-[var(--surface)] rounded-full flex items-center justify-center mx-auto">
                  <PauseCircle size={28} className="text-[var(--brass)]" aria-hidden="true" />
                </div>
                <h3 className="font-serif text-2xl font-bold text-[var(--ink)]">
                  Tunggu Sebentar
                </h3>
                <p className="text-sm text-[var(--ink-soft)] leading-relaxed">
                  Anda dapat <strong className="text-[var(--ink)]">Menjeda (Pause)</strong> kapan saja tanpa kehilangan riwayat profil rasa Anda.
                </p>
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => handleUpdateSubscription('Paused')}
                    disabled={isUpdatingSub}
                    className="bv-btn w-full py-3 rounded-[4px] text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer disabled:opacity-50"
                  >
                    Ya, Jeda Langganan Saja
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUpdateSubscription('Cancelled')}
                    disabled={isUpdatingSub}
                    className="w-full py-3 rounded-[4px] border border-red-300 text-red-800 hover:bg-red-50 text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer disabled:opacity-50"
                  >
                    Tetap Batalkan
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setManageStep('MENU')}
                  className="bv-inline-link px-3 text-xs cursor-pointer"
                >
                  Kembali
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* RECALIBRATION PROMPT MODAL */}
      {showCalibrationPrompt && (
        <div className="fixed inset-0 bg-[#1A1410]/70 z-[60] flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bv-card bg-[var(--surface-card)] p-7 max-w-md w-full text-center rounded-[4px] space-y-5">
            <h3 className="font-serif text-2xl font-bold text-[var(--ink)]">
              Mari Kalibrasi Ulang Selera Anda
            </h3>
            <p className="text-sm text-[var(--ink-soft)] leading-relaxed">
              Terima kasih atas ulasannya. Kami siap menyesuaikan parameter rasa agar pilihan kopi berikutnya lebih pas untuk Anda.
            </p>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleCalibrationRedirect}
                className="bv-btn w-full py-3 rounded-[4px] text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
              >
                Ambil Ulang Kuis Rasa
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCalibrationPrompt(false);
                  router.refresh();
                }}
                className="bv-btn-outline w-full py-3 rounded-[4px] text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
              >
                Nanti Saja
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
