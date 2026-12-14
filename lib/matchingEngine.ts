import { STORY_DATA } from './storyData';

export interface CoffeeMetadata {
  meta_id?: string;
  level_acidity: number;
  level_body: number;
  tasting_notes: string;
}

export interface CoffeeProduct {
  coffee_id: string;
  nama_origin: string;
  jumlah_stok_kg: number;
  tanggal_roasting?: string;
  metadata_rasa_kopi: CoffeeMetadata[];
  story?: {
    img: string;
    farmer: string;
    process: string;
    harvest: string;
    altitude: string;
    region: string;
    story: string;
  };
}

export interface TastePreference {
  pref_acidity: number;
  pref_body: number;
  pref_roast?: string;
}

export interface RankedCoffee extends CoffeeProduct {
  diff: number;
  score: number;
}

/** Default fallback catalog aligned with supabase/seed.sql (13 Indonesian origins). */
export const DEFAULT_COFFEE_SEED: Omit<CoffeeProduct, 'story'>[] = [
  { coffee_id: 'coffee-001', nama_origin: 'Gayo Vintage', jumlah_stok_kg: 50, metadata_rasa_kopi: [{ meta_id: 'meta-001', level_acidity: 4, level_body: 2, tasting_notes: 'Tropical Fruit, Floral, Bright Acidity' }] },
  { coffee_id: 'coffee-002', nama_origin: 'Bali Kintamani', jumlah_stok_kg: 35, metadata_rasa_kopi: [{ meta_id: 'meta-002', level_acidity: 3, level_body: 3, tasting_notes: 'Citrus, Brown Sugar, Balanced Body' }] },
  { coffee_id: 'coffee-003', nama_origin: 'Toraja Kalosi', jumlah_stok_kg: 60, metadata_rasa_kopi: [{ meta_id: 'meta-003', level_acidity: 1, level_body: 5, tasting_notes: 'Dark Chocolate, Spicy, Syrupy Body' }] },
  { coffee_id: 'coffee-004', nama_origin: 'Luwu Latimojong', jumlah_stok_kg: 20, metadata_rasa_kopi: [{ meta_id: 'meta-004', level_acidity: 3, level_body: 4, tasting_notes: 'Jackfruit, Herbal, Brown Spice' }] },
  { coffee_id: 'coffee-005', nama_origin: 'Colol Manggarai', jumlah_stok_kg: 25, metadata_rasa_kopi: [{ meta_id: 'meta-005', level_acidity: 4, level_body: 2, tasting_notes: 'Lemongrass, Floral, Sweet Citrus' }] },
  { coffee_id: 'coffee-006', nama_origin: 'Sipirok Arabika', jumlah_stok_kg: 30, metadata_rasa_kopi: [{ meta_id: 'meta-006', level_acidity: 3, level_body: 3, tasting_notes: 'Cedar, Sweet Tobacco, Dried Mango' }] },
  { coffee_id: 'coffee-007', nama_origin: 'Dempo Pagar Alam', jumlah_stok_kg: 22, metadata_rasa_kopi: [{ meta_id: 'meta-007', level_acidity: 2, level_body: 4, tasting_notes: 'Dark Cherry, Nutty, Molasses' }] },
  { coffee_id: 'coffee-008', nama_origin: 'Papandayan Garut', jumlah_stok_kg: 18, metadata_rasa_kopi: [{ meta_id: 'meta-008', level_acidity: 5, level_body: 2, tasting_notes: 'Green Apple, Black Tea, Honey' }] },
  { coffee_id: 'coffee-009', nama_origin: 'Pegunungan Bintang', jumlah_stok_kg: 15, metadata_rasa_kopi: [{ meta_id: 'meta-009', level_acidity: 2, level_body: 4, tasting_notes: 'Earthy, Dark Chocolate, Forest Floor' }] },
  { coffee_id: 'coffee-010', nama_origin: 'Sumbing-Sindoro', jumlah_stok_kg: 28, metadata_rasa_kopi: [{ meta_id: 'meta-010', level_acidity: 3, level_body: 3, tasting_notes: 'Vanilla, Caramel, Hazelnut' }] },
  { coffee_id: 'coffee-011', nama_origin: 'Rejang Lebong', jumlah_stok_kg: 20, metadata_rasa_kopi: [{ meta_id: 'meta-011', level_acidity: 2, level_body: 4, tasting_notes: 'Clove, Cardamom, Cocoa Nib' }] },
  { coffee_id: 'coffee-012', nama_origin: 'Gunung Talang', jumlah_stok_kg: 25, metadata_rasa_kopi: [{ meta_id: 'meta-012', level_acidity: 4, level_body: 2, tasting_notes: 'Stone Fruit, Jasmine, Honeycomb' }] },
  { coffee_id: 'coffee-013', nama_origin: 'Bukit Kaba', jumlah_stok_kg: 15, metadata_rasa_kopi: [{ meta_id: 'meta-013', level_acidity: 3, level_body: 3, tasting_notes: 'Berries, Milk Chocolate, Almond' }] },
];

export function attachStoryMetadata(coffee: Omit<CoffeeProduct, 'story'>): CoffeeProduct {
  const story = STORY_DATA[coffee.coffee_id];
  return story ? { ...coffee, story } : { ...coffee };
}

/** Rank coffee origins using Manhattan distance: Match Score = max(0, 100 - diff * 10). */
export function rankCoffeesByPreference(
  coffees: CoffeeProduct[],
  pref: TastePreference
): RankedCoffee[] {
  const ranked: RankedCoffee[] = [];

  for (const coffee of coffees) {
    const meta = coffee.metadata_rasa_kopi?.[0];
    if (!meta) continue;
    const diff =
      Math.abs(pref.pref_acidity - meta.level_acidity) +
      Math.abs(pref.pref_body - meta.level_body);
    const score = Math.max(0, 100 - diff * 10);
    ranked.push({
      ...coffee,
      metadata_rasa_kopi: [meta],
      diff,
      score,
    });
  }

  ranked.sort((a, b) => a.diff - b.diff || b.score - a.score);
  return ranked;
}
