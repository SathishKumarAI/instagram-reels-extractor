// Owner decision Q2: 7 themes, a new install starts on kit light, a saved choice is kept.
import { beforeEach, describe, expect, it } from "vitest";
import { THEME_OPTIONS, initTheme, loadTheme } from "@/lib/theme";

const root = document.documentElement;
beforeEach(() => { localStorage.clear(); root.removeAttribute("data-theme"); root.removeAttribute("data-mode"); });

describe("theme", () => {
  it("offers the 5 old themes and the 2 kit themes", () => {
    expect(THEME_OPTIONS.map((o) => o.value)).toEqual(["mocha", "latte", "databricks-dark", "databricks-light", "system", "kit-light", "kit-dark"]);
  });
  it("starts a new install on kit light", () => {
    initTheme();
    expect(root.getAttribute("data-theme")).toBe("kit-light");
    expect(root.getAttribute("data-mode")).toBe("light");
  });
  it("keeps a saved theme, and drops a value it does not know", () => {
    localStorage.setItem("reels-theme", "mocha");
    expect(loadTheme()).toBe("mocha");
    localStorage.setItem("reels-theme", "neon");
    expect(loadTheme()).toBe("kit-light");
  });
});
