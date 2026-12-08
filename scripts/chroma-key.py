import sys, numpy as np
from PIL import Image, ImageFilter
def key(path, out, maxw=None, key='green', crop=True, pad=4, soft=(18,60)):
    im = Image.open(path).convert('RGB'); a = np.asarray(im).astype(np.float32)
    r,g,b = a[...,0],a[...,1],a[...,2]
    if key=='green':
        d = g - np.maximum(r,b)       # greenness
    else:  # magenta
        d = np.minimum(r,b) - g
    lo,hi = soft
    alpha = 1 - np.clip((d-lo)/(hi-lo),0,1)
    # unmix the screen colour from semi-transparent edges (mist, glow)
    bgmask = d > hi
    if bgmask.sum() > 100:
        bg = np.median(a[bgmask], axis=0)
        al = alpha[..., None]
        part = (alpha > 0.02) & (alpha < 0.98)
        fg = (a - (1 - al) * bg) / np.maximum(al, 0.08)
        a = np.where(part[..., None], np.clip(fg, 0, 255), a)
        r, g, b = a[...,0], a[...,1], a[...,2]
    # despill
    if key=='green':
        lim = np.maximum(r,b); g2 = np.where(g>lim, lim + (g-lim)*0.03, g); a[...,1]=g2
    else:
        avg=(g+np.maximum(r,b)*0)  # reduce magenta spill
        m=np.minimum(r,b); spill=np.clip(m-g,0,None); a[...,0]=r-spill*0.6; a[...,2]=b-spill*0.6
    A = Image.fromarray((alpha*255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7))
    o = Image.fromarray(np.clip(a,0,255).astype(np.uint8)).convert('RGBA'); o.putalpha(A)
    if crop:
        bb = A.point(lambda v:255 if v>40 else 0).getbbox()
        if bb: o = o.crop((max(0,bb[0]-pad),max(0,bb[1]-pad),min(o.width,bb[2]+pad),min(o.height,bb[3]+pad)))
    if maxw and o.width>maxw: o=o.resize((maxw,int(o.height*maxw/o.width)),Image.LANCZOS)
    o.save(out, quality=88, method=6) if out.endswith('.webp') else o.save(out)
    print(out, o.size)
if __name__=='__main__':
    key(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv)>3 else None, sys.argv[4] if len(sys.argv)>4 else 'green')
