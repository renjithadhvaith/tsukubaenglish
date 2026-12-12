import numpy as np, cv2
from PIL import Image
src='/mnt/user-data/uploads/Downloads/Edit_only_Tsunagi_(the_blue_185d8231.jpg'
im=np.asarray(Image.open(src).convert('RGB')).copy(); H,W=im.shape[:2]
x0,y0,x1,y1=490,440,600,550
roi=im[y0:y1,x0:x1]; hsv=cv2.cvtColor(roi,cv2.COLOR_RGB2HSV)
m=((hsv[...,0]>=8)&(hsv[...,0]<=40)&(hsv[...,1]<120)&(hsv[...,2]>120)).astype(np.uint8)*255
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))
n,lab,st,cen=cv2.connectedComponentsWithStats(m); i=1+np.argmax(st[1:,4])
cs,_=cv2.findContours((lab==i).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
(cx,cy),(a,b),ang=cv2.fitEllipse(max(cs,key=len)); cx+=x0; cy+=y0; print(cx,cy,a,b,ang)
emb=np.asarray(Image.open('/home/claude/tsukubaenglish/scripts/colab/tsunagi_emblem.png').convert('RGBA')).astype(np.float32)
eh,ew=emb.shape[:2]
# keep the emblem upright: use axis-aligned size of the ellipse
t=np.deg2rad(ang); bw=np.sqrt((a/2*np.cos(t))**2+(b/2*np.sin(t))**2)*2; bh=np.sqrt((a/2*np.sin(t))**2+(b/2*np.cos(t))**2)*2
sx,sy=bw/(ew-10)*1.03,bh/(eh-10)*1.03
M=np.float32([[sx,0,cx-ew/2*sx],[0,sy,cy-eh/2*sy]])
w=cv2.warpAffine(emb,M,(W,H),flags=cv2.INTER_AREA)
al=w[...,3:]/255.
g=cv2.GaussianBlur(cv2.cvtColor(im,cv2.COLOR_RGB2GRAY).astype(np.float32),(0,0),6)
ring=al[...,0]>.5; lm=np.clip(g/g[ring].mean(),.75,1.15)
rgb=np.clip(w[...,:3]*lm[...,None],0,255)
out=(im*(1-al)+rgb*al).astype(np.uint8)
Image.fromarray(out).resize((1280,int(1280*H/W)),Image.LANCZOS).save('/tmp/title.webp',quality=86)
c=out[int(cy-90):int(cy+90),int(cx-90):int(cx+90)]; Image.fromarray(c).resize((360,360)).save('/tmp/badge_check.png')
