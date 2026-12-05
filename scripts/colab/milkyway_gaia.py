# 🌌 The real Milky Way for Sky Lantern Night (Dec 2026), made from ESA's Gaia DR3 star survey (credit: ESA/Gaia/DPAC).
# In Colab:  !wget -q -O milkyway_gaia.py https://raw.githubusercontent.com/renjithadhvaith/tsukubaenglish/main/scripts/colab/milkyway_gaia.py
#            %run -i milkyway_gaia.py
# A 2% random sample of the 1.8 billion Gaia stars (fainter than G = 10, so the bright stars the app draws itself are left out)
# is added up per HEALPix cell (level 7, ~0.46°): total light and colour (BP/RP). Where dust blocks the light the map stays dark,
# so the Great Rift and the dark lanes come from the data. Output: an equirectangular sky map (RA 0→360 left to right, Dec +90 at the
# top), 2048×1024 WebP, black = empty sky, ready to drop into public/sky/milkyway.webp.
import subprocess, sys, time
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "astroquery", "healpy", "scipy", "pillow"], check=True)
import numpy as np, healpy as hp
from scipy.ndimage import gaussian_filter
from PIL import Image
from astroquery.gaia import Gaia

LEVEL, SAMPLE = 7, 36_000_000           # healpix order 7 (nside 128); random_index < 36M ≈ 2% of the catalogue
# The archive answers at most 50,000 rows, and level 7 has 196,608 cells: ask for the sky in 4 quarters of 49,152 cells.
# A Gaia source_id holds its level-12 HEALPix cell × 2^35, so a level-7 cell c covers source_id [c·2^45, (c+1)·2^45).
STEP = 49_152 * 2 ** 45
parts = []
t0 = time.time()
for q in range(4):
    Q = f"""SELECT GAIA_HEALPIX_INDEX({LEVEL}, source_id) AS hpx, COUNT(*) AS n,
  SUM(phot_g_mean_flux) AS g, SUM(phot_bp_mean_flux) AS bp, SUM(phot_rp_mean_flux) AS rp
FROM gaiadr3.gaia_source WHERE source_id >= {q * STEP} AND source_id < {(q + 1) * STEP}
  AND random_index < {SAMPLE} AND phot_g_mean_mag > 10 GROUP BY hpx"""
    print(f"asking the Gaia archive, quarter {q + 1} of 4…")
    parts.append(Gaia.launch_job_async(Q).get_results())
from astropy.table import vstack
T = vstack(parts)
assert len(T) > 150_000, f"only {len(T)} sky cells came back"
print(f"✅ {len(T)} sky cells from {int(np.sum(T['n'])):,} stars in {time.time() - t0:.0f} s")
nside = 2 ** LEVEL; npix = hp.nside2npix(nside)
g = np.zeros(npix); bp = np.zeros(npix); rp = np.zeros(npix)
idx = np.asarray(T["hpx"], int)
g[idx] = np.nan_to_num(np.asarray(T["g"], float)); bp[idx] = np.nan_to_num(np.asarray(T["bp"], float)); rp[idx] = np.nan_to_num(np.asarray(T["rp"], float))

W, H = 2048, 1024                         # equirectangular map: x = RA, y = Dec (+90 at the top)
ra = (np.arange(W) + 0.5) / W * 360.0; dec = 90.0 - (np.arange(H) + 0.5) / H * 180.0
RA, DEC = np.meshgrid(ra, dec)
pix = hp.ang2pix(nside, np.radians(90.0 - DEC), np.radians(RA), nest=True)   # Gaia source_id healpix is NESTED
G, B, R = g[pix], bp[pix], rp[pix]
cap = np.percentile(G[G > 0], 99.8); G = np.minimum(G, cap)                    # a few bright clusters must not dominate
sig = 2.2                                                                         # smooth the sampling grain (~0.4°)
Gs, Bs, Rs = gaussian_filter(G, sig, mode="wrap"), gaussian_filter(B, sig, mode="wrap"), gaussian_filter(R, sig, mode="wrap")
lo, hi = np.percentile(Gs, 35), np.percentile(Gs, 99.6)
v = np.arcsinh(np.clip(Gs - lo, 0, None) / ((hi - lo) * 0.06)) / np.arcsinh(1 / 0.06)   # soft stretch: faint glow and bright core
v = np.clip(v, 0, 1) ** 1.15
col = np.log10(np.clip(Rs, 1, None) / np.clip(Bs, 1, None))                    # redder (bulge, dust-reddened) or bluer (arms)
c0, c1 = np.percentile(col, 10), np.percentile(col, 90); t = np.clip((col - c0) / (c1 - c0 + 1e-9), 0, 1)[..., None]
blue, warm = np.array([196, 210, 255]) / 255, np.array([255, 226, 188]) / 255
rgb = (blue * (1 - t) + warm * t) * v[..., None]
img = Image.fromarray(np.clip(rgb * 255, 0, 255).astype(np.uint8), "RGB")
img.save("milkyway.webp", quality=82, method=6); img.resize((1024, 512)).save("milkyway_preview.png")
print("✅ milkyway.webp", W, "×", H)
try:
    from IPython.display import display; display(img.resize((1024, 512)))
except Exception:
    pass
