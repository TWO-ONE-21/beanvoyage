import { supabase } from './supabaseClient';
import type { ApiResponse } from './apiResponse';

export class ApiClientError extends Error {
  status: number;
  payload?: ApiResponse<unknown>;

  constructor(message: string, status: number, payload?: ApiResponse<unknown>) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.payload = payload;
  }
}

/**
 * Execute an authenticated HTTP fetch against BeanVoyage Next.js RESTful API routes.
 * Automatically attaches the current Supabase session Bearer JWT when signed in.
 */
export async function apiFetch<T>(
  path: string,
  init: RequestInit = {}
): Promise<ApiResponse<T>> {
  const headers = new Headers(init.headers);
  if (!headers.has('Content-Type') && init.body && typeof init.body === 'string') {
    headers.set('Content-Type', 'application/json');
  }

  if (!headers.has('Authorization')) {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const res = await fetch(path, {
    ...init,
    headers,
    cache: 'no-store',
  });

  const payload = (await res.json().catch(() => ({
    success: false,
    message: `HTTP ${res.status}`,
  }))) as ApiResponse<T>;

  if (!res.ok || !payload.success) {
    throw new ApiClientError(payload.message || `HTTP ${res.status}`, res.status, payload);
  }

  return payload;
}
