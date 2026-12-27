// @vitest-environment node
// Sample mode: the shim answers every /api/ call the app makes from invented data,
// and the production build carries none of it.
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { answer } from "@/lib/sample/shim";
import { reels, SAMPLE_MARKER, thumb } from "@/lib/sample/reels";

const call = async (method: string, p: string, body?: unknown) => {
  const r = await answer(method, new URL(p, "http://localhost"), body === undefined ? undefined : JSON.stringify(body));
  return { status: r.status, body: await r.json() };
};

describe("sample mode", () => {
  it("draws 60 invented reels with the edge cases a picture must show", () => {
    expect(reels).toHaveLength(60);
    expect(reels.some((r) => r.title.length > 100)).toBe(true);
    expect(reels.some((r) => r.thumbnail_path === null)).toBe(true);
    expect(reels.some((r) => r.quality === "thin")).toBe(true);
    expect(reels.some((r) => r.transcript_language === "Japanese")).toBe(true);
    expect(reels.every((r) => r.url.startsWith("https://example.com/"))).toBe(true);
    expect(thumb(reels[0].id)).toMatch(/^data:image\/svg\+xml/);
  });

  it("answers the list, one reel, and a write that the next read sees", async () => {
    expect((await call("GET", "/api/reels")).body).toHaveLength(60);
    const id = reels[1].id;
    await call("POST", `/api/reels/${id}/annotate`, { starred: true, tags: ["mine"] });
    const one = await call("GET", `/api/reels/${id}`);
    expect(one.body.starred).toBe(true);
    expect(one.body.hand_tags).toEqual(["mine"]);
  });

  it("refuses an unknown route with a 404 and runs no model or sync", async () => {
    expect((await call("GET", "/api/nothing")).status).toBe(404);
    expect((await call("GET", "/api/reels/NOPE")).status).toBe(404);
    expect((await call("POST", "/api/sync", { backend: "local" })).body.error).toMatch(/Sample mode/);
  });

  it("is absent from the production bundle, with the dev parts page", async () => {
    const { build } = await import("vite");
    const out = mkdtempSync(path.join(tmpdir(), "reels-prod-"));
    // vitest runs with NODE_ENV=test, which makes import.meta.env.DEV true in a build;
    // `npm run build` runs with production, so set it, and switch sample mode ON to prove prod ignores it
    const env = { NODE_ENV: process.env.NODE_ENV, VITE_SAMPLE: process.env.VITE_SAMPLE };
    process.env.NODE_ENV = "production";
    process.env.VITE_SAMPLE = "1";
    try {
      await build({ root: path.resolve(__dirname, "../.."), mode: "production", logLevel: "silent", build: { outDir: out, emptyOutDir: true } });
      const files = readdirSync(path.join(out, "assets"));
      expect(files.some((f) => /sample|shim|devparts/i.test(f))).toBe(false);
      const js = files.filter((f) => f.endsWith(".js")).map((f) => readFileSync(path.join(out, "assets", f), "utf8")).join("");
      expect(js).not.toContain(SAMPLE_MARKER);
      expect(js).not.toContain("installSample");
      // the dev-only parts gallery (views/DevParts.tsx, DEV_PARTS_MARKER) and its route
      expect(js).not.toContain("reels-dev-parts");
      expect(js).not.toContain("/dev/parts");
      // pages load on first visit (App.tsx lazy routes): the entry chunk stays under 300 kB (was 586 kB)
      const entry = files.find((f) => /^index-.*\.js$/.test(f))!;
      expect(readFileSync(path.join(out, "assets", entry)).length).toBeLessThan(300_000);
    } finally {
      process.env.NODE_ENV = env.NODE_ENV;
      if (env.VITE_SAMPLE === undefined) delete process.env.VITE_SAMPLE; else process.env.VITE_SAMPLE = env.VITE_SAMPLE;
      rmSync(out, { recursive: true, force: true });
    }
  }, 120_000);
});
