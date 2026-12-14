import { badRequest, created, forbidden, notFound, serverError } from '@/lib/apiResponse';
import { requireAuth } from '@/lib/supabaseServer';

export const dynamic = 'force-dynamic';

/** POST /api/crm/reviews — Submit Tasting Journal rating (1-5) and check recalibration trigger. */
export async function POST(request: Request) {
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;

  let body: { delivery_id?: unknown; skor_rating?: unknown; review_text?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return badRequest('Payload JSON tidak valid.');
  }

  const deliveryId = typeof body.delivery_id === 'string' ? body.delivery_id.trim() : '';
  const rating = Number(body.skor_rating);
  const reviewText = typeof body.review_text === 'string' ? body.review_text.trim() : '';

  if (!deliveryId) return badRequest('delivery_id wajib diisi.');
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return badRequest('skor_rating harus bilangan bulat antara 1 hingga 5.');
  }

  const { data: delivery } = await auth.supabase
    .from('log_pengiriman')
    .select('delivery_id, user_id, status')
    .eq('delivery_id', deliveryId)
    .maybeSingle();

  if (!delivery) {
    return notFound(`Pengiriman '${deliveryId}' tidak ditemukan.`);
  }
  if (delivery.user_id !== auth.user.id) {
    return forbidden('Anda tidak berhak memberi ulasan untuk pengiriman milik akun lain.');
  }

  const { data: inserted, error } = await auth.supabase
    .from('ulasan_feedback')
    .insert({
      delivery_id: deliveryId,
      skor_rating: rating,
      review_text: reviewText,
    })
    .select()
    .single();

  if (error) {
    return serverError('Gagal menyimpan ulasan Tasting Journal.', error.message);
  }

  return created(
    {
      feedback: inserted,
      triggerRecalibration: rating <= 3,
    },
    'Ulasan Tasting Journal berhasil disimpan'
  );
}
