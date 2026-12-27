/** Settings > Appearance (after-appearance): the 7 themes (Q2) as radio cards, applied
 *  at once and kept on this device (`lib/theme.ts`), and the two other look choices
 *  that exist: Card details in the Library grid and the Reader text size (both
 *  `lib/device.ts`, the same keys the Library uses). Since U4.1 this is the only theme
 *  control: the header select is gone (L21). */
import { useState } from "react";
import { RadioCard } from "@/components/ui/controls";
import { CARD_DETAILS, DETAILS, READER_SIZE, READER_SIZES, useDeviceSetting, type Details } from "@/lib/device";
import { THEME_OPTIONS, loadTheme, saveTheme, type ThemeMode } from "@/lib/theme";
import { Section } from "./parts";

const THEME_TEXT: Record<ThemeMode, string> = {
  "kit-light": "Light green and grey. The default.",
  "kit-dark": "The same colours, dark.",
  system: "Catppuccin light or dark, as this computer is set.",
  latte: "Soft pastel, light.",
  mocha: "Soft pastel, dark.",
  "databricks-light": "Databricks colours, light.",
  "databricks-dark": "Databricks colours, dark.",
};
// the picture's order: the kit's own two first, then the computer's choice, then the rest
const ORDER: ThemeMode[] = ["kit-light", "kit-dark", "system", "latte", "mocha", "databricks-light", "databricks-dark"];
const DETAIL_TEXT: Record<Details, [string, string]> = {
  simple: ["Simple", "Picture, title, author and date, and the star."],
  full: ["Full", "Also the model, quality, collections, your tags, AI tags, likes, comments and tokens."],
};
const SIZE_LABEL: Record<(typeof READER_SIZES)[number], string> = { "1": "Normal", "1.1": "Large", "1.2": "Larger", "1.35": "Largest" };

export default function AppearanceTab() {
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [details, setDetails] = useDeviceSetting<Details>(CARD_DETAILS, "simple", DETAILS);
  const [size, setSize] = useDeviceSetting(READER_SIZE, "1", READER_SIZES);
  const label = (t: ThemeMode) => THEME_OPTIONS.find((o) => o.value === t)!.label;
  return (
    <div className="max-w-5xl space-y-6">
      <Section title="Theme" text="Applies at once. Kept on this device.">
        <div role="radiogroup" aria-label="Theme" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ORDER.map((t) => <RadioCard key={t} name="theme" value={t} checked={theme === t} title={label(t)} text={THEME_TEXT[t]}
            onChange={(v) => { setTheme(v as ThemeMode); saveTheme(v as ThemeMode); }} />)}
        </div>
      </Section>
      <Section title="Card details" text="What a card in the Library grid shows. Also switched in the Library.">
        <div role="radiogroup" aria-label="Card details" className="grid gap-3 sm:grid-cols-2">
          {DETAILS.map((d) => <RadioCard key={d} name="card-details" value={d} checked={details === d} title={DETAIL_TEXT[d][0]} text={DETAIL_TEXT[d][1]} onChange={(v) => setDetails(v as Details)} />)}
        </div>
      </Section>
      <Section title="Reader text size" text="The size of the text in the Library's Reader view. Also changed there with Smaller text and Larger text.">
        <div role="radiogroup" aria-label="Reader text size" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {READER_SIZES.map((s) => <RadioCard key={s} name="reader-size" value={s} checked={size === s} title={SIZE_LABEL[s]} onChange={(v) => setSize(v as typeof s)} />)}
        </div>
      </Section>
    </div>
  );
}
