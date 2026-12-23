import { Capacitor } from "@capacitor/core";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.trim() ||
  (Capacitor.isNativePlatform() ? "https://absmg-apps.onrender.com" : "");

export function apiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;

  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
