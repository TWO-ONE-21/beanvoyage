import crypto from 'node:crypto';
import { convertStaticToDynamicQris, getConfiguredStaticQris } from './qrisConverter';

const MIDTRANS_SANDBOX_BASE = 'https://api.sandbox.midtrans.com';

export interface MidtransChargeInput {
  orderId: string;
  grossAmount: number;
  paymentMethod: string;
  customerName: string;
  customerEmail: string;
  itemName: string;
  bankCode?: string;
}

export interface MidtransChargeResult {
  provider: 'midtrans_sandbox' | 'midtrans_sandbox_fallback' | 'dana_bisnis_dynamic_qris';
  order_id: string;
  transaction_id: string;
  transaction_status: string;
  payment_type: string;
  gross_amount: number;
  qr_string?: string;
  qr_code_url?: string;
  midtrans_qr_code_url?: string;
  merchant_name?: string;
  merchant_city?: string;
  nmid?: string;
  scannable_qris?: boolean;
  va_number?: string;
  bank?: string;
  deeplink_url?: string;
  raw_response?: Record<string, unknown>;
}

export function isMidtransConfigured(): boolean {
  return Boolean(process.env.MIDTRANS_SERVER_KEY && process.env.MIDTRANS_SERVER_KEY.trim().length > 0);
}

function getMidtransAuthHeader(): string {
  const serverKey = (process.env.MIDTRANS_SERVER_KEY || '').trim();
  return `Basic ${Buffer.from(`${serverKey}:`).toString('base64')}`;
}

/**
 * Call Midtrans Core API v2 Sandbox (/v2/charge) when MIDTRANS_SERVER_KEY is set.
 * Falls back cleanly to deterministic sandbox-compatible response if key is not configured yet.
 */
export async function chargeMidtransSandbox(
  input: MidtransChargeInput
): Promise<MidtransChargeResult> {
  const normalizedMethod = input.paymentMethod.toLowerCase();

  const staticQrisTemplate = normalizedMethod === 'qris' ? getConfiguredStaticQris() : null;
  const convertedDynamicQris = staticQrisTemplate
    ? convertStaticToDynamicQris(staticQrisTemplate, input.grossAmount)
    : null;

  if (!isMidtransConfigured()) {
    const fakeQrisData =
      '00020101021126670016COM.NOBUBANK.WWW01189360050300000879140214486518174519960303UMI51440014ID.CO.QRIS.WWW0215ID10190000858170303UMI52044812530336054061090005802ID5919BeanVoyage Indonesia6014JAKARTA TIMUR610513360623201112301131920707014490703A016304564E';
    const qrisPayload = convertedDynamicQris?.dynamicQris || fakeQrisData;
    return {
      provider: convertedDynamicQris ? 'dana_bisnis_dynamic_qris' : 'midtrans_sandbox_fallback',
      order_id: input.orderId,
      transaction_id: `TRX-SIM-${Date.now()}`,
      transaction_status: normalizedMethod === 'cod' || convertedDynamicQris ? 'pending' : 'settlement',
      payment_type: normalizedMethod,
      gross_amount: input.grossAmount,
      qr_string: normalizedMethod === 'qris' ? qrisPayload : undefined,
      qr_code_url:
        normalizedMethod === 'qris'
          ? convertedDynamicQris?.qrImageUrl ||
            `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(qrisPayload)}`
          : undefined,
      merchant_name: convertedDynamicQris?.merchantName,
      merchant_city: convertedDynamicQris?.merchantCity,
      nmid: convertedDynamicQris?.nmid,
      scannable_qris: Boolean(convertedDynamicQris),
      va_number:
        normalizedMethod === 'bank_transfer'
          ? `80777${String(Date.now()).slice(-10)}`
          : undefined,
      bank: normalizedMethod === 'bank_transfer' ? (input.bankCode || 'bca') : undefined,
      raw_response: {
        note: 'Set MIDTRANS_SERVER_KEY in .env.local to invoke live https://api.sandbox.midtrans.com/v2/charge',
      },
    };
  }

  let body: Record<string, unknown>;
  const baseDetails = {
    transaction_details: {
      order_id: input.orderId,
      gross_amount: Math.round(input.grossAmount),
    },
    customer_details: {
      first_name: input.customerName || 'Pelanggan BeanVoyage',
      email: input.customerEmail,
    },
    item_details: [
      {
        id: input.orderId,
        price: Math.round(input.grossAmount),
        quantity: 1,
        name: input.itemName.slice(0, 50),
      },
    ],
  };

  if (normalizedMethod === 'bank_transfer') {
    body = {
      ...baseDetails,
      payment_type: 'bank_transfer',
      bank_transfer: { bank: (input.bankCode || 'bca').toLowerCase() },
    };
  } else if (normalizedMethod === 'shopeepay' || normalizedMethod === 'dana' || normalizedMethod === 'gopay') {
    body = {
      ...baseDetails,
      payment_type: 'gopay',
    };
  } else {
    // Default QRIS via Midtrans Core API Sandbox
    body = {
      ...baseDetails,
      payment_type: 'qris',
      qris: { acquirer: 'gopay' },
    };
  }

  const res = await fetch(`${MIDTRANS_SANDBOX_BASE}/v2/charge`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      Authorization: getMidtransAuthHeader(),
    },
    body: JSON.stringify(body),
  });

  const data = (await res.json()) as Record<string, unknown>;
  const actions = Array.isArray(data.actions)
    ? (data.actions as Array<{ name?: string; url?: string }>)
    : [];
  const qrAction = actions.find((a) => a.name === 'generate-qr-code');
  const deeplinkAction = actions.find((a) => a.name === 'deeplink-redirect');
  const vaNumbers = Array.isArray(data.va_numbers)
    ? (data.va_numbers as Array<{ bank?: string; va_number?: string }>)
    : [];

  return {
    provider: convertedDynamicQris ? 'dana_bisnis_dynamic_qris' : 'midtrans_sandbox',
    order_id: String(data.order_id || input.orderId),
    transaction_id: String(data.transaction_id || `TRX-${Date.now()}`),
    transaction_status: String(data.transaction_status || 'pending'),
    payment_type: String(data.payment_type || normalizedMethod),
    gross_amount: Number(data.gross_amount || input.grossAmount),
    qr_string: convertedDynamicQris?.dynamicQris || (typeof data.qr_string === 'string' ? data.qr_string : undefined),
    qr_code_url: convertedDynamicQris?.qrImageUrl || qrAction?.url,
    midtrans_qr_code_url: qrAction?.url,
    merchant_name: convertedDynamicQris?.merchantName,
    merchant_city: convertedDynamicQris?.merchantCity,
    nmid: convertedDynamicQris?.nmid,
    scannable_qris: Boolean(convertedDynamicQris),
    va_number: vaNumbers[0]?.va_number,
    bank: vaNumbers[0]?.bank,
    deeplink_url: deeplinkAction?.url,
    raw_response: data,
  };
}

/** Poll transaction status from Midtrans Sandbox /v2/{order_id}/status. */
export async function getMidtransSandboxStatus(orderId: string): Promise<Record<string, unknown>> {
  if (!isMidtransConfigured()) {
    return {
      provider: 'midtrans_sandbox_fallback',
      order_id: orderId,
      transaction_status: 'settlement',
      status_message: 'Midtrans sandbox key belum diisi; status simulasi aktif.',
    };
  }

  const res = await fetch(`${MIDTRANS_SANDBOX_BASE}/v2/${encodeURIComponent(orderId)}/status`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      Authorization: getMidtransAuthHeader(),
    },
    cache: 'no-store',
  });

  const data = (await res.json()) as Record<string, unknown>;
  return {
    provider: 'midtrans_sandbox',
    ...data,
  };
}

/** Verify Midtrans SHA-512 webhook signature_key = SHA512(order_id + status_code + gross_amount + ServerKey). */
export function verifyMidtransSignature(
  orderId: string,
  statusCode: string,
  grossAmount: string,
  incomingSignature: string
): boolean {
  const serverKey = (process.env.MIDTRANS_SERVER_KEY || '').trim();
  if (!serverKey || !incomingSignature) return false;
  const expected = crypto
    .createHash('sha512')
    .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
    .digest('hex');
  return expected.toLowerCase() === incomingSignature.toLowerCase();
}
