import { ok } from '@/lib/apiResponse';
import { attachStoryMetadata, CoffeeProduct, DEFAULT_COFFEE_SEED } from '@/lib/matchingEngine';
import { createPublicSupabase } from '@/lib/supabaseServer';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get('q') || '').trim().toLowerCase();
  const acidityFilter = searchParams.get('acidity');

  const supabase = createPublicSupabase();
  const { data: rows } = await supabase
    .from('stok_kopi')
    .select('coffee_id, nama_origin, jumlah_stok_kg, tanggal_roasting, metadata_rasa_kopi ( meta_id, level_acidity, level_body, tasting_notes )')
    .order('coffee_id', { ascending: true });

  const baseList: CoffeeProduct[] =
    rows && rows.length > 0
      ? (rows as unknown as Omit<CoffeeProduct, 'story'>[]).map(attachStoryMetadata)
      : DEFAULT_COFFEE_SEED.map(attachStoryMetadata);

  const filtered = baseList.filter((item) => {
    const matchesQ =
      !query ||
      item.nama_origin.toLowerCase().includes(query) ||
      item.coffee_id.toLowerCase().includes(query) ||
      item.story?.region?.toLowerCase().includes(query) ||
      item.metadata_rasa_kopi?.[0]?.tasting_notes?.toLowerCase().includes(query);

    const matchesAcidity =
      !acidityFilter || item.metadata_rasa_kopi?.[0]?.level_acidity === Number(acidityFilter);

    return matchesQ && matchesAcidity;
  });

  return ok(filtered, 'Daftar produk kopi Nusantara berhasil diambil', {
    total: filtered.length,
    source: rows && rows.length > 0 ? 'supabase_db' : 'seed_fallback',
  });
}
