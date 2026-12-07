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
 * Computes responsive 16:10-friendly landscape layout metrics so that:
 * - Top HUD bar stays compact and never clips on narrow/short screens
 * - Train cars always fit cleanly in the middle band
 * - The huge Taiko drum sits below the track and NEVER covers the train even on 360px-tall phones
 */
export function computeLayout(width: number, height: number): LayoutMetrics {
  const isShortScreen = height < 460;
  const topBarH = Math.round(clamp(height * 0.115, 48, 66));
  const safeMargin = Math.round(clamp(width * 0.018, 12, 24));
  const lanternWireY = Math.round(topBarH + clamp(height * 0.025, 6, 20));

  // Track sits cleanly at ~63% height; drum sits centered at ~83.5% height
  const trackY = Math.round(height * 0.635);
  const drumY = Math.round(height * 0.838);
  const maxDrumByTrackGap = Math.max(88, (drumY - trackY - 6) * 2);
  const drumSize = Math.round(
    Math.min(clamp(height * 0.285, 100, 206), maxDrumByTrackGap)
  );

  // Train car height fits comfortably between lanterns and track
  const carDisplayH = Math.round(clamp(height * 0.3, 94, 204));
  const locoDisplayH = Math.round(carDisplayH * 1.12);

  const hudFontSize = Math.round(clamp(height * 0.032, 14, 21));
  const wordFontSize = Math.round(clamp(carDisplayH * 0.22, 18, 36));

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
