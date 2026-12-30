"""Extract semantic closed-region and progressive stage metadata from the supplied art.
The original art remains unmodified; the browser performs interactive coloring.
"""
from pathlib import Path
import math, numpy as np
from scipy import ndimage as nd
from PIL import Image

root=Path(__file__).resolve().parents[1]
im=np.asarray(Image.open(root/'dist/photos/mandala-lotus-original.webp').convert('RGB'))
h,w=im.shape[:2]; cy,cx=(h-1)/2,(w-1)/2
lum=im@np.array([.299,.587,.114])
line=nd.binary_closing(lum<183,np.ones((3,3),bool))
labels,n=nd.label(~line)
areas=np.bincount(labels.ravel())
yy,xx=np.indices((h,w));rad=np.hypot(xx-cx,yy-cy)
ids=np.arange(1,n+1)
centers=nd.center_of_mass(np.ones((h,w)),labels,ids)
rmeans=nd.mean(rad,labels,ids)
rmin=nd.minimum(rad,labels,ids);rmax=nd.maximum(rad,labels,ids)
boxes=nd.find_objects(labels)
# Only actual enclosed spaces. Exterior and huge unprinted interior are left as paper.
outside=int(labels[8,8]);biggest={outside}
for i in ids:
 if areas[i]>30000:biggest.add(i)
candidates={int(i) for i in ids if areas[i]>=5 and i not in biggest and rmeans[i-1]<470}
def props(i):
 y,x=centers[i-1];return x-cx,y-cy,rmeans[i-1],areas[i],math.atan2(y-cy,x-cx)
P={i:props(i) for i in candidates}
# Four quadrants are matched on the actual art; use nearby companions, not synthetic shapes.
def match(i,angle,available):
 x,y,r,a,_=P[i];tx=x*math.cos(angle)-y*math.sin(angle);ty=x*math.sin(angle)+y*math.cos(angle)
 limit=3.9+r*.0105
 best=None;cost=1e9
 for j in available:
  jx,jy,jr,ja,_=P[j]
  d=(jx-tx)**2+(jy-ty)**2
  if d>limit*limit:continue
  ar=abs(math.log((ja+1)/(a+1)))
  if ar>1.48:continue
  score=d+ar*ar*4
  if score<cost:cost=score;best=j
 return best
groups=[];avail=set(candidates)
for i in sorted(candidates,key=lambda i:(-P[i][3],P[i][2],i)):
 if i not in avail:continue
 avail.remove(i);g=[i]
 for k in (2,1,3):
  j=match(i,k*math.pi/2,avail)
  if j is not None:avail.remove(j);g.append(j)
 groups.append(g)
def gr(g):return sum(P[i][2]*P[i][3] for i in g)/sum(P[i][3] for i in g)
def ga(g):return sum(P[i][3] for i in g)
def phi(g):
 # Stable angle within one of four lobes; avoid adjacent group pile-ups.
 return min((P[i][4]%(math.pi/2)) for i in g)
groups.sort(key=lambda g:(gr(g),phi(g),-ga(g)))
# One first stage is the small lotus center; subsequent steps follow real cells.
center=[];rest=[]
for g in groups:
 if gr(g)<27:center+=g
 else:rest.append(g)
if not center:center=rest.pop(0)
groups=[center]+rest
print('candidates',len(candidates),'matched groups',len(groups),'first area',ga(center))
# All stages are nonempty. Merge only neighboring radial groups; balance area and
# leave substantial shapes intact where there are enough groups.
batches=[groups[0]]
rest=groups[1:]
if len(rest)<364:
 # split larger groups into opposite-pair/subgroups when needed, never make empty steps.
 while len(rest)<364:
  possible=[(len(g),ga(g),j) for j,g in enumerate(rest) if len(g)>1]
  if not possible:raise RuntimeError('Not enough real cells')
  _,_,j=max(possible);g=rest[j];rest[j:j+1]=[g[:len(g)//2],g[len(g)//2:]]
# Merge small neighboring radial groups first, so every entry adds a
# clearly visible amount of color while the largest original cells stay intact.
while len(rest)>364:
 j=min(range(len(rest)),key=lambda j:ga(rest[j]))
 neighbors=[k for k in (j-1,j+1) if 0<=k<len(rest)]
 k=min(neighbors,key=lambda k:ga(rest[k]))
 j=min(j,k)
 rest[j:j+2]=[rest[j]+rest[j+1]]
batches.extend(rest)
assert len(batches)==365 and all(batches)
assert sorted(i for b in batches for i in b)==sorted(candidates)
# Palette: soft jewel-toned ink on the warm original paper. The center is
# amber/gold, lotus petals rose/plum, vines jade, medallions teal and plum,
# geometric band ochre and the outer arches rose/teal.
palette=[
 '#f3d28b','#d9a653','#c28c4c','#f8de99', # gold 0-3
 '#df9b9b','#f2b9ab','#c97889','#a55576', # rose 4-7
 '#bd9bc6','#d8b6d5','#9772b1','#785c94', # plum 8-11
 '#86bfaf','#b4dcca','#569d91','#367b78', # jade 12-15
 '#70abb5','#abd2d0','#4d92a0','#386980', # blue 16-19
 '#eed1ad','#f3e3c5','#d8c0a0','#e6b973', # neutral 20-23
 '#b87971','#cc98aa','#9bb9a6','#9c8360', # muted other 24-27
 '#e5b6bf','#edc7cc','#c8abc5','#cddcbb' # delicate 28-31
]
def color(i):
 x,y,r,a,th=P[i]
 # sixteen radial divisions in the actual motif; nearest ray in each wedge
 ang=abs(((th+math.pi/16)%(math.pi/8))-math.pi/16)
 ray=ang/(math.pi/16)
 # color tied to real motif radii and shapes rather than date or random.
 if r<30:return 0 if a>15 else 2
 if r<58:return (4 if a>60 else 0) if r<44 else (6 if a>30 else 1)
 if r<90:return [5,6,28,1][int((r-58)/8)%4] if a>12 else 0
 if r<124:return (8 if a>140 else 9) if r<109 else (7 if a>80 else 23)
 if r<160:return (12 if a>120 else 13) if r<144 else (16 if a>100 else 0)
 if r<205:return (8 if a>200 else 5) if r<179 else (28 if a>100 else 1)
 if r<340:
  # Teardrop medallions on the axes; intertwined leaves on neighboring rays.
  if ray<.31 and r>248:
   return (14 if a>120 else 1 if a<25 else 17) if r<306 else (7 if a>180 else 5 if a>40 else 2)
  return 14 if a>115 else 12 if a>36 else 0 if a<14 else 26
 if r<368:
  # Woven diamond border; long continuous bands receive light antique gold.
  if a>3500:return 21
  return [1,3,13,23][int((r-340)/4)%4] if a>15 else 2
 if r<417:
  return (12 if a>900 else 13 if a>300 else 5 if a>70 else 1) if ray<.54 else (28 if a>500 else 4 if a>75 else 23)
 if r<447:return 8 if a>300 else 5 if a>75 else 0
 return 1 if a>40 else 3
# Use one representative hue for matched rotating partner cells; when the
# natural drawing differs, use the dominant hue of the matched group.
lookup=np.zeros(n+1,dtype=np.uint16);pal_by_label={}
for g in groups:
 hue=color(max(g,key=lambda i:areas[i]))
 for i in g:pal_by_label[i]=hue
for stage,group in enumerate(batches,1):
 for i in group:lookup[i]=(stage<<6)|pal_by_label.get(i,color(i))
mask=lookup[labels]
# Extend a tiny distance into anti-aliased contour edges, never outside the
# drawn element. The browser keeps the dark stroke of the original above ink.
dist,nearest=nd.distance_transform_edt(mask==0,return_indices=True)
edge=(mask==0)&(dist<=1.45)&(lum<237)
mask[edge]=mask[nearest[0][edge],nearest[1][edge]]
# Run-length packed uint16 tuples of value+length. Exact source is unmodified.
v=mask.ravel();breaks=np.flatnonzero(v[1:]!=v[:-1])+1;ends=np.r_[breaks,len(v)];starts=np.r_[0,breaks]
runs=[]
for a,b in zip(starts,ends):
 q=int(v[a]);left=int(b-a)
 while left:
  k=min(left,65535);runs.extend([q,k]);left-=k
out=np.array([w,h,*runs],dtype='<u2')
out.tofile(root/'dist/photos/mandala-lotus-sections.bin')
(root/'dist/mandala-palette.js').write_text('const mandalaInkPalette='+str(palette).replace("'",'"')+';\n')
print('stages',len(batches),'min pixels',min(sum(areas[i] for i in b) for b in batches),'max',max(sum(areas[i] for i in b) for b in batches),'map bytes',out.nbytes)
print('covered',np.count_nonzero(mask),'steps sample',[(k,int(sum(areas[i] for b in batches[:k] for i in b))) for k in (1,30,90,180,365)])
