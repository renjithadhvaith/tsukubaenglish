// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { openKakashiFilm, KAKASHI_SRC } from "./open";

const events: boolean[] = [];
const on = (e: Event) => events.push((e as CustomEvent).detail.open);
window.addEventListener("tsu-day", on);

afterEach(() => {
  window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));   // close it the way a child would
  events.length = 0;
});

describe("🧑‍🌾 Kakashi's film opener", () => {
  it("opens a full-screen frame on the film page and tells the island to stop drawing", () => {
    openKakashiFilm();
    const host = document.querySelector(".kk-host") as HTMLElement;
    expect(host).toBeTruthy();
    const frame = host.querySelector("iframe") as HTMLIFrameElement;
    expect(frame.src).toContain(KAKASHI_SRC);
    expect(frame.allow).toContain("autoplay");
    expect(events).toEqual([true]);
  });

  it("opens only one at a time", () => {
    openKakashiFilm();
    openKakashiFilm();
    expect(document.querySelectorAll(".kk-host").length).toBe(1);
  });

  it("✕ closes it, wakes the island and calls onClose", () => {
    const done = vi.fn();
    openKakashiFilm(done);
    (document.querySelector(".kk-host button") as HTMLButtonElement).click();
    expect(document.querySelector(".kk-host")).toBeNull();
    expect(events).toEqual([true, false]);
    expect(done).toHaveBeenCalledTimes(1);
  });

  it("Esc closes it, and can be opened again afterwards", () => {
    openKakashiFilm();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(document.querySelector(".kk-host")).toBeNull();
    openKakashiFilm();
    expect(document.querySelectorAll(".kk-host").length).toBe(1);
  });
});

describe("the film page itself (public/kakashi)", () => {
  const dir = resolve(__dirname, "../../../../public/kakashi");
  const html = existsSync(resolve(dir, "index.html")) ? readFileSync(resolve(dir, "index.html"), "utf8") : "";
  it("ships its own three.js next to it, so it plays offline", () => {
    expect(html).toContain('"three":"./three.module.js"');
    expect(existsSync(resolve(dir, "three.module.js"))).toBe(true);
    expect(existsSync(resolve(dir, "three.core.js"))).toBe(true);
  });
  it("says the words of the film", () => {
    for (const w of ["KAKASHI", "On watch for", "# hours.", "Morning", "Noon", "Evening", "Night"]) expect(html).toContain(w);
  });
  it("draws every frame from time alone (no Math.random, Date or timers in the style)", () => {
    const style = html.slice(html.indexOf("the style: Kakashi"), html.indexOf("</script>", html.indexOf("the style: Kakashi")));
    expect(style.length).toBeGreaterThan(5000);
    expect(style).not.toMatch(/Math\.random|Date\.now|new Date|setTimeout|setInterval/);
  });
  it("is the 12-second film with controls: play, scrub, sound, loop", () => {
    expect(html).toContain("duration: 12");
    for (const id of ['id="play"', 'id="scrub"', 'id="snd"', 'id="loop"']) expect(html).toContain(id);
    expect(html).toMatch(/id="loop" type="checkbox" checked/);
  });
});
