import { ok } from '@/lib/apiResponse';
import { isBiteshipConfigured, searchShippingAreas } from '@/lib/biteshipClient';

export const dynamic = 'force-dynamic';

/** GET /api/logistics/regions?q=... — Search Indonesian shipping areas via Biteship / emsifa fallback. */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get('q') || 'Jakarta').trim();

  const result = await searchShippingAreas(query);
  return ok(
    {
      query,
      provider: result.provider,
      biteship_configured: isBiteshipConfigured(),
      areas: result.areas,
    },
    'Daftar wilayah pengiriman berhasil dimuat'
  );
}
