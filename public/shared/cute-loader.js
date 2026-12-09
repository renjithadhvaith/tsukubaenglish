/* 🍡 Cute loader for the Hub's stand-alone games (9 Dec 2026).
   Include it straight after <body>:
     <script src="../shared/cute-loader.js" data-emoji="🏮" data-labels="Lighting the lanterns…|Grilling yakitori…"></script>
   A squishy clay mochi bounces while the page's pictures, sounds and fonts load; a little emoji rides a striped bar.
   It only appears if loading takes longer than 0.2 s, hides itself when the page has loaded (window "load" + fonts),
   and gives up after 15 s so a slow file can never lock the game. Pages that already have their own voice loader
   (claydiner, memalbum, shapeshop, sentmachine, oceanchain, clocktower) don't need it. */
(function () {
  var me = document.currentScript;
  var emoji = (me && me.getAttribute('data-emoji')) || '✨';
  var icon = me && me.getAttribute('data-icon'); // e.g. "txrush" → shared/icons/txrush.webp (a clay icon made in Google Flow for this game)
  var iconSrc = icon ? new URL('icons/' + icon + '.webp', me.src).href : '';
  var labels = ((me && me.getAttribute('data-labels')) || 'Getting everything ready…').split('|');
  labels.push('Almost ready!');
  var css = '' +
    '#cuteLoad{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 45%,#fff7e6,#f3dcc0 70%,#e9c9a6);font-family:Fredoka,"Zen Maru Gothic",system-ui,sans-serif;transition:opacity .45s;opacity:0}' +
    '#cuteLoad.on{opacity:1}#cuteLoad.bye{opacity:0;pointer-events:none}' +
    '#cuteLoad .cl-box{display:flex;flex-direction:column;align-items:center;gap:14px}' +
    '#cuteLoad .cl-mochi{position:relative;width:118px;height:96px;border-radius:52% 52% 44% 44%/60% 60% 40% 40%;background:radial-gradient(circle at 36% 30%,#fffdf8,#ffe9ef 55%,#f7c9d6);box-shadow:inset -6px -9px 0 rgba(190,110,130,.18),inset 6px 6px 0 rgba(255,255,255,.7),0 6px 0 rgba(150,90,70,.18);animation:clHop .9s cubic-bezier(.4,0,.6,1) infinite;transform-origin:50% 100%}' +
    '#cuteLoad .cl-mochi i{position:absolute;top:40px;width:11px;height:14px;border-radius:50%;background:#4a2b1c;animation:clBlink 3.2s infinite}' +
    '#cuteLoad .cl-mochi i:nth-child(1){left:36px}#cuteLoad .cl-mochi i:nth-child(2){right:36px}' +
    '#cuteLoad .cl-mochi b{position:absolute;top:56px;width:17px;height:9px;border-radius:50%;background:#ff9fb3;opacity:.75}' +
    '#cuteLoad .cl-mochi b:nth-of-type(1){left:18px}#cuteLoad .cl-mochi b:nth-of-type(2){right:18px}' +
    '#cuteLoad .cl-mochi u{position:absolute;left:50%;top:56px;width:14px;height:7px;margin-left:-7px;border:3px solid #4a2b1c;border-top:0;border-radius:0 0 12px 12px}' +
    '#cuteLoad .cl-mochi em{position:absolute;left:50%;top:-30px;margin-left:-16px;font-size:30px;font-style:normal;animation:clSpin 1.8s linear infinite}' +
    '#cuteLoad .cl-shadow{width:96px;height:14px;margin-top:-10px;border-radius:50%;background:rgba(110,70,45,.22);animation:clShadow .9s cubic-bezier(.4,0,.6,1) infinite}' +
    '#cuteLoad .cl-bar{position:relative;width:min(340px,72vw);height:20px;border-radius:999px;background:#ead8bd;box-shadow:inset 0 3px 6px rgba(90,56,36,.22)}' +
    '#cuteLoad .cl-fill{position:absolute;inset:0 auto 0 0;width:4%;border-radius:999px;background:repeating-linear-gradient(135deg,#f6a6b8 0 12px,#ffc98a 12px 24px,#9fd6c2 24px 36px);transition:width .35s}' +
    '#cuteLoad .cl-ride{position:absolute;top:50%;left:4%;transform:translate(-50%,-62%);font-size:26px;transition:left .35s}' +
    '#cuteLoad .cl-icon{width:150px;height:150px;object-fit:contain;animation:clHop .9s cubic-bezier(.4,0,.6,1) infinite;transform-origin:50% 100%;filter:drop-shadow(0 6px 0 rgba(150,90,70,.18))}' +
    '#cuteLoad .cl-ride img{width:34px;height:34px;object-fit:contain;display:block}' +
    '#cuteLoad .cl-lbl{font-weight:700;font-size:18px;color:#6b4a35;min-height:1.3em;text-align:center}' +
    '@keyframes clHop{0%,100%{transform:translateY(0) scale(1.12,.86)}45%{transform:translateY(-38px) scale(.92,1.08)}70%{transform:translateY(-30px) scale(1,1)}}' +
    '@keyframes clShadow{0%,100%{transform:scale(1);opacity:1}45%{transform:scale(.6);opacity:.5}}' +
    '@keyframes clBlink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}' +
    '@keyframes clSpin{0%{transform:rotate(-12deg) translateY(0)}50%{transform:rotate(12deg) translateY(-6px)}100%{transform:rotate(-12deg) translateY(0)}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var box = document.createElement('div'); box.id = 'cuteLoad'; box.setAttribute('role', 'status'); box.setAttribute('aria-label', 'Loading');
  box.innerHTML = '<div class="cl-box"><div class="cl-mochi"><i></i><i></i><b></b><b></b><u></u><em></em></div><div class="cl-shadow"></div>' +
    '<div class="cl-bar"><div class="cl-fill"></div><span class="cl-ride"></span></div><div class="cl-lbl"></div></div>';
  box.querySelector('em').textContent = emoji; box.querySelector('.cl-ride').textContent = emoji;
  if (iconSrc) {
    // 10 Dec 2026: the game's own clay icon from the very first frame (no mochi first and then a swap). An empty
    // spot of the same size waits for it; the mochi comes back only if the icon fails to load.
    var mochi0 = box.querySelector('.cl-mochi');
    var big = new Image(); big.className = 'cl-icon'; big.alt = ''; big.decoding = 'sync'; try { big.fetchPriority = 'high'; } catch (e) {}
    big.onload = function () { big.style.visibility = ''; var ride = box.querySelector('.cl-ride'); ride.textContent = ''; var sm = new Image(); sm.src = iconSrc; sm.alt = ''; ride.appendChild(sm); };
    big.onerror = function () { if (big.parentNode) big.parentNode.replaceChild(mochi0, big); };
    if (!big.complete) big.style.visibility = 'hidden';
    big.src = iconSrc;
    mochi0.parentNode.replaceChild(big, mochi0);
  }
  (document.body || document.documentElement).appendChild(box);
  var fill = box.querySelector('.cl-fill'), ride = box.querySelector('.cl-ride'), lbl = box.querySelector('.cl-lbl');
  var t0 = Date.now(), done = false, shown = false;
  function frac() {
    // pictures that have finished, mixed with an easing clock so the bar always moves
    var ims = document.images, n = 0, ok = 0;
    for (var i = 0; i < ims.length; i++) { n++; if (ims[i].complete) ok++; }
    var e = 1 - Math.exp(-(Date.now() - t0) / 2500);
    return Math.min(0.94, n ? 0.5 * ok / n + 0.5 * e : e);
  }
  function paint(f) {
    var p = Math.round(4 + 96 * f) + '%'; fill.style.width = p; ride.style.left = p;
    lbl.textContent = labels[Math.min(labels.length - 1, Math.floor(f * labels.length))];
  }
  paint(0);
  var showT = setTimeout(function () { if (!done) { shown = true; box.classList.add('on'); } }, 200);
  var iv = setInterval(function () { if (!done && !window.__clPhaser) paint(frac()); }, 200);
  function finish() {
    if (done) return; done = true; clearInterval(iv); clearTimeout(showT);
    if (!shown) { box.remove(); return; }
    paint(1); lbl.textContent = labels[labels.length - 1];
    setTimeout(function () { box.classList.add('bye'); setTimeout(function () { box.remove(); }, 500); }, 350);
  }
  var loaded = new Promise(function (r) { if (document.readyState === 'complete') r(); else addEventListener('load', r); });
  // Phaser games (fireflies, foodstall, moonlight, paperboat, taikotrain) load their art after the page "load":
  // follow Phaser's own loader until its first batch is complete.
  var phaser = new Promise(function (r) {
    var P = window.Phaser;
    if (!(P && P.Loader && P.Loader.LoaderPlugin)) { r(); return; }
    var proto = P.Loader.LoaderPlugin.prototype, orig = proto.start, seen = false;
    proto.start = function () {
      var L = this;
      if (!seen) {
        seen = true;
        try {
          L.on('progress', function (v) { window.__clPhaser = 1; if (!done) paint(Math.max(0.1, Math.min(0.97, v))); });
          L.once('complete', function () { proto.start = orig; r(); });
        } catch (e) { r(); }
      }
      return orig.apply(this, arguments);
    };
    loaded.then(function () { setTimeout(function () { if (!seen) { proto.start = orig; r(); } }, 2500); });
  });
  var fonts = (document.fonts && document.fonts.ready) ? document.fonts.ready.catch(function () {}) : Promise.resolve();
  Promise.all([loaded, fonts, phaser]).then(finish);
  setTimeout(finish, 15000);
  window.__cuteLoader = { finish: finish };
})();
