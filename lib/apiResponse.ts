import { NextResponse } from 'next/server';

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  meta?: Record<string, unknown>;
}

/** Build a standardized RESTful JSON response with the given HTTP status code. */
export function jsonResponse<T>(
  status: number,
  success: boolean,
  message: string,
  data?: T,
  meta?: Record<string, unknown>
): NextResponse<ApiResponse<T>> {
  const payload: ApiResponse<T> = { success, message };
  if (data !== undefined) payload.data = data;
  if (meta !== undefined) payload.meta = meta;
  return NextResponse.json(payload, { status });
}

export const ok = <T>(data: T, message = 'OK', meta?: Record<string, unknown>) =>
  jsonResponse(200, true, message, data, meta);

export const created = <T>(data: T, message = 'Created', meta?: Record<string, unknown>) =>
  jsonResponse(201, true, message, data, meta);

export const badRequest = (message: string, meta?: Record<string, unknown>) =>
  jsonResponse(400, false, message, undefined, meta);

export const unauthorized = (message = 'Token autentikasi tidak ditemukan atau tidak valid.') =>
  jsonResponse(401, false, message);

export const forbidden = (message = 'Akses ditolak: hak akses administrator diperlukan.') =>
  jsonResponse(403, false, message);

export const notFound = (message = 'Resource tidak ditemukan.') =>
  jsonResponse(404, false, message);

export const serverError = (message = 'Terjadi kesalahan internal server.', detail?: string) =>
  jsonResponse(500, false, message, undefined, detail ? { detail } : undefined);
