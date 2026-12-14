import { ok, serverError } from '@/lib/apiResponse';
import { requireAdmin } from '@/lib/supabaseServer';

export const dynamic = 'force-dynamic';

/** GET /api/logistics — Admin-only endpoint listing all shipments in log_pengiriman. */
export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const statusFilter = searchParams.get('status')?.trim();

  let query = auth.supabase
    .from('log_pengiriman')
    .select(
      `
      delivery_id,
      status,
      tanggal_kirim,
      nomor_resi,
      User:user_id ( nama_lengkap, email, alamat_pengiriman ),
      stok_kopi:coffee_id ( nama_origin )
    `
    )
    .order('tanggal_kirim', { ascending: false });

  if (statusFilter) {
    query = query.eq('status', statusFilter);
  }

  const { data, error } = await query;
  if (error) {
    return serverError('Gagal mengambil daftar antrean logistik.', error.message);
  }

  const orders = data || [];
  return ok({ orders, total: orders.length }, 'Daftar antrean pengiriman berhasil dimuat');
}
