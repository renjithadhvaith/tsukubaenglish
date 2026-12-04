/* 25 Nov 2026: Verify netlify.toml [[headers]] Cache-Control rules match every asset category. */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

interface HeaderRule {
  forPath: string;
  cacheControl: string;
}

function parseNetlifyHeaders(toml: string): HeaderRule[] {
  const rules: HeaderRule[] = [];
  const blocks = toml.split("[[headers]]").slice(1);
  for (const block of blocks) {
    const forMatch = block.match(/^\s*for\s*=\s*"([^"]+)"/m);
    const ccMatch = block.match(/^\s*Cache-Control\s*=\s*"([^"]+)"/im);
    if (forMatch?.[1] && ccMatch?.[1]) {
      rules.push({ forPath: forMatch[1], cacheControl: ccMatch[1] });
    }
  }
  return rules;
}

/** Matches Netlify's custom-headers path wildcard semantics (single-segment * inside a segment, trailing /* splat across nested folders). */
function matchesNetlifyPath(pattern: string, urlPath: string): boolean {
  if (pattern === urlPath) return true;
  if (pattern.endsWith("/*")) {
    const prefix = pattern.slice(0, -1); // keep trailing "/"
    return urlPath.startsWith(prefix) && urlPath.length > prefix.length;
  }
  const escaped = pattern
    .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
    .replace(/\*/g, "[^/]*");
  return new RegExp(`^${escaped}$`).test(urlPath);
}

function headerFor(rules: HeaderRule[], urlPath: string): string | undefined {
  let matched: string | undefined;
  for (const r of rules) {
    if (matchesNetlifyPath(r.forPath, urlPath)) matched = r.cacheControl;
  }
  return matched;
}

describe("netlify.toml Cache-Control headers", () => {
  const toml = readFileSync(resolve(process.cwd(), "netlify.toml"), "utf8");
  const rules = parseNetlifyHeaders(toml);

  it("caches hashed MP3 and Opus voice packs for 1 year as immutable", () => {
    expect(headerFor(rules, "/voice/app-26a73761.mp3")).toBe("public, max-age=31536000, immutable");
    expect(headerFor(rules, "/voice/app-26a73761.opus")).toBe("public, max-age=31536000, immutable");
    expect(headerFor(rules, "/voice/app-26a73761.webm")).toBe("public, max-age=31536000, immutable");
  });

  it("revalidates /voice/index.json after 5 minutes", () => {
    expect(headerFor(rules, "/voice/index.json")).toBe("public, max-age=300, must-revalidate");
  });

  it("caches unhashed classroom art and SFX for 1 week with 1-day stale-while-revalidate (including nested folders)", () => {
    const expected = "public, max-age=604800, stale-while-revalidate=86400";
    expect(headerFor(rules, "/f3d/1f004.webp")).toBe(expected);
    expect(headerFor(rules, "/f3d/a/sample.webp")).toBe(expected);
    expect(headerFor(rules, "/tsunagi/poses/001-wave.webp")).toBe(expected);
    expect(headerFor(rules, "/tsunagi/vehicles/dump-truck.webp")).toBe(expected);
    expect(headerFor(rules, "/tsunagi/vehicles/thumb/dump-truck.webp")).toBe(expected);
    expect(headerFor(rules, "/vocab/act-buy.svg")).toBe(expected);
    expect(headerFor(rules, "/sfx/critters/chirp.mp3")).toBe(expected);
  });

  it("caches Vite hashed JS/CSS chunks and sprites for 1 year as immutable", () => {
    expect(headerFor(rules, "/assets/main-Ab12Cd34.js")).toBe("public, max-age=31536000, immutable");
    expect(headerFor(rules, "/assets/styles-BhUK_Rbt.css")).toBe("public, max-age=31536000, immutable");
    expect(headerFor(rules, "/assets/dump-truck-Dd1oBOgp.webp")).toBe("public, max-age=31536000, immutable");
  });

  it("sets no-cache on / and /index.html so new deploys arrive immediately", () => {
    expect(headerFor(rules, "/")).toBe("no-cache");
    expect(headerFor(rules, "/index.html")).toBe("no-cache");
  });
});
