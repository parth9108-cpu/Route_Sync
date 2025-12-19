export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ??
  'http://localhost:8000';

export function wsBaseUrl(apiBaseUrl: string): string {
  if (apiBaseUrl.startsWith('https://')) return apiBaseUrl.replace('https://', 'wss://');
  if (apiBaseUrl.startsWith('http://')) return apiBaseUrl.replace('http://', 'ws://');
  return apiBaseUrl;
}
