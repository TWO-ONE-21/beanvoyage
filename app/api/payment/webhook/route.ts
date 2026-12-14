import { badRequest, forbidden, ok } from '@/lib/apiResponse';
import { isMidtransConfigured, verifyMidtransSignature } from '@/lib/midtransClient';

export const dynamic = 'force-dynamic';

interface MidtransWebhookPayload {
  order_id?: unknown;
  status_code?: unknown;
  gross_amount?: unknown;
  signature_key?: unknown;
  transaction_status?: unknown;
  payment_type?: unknown;
}

/**
 * POST /api/payment/webhook
 * Receive asynchronous Midtrans HTTP notification & verify SHA-512 signature_key.
 */
export async function POST(request: Request) {
  let body: MidtransWebhookPayload;
  try {
    body = (await request.json()) as MidtransWebhookPayload;
  } catch {
    return badRequest('Payload JSON webhook tidak valid.');
  }

  const orderId = typeof body.order_id === 'string' ? body.order_id.trim() : '';
  const statusCode = body.status_code !== undefined ? String(body.status_code).trim() : '';
  const grossAmount = body.gross_amount !== undefined ? String(body.gross_amount).trim() : '';
  const signatureKey = typeof body.signature_key === 'string' ? body.signature_key.trim() : '';
  const transactionStatus =
    typeof body.transaction_status === 'string' ? body.transaction_status.trim() : 'unknown';

  if (!orderId || !statusCode || !grossAmount) {
    return badRequest('Field order_id, status_code, dan gross_amount wajib disertakan.');
  }

  const configured = isMidtransConfigured();
  if (configured) {
    const valid = verifyMidtransSignature(orderId, statusCode, grossAmount, signatureKey);
    if (!valid) {
      return forbidden('Verifikasi signature SHA-512 Midtrans gagal.');
    }
  }

  return ok(
    {
      acknowledged: true,
      order_id: orderId,
      transaction_status: transactionStatus,
      payment_type: typeof body.payment_type === 'string' ? body.payment_type : null,
      signature_verified: configured,
      mode: configured ? 'midtrans_sandbox' : 'midtrans_sandbox_fallback',
    },
    'Webhook notifikasi pembayaran diterima dan diproses'
  );
}
