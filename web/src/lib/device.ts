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
