import { badRequest, created, serverError, unauthorized } from '@/lib/apiResponse';
import { applyTierShippingBenefit, getCourierRates } from '@/lib/biteshipClient';
import { SUBSCRIPTION_TIERS } from '@/lib/constants';
import {
  attachStoryMetadata,
  CoffeeProduct,
  DEFAULT_COFFEE_SEED,
  rankCoffeesByPreference,
} from '@/lib/matchingEngine';
import { chargeMidtransSandbox } from '@/lib/midtransClient';
import { requireAuth } from '@/lib/supabaseServer';

export const dynamic = 'force-dynamic';

const VALID_PAYMENT_METHODS = new Set(['qris', 'bank_transfer', 'gopay', 'shopeepay', 'dana', 'cod']);

interface CheckoutBody {
  tierId?: unknown;
  address?: unknown;
  paymentMethod?: unknown;
  bankCode?: unknown;
  fullName?: unknown;
  courierCode?: unknown;
  courierService?: unknown;
  destinationProvince?: unknown;
  destinationAreaId?: unknown;
  destinationPostalCode?: unknown;
}

/**
 * POST /api/checkout
 * Server-verified subscription pricing, Biteship courier shipping benefit,
 * Midtrans Core API Sandbox /v2/charge, and Supabase CRM/logistics persistence.
 */
export async function POST(request: Request) {
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;

  let body: CheckoutBody;
  try {
    body = (await request.json()) as CheckoutBody;
  } catch {
    return badRequest('Payload JSON tidak valid.');
  }

  const tierId = typeof body.tierId === 'string' ? body.tierId.trim() : '';
  const address = typeof body.address === 'string' ? body.address.trim() : '';
  const paymentMethod =
    typeof body.paymentMethod === 'string' ? body.paymentMethod.trim().toLowerCase() : 'qris';
  const bankCode = typeof body.bankCode === 'string' ? body.bankCode.trim().toLowerCase() : 'bca';
  const destinationProvince =
    typeof body.destinationProvince === 'string' && body.destinationProvince.trim().length > 0
      ? body.destinationProvince.trim()
      : 'DKI Jakarta';
  const destinationAreaId =
    typeof body.destinationAreaId === 'string' ? body.destinationAreaId.trim() : undefined;
  const destinationPostalCode = body.destinationPostalCode
    ? Number(body.destinationPostalCode)
    : undefined;
  const courierCode =
    typeof body.courierCode === 'string' ? body.courierCode.trim().toLowerCase() : 'jne';
  const courierService =
    typeof body.courierService === 'string' ? body.courierService.trim().toLowerCase() : undefined;

  if (!tierId) return badRequest('tierId paket langganan wajib diisi.');
  if (!address || address.length < 5) {
    return badRequest('Alamat pengiriman lengkap wajib diisi (minimal 5 karakter).');
  }
  if (!VALID_PAYMENT_METHODS.has(paymentMethod)) {
    return badRequest(
      `paymentMethod '${paymentMethod}' tidak didukung. Gunakan qris, bank_transfer, gopay, atau cod.`
    );
  }

  // 1. Authoritative tier lookup & price from DB or SUBSCRIPTION_TIERS
  const { data: dbTier } = await auth.supabase
    .from('paket_langganan')
    .select('tier_id, nama_tier, harga_bulanan')
    .eq('tier_id', tierId)
    .maybeSingle();

  const fallbackTier = SUBSCRIPTION_TIERS[tierId];
  if (!dbTier && !fallbackTier) {
    return badRequest(`Paket langganan '${tierId}' tidak ditemukan.`);
  }

  const tierName = dbTier?.nama_tier || fallbackTier.nama_tier;
  const basePrice = Number(dbTier?.harga_bulanan ?? fallbackTier.harga_bulanan);

  // 2. Compute courier rate server-side via Biteship Sandbox / fallback + tier benefit
  const rateResult = await getCourierRates({
    tierId,
    destinationAreaId,
    destinationPostalCode: Number.isFinite(destinationPostalCode) ? destinationPostalCode : undefined,
    provinceName: destinationProvince,
    itemValue: basePrice,
  });

  const matchedRate =
    rateResult.rates.find(
      (r) =>
        r.courier_code.toLowerCase() === courierCode &&
        (!courierService || r.service_code.toLowerCase() === courierService)
    ) ||
    rateResult.rates.find((r) => r.courier_code.toLowerCase() === courierCode) ||
    rateResult.rates[0];

  const shippingCost = matchedRate
    ? matchedRate.final_price
    : applyTierShippingBenefit(tierId, destinationProvince, 24000).finalPrice;

  const grossAmount = basePrice + shippingCost;

  // 3. Load customer name & create Midtrans Core API v2 Sandbox transaction
  const { data: userRow } = await auth.supabase
    .from('User')
    .select('nama_lengkap, email')
    .eq('user_id', auth.user.id)
    .maybeSingle();

  const customerEmail = userRow?.email || auth.user.email || 'pelanggan@beanvoyage.id';
  const customerName =
    (typeof body.fullName === 'string' && body.fullName.trim()) ||
    userRow?.nama_lengkap ||
    customerEmail.split('@')[0];

  const orderId = `BV-${Date.now()}-${auth.user.id.slice(0, 6).toUpperCase()}`;

  let paymentResult;
  try {
    paymentResult = await chargeMidtransSandbox({
      orderId,
      grossAmount,
      paymentMethod,
      customerName,
      customerEmail,
      itemName: `BeanVoyage ${tierName}`,
      bankCode,
    });
  } catch (err) {
    return serverError('Gagal menghubungi Midtrans Sandbox API.', (err as Error).message);
  }

  const midtransStatusCode = Number(paymentResult.raw_response?.status_code || 200);
  if (paymentResult.provider === 'midtrans_sandbox' && midtransStatusCode >= 400) {
    const statusMsg = String(
      paymentResult.raw_response?.status_message || 'Permintaan ditolak oleh Midtrans Sandbox.'
    );
    if (midtransStatusCode === 401) {
      return unauthorized(`MIDTRANS_SERVER_KEY tidak valid: ${statusMsg}`);
    }
    return badRequest(`Midtrans Sandbox error (${midtransStatusCode}): ${statusMsg}`, {
      raw_response: paymentResult.raw_response,
    });
  }

  // 4. Sync "User" address (insert row first if somehow missing, else update)
  if (userRow) {
    await auth.supabase
      .from('User')
      .update({ alamat_pengiriman: address })
      .eq('user_id', auth.user.id);
  } else {
    await auth.supabase.from('User').insert({
      user_id: auth.user.id,
      nama_lengkap: customerName,
      email: customerEmail,
      alamat_pengiriman: address,
    });
  }

  // 5. Upsert status_langganan using exact Supabase schema columns
  const now = new Date();
  const nextBilling = new Date(now);
  nextBilling.setDate(now.getDate() + 30);

  const subscriptionPayload = {
    tier_id: tierId,
    status_aktif: 'Active',
    tanggal_mulai: now.toISOString(),
    next_billing_date: nextBilling.toISOString(),
  };

  const { data: existingSub } = await auth.supabase
    .from('status_langganan')
    .select('sub_id')
    .eq('user_id', auth.user.id)
    .maybeSingle();

  let subscriptionRecord;
  if (existingSub) {
    const { data: updatedSub, error: subErr } = await auth.supabase
      .from('status_langganan')
      .update(subscriptionPayload)
      .eq('user_id', auth.user.id)
      .select()
      .single();
    if (subErr) return serverError('Gagal memperbarui status langganan.', subErr.message);
    subscriptionRecord = updatedSub;
  } else {
    const { data: insertedSub, error: subErr } = await auth.supabase
      .from('status_langganan')
      .insert({ user_id: auth.user.id, ...subscriptionPayload })
      .select()
      .single();
    if (subErr) return serverError('Gagal mengaktifkan langganan baru.', subErr.message);
    subscriptionRecord = insertedSub;
  }

  // 6. Pick personalized bean via Manhattan distance and queue first shipment in log_pengiriman
  const [{ data: pref }, { data: dbCoffees }] = await Promise.all([
    auth.supabase
      .from('profil_rasa_user')
      .select('pref_acidity, pref_body, pref_roast')
      .eq('user_id', auth.user.id)
      .maybeSingle(),
    auth.supabase
      .from('stok_kopi')
      .select('coffee_id, nama_origin, jumlah_stok_kg, metadata_rasa_kopi ( level_acidity, level_body, tasting_notes )'),
  ]);

  const coffees: CoffeeProduct[] =
    dbCoffees && dbCoffees.length > 0
      ? (dbCoffees as unknown as Omit<CoffeeProduct, 'story'>[]).map(attachStoryMetadata)
      : DEFAULT_COFFEE_SEED.map(attachStoryMetadata);

  const recommendedCoffee = pref
    ? rankCoffeesByPreference(coffees, pref)[0] || coffees[0]
    : coffees[0];

  const { data: shipmentRecord, error: shipErr } = await auth.supabase
    .from('log_pengiriman')
    .insert({
      user_id: auth.user.id,
      coffee_id: recommendedCoffee.coffee_id,
      tanggal_kirim: now.toISOString(),
      nomor_resi: 'PROSES-PACKING',
      status: 'Processing',
    })
    .select()
    .single();

  if (shipErr) {
    return serverError('Langganan aktif, namun gagal mencatat antrean pengiriman.', shipErr.message);
  }

  return created(
    {
      order_id: orderId,
      tier: {
        tier_id: tierId,
        nama_tier: tierName,
        base_price: basePrice,
      },
      shipping: {
        provider: rateResult.provider,
        province: destinationProvince,
        courier_code: matchedRate?.courier_code || courierCode,
        courier_name: matchedRate?.courier_name || courierCode.toUpperCase(),
        service_name: matchedRate?.service_name || 'Reguler',
        shipping_cost: shippingCost,
        free_shipping_applied: matchedRate ? matchedRate.free_shipping_applied : shippingCost === 0,
      },
      total_amount: grossAmount,
      transaction: paymentResult,
      subscription: subscriptionRecord,
      shipment: shipmentRecord,
      recommended_coffee: {
        coffee_id: recommendedCoffee.coffee_id,
        nama_origin: recommendedCoffee.nama_origin,
      },
    },
    'Checkout berhasil diproses & transaksi gateway tercatat'
  );
}
