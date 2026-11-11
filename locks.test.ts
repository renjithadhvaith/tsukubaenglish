/* How the cloud client loads (audit A2). Local mode (codes on this device, default 0000) is only for a project
   with no cloud. A slow or blocked download must never switch a classroom tablet to local mode. */
import { describe, expect, it } from "vitest";
import { CLOUD_AWAY, isDownloadError, loadClient } from "./locks";

const KEY = "/src/integrations/supabase/client.ts";
const good = { auth: {}, rpc: () => ({}) };
const never = () => false;
const before = () => true;

describe("loadClient", () => {
  it("no client file: local mode", async () => {
    expect(await loadClient({}, never)).toBeNull();
  });
  it("a working client is returned", async () => {
    expect(
      await loadClient({ [KEY]: async () => ({ supabase: good }) }, never),
    ).toBe(good);
  });
  it("client file without configuration: local mode", async () => {
    expect(
      await loadClient(
        {
          [KEY]: async () => {
            throw new Error("Cloud configuration unavailable");
          },
        },
        never,
      ),
    ).toBeNull();
    const lazy = {
      supabase: new Proxy(
        {},
        {
          get() {
            throw new Error("Missing Supabase environment variable(s)");
          },
        },
      ),
    };
    expect(await loadClient({ [KEY]: async () => lazy }, never)).toBeNull();
    expect(
      await loadClient({ [KEY]: async () => ({ supabase: {} }) }, never),
    ).toBeNull();
  });
  it("the file did not download: cloud is away, NOT local mode", async () => {
    for (const msg of [
      "Failed to fetch dynamically imported module: https://x/assets/client-abc.js",
      "error loading dynamically imported module",
      "Importing a module script failed.",
      "Cloud connection timed out",
    ]) {
      expect(
        await loadClient(
          {
            [KEY]: async () => {
              throw new TypeError(msg);
            },
          },
          never,
        ),
        msg,
      ).toBe(CLOUD_AWAY);
    }
  });
  it("a device that used cloud locks before never falls back to local codes", async () => {
    expect(
      await loadClient(
        {
          [KEY]: async () => {
            throw new Error("anything else");
          },
        },
        before,
      ),
    ).toBe(CLOUD_AWAY);
  });
});

describe("isDownloadError", () => {
  it("tells a download problem from a broken file", () => {
    expect(isDownloadError(new TypeError("Failed to fetch"))).toBe(true);
    expect(
      isDownloadError(new Error("Missing Supabase environment variable(s): X")),
    ).toBe(false);
    expect(isDownloadError(undefined)).toBe(false);
  });
});
