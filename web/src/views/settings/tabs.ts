/** The Settings tabs at `/settings/<tab>`, in the order of the kit's pictures. Shared
 *  by the lazy Settings area (`SettingsArea.tsx`) and the eager `/settings` page
 *  (`../SettingsPage.tsx`, Classic pages), so the tab row is the same on both.
 *  Add a tab: a row here and its view in `SettingsArea.tsx` TABS. */
export const SETTINGS_TABS = [
  ["import", "Import"],
  ["ai", "AI"],
  ["rules", "Rules"],
  ["storage", "Storage"],
  ["privacy", "Privacy"],
  ["usage", "Usage"],
  ["appearance", "Appearance"],
] as const;

export type SettingsTab = (typeof SETTINGS_TABS)[number][0];

export const settingsLinks = SETTINGS_TABS.map(([t, label]) => ({ to: `/settings/${t}`, label }));
