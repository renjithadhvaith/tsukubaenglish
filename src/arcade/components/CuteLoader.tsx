import { useState } from 'react';
/* 🍡 Cute loader (9 Dec 2026): the same squishy clay mochi as public/shared/cute-loader.js, for React parts that
   download on demand (games, 3D rooms, the Fun Zone). Use it as a Suspense fallback:
     <Suspense fallback={<CuteLoader emoji="🧊" label="Building the room…" ja="へやを つくっているよ…" />}>
   Styles are injected once, so the component works anywhere. */
const CSS = `
.cl-wrap{display:flex;flex-direction:column;align-items:center;gap:10px;padding:2rem 1rem;min-height:170px;justify-content:center}
.cl-wrap.small{min-height:120px;padding:1.2rem .5rem}
.cl-mochi{position:relative;width:92px;height:74px;border-radius:52% 52% 44% 44%/60% 60% 40% 40%;background:radial-gradient(circle at 36% 30%,#fffdf8,#ffe9ef 55%,#f7c9d6);box-shadow:inset -5px -7px 0 rgba(190,110,130,.18),inset 5px 5px 0 rgba(255,255,255,.7),0 5px 0 rgba(150,90,70,.18);animation:clHop .9s cubic-bezier(.4,0,.6,1) infinite;transform-origin:50% 100%}
.cl-mochi i{position:absolute;top:31px;width:9px;height:11px;border-radius:50%;background:#4a2b1c;animation:clBlink 3.2s infinite}
.cl-mochi i:nth-child(1){left:28px}.cl-mochi i:nth-child(2){right:28px}
.cl-mochi b{position:absolute;top:44px;width:13px;height:7px;border-radius:50%;background:#ff9fb3;opacity:.75}
.cl-mochi b:nth-of-type(1){left:13px}.cl-mochi b:nth-of-type(2){right:13px}
.cl-mochi u{position:absolute;left:50%;top:44px;width:11px;height:6px;margin-left:-6px;border:3px solid #4a2b1c;border-top:0;border-radius:0 0 10px 10px}
.cl-mochi em{position:absolute;left:50%;top:-26px;margin-left:-13px;font-size:24px;font-style:normal;animation:clSpin 1.8s linear infinite}
.cl-shadow{width:74px;height:11px;margin-top:-6px;border-radius:50%;background:rgba(110,70,45,.2);animation:clShadow .9s cubic-bezier(.4,0,.6,1) infinite}
.cl-icon{width:118px;height:118px;object-fit:contain;animation:clHop .9s cubic-bezier(.4,0,.6,1) infinite;transform-origin:50% 100%;filter:drop-shadow(0 5px 0 rgba(150,90,70,.16))}
.cl-wrap.small .cl-icon{width:92px;height:92px}
.cl-lbl{font-weight:700;opacity:.8;text-align:center}
.cl-lbl small{display:block;font-weight:600;opacity:.8}
@keyframes clHop{0%,100%{transform:translateY(0) scale(1.12,.86)}45%{transform:translateY(-30px) scale(.92,1.08)}70%{transform:translateY(-24px) scale(1,1)}}
@keyframes clShadow{0%,100%{transform:scale(1);opacity:1}45%{transform:scale(.6);opacity:.5}}
@keyframes clBlink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
@keyframes clSpin{0%{transform:rotate(-12deg) translateY(0)}50%{transform:rotate(12deg) translateY(-5px)}100%{transform:rotate(-12deg) translateY(0)}}
@media (prefers-reduced-motion:reduce){.cl-mochi,.cl-shadow,.cl-mochi em,.cl-icon{animation:none}}
`;
let injected = false;
function inject() {
  if (injected || typeof document === 'undefined') return;
  injected = true;
  const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
}

/* icon: a clay icon made in Google Flow for this part (public/shared/icons/<icon>.webp); the mochi shows if it fails. */
export type LoaderIcon = 'randoseru' | 'game' | 'mewo' | 'dreamfriend' | 'escape' | 'party' | 'monkey' | 'blunder' | 'theatre' | 'cinema' | 'world';
export function CuteLoader({ emoji = '✨', label = 'Loading…', ja = 'よみこみ中…', small = false, icon }: { emoji?: string; label?: string; ja?: string; small?: boolean; icon?: LoaderIcon }) {
  inject();
  const [bad, setBad] = useState(false);
  const base = ((import.meta as any).env?.BASE_URL || '/');
  return (
    <div className={'cl-wrap' + (small ? ' small' : '')} role="status" aria-label={label}>
      {icon && !bad
        ? <img className="cl-icon" src={`${base}shared/icons/${icon}.webp`} alt="" onError={() => setBad(true)} />
        : <div className="cl-mochi"><i /><i /><b /><b /><u /><em>{emoji}</em></div>}
      <div className="cl-shadow" />
      <p className="cl-lbl">{label}{ja && <small lang="ja">{ja}</small>}</p>
    </div>
  );
}
