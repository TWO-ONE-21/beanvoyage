import { ok } from '@/lib/apiResponse';
import { ADMIN_EMAILS } from '@/lib/constants';
import {
  attachStoryMetadata,
  CoffeeProduct,
  DEFAULT_COFFEE_SEED,
  rankCoffeesByPreference,
} from '@/lib/matchingEngine';
import { requireAuth } from '@/lib/supabaseServer';

export const dynamic = 'force-dynamic';

/** GET /api/crm/dashboard — Return unified Admin KPIs or Customer Dashboard summary + Perfect Match. */
export async function GET(request: Request) {
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;

  const email = auth.user.email?.toLowerCase().trim() || '';
  if (ADMIN_EMAILS.includes(email)) {
    const [{ data: activeSubs }, { count: pendingCount }, { count: deliveredCount }] =
      await Promise.all([
        auth.supabase
          .from('status_langganan')
          .select('tier_id, paket_langganan ( harga_bulanan )')
          .eq('status_aktif', 'Active'),
        auth.supabase
          .from('log_pengiriman')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'Processing'),
        auth.supabase
          .from('log_pengiriman')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'Delivered'),
      ]);

    const activeMembers = activeSubs?.length || 0;
    const totalRevenue = (activeSubs || []).reduce((sum, sub: {
      paket_langganan?: { harga_bulanan?: number } | { harga_bulanan?: number }[];
    }) => {
      const pkg = Array.isArray(sub.paket_langganan)
        ? sub.paket_langganan[0]
        : sub.paket_langganan;
      return sum + (Number(pkg?.harga_bulanan) || 289000);
    }, 0);

    return ok(
      {
        role: 'admin',
        adminStats: {
          activeMembers,
          pendingShipments: pendingCount || 0,
          completedDeliveries: deliveredCount || 0,
          mrr: totalRevenue,
        },
      },
      'Data dasbor eksekutif admin berhasil dimuat'
    );
  }

  // Regular Customer / Lead User
  const [{ data: profile }, { data: sub }, { data: shipmentData }] = await Promise.all([
    auth.supabase
      .from('User')
      .select('nama_lengkap, alamat_pengiriman')
      .eq('user_id', auth.user.id)
      .maybeSingle(),
    auth.supabase
      .from('status_langganan')
      .select('*, paket_langganan ( nama_tier )')
      .eq('user_id', auth.user.id)
      .maybeSingle(),
    auth.supabase
      .from('log_pengiriman')
      .select('*, stok_kopi ( nama_origin, coffee_id )')
      .eq('user_id', auth.user.id)
      .order('tanggal_kirim', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  let deliveryToReview = null;
  if (shipmentData && shipmentData.status === 'Delivered') {
    const { data: existingReview } = await auth.supabase
      .from('ulasan_feedback')
      .select('feedback_id')
      .eq('delivery_id', shipmentData.delivery_id)
      .maybeSingle();

    if (!existingReview) {
      deliveryToReview = shipmentData;
    }
  }

  let perfectMatch = null;
  let noProfile = false;
  const isActiveUser = Boolean(
    sub && sub.status_aktif && String(sub.status_aktif).toLowerCase() === 'active'
  );

  if (!isActiveUser) {
    const { data: pref } = await auth.supabase
      .from('profil_rasa_user')
      .select('pref_acidity, pref_body, pref_roast')
      .eq('user_id', auth.user.id)
      .maybeSingle();

    if (!pref) {
      noProfile = true;
    } else {
      const { data: dbCoffees } = await auth.supabase
        .from('stok_kopi')
        .select('coffee_id, nama_origin, jumlah_stok_kg, metadata_rasa_kopi ( level_acidity, level_body, tasting_notes )');

      const coffees: CoffeeProduct[] =
        dbCoffees && dbCoffees.length > 0
          ? (dbCoffees as unknown as Omit<CoffeeProduct, 'story'>[]).map(attachStoryMetadata)
          : DEFAULT_COFFEE_SEED.map(attachStoryMetadata);

      const ranked = rankCoffeesByPreference(coffees, pref);
      perfectMatch = ranked[0] || null;
    }
  }

  return ok(
    {
      role: 'customer',
      userData: profile || { nama_lengkap: auth.user.email?.split('@')[0] || 'Pelanggan' },
      subscription: sub || null,
      lastShipment: shipmentData || null,
      deliveryToReview,
      perfectMatch,
      noProfile,
    },
    'Data dasbor pelanggan berhasil dimuat'
  );
}
