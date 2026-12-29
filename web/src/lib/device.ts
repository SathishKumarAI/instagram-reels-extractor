/** Settings kept on this device only (localStorage): Hide thumbnails, card details,
 *  Reader text size. A blocked or full storage keeps the value for this visit and never
 *  breaks the page. Not for anything the server must enforce. */
import { useCallback, useState } from "react";

const read = (key: string): string | null => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key: string, v: string) => { try { localStorage.setItem(key, v); } catch { /* kept for this visit */ } };

export function useDeviceSetting<T extends string>(key: string, initial: T, allowed: readonly T[]): [T, (v: T) => void] {
  const [value, setValue] = useState<T>(() => { const v = read(key) as T | null; return v && allowed.includes(v) ? v : initial; });
  const set = useCallback((v: T) => { setValue(v); write(key, v); }, [key]);
  return [value, set];
}

export const HIDE_THUMBS = "reels-hide-thumbnails";

/** Card details in the Library grid (Q10); also chosen in Settings > Appearance. */
export const CARD_DETAILS = "reels-card-details";
export const DETAILS = ["simple", "full"] as const;
export type Details = (typeof DETAILS)[number];

/** Reader text size, a zoom factor; never under 1: the paper already has 14 px labels, the floor. */
export const READER_SIZE = "reels-reader-size";
export const READER_SIZES = ["1", "1.1", "1.2", "1.35"] as const;
