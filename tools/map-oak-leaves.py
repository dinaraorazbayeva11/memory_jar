"""Find candidate attachment points on the exact supplied photograph.
Only metadata is emitted: original photograph is not modified."""
from PIL import Image
import numpy as np
from scipy.ndimage import gaussian_filter, distance_transform_edt, sobel
from scipy.spatial import cKDTree
from matplotlib.path import Path as Poly
import json
from pathlib import Path
p=Path(__file__).resolve().parents[1]
im=np.array(Image.open(p/'dist/photos/bare-oak-original.webp').convert('RGB'),dtype=float)
h,w=im.shape[:2];l=im@np.array([.299,.587,.114]);smooth=gaussian_filter(l,4)
Y,X=np.indices((h,w))
# Outline follows this particular tree, not a generic circle. Avoid the trunk and background hills.
poly=Poly([(100,390),(140,300),(190,240),(275,210),(310,144),(408,96),(505,48),(655,43),(790,70),(905,101),(971,160),(994,219),(1060,220),(1126,275),(1160,365),(1115,460),(1134,523),(1070,564),(970,577),(878,555),(800,520),(727,492),(678,477),(625,450),(576,491),(468,540),(387,536),(321,565),(234,592),(149,566),(130,519),(126,466)])
inside=poly.contains_points(np.c_[X.ravel(),Y.ravel()]).reshape(h,w)
# brown, narrow, contrast-bearing branches. The broad trunk is excluded.
branch=(l<135)&(smooth-l>14)&(im[:,:,0]>=im[:,:,2]*.92)&inside
thick=distance_transform_edt(branch);twig=branch&(thick<=3.2)
twig &= ~((X>545)&(X<700)&(Y>320))
# Avoid lower hills where foliage could be falsely detected. True tree branches
# are narrow and have a strong local dark ridge against the sky.
twig &= ((Y<470) | (smooth-l>31))
y,x=np.where(twig);xy=np.c_[x,y].astype(float)
# Uniformly sample real twig points, with a deterministic spread from a central
# lateral branch. Subsequent sites spread across the entire existing crown.
rng=np.random.default_rng(2027);ix=rng.choice(len(xy),min(16000,len(xy)),replace=False);xy=xy[ix]
# First small branch high enough to be visible, then distributed around the crown.
start=np.argmin(np.sum((xy-[478,246])**2,axis=1));chosen=[];d=np.ones(len(xy))*1e10
for j in range(365):
 k=start if j==0 else int(np.argmax(d));pt=xy[k];chosen.append(pt);d=np.minimum(d,np.sum((xy-pt)**2,axis=1));d[k]=-1
# Estimate orientation from local twig pixels: leaf axes may turn to either
# side of the branch, while petiole stays attached to its exact ground point.
out=[]
for j,(x,y) in enumerate(chosen):
 qx,qy=int(x),int(y);y0=max(0,qy-8);y1=min(h,qy+9);x0=max(0,qx-8);x1=min(w,qx+9)
 ry,rx=np.where(branch[y0:y1,x0:x1]);coords=np.c_[rx+x0-qx,ry+y0-qy];
 if len(coords)>4:
  _,v=np.linalg.eigh(coords.T@coords);vx,vy=v[:,1];angle=np.arctan2(vy,vx)
 else:angle=rng.uniform(-np.pi,np.pi)
 # angle of leaf axis towards outer twigs; some face towards camera for variety
 side=1 if rng.random()>.5 else -1;leafdir=angle+side*rng.uniform(.55,1.45)
 rad=leafdir+np.pi/2
 out.append([round(x*900/w,2),round(y*540/h,2),round(float(rad),3),round(float(rng.uniform(.83,1.22)),3)])
(p/'dist/oak-points.js').write_text('const oakTwigPoints='+json.dumps(out,separators=(',',':'))+';\n')
print('candidates',len(xy),'chosen',len(out),'bounds',np.min(chosen,axis=0),np.max(chosen,axis=0))
