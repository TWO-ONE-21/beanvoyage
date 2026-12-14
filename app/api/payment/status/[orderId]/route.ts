import { badRequest, ok, serverError } from '@/lib/apiResponse';
import { getMidtransSandboxStatus } from '@/lib/midtransClient';
import { requireAuth } from '@/lib/supabaseServer';

export const dynamic = 'force-dynamic';

/** GET /api/payment/status/[orderId] — Query live Midtrans Sandbox status (/v2/{order_id}/status). */
export async function GET(
  request: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;

  const { orderId } = await context.params;
  if (!orderId || orderId.trim().length < 3) {
    return badRequest('Parameter orderId tidak valid.');
  }

  try {
    const statusData = await getMidtransSandboxStatus(decodeURIComponent(orderId.trim()));
    return ok(statusData, 'Status transaksi payment gateway berhasil diambil');
  } catch (err) {
    return serverError('Gagal memeriksa status transaksi Midtrans.', (err as Error).message);
  }
}
