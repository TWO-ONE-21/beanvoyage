import { badRequest, notFound, ok, serverError } from '@/lib/apiResponse';
import { requireAuth } from '@/lib/supabaseServer';

export const dynamic = 'force-dynamic';

const ALLOWED_STATUSES = new Set(['Active', 'Paused', 'Cancelled']);

/** PATCH /api/crm/subscription — Pause, cancel, or reactivate user's coffee subscription. */
export async function PATCH(request: Request) {
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;

  let body: { status_aktif?: unknown };
  try {
    body = (await request.json()) as { status_aktif?: unknown };
  } catch {
    return badRequest('Payload JSON tidak valid.');
  }

  const nextStatus = typeof body.status_aktif === 'string' ? body.status_aktif.trim() : '';
  if (!ALLOWED_STATUSES.has(nextStatus)) {
    return badRequest("status_aktif harus salah satu dari 'Active', 'Paused', atau 'Cancelled'.");
  }

  const { data, error } = await auth.supabase
    .from('status_langganan')
    .update({ status_aktif: nextStatus })
    .eq('user_id', auth.user.id)
    .select()
    .maybeSingle();

  if (error) {
    return serverError('Gagal memperbarui status langganan.', error.message);
  }
  if (!data) {
    return notFound('Data langganan tidak ditemukan untuk akun ini.');
  }

  return ok(data, `Status langganan berhasil diubah menjadi ${nextStatus}`);
}
