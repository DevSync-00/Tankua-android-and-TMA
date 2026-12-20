"use client";

import { useEffect, useState, type ReactNode } from "react";
import { PLAY_STORE_URL, isAppleMobile } from "@/lib/app-stores";
import { TELEGRAM_MINI_APP_URL } from "@/lib/telegram";

type Props = {
  children: ReactNode;
  /** Shown on iPhone and iPad, where the link opens Telegram. Leave out to hide the link there. */
  appleChildren?: ReactNode;
  className?: string;
  onClick?: () => void;
};

/** Google Play link. There is no iOS app, so iPhone and iPad visitors get the Telegram Mini App. */
export function AppDownloadLink({ children, appleChildren, className, onClick }: Props) {
  const [apple, setApple] = useState(false);
  useEffect(() => setApple(isAppleMobile()), []);

  if (apple && !appleChildren) return null;

  return (
    <a href={apple ? TELEGRAM_MINI_APP_URL : PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" className={className} onClick={onClick}>
      {apple ? appleChildren : children}
    </a>
  );
}
