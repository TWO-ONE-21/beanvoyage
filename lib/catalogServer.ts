import {
  attachStoryMetadata,
  type CoffeeProduct,
  DEFAULT_COFFEE_SEED,
} from '@/lib/matchingEngine';
import { STORY_DATA } from '@/lib/storyData';
import { createPublicSupabase } from '@/lib/supabaseServer';

/** Fetch active catalog rows from Supabase with deterministic fallback to local seed data. */
export async function getServerCatalog(): Promise<CoffeeProduct[]> {
  try {
    const supabase = createPublicSupabase();
    const { data: rows } = await supabase
      .from('stok_kopi')
      .select(
        'coffee_id, nama_origin, jumlah_stok_kg, tanggal_roasting, metadata_rasa_kopi ( meta_id, level_acidity, level_body, tasting_notes )'
      )
      .order('coffee_id', { ascending: true });

    if (rows && rows.length > 0) {
      return (rows as unknown as Omit<CoffeeProduct, 'story'>[]).map(attachStoryMetadata);
    }
  } catch {
    // Fall back to deterministic seed catalog when database is unreachable at build/runtime
  }

  return DEFAULT_COFFEE_SEED.map(attachStoryMetadata);
}

/** Resolve a single coffee origin by ID across Supabase, seed list, and story archive. */
export async function getServerCoffeeById(id: string): Promise<CoffeeProduct | null> {
  if (!id) return null;

  try {
    const supabase = createPublicSupabase();
    const { data } = await supabase
      .from('stok_kopi')
      .select('*, metadata_rasa_kopi ( meta_id, level_acidity, level_body, tasting_notes )')
      .eq('coffee_id', id)
      .maybeSingle();

    if (data) {
      return attachStoryMetadata(data as unknown as Omit<CoffeeProduct, 'story'>);
    }
  } catch {
    // Fall back below when Supabase query fails
  }

  const seedMatch = DEFAULT_COFFEE_SEED.find((c) => c.coffee_id === id);
  if (seedMatch) {
    return attachStoryMetadata(seedMatch);
  }

  if (STORY_DATA[id]) {
    return attachStoryMetadata({
      coffee_id: id,
      nama_origin: STORY_DATA[id].region.split(',')[0].trim(),
      jumlah_stok_kg: 25,
      metadata_rasa_kopi: [
        {
          level_acidity: 3,
          level_body: 3,
          tasting_notes: 'Kaya Rasa, Rempah Nusantara, Autentik',
        },
      ],
    });
  }

  return null;
}
