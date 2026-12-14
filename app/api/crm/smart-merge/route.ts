import { badRequest, created, ok, serverError } from '@/lib/apiResponse';
import { requireAuth } from '@/lib/supabaseServer';

export const dynamic = 'force-dynamic';

interface SmartMergeBody {
  fullName?: string;
  email?: string;
  guestPreference?: {
    roast?: string;
    acidity?: number;
    body?: number;
    notes?: string;
  } | null;
}

/**
 * POST /api/crm/smart-merge
 * Sync newly registered User row and merge guest localStorage quiz data into profil_rasa_user.
 */
export async function POST(request: Request) {
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;

  let body: SmartMergeBody;
  try {
    body = (await request.json()) as SmartMergeBody;
  } catch {
    return badRequest('Payload JSON tidak valid.');
  }

  // 1. Ensure row in "User" table exists if profile details are provided or missing
  const { data: existingUser } = await auth.supabase
    .from('User')
    .select('user_id')
    .eq('user_id', auth.user.id)
    .maybeSingle();

  if (!existingUser) {
    const email = (body.email || auth.user.email || '').trim();
    const fullName = (body.fullName || email.split('@')[0] || 'Pelanggan BeanVoyage').trim();
    const { error: userErr } = await auth.supabase.from('User').insert({
      user_id: auth.user.id,
      nama_lengkap: fullName,
      email,
    });
    if (userErr) {
      return serverError('Gagal menyimpan data akun pengguna.', userErr.message);
    }
  }

  // 2. Smart Merge guest quiz preference when provided
  const gp = body.guestPreference;
  if (gp && gp.roast && gp.acidity !== undefined && gp.body !== undefined) {
    const profilePayload = {
      pref_acidity: Number(gp.acidity),
      pref_body: Number(gp.body),
      pref_roast: String(gp.roast),
      catatan_preferensi: typeof gp.notes === 'string' ? gp.notes : '',
    };

    const { data: existingProf } = await auth.supabase
      .from('profil_rasa_user')
      .select('profile_id')
      .eq('user_id', auth.user.id)
      .maybeSingle();

    if (existingProf) {
      const { error: upErr } = await auth.supabase
        .from('profil_rasa_user')
        .update(profilePayload)
        .eq('user_id', auth.user.id);
      if (upErr) return serverError('Gagal memperbarui profil rasa saat Smart Merge.', upErr.message);
      return ok({ merged: true, action: 'updated' }, 'Smart Merge: profil rasa berhasil diperbarui');
    }

    const { error: insErr } = await auth.supabase.from('profil_rasa_user').insert({
      user_id: auth.user.id,
      ...profilePayload,
    });
    if (insErr) return serverError('Gagal menyimpan profil rasa baru saat Smart Merge.', insErr.message);
    return created({ merged: true, action: 'inserted' }, 'Smart Merge: profil rasa baru berhasil disimpan');
  }

  return ok({ merged: false, action: 'user_synced' }, 'Data pengguna tersinkronisasi');
}
