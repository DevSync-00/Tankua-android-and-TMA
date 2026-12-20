import { TELEGRAM_MINI_APP_URL } from "@/lib/telegram";

/** Android package id from app.config.js. Update here to keep navbar, landing and /download in sync. */
export const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.tankua.co";

/** Relative path shown when we can't infer iOS/Android (desktop, bots). */
export const DOWNLOAD_PAGE_PATH = "/download";

/** True on iPhone and iPad. iPads report a Mac user agent, so touch support tells them apart. */
export function isAppleMobile(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iPad|iPhone|iPod/i.test(navigator.userAgent) || (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
}

/** There is no iOS app yet, so iPhone and iPad users get the Telegram Mini App. */
export function getPreferredStoreUrl(): string {
  if (typeof window === "undefined") return DOWNLOAD_PAGE_PATH;
  if (isAppleMobile()) return TELEGRAM_MINI_APP_URL;
  if (/Android/i.test(navigator.userAgent)) return PLAY_STORE_URL;
  return DOWNLOAD_PAGE_PATH;
}
