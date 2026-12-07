export interface LayoutMetrics {
  width: number;
  height: number;
  isShortScreen: boolean;
  topBarH: number;
  safeMargin: number;
  lanternWireY: number;
  trackY: number;
  carDisplayH: number;
  locoDisplayH: number;
  drumX: number;
  drumY: number;
  drumSize: number;
  hudFontSize: number;
  wordFontSize: number;
  btnMinTouch: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * Computes responsive 16:10-friendly and phone-landscape layout metrics so that:
 * - Top HUD bar stays compact and never clips on narrow/short screens
 * - Train locomotive and lantern cars are big and the hero of the screen
 *   (accounting for transparent sprite padding so visible cars fill the mid band)
 * - The huge Taiko drum sits below the track and NEVER covers the train even on 360px-tall phones
 */
export function computeLayout(width: number, height: number): LayoutMetrics {
  const isShortScreen = height < 460;
  const topBarH = Math.round(clamp(height * 0.105, 44, 62));
  const safeMargin = Math.round(clamp(width * 0.018, 12, 24));
  const lanternWireY = Math.round(topBarH + clamp(height * 0.018, 4, 14));

  // Track sits cleanly at ~65.5% height; drum sits centered at ~84.5% height
  const trackY = Math.round(height * 0.655);
  const drumY = Math.round(height * 0.845);
  const maxDrumByTrackGap = Math.max(88, (drumY - trackY - 5) * 2);
  const drumSize = Math.round(
    Math.min(clamp(height * 0.285, 98, 200), maxDrumByTrackGap)
  );

  // Train cars are 512x512 with ~45% top alpha padding; scale generously so the
  // visible locomotive and lantern cars are the unmistakable hero of the screen,
  // especially on phone-landscape viewports, while staying below the banner.
  const carRatio = isShortScreen ? 0.455 : 0.435;
  const carDisplayH = Math.round(clamp(height * carRatio, 148, 306));
  const locoDisplayH = Math.round(carDisplayH * 1.14);

  const hudFontSize = Math.round(clamp(height * 0.032, 14, 21));
  const wordFontSize = Math.round(clamp(carDisplayH * 0.16, 18, 38));

  return {
    width,
    height,
    isShortScreen,
    topBarH,
    safeMargin,
    lanternWireY,
    trackY,
    carDisplayH,
    locoDisplayH,
    drumX: Math.round(width * 0.5),
    drumY,
    drumSize,
    hudFontSize,
    wordFontSize,
    btnMinTouch: 64,
  };
}
