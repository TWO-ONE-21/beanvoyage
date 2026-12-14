import { notFound, ok } from '@/lib/apiResponse';
import { attachStoryMetadata, CoffeeProduct, DEFAULT_COFFEE_SEED } from '@/lib/matchingEngine';
import { createPublicSupabase } from '@/lib/supabaseServer';
import { STORY_DATA } from '@/lib/storyData';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const supabase = createPublicSupabase();

  const { data } = await supabase
    .from('stok_kopi')
    .select('*, metadata_rasa_kopi ( meta_id, level_acidity, level_body, tasting_notes )')
    .eq('coffee_id', id)
    .maybeSingle();

  if (data) {
    return ok(attachStoryMetadata(data as unknown as Omit<CoffeeProduct, 'story'>), 'Detail kopi ditemukan');
  }

  const seedMatch = DEFAULT_COFFEE_SEED.find((c) => c.coffee_id === id);
  if (seedMatch) {
    return ok(attachStoryMetadata(seedMatch), 'Detail kopi ditemukan (fallback)');
  }

  if (STORY_DATA[id]) {
    return ok(
      attachStoryMetadata({
        coffee_id: id,
        nama_origin: STORY_DATA[id].region.split(',')[0],
        jumlah_stok_kg: 25,
        metadata_rasa_kopi: [{ level_acidity: 3, level_body: 3, tasting_notes: 'Rich, Authentic, Unexplored' }],
      }),
      'Detail kopi ditemukan (story catalog)'
    );
  }

  return notFound(`Produk kopi dengan ID '${id}' tidak ditemukan.`);
}
