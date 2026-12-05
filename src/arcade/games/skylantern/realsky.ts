/* 🌙 Tonight's real sky over Tsukuba (6 Dec 2026). Where the stars and the Moon are at 8 pm tonight, and the Moon's phase.
   Low-precision formulas (about 1°, plenty for a picture): sidereal time from the J2000 epoch, the Sun and Moon after
   Paul Schlyter's "How to compute planetary positions" (with the main lunar perturbations). */

const RAD = Math.PI / 180;
const sin = (d: number) => Math.sin(d * RAD), cos = (d: number) => Math.cos(d * RAD);
const norm = (d: number) => ((d % 360) + 360) % 360;
/** Tsukuba city, looking north toward Mt. Tsukuba */
export const TSUKUBA = { lat: 36.08, lon: 140.11 };

export const julian = (date: Date) => date.getTime() / 86400000 + 2440587.5;

/** 8 pm Japan time on the day of `now` (Japan has no daylight saving) */
export function tonight(now: Date = new Date()): Date {
  const jst = new Date(now.getTime() + 9 * 3600000);
  return new Date(Date.UTC(jst.getUTCFullYear(), jst.getUTCMonth(), jst.getUTCDate(), 20 - 9, 0, 0));
}

/** local sidereal time in degrees */
export function lst(date: Date, lon = TSUKUBA.lon): number {
  return norm(280.46061837 + 360.98564736629 * (julian(date) - 2451545) + lon);
}

/** altitude and azimuth (degrees; azimuth from north, eastward) of a sky position */
export function altAz(ra: number, dec: number, lstDeg: number, lat = TSUKUBA.lat): [number, number] {
  const H = lstDeg - ra;
  const alt = Math.asin(sin(lat) * sin(dec) + cos(lat) * cos(dec) * cos(H)) / RAD;
  const az = Math.atan2(-sin(H) * cos(dec), cos(lat) * sin(dec) - sin(lat) * cos(dec) * cos(H)) / RAD;
  return [alt, norm(az)];
}

const eclToEq = (lon: number, lat: number, ecl: number): [number, number] => {
  const x = cos(lon) * cos(lat), y = sin(lon) * cos(lat), z = sin(lat);
  const ye = y * cos(ecl) - z * sin(ecl), ze = y * sin(ecl) + z * cos(ecl);
  return [norm(Math.atan2(ye, x) / RAD), Math.atan2(ze, Math.hypot(x, ye)) / RAD];
};

/** the Sun and the Moon: positions, the Moon's lit fraction and whether it is waxing */
export function sunMoon(date: Date) {
  const d = julian(date) - 2451543.5, ecl = 23.4393 - 3.563e-7 * d;
  // the Sun
  const ws = 282.9404 + 4.70935e-5 * d, es = 0.016709 - 1.151e-9 * d, Ms = norm(356.047 + 0.9856002585 * d);
  const Es = Ms + (es / RAD) * sin(Ms) * (1 + es * cos(Ms));
  const sunLon = norm(Math.atan2(Math.sqrt(1 - es * es) * sin(Es), cos(Es) - es) / RAD + ws);
  // the Moon
  const N = norm(125.1228 - 0.0529538083 * d), i = 5.1454, w = norm(318.0634 + 0.1643573223 * d), e = 0.0549, M = norm(115.3654 + 13.0649929509 * d);
  let E = M + (e / RAD) * sin(M) * (1 + e * cos(M));
  for (let k = 0; k < 5; k++) E = E - (E - (e / RAD) * sin(E) - M) / (1 - e * cos(E));
  const xv = cos(E) - e, yv = Math.sqrt(1 - e * e) * sin(E), v = Math.atan2(yv, xv) / RAD, r = Math.hypot(xv, yv);
  const xh = r * (cos(N) * cos(v + w) - sin(N) * sin(v + w) * cos(i)), yh = r * (sin(N) * cos(v + w) + cos(N) * sin(v + w) * cos(i)), zh = r * sin(v + w) * sin(i);
  let mLon = norm(Math.atan2(yh, xh) / RAD), mLat = Math.atan2(zh, Math.hypot(xh, yh)) / RAD;
  const Lm = N + w + M, Ls = Ms + ws, D = Lm - Ls, F = Lm - N;
  mLon += -1.274 * sin(M - 2 * D) + 0.658 * sin(2 * D) - 0.186 * sin(Ms) - 0.059 * sin(2 * M - 2 * D) - 0.057 * sin(M - 2 * D + Ms)
    + 0.053 * sin(M + 2 * D) + 0.046 * sin(2 * D - Ms) + 0.041 * sin(M - Ms) - 0.035 * sin(D) - 0.031 * sin(M + Ms) - 0.015 * sin(2 * F - 2 * D) + 0.011 * sin(M - 4 * D);
  mLat += -0.173 * sin(F - 2 * D) - 0.055 * sin(M - F - 2 * D) - 0.046 * sin(M + F - 2 * D) + 0.033 * sin(F + 2 * D) + 0.017 * sin(2 * M + F);
  mLon = norm(mLon);
  const elong = Math.acos(cos(mLat) * cos(mLon - sunLon)) / RAD;     // 0 = new moon, 180 = full moon
  const [sunRa, sunDec] = eclToEq(sunLon, 0, ecl), [moonRa, moonDec] = eclToEq(mLon, mLat, ecl);
  return { sunRa, sunDec, moonRa, moonDec, lit: (1 - cos(elong)) / 2, waxing: norm(mLon - sunLon) < 180, elong };
}

/** everything the sky needs for 8 pm tonight */
export function skyTonight(now: Date = new Date()) {
  const when = tonight(now), L = lst(when), sm = sunMoon(when);
  return { when, lst: L, ...sm, moonAltAz: altAz(sm.moonRa, sm.moonDec, L), sunAltAz: altAz(sm.sunRa, sm.sunDec, L) };
}

/** the reverse of altAz: which sky position (RA, Dec in degrees) is at this altitude and azimuth */
export function raDec(alt: number, az: number, lstDeg: number, lat = TSUKUBA.lat): [number, number] {
  const dec = Math.asin(sin(lat) * sin(alt) + cos(lat) * cos(alt) * cos(az)) / RAD;
  const H = Math.atan2(-sin(az) * cos(alt), cos(lat) * sin(alt) - sin(lat) * cos(alt) * cos(az)) / RAD;
  return [norm(lstDeg - H), dec];
}
