// @ts-nocheck -- checked by Learning Hub tests; injects one <style>, no logic
/* 🧸 Clay look (default from 2026-11-07). Turned on by look.ts with <html class="ua-clay ua-bubbly">.
   Builds on top of 🫧 Bubbly (same gradient cards) and adds:
   - one shared set of MOTION TOKENS for the whole app (our transitions.dev values, already used in Block Quest):
       --ua-fast 250ms (opens, presses) · --ua-emph 500ms (emphasis) · --ua-smooth (smooth-out) · --ua-bounce · --ua-stagger 40ms
   - CLAY DEPTH: soft drop shadow + light inner highlight on top + soft inner shade at the bottom, no ink outlines.
       Raised clay  = you can press it (buttons, cards, tiles).
       Pressed-in   = information only (notes, messages, inputs).  The shape tells children what is tappable.
   - PRESS FEEL: buttons sink fast and spring back (bounce curve on release). Toggles, tabs and the keypad
       sink without bounce, because children press them many times (design-motion-principles "frequency gate").
   - ONE ENTRANCE per page: only the page's main list (grade cards / unit tiles / game cards) arrives in a
       40 ms wave, max 8 steps (≈ 0.3 s). Off with 🎛️ Effects, off with "reduce motion".
   Scope: pages only. Game screens (html.ua-play) keep their tested look, so no game can break. */

const P = 'html.ua-clay:not(.ua-play)';
const LIGHT = `--clay-top:#FFFFFF; --clay-sky1:#CFE4FF; --clay-sky2:#EAF3FF; --clay-sky3:#F7FBFF;
  --clay-drop:0 14px 26px -12px rgba(38,54,120,.38), 0 3px 8px -2px rgba(38,54,120,.12);
  --clay-in:inset 0 -5px 10px rgba(38,54,120,.10), inset 0 4px 8px rgba(255,255,255,.9);
  --clay-press:0 3px 8px -4px rgba(38,54,120,.30), inset 0 3px 8px rgba(38,54,120,.16), inset 0 -2px 4px rgba(255,255,255,.55);
  --clay-well:inset 0 3px 8px rgba(38,54,120,.13), inset 0 -2px 3px rgba(255,255,255,.9);
  --clay-glow:color-mix(in srgb, #FFFFFF 70%, var(--u-paper));`;
const DARK = `--clay-top:color-mix(in srgb, var(--u-card) 82%, #FFFFFF); --clay-sky1:#24306F; --clay-sky2:#1A2457; --clay-sky3:#141C45;
  --clay-drop:0 16px 28px -12px rgba(0,0,0,.65), 0 3px 8px -2px rgba(0,0,0,.35);
  --clay-in:inset 0 -5px 10px rgba(0,0,0,.30), inset 0 3px 6px rgba(255,255,255,.10);
  --clay-press:0 3px 8px -4px rgba(0,0,0,.6), inset 0 3px 8px rgba(0,0,0,.40), inset 0 -2px 4px rgba(255,255,255,.06);
  --clay-well:inset 0 3px 8px rgba(0,0,0,.40), inset 0 -2px 3px rgba(255,255,255,.05);
  --clay-glow:color-mix(in srgb, #3B4A9A 45%, var(--u-paper));`;

/* 💬 Tsunagi's speech bubble at night. Each dark scene gets clay tinted from its own sky, soft off-white text,
   a gentle secondary tone for Japanese, an accent for highlighted words, and a faint rim of the scene's light
   (lamplight, neon, starlight …) instead of a glow. Values: [top, bottom, text, Japanese, accent, rim light r,g,b, shadow r,g,b].
   A new dark town skin only needs one line in BUBBLES and one in SURFACES (keyed by its id, set as data-town on <html> by townskin.tsx). */
type Bub = [string, string, string, string, string, string, string];
const bub = ([top, bottom, ink, ja, em, rim, sh]: Bub) => `--tsu-bub-top:${top}; --tsu-bub-bottom:${bottom}; --tsu-bub-tail:color-mix(in srgb, ${top} 55%, ${bottom});
  --tsu-bub-ink:${ink}; --tsu-bub-ja:${ja}; --tsu-bub-ja-op:1; --tsu-bub-em:${em};
  --tsu-bub-drop:0 14px 26px -12px rgba(${sh},.7), 0 3px 8px -2px rgba(${sh},.45), 0 0 0 1px rgba(${rim},.10), 0 0 22px -8px rgba(${rim},.30);
  --tsu-bub-in:inset 0 -5px 10px rgba(0,0,0,.26), inset 0 3px 6px rgba(${rim},.20);`;
const BUB_DARK: Bub = ['#2D3A74', '#18224B', '#EEF2FF', '#C6CEEC', '#FFD166', '170,185,255', '0,0,0']; /* plain Dark */
const BUBBLES: Record<string, Bub> = {
  night: ['#2E3E7E', '#1A2557', '#FFF5DE', '#D6DCF3', '#FFE066', '255,224,102', '8,16,52'], /* lit-window gold */
  neon: ['#3B1A72', '#1F0C45', '#F7F2FF', '#D9CCF7', '#7DF9FF', '125,249,255', '11,2,33'], /* cyan neon */
  deep: ['#272B5E', '#121531', '#EEF0FF', '#C8CCEE', '#B9C3FF', '170,180,255', '0,0,4'], /* faint starlight */
  alien: ['#0F4C50', '#062A2E', '#EBFFF9', '#BCEBE0', '#78FFD6', '120,255,214', '0,16,20'], /* bioluminescent teal */
  starry: ['#2C4E98', '#162D66', '#FFF8E3', '#D3DCF5', '#FFE27A', '255,226,122', '8,22,64'], /* star gold */
  desert: ['#6E3618', '#3D1B0A', '#FFF3E6', '#F3D6BC', '#FFC07A', '255,180,110', '42,18,6'], /* sunset sand */
};
/* 🌙 Panels and controls in the dark town skins. townskin.tsx gives every dark skin one shared dark palette, but the
   clay tokens stayed daytime (--clay-top white), so cards, panels (Pictures & look, Focus sounds, Class link …),
   chips and buttons faded from white to navy under light text. Each dark skin now gets its own opaque clay surfaces,
   tinted from its sky and lit by the same rim light as the speech bubble above (BUBBLES: accent, rim, shadow).
   Values: [card (base), clay top (lit edge), soft (wells, inputs), muted text, main text, line (dashed borders)].
   The greeting card's sky and the 3D island are scenery and keep their own tokens (--clay-sky*). */
type Surf = [string, string, string, string, string, string];
const SURFACES: Record<string, Surf> = {
  night: ['#1C2759', '#2C3B78', '#27346B', '#C3CBEA', '#FFF6E6', '#5A6496'],
  neon: ['#21104A', '#3A1B70', '#2D1760', '#CFC2F2', '#F8F3FF', '#6B4FA8'],
  deep: ['#14173A', '#262A5C', '#1D2150', '#BFC4EC', '#EEF0FF', '#4A5090'],
  alien: ['#082F33', '#0F4C50', '#0C3D41', '#B3E3D7', '#EBFFF9', '#2F7A72'],
  starry: ['#183070', '#2A4C95', '#213F85', '#C9D4F2', '#FFF8E8', '#5272B8'],
  desert: ['#3F1D0C', '#6A3417', '#552810', '#EBC9AA', '#FFF4E8', '#9A5A33'],
};
const surf = ([card, top, soft, muted, ink, line]: Surf, [, , , , em, rim, sh]: Bub) => `--u-card:${card}; --u-soft:${soft}; --u-muted:${muted}; --u-ink:${ink}; --u-line:${line};
  --clay-top:${top}; --clay-accent:${em};
  --clay-drop:0 14px 26px -12px rgba(${sh},.75), 0 3px 8px -2px rgba(${sh},.45), 0 0 0 1px rgba(${rim},.12);
  --clay-in:inset 0 -5px 10px rgba(0,0,0,.28), inset 0 3px 6px rgba(${rim},.16);
  --clay-press:0 3px 8px -4px rgba(${sh},.7), inset 0 3px 8px rgba(0,0,0,.40), inset 0 -2px 4px rgba(${rim},.10);
  --clay-well:inset 0 3px 8px rgba(0,0,0,.40), inset 0 -2px 3px rgba(${rim},.10);`;
/* :root raises these above townskin's own html.ua-town-dark:root palette; a dark skin without its own line uses Night Town's */
const BUBBLE_CSS = `@media (prefers-color-scheme: dark){ html.ua-clay:not([data-theme="light"]){ ${bub(BUB_DARK)} } }
html.ua-clay[data-theme="dark"]{ ${bub(BUB_DARK)} }
html.ua-clay.ua-town-dark:root{ ${bub(BUBBLES.night!)} ${surf(SURFACES.night!, BUBBLES.night!)} }
${Object.entries(BUBBLES).map(([id, b]) => `html.ua-clay.ua-town-dark:root[data-town="${id}"]{ ${bub(b)} ${SURFACES[id] ? surf(SURFACES[id]!, b) : ''} }`).join('\n')}
html.ua-clay.ua-town-dark .ua input[type=range]{ accent-color:var(--clay-accent); }
/* the 🔥 streak keeps its warm orange, lightened so it stays readable on dark clay (Day keeps #E8590C from arcade.css) */
html.ua-clay.ua-town-dark .u-streak{ color:var(--u-streak-night, #FFB070); }`;

export const CLAY_CSS = `
:root{ --ua-fast:250ms; --ua-emph:500ms; --ua-tap:70ms; --ua-stagger:40ms;
  --ua-smooth:cubic-bezier(.22,1,.36,1); --ua-bounce:cubic-bezier(.34,1.36,.64,1); }
html.ua-clay{ ${LIGHT} }
@media (prefers-color-scheme: dark){ html.ua-clay:not([data-theme="light"]){ ${DARK} } }
html.ua-clay[data-theme="dark"]{ ${DARK} }

/* page: a soft sky glow behind the header instead of a flat colour */
${P} .ua{ background:radial-gradient(120% 520px at 50% -140px, var(--clay-glow), var(--u-paper) 70%) var(--u-paper); }

/* ---------- raised clay: things you press ---------- */
${P} .u-btn, ${P} .u-chip, ${P} .u-icon, ${P} .u-k, ${P} .u-tab{
  border:0!important; box-shadow:var(--clay-drop), var(--clay-in)!important;
  transition:transform var(--ua-fast) var(--ua-bounce), box-shadow var(--ua-fast) var(--ua-smooth); }
${P} .u-btn{ border-radius:18px; }
${P} .u-btn.u-main, ${P} .u-chip.on, ${P} .u-icon.on, ${P} .u-tab.on, ${P} .u-k.ok{
  background:linear-gradient(170deg, color-mix(in srgb, var(--c, var(--u-g3)) 55%, #FFFFFF), var(--c, var(--u-g3)))!important; color:#16203F!important; }
${P} .u-icon.on{ --c:var(--u-g3); } ${P} .u-k.ok{ --c:var(--u-g4); }
${P} .u-btn:active:not(:disabled), ${P} .u-chip:active, ${P} .u-icon:active, ${P} .u-k:active, ${P} .u-tab:active,
${P} .u-btn.ua-down:not(:disabled), ${P} .u-chip.ua-down, ${P} .u-icon.ua-down, ${P} .u-k.ua-down, ${P} .u-tab.ua-down{
  transform:translateY(2px) scale(.96)!important; box-shadow:var(--clay-press)!important; transition-duration:var(--ua-tap); }
/* toggles, tabs and keypad: many presses → no bounce on release */
${P} .u-chip, ${P} .u-icon, ${P} .u-k, ${P} .u-tab{ transition-timing-function:var(--ua-smooth); }
${P} .u-icon:not(.on){ background:linear-gradient(170deg, var(--clay-top), var(--u-card))!important; }
${P} .u-icon{ border-radius:16px; }
${P} .u-k{ border-radius:22px; }
${P} .u-tabs{ border-bottom:0; gap:.55rem; padding-bottom:.4rem; }
${P} .u-tab{ border-radius:16px!important; margin-bottom:0; }

/* brand: a Tsunagi-blue clay slab */
${P} .u-brand{ border-radius:20px 20px 20px 8px; box-shadow:var(--clay-drop), inset 0 -5px 10px rgba(0,0,0,.25), inset 0 3px 6px rgba(255,255,255,.22);
  background:linear-gradient(165deg, color-mix(in srgb, var(--u-ink) 72%, #5D7BFF), var(--u-ink))!important;
  transition:transform var(--ua-fast) var(--ua-bounce); }
${P} .u-brand:active{ transform:translateY(2px) scale(.97); transition-duration:var(--ua-tap); }

/* cards and panels */
${P} .u-card, ${P} .fz-zone, ${P} .bk-card, ${P} .st-card{ border:0!important; border-radius:28px; box-shadow:var(--clay-drop), var(--clay-in)!important;
  background:linear-gradient(170deg, var(--clay-top), var(--u-card))!important; }
${P} button.u-card{ transition:transform var(--ua-fast) var(--ua-bounce), box-shadow var(--ua-fast) var(--ua-smooth); }
${P} button.u-card:active, ${P} button.u-card.ua-down{ transform:translateY(4px) scale(.98); box-shadow:var(--clay-press)!important; transition-duration:var(--ua-tap); }

${P} .fz-card, ${P} .sg-helpbtn{ border:0!important; box-shadow:var(--clay-drop), var(--clay-in)!important; }

/* grade cartridges (grid view): coloured clay, the cartridge notch is pressed into the clay */
${P} .u-cart{ border:0!important; border-radius:32px 32px 22px 22px;
  background:linear-gradient(160deg, color-mix(in srgb, var(--c) 52%, #FFFFFF), var(--c) 62%)!important;
  box-shadow:var(--clay-drop), inset 0 -8px 16px rgba(22,32,63,.14), inset 0 6px 10px rgba(255,255,255,.65)!important;
  transition:transform var(--ua-fast) var(--ua-bounce), box-shadow var(--ua-fast) var(--ua-smooth); }
${P} .u-cart::before{ border:0; top:0; height:1.1rem; background:color-mix(in srgb, var(--c) 70%, #16203F 8%); box-shadow:inset 0 3px 6px rgba(22,32,63,.30); }
${P} .u-cart:active, ${P} .u-cart.ua-down{ transform:translateY(4px) scale(.97); box-shadow:var(--clay-press)!important; transition-duration:var(--ua-tap); }
${P} .u-cart-num{ text-shadow:0 3px 0 rgba(255,255,255,.45), 0 -2px 0 rgba(22,32,63,.10); }

/* unit tiles and game cards: Bubbly gradients + clay depth */
${P} .u-tile, ${P} .u-game{ border:0!important;
  box-shadow:var(--clay-drop), inset 0 -6px 12px rgba(22,32,63,.08), inset 0 5px 9px rgba(255,255,255,.7)!important;
  transition:transform var(--ua-fast) var(--ua-bounce), box-shadow var(--ua-fast) var(--ua-smooth)!important; }
${P} .u-tile:active, ${P} .u-game:active, ${P} .u-tile.ua-down, ${P} .u-game.ua-down{ transform:translateY(4px) scale(.97)!important; box-shadow:var(--clay-press)!important; transition-duration:var(--ua-tap)!important; }
${P} .u-ge{ box-shadow:inset 0 -4px 8px rgba(22,32,63,.10), inset 0 4px 6px rgba(255,255,255,.9), 0 4px 10px rgba(22,32,63,.10)!important; }
${P} .u-badge{ box-shadow:inset 0 -3px 6px rgba(22,32,63,.12), inset 0 3px 5px rgba(255,255,255,.9), 0 3px 8px rgba(22,32,63,.15)!important; }
${P} .u-pill{ border:0; box-shadow:inset 0 -2px 4px rgba(22,32,63,.10), inset 0 2px 3px rgba(255,255,255,.7); }
${P} .u-pv{ border:0!important; border-radius:999px!important; box-shadow:var(--clay-drop), var(--clay-in)!important; background:linear-gradient(170deg, var(--clay-top), var(--u-card))!important; }

/* ---------- pressed-in clay: information only ---------- */
${P} .u-note, ${P} .u-msg{ background:var(--u-soft); border-radius:22px; box-shadow:var(--clay-well); }
${P} .ua select, ${P} .ua input[type=text], ${P} .ua input[type=email], ${P} .ua input[type=password], ${P} .ua input[type=number], ${P} .ua input:not([type]){
  border:0!important; border-radius:14px; background:var(--u-soft); box-shadow:var(--clay-well); }
${P} .u-dots span{ border:0; background:var(--u-soft); box-shadow:var(--clay-well); }
${P} .u-dots span.on{ background:var(--u-ink); box-shadow:inset 0 2px 3px rgba(255,255,255,.3); }
${P} .u-foot{ border-top:0; }

/* Tsunagi's speech bubble: white clay, no ink line. Dark themes and dark town skins tint it with the
   --tsu-bub-* tokens below; without them (Day and the light skins) every value falls back to the plain clay look. */
html.ua-clay .tsu-bubble{ border:0; color:var(--tsu-bub-ink, var(--u-ink));
  box-shadow:var(--tsu-bub-drop, var(--clay-drop)), var(--tsu-bub-in, var(--clay-in));
  background:linear-gradient(170deg, var(--tsu-bub-top, var(--clay-top)), var(--tsu-bub-bottom, var(--u-card))); }
html.ua-clay .tsu-bubble [lang=ja]{ color:var(--tsu-bub-ja, inherit); opacity:var(--tsu-bub-ja-op, .8); }
html.ua-clay .tsu-bubble :is(b, strong){ color:var(--tsu-bub-em, inherit); }
html.ua-clay .tsu-right .tsu-bubble::before, html.ua-clay .tsu-left .tsu-bubble::before, html.ua-clay .tsu-top .tsu-bubble::before{ border:0; background:var(--tsu-bub-tail, var(--clay-top)); }
${BUBBLE_CSS}

/* ---------- the one entrance: the page's main list ---------- */
@keyframes ua-clay-in{ from{ opacity:0; transform:translateY(14px) scale(.96); } }
html.ua-clay.ua-juice:not(.ua-play) :is(.u-carts, .u-tiles, .u-games) > *{
  animation:ua-clay-in var(--ua-emph) var(--ua-bounce) backwards; animation-delay:calc(8 * var(--ua-stagger)); }
${[1, 2, 3, 4, 5, 6, 7, 8].map(i => `html.ua-clay.ua-juice:not(.ua-play) :is(.u-carts, .u-tiles, .u-games) > :nth-child(${i}){ animation-delay:calc(${i - 1} * var(--ua-stagger)); }`).join('\n')}

/* ✋ keyboard focus on the big cards: a soft ring in the card's own colour (Nov 2026 tactile pass; nothing changes for mouse or touch) */
${P} :is(.u-cart, .u-tile, .u-game, button.u-card):focus-visible{ outline:0; box-shadow:var(--clay-drop), 0 0 0 4px var(--u-paper), 0 0 0 7px color-mix(in srgb, var(--c, var(--u-g5)) 75%, #16203F)!important; }
/* 🚪 arriving on a grade page from Home (lib/enter.ts sets html.ua-entering for 700 ms): the title settles in once */
@keyframes ua-head-in{ from{ opacity:0; transform:translateY(10px); } }
html.ua-clay.ua-juice.ua-entering:not(.ua-play) .u-pagehead{ animation:ua-head-in 300ms var(--ua-smooth) 120ms backwards; }

@media (prefers-reduced-motion: reduce){
  ${P} :is(.u-btn, .u-chip, .u-icon, .u-k, .u-tab, .u-brand, .u-card, .u-cart, .u-tile, .u-game){ transition:none!important; }
  html.ua-clay.ua-juice:not(.ua-play) :is(.u-carts, .u-tiles, .u-games) > *{ animation:none!important; }
  html.ua-clay.ua-entering .u-pagehead{ animation:none!important; }
}
`;

(function start() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('ua-clay-css')) return;
  const st = document.createElement('style'); st.id = 'ua-clay-css'; st.textContent = CLAY_CSS; document.head.appendChild(st);
})();
