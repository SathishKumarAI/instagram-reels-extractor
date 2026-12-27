/** The note box's save logic (UI kit): 1 s after typing stops, at once on blur, and
 *  before the window moves to another reel or closes. Ported from the UI kit. */
import { useCallback, useEffect, useRef, useState } from "react";

export type NoteState = "saved" | "waiting" | "saving" | "failed";

/**
 * Saves a note one second after typing stops, and at once when the reel changes or the window closes.
 * Each save keeps the ID of the reel it was written for, so a note can never land on another reel.
 */
export function useNote(id: string, initial: string, save: (id: string, text: string) => Promise<unknown>, onLost?: (text: string) => void) {
  const [text, setText] = useState(initial);
  const [state, setState] = useState<NoteState>("saved");
  const pending = useRef<{ id: string; text: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const current = useRef(id);
  const gone = useRef(false);
  const saveRef = useRef(save);
  saveRef.current = save;
  const lostRef = useRef(onLost);
  lostRef.current = onLost;

  const flush = useCallback(async () => {
    clearTimeout(timer.current);
    const job = pending.current;
    if (!job) return;
    pending.current = null;
    const here = () => !gone.current && current.current === job.id && !pending.current;
    if (here()) setState("saving");
    try {
      await saveRef.current(job.id, job.text);
      if (here()) setState("saved");
    } catch {
      // Keep the text for another try, unless the user has typed something newer.
      if (here()) { pending.current = job; setState("failed"); }
      else if (current.current !== job.id || gone.current) lostRef.current?.(job.text);
    }
  }, []);

  useEffect(() => {
    current.current = id;
    setText(initial);
    setState("saved");
    gone.current = false;
    return () => { gone.current = true; void flush(); };
    // `initial` is read only when the reel changes; a refresh must not overwrite typing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, flush]);

  const change = (value: string) => {
    setText(value);
    setState("waiting");
    pending.current = { id: current.current, text: value };
    clearTimeout(timer.current);
    timer.current = setTimeout(() => void flush(), 1000);
  };
  return { text, state, change, flush };
}
