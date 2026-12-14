import { ok } from '@/lib/apiResponse';
import { SUBSCRIPTION_TIERS } from '@/lib/constants';
import { isMidtransConfigured } from '@/lib/midtransClient';
import { createPublicSupabase } from '@/lib/supabaseServer';

export const dynamic = 'force-dynamic';

const PAYMENT_METHODS = [
  {
    id: 'qris',
    name: 'QRIS (GoPay / OVO / Dana / M-Banking)',
    provider: 'midtrans_sandbox',
    payment_type: 'qris',
    badge: 'Instan',
  },
  {
    id: 'bank_transfer',
    name: 'Virtual Account Bank Transfer',
    provider: 'midtrans_sandbox',
    payment_type: 'bank_transfer',
    banks: ['bca', 'bni', 'bri'],
    badge: 'Otomatis',
  },
  {
    id: 'gopay',
    name: 'GoPay / E-Wallet',
    provider: 'midtrans_sandbox',
    payment_type: 'gopay',
    badge: 'Deeplink',
  },
  {
    id: 'cod',
    name: 'Cash on Delivery (Bayar di Tempat)',
    provider: 'internal',
    payment_type: 'cod',
    badge: 'Kurir',
  },
];

/** GET /api/payment/methods — Return subscription plans and supported Midtrans Sandbox methods. */
export async function GET() {
  const supabase = createPublicSupabase();
  const { data: dbTiers } = await supabase
    .from('paket_langganan')
    .select('tier_id, nama_tier, harga_bulanan, fitur_benefit')
    .order('harga_bulanan', { ascending: true });

  const tiers =
    dbTiers && dbTiers.length > 0
      ? dbTiers.map((row) => ({
          tier_id: row.tier_id,
          nama_tier: row.nama_tier,
          harga_bulanan: Number(row.harga_bulanan),
          deskripsi:
            SUBSCRIPTION_TIERS[row.tier_id]?.deskripsi ||
            row.fitur_benefit ||
            'Kurasi Kopi Spesialti Nusantara',
        }))
      : Object.values(SUBSCRIPTION_TIERS);

  return ok(
    {
      tiers,
      methods: PAYMENT_METHODS,
      midtrans_sandbox_configured: isMidtransConfigured(),
    },
    'Daftar paket langganan & metode pembayaran berhasil dimuat'
  );
}
