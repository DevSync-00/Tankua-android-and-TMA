import { TELEGRAM_MINI_APP_URL } from "@/lib/telegram";

/** Android package id from app.config.js. Update here to keep navbar, landing and /download in sync. */
export const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.tankua.co";

/** Relative path shown when we can't infer iOS/Android (desktop, bots). */
export const DOWNLOAD_PAGE_PATH = "/download";

/** There is no iOS app yet, so iPhone and iPad users get the Telegram Mini App. */
export function getPreferredStoreUrl(userAgent?: string): string {
  if (typeof window === "undefined") return DOWNLOAD_PAGE_PATH;
  const ua = userAgent ?? navigator.userAgent ?? "";
  if (/iPad|iPhone|iPod/i.test(ua)) return TELEGRAM_MINI_APP_URL;
  if (/Android/i.test(ua)) return PLAY_STORE_URL;
  return DOWNLOAD_PAGE_PATH;
}
