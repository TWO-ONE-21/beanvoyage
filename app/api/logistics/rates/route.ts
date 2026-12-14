import { badRequest, ok } from '@/lib/apiResponse';
import { getCourierRates, isBiteshipConfigured } from '@/lib/biteshipClient';

export const dynamic = 'force-dynamic';

/** GET /api/logistics/rates — Estimate courier rates with BeanVoyage tier free-shipping rules. */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const tierId = (searchParams.get('tierId') || 'tier-2').trim();
  const provinceName = (searchParams.get('province') || 'DKI Jakarta').trim();
  const destinationAreaId = searchParams.get('areaId')?.trim() || undefined;
  const postalRaw = searchParams.get('postalCode');
  const destinationPostalCode = postalRaw ? Number(postalRaw) : undefined;

  const result = await getCourierRates({
    tierId,
    provinceName,
    destinationAreaId,
    destinationPostalCode: Number.isFinite(destinationPostalCode) ? destinationPostalCode : undefined,
  });

  return ok(
    {
      tier_id: tierId,
      province: provinceName,
      provider: result.provider,
      biteship_configured: isBiteshipConfigured(),
      rates: result.rates,
    },
    'Tarif ongkos kirim kurir berhasil dihitung'
  );
}

/** POST /api/logistics/rates — JSON body variant for Biteship rate estimation. */
export async function POST(request: Request) {
  let body: {
    tierId?: unknown;
    province?: unknown;
    areaId?: unknown;
    postalCode?: unknown;
    weightGrams?: unknown;
    itemValue?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return badRequest('Payload JSON tidak valid.');
  }

  const tierId = typeof body.tierId === 'string' && body.tierId.trim() ? body.tierId.trim() : 'tier-2';
  const provinceName =
    typeof body.province === 'string' && body.province.trim() ? body.province.trim() : 'DKI Jakarta';
  const destinationAreaId = typeof body.areaId === 'string' ? body.areaId.trim() : undefined;
  const postalCode = body.postalCode !== undefined ? Number(body.postalCode) : undefined;
  const weightGrams = body.weightGrams !== undefined ? Number(body.weightGrams) : undefined;
  const itemValue = body.itemValue !== undefined ? Number(body.itemValue) : undefined;

  const result = await getCourierRates({
    tierId,
    provinceName,
    destinationAreaId,
    destinationPostalCode: Number.isFinite(postalCode) ? postalCode : undefined,
    weightGrams: Number.isFinite(weightGrams) ? weightGrams : undefined,
    itemValue: Number.isFinite(itemValue) ? itemValue : undefined,
  });

  return ok(
    {
      tier_id: tierId,
      province: provinceName,
      provider: result.provider,
      biteship_configured: isBiteshipConfigured(),
      rates: result.rates,
    },
    'Tarif ongkos kirim kurir berhasil dihitung'
  );
}
