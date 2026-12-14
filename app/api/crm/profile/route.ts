import { badRequest, ok, serverError } from '@/lib/apiResponse';
import { requireAuth } from '@/lib/supabaseServer';

export const dynamic = 'force-dynamic';

/** GET /api/crm/profile — Fetch authenticated customer account info & taste profile. */
export async function GET(request: Request) {
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;

  const [{ data: userProfile }, { data: tasteProfile }] = await Promise.all([
    auth.supabase
      .from('User')
      .select('user_id, nama_lengkap, email, alamat_pengiriman')
      .eq('user_id', auth.user.id)
      .maybeSingle(),
    auth.supabase
      .from('profil_rasa_user')
      .select('profile_id, pref_roast, pref_acidity, pref_body, catatan_preferensi')
      .eq('user_id', auth.user.id)
      .maybeSingle(),
  ]);

  return ok(
    {
      user: userProfile || {
        user_id: auth.user.id,
        email: auth.user.email,
        nama_lengkap: '',
        alamat_pengiriman: '',
      },
      taste_profile: tasteProfile || null,
    },
    'Profil CRM berhasil diambil'
  );
}

/** PUT /api/crm/profile — Create or calibrate taste profile for authenticated customer. */
export async function PUT(request: Request) {
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;

  let body: {
    pref_roast?: unknown;
    pref_acidity?: unknown;
    pref_body?: unknown;
    catatan_preferensi?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return badRequest('Payload JSON tidak valid.');
  }

  const prefRoast = typeof body.pref_roast === 'string' ? body.pref_roast.trim() : '';
  const prefAcidity = Number(body.pref_acidity);
  const prefBody = Number(body.pref_body);
  const notes = typeof body.catatan_preferensi === 'string' ? body.catatan_preferensi.trim() : '';

  if (!prefRoast) return badRequest('Pilihan roast level wajib diisi.');
  if (!Number.isInteger(prefAcidity) || prefAcidity < 1 || prefAcidity > 5) {
    return badRequest('Nilai pref_acidity harus bilangan bulat antara 1 hingga 5.');
  }
  if (!Number.isInteger(prefBody) || prefBody < 1 || prefBody > 5) {
    return badRequest('Nilai pref_body harus bilangan bulat antara 1 hingga 5.');
  }

  const { data: existing } = await auth.supabase
    .from('profil_rasa_user')
    .select('profile_id')
    .eq('user_id', auth.user.id)
    .maybeSingle();

  const payload = {
    pref_roast: prefRoast,
    pref_acidity: prefAcidity,
    pref_body: prefBody,
    catatan_preferensi: notes,
  };

  if (existing) {
    const { data, error } = await auth.supabase
      .from('profil_rasa_user')
      .update(payload)
      .eq('user_id', auth.user.id)
      .select()
      .single();
    if (error) return serverError('Gagal memperbarui profil rasa.', error.message);
    return ok(data, 'Profil rasa berhasil dikalibrasi');
  }

  const { data, error } = await auth.supabase
    .from('profil_rasa_user')
    .insert({ user_id: auth.user.id, ...payload })
    .select()
    .single();
  if (error) return serverError('Gagal menyimpan profil rasa.', error.message);
  return ok(data, 'Profil rasa berhasil dibuat');
}
