// @vitest-environment node
// `base` is a colour here (tailwind.config.js), so `text-base` sets the text colour to the
// page background, not the font size: on 2026-12-28 it drew the Home search and the
// palette field white on white. Use `text-[16px]` for the size.
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => {
  const p = path.join(dir, f);
  return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(f) ? [p] : [];
});

describe("class names", () => {
  it("no file uses text-base, which is the background colour here", () => {
    const bad = files(path.resolve(__dirname, "..")).filter((f) => !f.endsWith("class-names.test.ts") && /\btext-base\b/.test(readFileSync(f, "utf8")));
    expect(bad).toEqual([]);
  });
});
