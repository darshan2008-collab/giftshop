import { resolveFallbackCatalogGet } from './fallbackCatalog';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function apiFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const isFormData = options.body instanceof FormData;
  const headers: Record<string, string> = isFormData
    ? {}
    : { 'Content-Type': 'application/json' };

  try {
    const res = await fetch(url, {
      credentials: 'include',
      ...options,
      headers: {
        ...headers,
        ...(options.headers as Record<string, string> | undefined),
      },
    });

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      if (method === 'GET') {
        const fallback = resolveFallbackCatalogGet(url);
        if (fallback) return fallback as T;
      }
      throw new ApiError('Unexpected response from server.', res.status);
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (method === 'GET') {
        const fallback = resolveFallbackCatalogGet(url);
        if (fallback) return fallback as T;
      }
      throw new ApiError(data?.error || 'Request failed.', res.status);
    }
    return data as T;
  } catch (err) {
    if (method === 'GET') {
      const fallback = resolveFallbackCatalogGet(url);
      if (fallback) return fallback as T;
    }
    if (err instanceof ApiError) throw err;
    throw new ApiError('Network error. Please try again.', 0);
  }
}

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  const d = new Date(dateStr.includes('T') ? dateStr : dateStr.replace(' ', 'T') + 'Z');
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
