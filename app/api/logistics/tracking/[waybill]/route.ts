import { badRequest, ok, serverError } from '@/lib/apiResponse';
import { trackBiteshipWaybill } from '@/lib/biteshipClient';
import { requireAuth } from '@/lib/supabaseServer';

export const dynamic = 'force-dynamic';

/** GET /api/logistics/tracking/[waybill] — Track shipment resi via Biteship /v1/trackings/{id}. */
export async function GET(
  request: Request,
  context: { params: Promise<{ waybill: string }> }
) {
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;

  const { waybill } = await context.params;
  if (!waybill || waybill.trim().length < 3) {
    return badRequest('Nomor resi wajib diisi minimal 3 karakter.');
  }

  try {
    const tracking = await trackBiteshipWaybill(decodeURIComponent(waybill.trim()));
    return ok(tracking, 'Data pelacakan pengiriman berhasil diambil');
  } catch (err) {
    return serverError('Gagal melacak resi di Biteship API.', (err as Error).message);
  }
}
