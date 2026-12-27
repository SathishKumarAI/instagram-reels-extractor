/** The message area (sonner). Mount `<Toaster />` once near the app root, then call
 *  `toast("...")` from "sonner". Not mounted in App yet: U2 does that. Ported from the UI kit. */
import { Toaster as Sonner } from "sonner";

export const Toaster = () => (
  <Sonner position="bottom-center" toastOptions={{ unstyled: true, classNames: {
    toast: "flex w-full items-center justify-between gap-4 rounded-xl border border-surface1 bg-mantle px-4 py-3 text-sm text-text shadow-xl",
    actionButton: "min-h-9 rounded-lg px-3 font-semibold text-text underline underline-offset-4 hover:bg-surface0",
  } }} />
);
