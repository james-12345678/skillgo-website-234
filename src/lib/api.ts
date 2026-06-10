const getApiBaseUrl = (): string => {
  const env = import.meta.env.VITE_API_ENV || 'production';

  if (env === 'local' && typeof window !== 'undefined') {
    // In local development, use the same origin as the current app
    return '';
  } else if (env === 'staging') {
    return 'https://skillgo.africa/staging';
  } else {
    return 'https://skillgo.africa/v1';
  }
};

export const API_BASE_URL = getApiBaseUrl();

export function isAuthExpired(response: Response): boolean {
  // Disable frontend-forced session expiry alerts to allow direct backend error payloads to propagate naturally
  return false;
}

export function apiUrl(path: string): string {
  const clean = path.replace(/^\/+/, '');
  const baseUrl = API_BASE_URL;

  // If the path is already an absolute URL, return it as-is
  if (clean.startsWith('http://') || clean.startsWith('https://')) {
    return clean;
  }

  // If baseUrl is empty (local dev), just return /path
  if (!baseUrl) {
    return `/${clean}`;
  }

  return `${baseUrl}/${clean}`;
}

export async function apiFetch(path: string, options: RequestInit = {}) {
  const fullUrl = apiUrl(path);

  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');

  const token = localStorage.getItem('auth_token');
  if (token) headers.set('Authorization', `Bearer ${token}`);

  return fetch(fullUrl, { ...options, headers });
}
