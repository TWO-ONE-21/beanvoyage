import { badRequest, notFound, ok } from '@/lib/apiResponse';
import {
  attachStoryMetadata,
  CoffeeProduct,
  DEFAULT_COFFEE_SEED,
  rankCoffeesByPreference,
} from '@/lib/matchingEngine';
import { createPublicSupabase, requireAuth } from '@/lib/supabaseServer';

export const dynamic = 'force-dynamic';

async function loadAllCoffees(): Promise<CoffeeProduct[]> {
  const supabase = createPublicSupabase();
  const { data } = await supabase
    .from('stok_kopi')
    .select('coffee_id, nama_origin, jumlah_stok_kg, metadata_rasa_kopi ( level_acidity, level_body, tasting_notes )');

  if (data && data.length > 0) {
    return (data as unknown as Omit<CoffeeProduct, 'story'>[]).map(attachStoryMetadata);
  }
  return DEFAULT_COFFEE_SEED.map(attachStoryMetadata);
}

/** GET /api/recommendations — Rank coffees based on authenticated member's profil_rasa_user. */
export async function GET(request: Request) {
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;

  const { data: pref } = await auth.supabase
    .from('profil_rasa_user')
    .select('pref_acidity, pref_body, pref_roast')
    .eq('user_id', auth.user.id)
    .maybeSingle();

  if (!pref) {
    return notFound('Profil rasa belum diisi. Silakan selesaikan Palate Quiz terlebih dahulu.');
  }

  const coffees = await loadAllCoffees();
  const ranked = rankCoffeesByPreference(coffees, pref);

  return ok(
    {
      preference: pref,
      perfect_match: ranked[0] || null,
      recommendations: ranked.slice(0, 5),
    },
    'Rekomendasi profil rasa berhasil dihitung'
  );
}

/** POST /api/recommendations — Compute Manhattan Match Score for guest or preview inputs. */
export async function POST(request: Request) {
  let body: { acidity?: unknown; body?: unknown; roast?: unknown };
  try {
    body = (await request.json()) as { acidity?: unknown; body?: unknown; roast?: unknown };
  } catch {
    return badRequest('Payload JSON tidak valid.');
  }

  const acidity = Number(body.acidity);
  const bodyScore = Number(body.body);
  if (!Number.isInteger(acidity) || acidity < 1 || acidity > 5) {
    return badRequest('Parameter acidity harus bilangan bulat antara 1 hingga 5.');
  }
  if (!Number.isInteger(bodyScore) || bodyScore < 1 || bodyScore > 5) {
    return badRequest('Parameter body harus bilangan bulat antara 1 hingga 5.');
  }

  const coffees = await loadAllCoffees();
  const ranked = rankCoffeesByPreference(coffees, {
    pref_acidity: acidity,
    pref_body: bodyScore,
    pref_roast: typeof body.roast === 'string' ? body.roast : undefined,
  });

  return ok(
    {
      preference: { pref_acidity: acidity, pref_body: bodyScore, pref_roast: body.roast || null },
      perfect_match: ranked[0] || null,
      recommendations: ranked.slice(0, 5),
    },
    'Kalkulasi Match Score Manhattan berhasil'
  );
}
