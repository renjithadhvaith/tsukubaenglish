/* 🎨 Home's stylesheets, present from the first paint and in the same order as before the speed work.
   Home's panels (Pictures & look, Focus sounds, Class link …) borrow rules from game and page stylesheets:
   .st-card lives in pages/stats.css, .sg-helpbtn and the phone header in games/sentences.css, the Fun Zone card
   in games/funzone.css, and so on. They used to arrive because Home imported the game code. Now that the games
   load on demand, the build files each stylesheet next to the game that uses it, and Home's page does not load
   those files, so Home looked crowded (Nov 2026).
   So this file carries the same stylesheets as text and puts them in ONE <style> right after the page's linked
   stylesheets (arcade.css first, then these, exactly the old order) and before any style the app adds while it runs
   (Clay, Bubbly, app mode …), whatever way the build splits files. CSS text only (about 66 KB compressed): no game
   code is pulled in. Keep the order: later sheets win ties. The games still load their own copies when opened. */
import c0 from './games/sentences.css?inline';
import c1 from './games/sounds.css?inline';
import c2 from './games/mouthmotion.css?inline';
import c3 from './games/stresschart.css?inline';
import c4 from './games/activities.css?inline';
import c5 from './components/picgallery.css?inline';
import c6 from './games/funzone.css?inline';
import c7 from './components/tsunagi.css?inline';
import c8 from './games/ride3d.css?inline';
import c9 from './games/keygrab.css?inline';
import c10 from './components/knobs.css?inline';
import c11 from './games/lilyleap.css?inline';
import c12 from './games/typegames.css?inline';
import c13 from './games/classics.css?inline';
import c14 from './games/snake.css?inline';
import c15 from './games/readalong.css?inline';
import c16 from './games/grammarmagic.css?inline';
import c17 from './games/quizrally3d.css?inline';
import c18 from './games/livingwords.css?inline';
import c19 from './components/wordcard.css?inline';
import c20 from './pages/booklet.css?inline';
import c21 from './components/glasscarousel.css?inline';
import c22 from './pages/home.css?inline';
import c23 from './games/fitfix.css?inline';
import c24 from './games/beatchant.css?inline';
import c25 from './pages/stats.css?inline';
import c26 from './pages/account.css?inline';
import c27 from './pages/statsguide.css?inline';

export const HOME_CSS_FILES: string[] = ['games/sentences.css', 'games/sounds.css', 'games/mouthmotion.css', 'games/stresschart.css', 'games/activities.css', 'components/picgallery.css', 'games/funzone.css', 'components/tsunagi.css', 'games/ride3d.css', 'games/keygrab.css', 'components/knobs.css', 'games/lilyleap.css', 'games/typegames.css', 'games/classics.css', 'games/snake.css', 'games/readalong.css', 'games/grammarmagic.css', 'games/quizrally3d.css', 'games/livingwords.css', 'components/wordcard.css', 'pages/booklet.css', 'components/glasscarousel.css', 'pages/home.css', 'games/fitfix.css', 'games/beatchant.css', 'pages/stats.css', 'pages/account.css', 'pages/statsguide.css'];
const CSS = [c0, c1, c2, c3, c4, c5, c6, c7, c8, c9, c10, c11, c12, c13, c14, c15, c16, c17, c18, c19, c20, c21, c22, c23, c24, c25, c26, c27].join('\n');

export function injectHomeStyles(doc: Document | undefined = typeof document === 'undefined' ? undefined : document): void {
  if (!doc || !doc.head || doc.getElementById('ua-homestyles')) return;
  const st = doc.createElement('style'); st.id = 'ua-homestyles'; st.textContent = CSS;
  /* right after the last stylesheet the build linked (/assets/….css; in development Vite's <style data-vite-dev-id>),
     so the styles the app adds while it runs (Clay, Bubbly, app mode, font links …) still come after it */
  const sheets = doc.head.querySelectorAll('link[rel="stylesheet"][href*="/assets/"][href$=".css"], style[data-vite-dev-id]');
  const last = sheets.length ? sheets[sheets.length - 1] : null;
  if (last && last.parentNode === doc.head) last.after(st); else doc.head.prepend(st);
}
