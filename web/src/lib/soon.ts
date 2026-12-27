/** The one "Coming soon" message: a control with no backend says so, and why, when it
 *  is pressed (kit rule 3). Each reason has a row in docs/ui-kit/UI_BACKEND_GAPS.md. */
import { toast } from "sonner";

export const soon = (what: string, why: string) => () => { toast(`${what} is coming soon: ${why}`, { duration: 6000 }); };
