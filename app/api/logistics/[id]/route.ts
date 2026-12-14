import { badRequest, notFound, ok, serverError } from '@/lib/apiResponse';
import { requireAdmin } from '@/lib/supabaseServer';

export const dynamic = 'force-dynamic';

const VALID_STATUSES = new Set(['Processing', 'Shipped', 'In Transit', 'Delivered']);

/** PATCH /api/logistics/[id] — Admin-only status transition & resi assignment on log_pengiriman. */
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  if (!id || !id.trim()) {
    return badRequest('Parameter delivery_id tidak valid.');
  }

  let body: { status?: unknown; nomor_resi?: unknown };
  try {
    body = (await request.json()) as { status?: unknown; nomor_resi?: unknown };
  } catch {
    return badRequest('Payload JSON tidak valid.');
  }

  const status = typeof body.status === 'string' ? body.status.trim() : '';
  if (!VALID_STATUSES.has(status)) {
    return badRequest("status harus salah satu dari 'Processing', 'Shipped', 'In Transit', atau 'Delivered'.");
  }

  const updatePayload: { status: string; nomor_resi?: string } = { status };
  if (typeof body.nomor_resi === 'string' && body.nomor_resi.trim().length > 0) {
    updatePayload.nomor_resi = body.nomor_resi.trim();
  }

  const { data, error } = await auth.supabase
    .from('log_pengiriman')
    .update(updatePayload)
    .eq('delivery_id', decodeURIComponent(id.trim()))
    .select()
    .maybeSingle();

  if (error) {
    return serverError('Gagal memperbarui status pengiriman.', error.message);
  }
  if (!data) {
    return notFound(`Pengiriman '${id}' tidak ditemukan.`);
  }

  return ok(data, `Status pengiriman berhasil diperbarui menjadi ${status}`);
}
