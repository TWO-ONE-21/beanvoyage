import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';
import { ADMIN_EMAILS } from './constants';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from './supabaseClient';
import { forbidden, unauthorized } from './apiResponse';
import type { NextResponse } from 'next/server';

/** Create an anonymous server-side Supabase client for public reads (catalog/tiers). */
export function createPublicSupabase(): SupabaseClient {
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Create a per-request authenticated Supabase client forwarding the caller's Bearer JWT to PostgREST RLS. */
export function createAuthenticatedSupabase(accessToken: string): SupabaseClient {
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function extractBearerToken(request: Request): string | null {
  const authHeader = request.headers.get('authorization') || request.headers.get('Authorization');
  if (!authHeader) return null;
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}

export type AuthResult =
  | { ok: true; user: User; token: string; supabase: SupabaseClient }
  | { ok: false; response: NextResponse };

/** Verify Supabase JWT Bearer token from the incoming HTTP request. */
export async function requireAuth(request: Request): Promise<AuthResult> {
  const token = extractBearerToken(request);
  if (!token) {
    return { ok: false, response: unauthorized('Header Authorization: Bearer <token> wajib disertakan.') };
  }

  const client = createAuthenticatedSupabase(token);
  const { data, error } = await client.auth.getUser(token);
  if (error || !data.user) {
    return { ok: false, response: unauthorized('Sesi tidak valid atau telah kedaluwarsa.') };
  }

  return { ok: true, user: data.user, token, supabase: client };
}

/** Verify both valid JWT session AND membership in ADMIN_EMAILS whitelist. */
export async function requireAdmin(request: Request): Promise<AuthResult> {
  const auth = await requireAuth(request);
  if (!auth.ok) return auth;

  const email = auth.user.email?.toLowerCase().trim();
  if (!email || !ADMIN_EMAILS.includes(email)) {
    return { ok: false, response: forbidden() };
  }

  return auth;
}
