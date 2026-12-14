const BITESHIP_BASE_URL = 'https://api.biteship.com/v1';

export interface ShippingArea {
  id: string;
  name: string;
  province: string;
  city: string;
  postal_code?: number | string;
  source: 'biteship_sandbox' | 'emsifa_public' | 'local_fallback';
}

export interface CourierRateOption {
  courier_code: string;
  courier_name: string;
  service_code: string;
  service_name: string;
  duration: string;
  base_price: number;
  final_price: number;
  free_shipping_applied: boolean;
  source: 'biteship_sandbox' | 'fallback_matrix';
}

const DEFAULT_ORIGIN_POSTAL_CODE = Number(process.env.BITESHIP_ORIGIN_POSTAL_CODE || 21216); // Kisaran / Universitas Royal

const FALLBACK_AREAS: ShippingArea[] = [
  { id: 'IDNP6IDNC184', name: 'Jakarta Selatan, DKI Jakarta', province: 'DKI Jakarta', city: 'Jakarta Selatan', postal_code: 12190, source: 'local_fallback' },
  { id: 'IDNP9IDNC23', name: 'Bandung, Jawa Barat', province: 'Jawa Barat', city: 'Bandung', postal_code: 40111, source: 'local_fallback' },
  { id: 'IDNP11IDNC444', name: 'Surabaya, Jawa Timur', province: 'Jawa Timur', city: 'Surabaya', postal_code: 60271, source: 'local_fallback' },
  { id: 'IDNP34IDNC278', name: 'Medan, Sumatera Utara', province: 'Sumatera Utara', city: 'Medan', postal_code: 20111, source: 'local_fallback' },
  { id: 'IDNP34IDNC18', name: 'Kisaran (Asahan), Sumatera Utara', province: 'Sumatera Utara', city: 'Kabupaten Asahan', postal_code: 21216, source: 'local_fallback' },
  { id: 'IDNP28IDNC255', name: 'Makassar, Sulawesi Selatan', province: 'Sulawesi Selatan', city: 'Makassar', postal_code: 90111, source: 'local_fallback' },
];

const JAVA_PROVINCES = new Set([
  'DKI JAKARTA',
  'JAWA BARAT',
  'JAWA TENGAH',
  'DI YOGYAKARTA',
  'JAWA TIMUR',
  'BANTEN',
]);

export function isBiteshipConfigured(): boolean {
  return Boolean(process.env.BITESHIP_API_KEY && process.env.BITESHIP_API_KEY.trim().length > 0);
}

function getBiteshipHeaders(): HeadersInit {
  const apiKey = (process.env.BITESHIP_API_KEY || '').trim();
  return {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    Authorization: apiKey.startsWith('Bearer ') ? apiKey : `Bearer ${apiKey}`,
  };
}

/** Apply BeanVoyage tier shipping benefit: Tier-1 free in Java, Tier-2 & Tier-3 free nationwide. */
export function applyTierShippingBenefit(
  tierId: string,
  provinceName: string,
  rawPrice: number
): { finalPrice: number; freeApplied: boolean } {
  const normalizedTier = tierId.toLowerCase();
  if (normalizedTier === 'tier-2' || normalizedTier === 'tier-3') {
    return { finalPrice: 0, freeApplied: true };
  }
  const upperProv = provinceName.toUpperCase();
  const inJava = Array.from(JAVA_PROVINCES).some((p) => upperProv.includes(p));
  if (normalizedTier === 'tier-1' && inJava) {
    return { finalPrice: 0, freeApplied: true };
  }
  return { finalPrice: rawPrice, freeApplied: false };
}

/** Search Indonesian shipping areas via Biteship /v1/maps/areas, or public emsifa provinces fallback. */
export async function searchShippingAreas(query = 'Jakarta'): Promise<{
  provider: string;
  areas: ShippingArea[];
}> {
  if (isBiteshipConfigured()) {
    try {
      const url = `${BITESHIP_BASE_URL}/maps/areas?countries=ID&input=${encodeURIComponent(query)}&type=single`;
      const res = await fetch(url, {
        headers: getBiteshipHeaders(),
        signal: AbortSignal.timeout(5000),
      });
      if (res.ok) {
        const json = (await res.json()) as {
          areas?: Array<{
            id: string;
            name: string;
            administrative_division_level_1_name?: string;
            administrative_division_level_2_name?: string;
            postal_code?: number;
          }>;
        };
        if (json.areas && json.areas.length > 0) {
          return {
            provider: 'biteship_sandbox',
            areas: json.areas.slice(0, 12).map((a) => ({
              id: a.id,
              name: a.name,
              province: a.administrative_division_level_1_name || '',
              city: a.administrative_division_level_2_name || '',
              postal_code: a.postal_code,
              source: 'biteship_sandbox',
            })),
          };
        }
      }
    } catch {
      // Fall through to public Indonesian provinces API
    }
  }

  const q = query.trim().toLowerCase();
  const matchedLocal = q
    ? FALLBACK_AREAS.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.city.toLowerCase().includes(q) ||
          a.province.toLowerCase().includes(q)
      )
    : [];

  try {
    const res = await fetch('https://www.emsifa.com/api-wilayah-indonesia/api/provinces.json', {
      signal: AbortSignal.timeout(3500),
    });
    if (res.ok) {
      const provinces = (await res.json()) as Array<{ id: string; name: string }>;
      const filtered = provinces.filter((p) => !q || p.name.toLowerCase().includes(q));
      if (q && filtered.length === 0 && matchedLocal.length > 0) {
        return {
          provider: 'local_fallback',
          areas: matchedLocal,
        };
      }
      const picked = (filtered.length > 0 ? filtered : provinces).slice(0, 15);
      return {
        provider: 'emsifa_public',
        areas: picked.map((p) => ({
          id: `PROV-${p.id}`,
          name: p.name,
          province: p.name,
          city: p.name,
          source: 'emsifa_public',
        })),
      };
    }
  } catch {
    // Fall through to static fallback areas
  }

  return {
    provider: 'local_fallback',
    areas: matchedLocal.length > 0 ? matchedLocal : FALLBACK_AREAS,
  };
}

/** Calculate courier shipping rates via Biteship POST /v1/rates/couriers or deterministic fallback matrix. */
export async function getCourierRates(params: {
  tierId: string;
  destinationAreaId?: string;
  destinationPostalCode?: number;
  provinceName?: string;
  weightGrams?: number;
  itemValue?: number;
}): Promise<{ provider: string; rates: CourierRateOption[] }> {
  const province = params.provinceName || 'DKI Jakarta';
  const weight = params.weightGrams || (params.tierId.toLowerCase() === 'tier-2' ? 800 : 400);
  const itemValue = params.itemValue || 289000;

  if (isBiteshipConfigured() && (params.destinationAreaId || params.destinationPostalCode)) {
    try {
      const payload: Record<string, unknown> = {
        origin_postal_code: DEFAULT_ORIGIN_POSTAL_CODE,
        couriers: 'jne,jnt,sicepat,anteraja,ninja,pos',
        items: [
          {
            name: `BeanVoyage Subscription (${params.tierId})`,
            description: 'Curated Indonesian Specialty Coffee Beans',
            value: itemValue,
            length: 22,
            width: 16,
            height: 8,
            weight,
          },
        ],
      };

      if (params.destinationAreaId && !params.destinationAreaId.startsWith('PROV-') && !params.destinationAreaId.startsWith('IDNP')) {
        payload.destination_area_id = params.destinationAreaId;
      } else {
        payload.destination_postal_code = params.destinationPostalCode || 12190;
      }

      const res = await fetch(`${BITESHIP_BASE_URL}/rates/couriers`, {
        method: 'POST',
        headers: getBiteshipHeaders(),
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(5000),
      });

      if (res.ok) {
        const json = (await res.json()) as {
          pricing?: Array<{
            courier_code: string;
            courier_name: string;
            courier_service_code: string;
            courier_service_name: string;
            duration: string;
            price: number;
          }>;
        };
        if (json.pricing && json.pricing.length > 0) {
          return {
            provider: 'biteship_sandbox',
            rates: json.pricing.slice(0, 8).map((p) => {
              const adjusted = applyTierShippingBenefit(params.tierId, province, p.price);
              return {
                courier_code: p.courier_code,
                courier_name: p.courier_name,
                service_code: p.courier_service_code,
                service_name: p.courier_service_name,
                duration: p.duration || '2 - 4 days',
                base_price: p.price,
                final_price: adjusted.finalPrice,
                free_shipping_applied: adjusted.freeApplied,
                source: 'biteship_sandbox',
              };
            }),
          };
        }
      }
    } catch {
      // Fallback below
    }
  }

  const baseCouriers = [
    { code: 'jne', name: 'JNE', svcCode: 'reg', svcName: 'Reguler', dur: '2 - 4 hari', base: 24000 },
    { code: 'jnt', name: 'J&T', svcCode: 'ez', svcName: 'Express', dur: '2 - 3 hari', base: 25000 },
    { code: 'sicepat', name: 'SiCepat', svcCode: 'reg', svcName: 'REG', dur: '2 - 3 hari', base: 23000 },
    { code: 'anteraja', name: 'Anteraja', svcCode: 'reg', svcName: 'Reguler', dur: '2 - 4 hari', base: 22000 },
    { code: 'ninja', name: 'Ninja Express', svcCode: 'standard', svcName: 'Standard', dur: '3 - 5 hari', base: 21000 },
    { code: 'pos', name: 'Pos Indonesia', svcCode: 'reg', svcName: 'Pos Reguler', dur: '3 - 6 hari', base: 19000 },
    { code: 'gosend', name: 'GoSend', svcCode: 'instant', svcName: 'Instant / Same Day', dur: 'Hari yang sama', base: 35000 },
  ];

  return {
    provider: 'fallback_matrix',
    rates: baseCouriers.map((c) => {
      const adj = applyTierShippingBenefit(params.tierId, province, c.base);
      return {
        courier_code: c.code,
        courier_name: c.name,
        service_code: c.svcCode,
        service_name: c.svcName,
        duration: c.dur,
        base_price: c.base,
        final_price: adj.finalPrice,
        free_shipping_applied: adj.freeApplied,
        source: 'fallback_matrix',
      };
    }),
  };
}

/** Query live tracking history via Biteship GET /v1/trackings/{id}. */
export async function trackBiteshipWaybill(waybillOrTrackingId: string): Promise<Record<string, unknown>> {
  if (!isBiteshipConfigured()) {
    return {
      provider: 'biteship_sandbox_fallback',
      waybill_id: waybillOrTrackingId,
      status: waybillOrTrackingId === 'PROSES-PACKING' ? 'processing' : 'in_transit',
      note: 'Set BITESHIP_API_KEY in .env.local to invoke live https://api.biteship.com/v1/trackings/{id}',
      history: [
        {
          note: 'Pesanan dicatat pada sistem BeanVoyage Logistics Command',
          status: 'confirmed',
          updated_at: new Date().toISOString(),
        },
      ],
    };
  }

  const res = await fetch(`${BITESHIP_BASE_URL}/trackings/${encodeURIComponent(waybillOrTrackingId)}`, {
    method: 'GET',
    headers: getBiteshipHeaders(),
    signal: AbortSignal.timeout(5000),
  });

  const data = (await res.json()) as Record<string, unknown>;
  return {
    provider: 'biteship_sandbox',
    ...data,
  };
}
