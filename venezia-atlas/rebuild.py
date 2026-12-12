"""Rebuild the city geometry in an empty working directory.
Dependencies: requests, numpy, shapely>=2.1 (GEOS>=3.10), networkx, mapbox-vector-tile.
Run with Python 3.11+. The resulting dist/*.js are the two data files for the atlas.
Check the new street network and existing shared walk IDs before replacing the map.
The original OpenFreeMap snapshot may age out. To refresh it, change TILES to
requests.get("https://tiles.openfreemap.org/planet",timeout=30).json()["tiles"][0]
and use a fresh working directory. See DATA.md for credit and data licensing.
"""
from concurrent.futures import ThreadPoolExecutor
import requests, pathlib
TILES="https://tiles.openfreemap.org/planet/20261122_124456_pt/{z}/{x}/{y}.pbf"
pathlib.Path("data").mkdir(exist_ok=True)
pathlib.Path("dist").mkdir(exist_ok=True)
def get(p):
 x,y=p
 path=pathlib.Path(f'data/{x}-{y}')
 if path.exists():return
 r=requests.get(TILES.format(z=14,x=x,y=y),timeout=60)
 print(p,r.status_code,len(r.content),flush=True)
 r.raise_for_status()
 path.write_bytes(r.content)
with ThreadPoolExecutor(4) as t:list(t.map(get,[(x,y) for x in range(8751,8756) for y in range(5864,5867)]))
from math import *
import json, mapbox_vector_tile as m,glob,collections,shapely as sh,networkx as nx,gzip,base64
from shapely.geometry import shape,box,Polygon,LineString,Point
from shapely.affinity import translate
from pathlib import Path
from collections import Counter
import numpy as np
def proj(lon,lat):
 return (round(((lon+180)/360*16384-8751)*4096),round(((1-asinh(tan(radians(lat)))/pi)*8192-5864)*4096))
unit=40075016.68/16384/4096*cos(radians(45.435))
print('unit',unit)
roi=box(*proj(12.292,45.454),*proj(12.379,45.421-0.004))
B=[];L=[];W=[];T=[];P=[];N=[];C=[];G=[];POI=[]
def unpack(g):
 if g.is_empty:return
 if g.geom_type.startswith('Multi') or g.geom_type=='GeometryCollection':
  for z in g.geoms:yield from unpack(z)
 elif g.geom_type=='Polygon' or g.geom_type=='LineString':yield g
def ints(pts):return [(round(x),round(y)) for x,y in pts]
def flat(pts):return [a for p in ints(pts) for a in p]
def rings(g):return [flat(r.coords[:-1]) for r in [g.exterior,*g.interiors]]
for f in sorted(glob.glob('data/*')):
 x,y=map(int,f.split('/')[1].split('-'));x=(x-8751)*4096;y=(y-5864)*4096
 bounds=box(x,y,x+4096,y+4096).intersection(roi)
 if bounds.is_empty:continue
 d=m.decode(open(f,'rb').read(),default_options={'y_coord_down':True})
 for k in ['water','landcover','building','transportation','transportation_name','waterway','poi']:
  for e in d.get(k,{}).get('features',[]):
   p=e['properties'];cl=p.get('class');name=p.get('name','');typ=e['geometry']['type']
   if k=='poi':
    if name and cl in ['attraction','place_of_worship','theatre','museum','monument','historic','music_school','college','railway']:POI.append((name,cl,[x+e['geometry']['coordinates'][0],y+e['geometry']['coordinates'][1]]))
    continue
   if k.startswith('transportation') and cl not in ['path','bridge','pedestrian','steps','pier','minor','service','track','cycleway','footway']:continue
   g=translate(shape(e['geometry']),x,y)
   if not g.is_valid:g=sh.make_valid(g)
   if k=='water':W.append(g.intersection(bounds));continue
   for z in unpack(g):
    if z.geom_type=='Polygon':
     if k=='landcover' and cl in ['grass','wood']:G.extend(unpack(z.intersection(bounds)))
     if k=='building' and z.area>6 and bounds.intersects(z):B.extend(unpack(z.intersection(bounds)))
     if k=='transportation' and cl in ['bridge','pier']:P.extend(unpack(z.intersection(bounds)))
    elif z.geom_type=='LineString':
     for l in unpack(z.intersection(bounds)):
      if l.geom_type!='LineString' or l.length<.5:continue
      if k=='waterway' and name:C.append((name,flat(l.coords)))
      elif k=='transportation_name' and name:N.append((name,flat(l.coords)))
      elif k=='transportation' and cl not in ['pier','track'] and p.get('access') not in ['no','private']:T.append((l,int(p.get('brunnel')=='bridge')))
def polygons(arr):
 return [sh.set_precision(g,1) for g in arr if g.geom_type=='Polygon' and g.area>4]
land=sh.set_precision(roi.difference(sh.union_all(W)),1)
L=sorted([g for g in unpack(land) if g.area>65],key=lambda g:-g.area)
print(len(L),len(B),len(T),len(P),len(G),len(N),len(C),[int(u.area*unit**2) for u in L[:10]],flush=True)
def parts(arr):
 return [h for g in polygons(arr) for h in unpack(g) if h.geom_type=='Polygon' and h.area>4]
B=parts(B);G=parts(G);P=parts(P)
# Round-trip to standard WKB so GEOS uses floating precision during clipping.
B=list(sh.from_wkb(sh.to_wkb(B)))
def line(f):return LineString(np.array(f).reshape(-1,2))
# Keep Venezia and its immediate islands.
central=Polygon([(2520,5140),(5660,3670),(6260,2420),(9710,2280),(14300,3990),(14810,6900),(16220,8760),(15720,10250),(10660,10580),(4300,9560),(2380,8260)])
L=[l for l in L if central.contains(l.representative_point())]
def within(g):return central.contains(g.representative_point())
B,G,P=[[g for g in src if within(g)] for src in (B,G,P)]
N,C=[[(n,f) for n,f in src if within(line(f))] for src in (N,C)]
T=[(t,b) for t,b in T if central.contains(t)]
print('counts',*[len(src) for src in [L,B,G,P,T,N,C]])
bridges=[t for t,b in T if b]
foot=sh.STRtree([t for t,b in T])
ways=[t for t,b in T]
for n,f in N:
 l=line(f)
 if 'Piazzale Roma' in n:continue
 p=l.interpolate(.5,normalized=True)
 if foot.geometries[foot.nearest(p)].distance(p)>1.5:ways.append(l)
def makegraph(ways):
 g=nx.Graph()
 for t in unpack(sh.union_all(ways,grid_size=1)):
  v=ints(t.coords)
  for a,b in zip(v,v[1:]):
   if a!=b:g.add_edge(a,b)
 return g
g=makegraph(ways)
def components(g):
 c=sorted(nx.connected_components(g),key=len,reverse=True)
 print('network',len(g),len(g.edges),list(map(len,c[:12])))
 return c
c=components(g)
# Connect vertices touching an adjacent line within one metre.
edges=[LineString((a,b)) for a,b in g.edges]
tree=sh.STRtree(edges)
for a in list(g.nodes):
 if g.degree(a)>1:continue
 p=Point(a)
 for j in tree.query(p,predicate="dwithin",distance=2.35):
  l=edges[j];u,v=ints(l.coords)
  if a in (u,v):continue
  pt=ints(l.interpolate(l.project(p)).coords)[0]
  for a1,b1 in [(a,pt),(pt,u),(pt,v)]:
   if a1!=b1:g.add_edge(a1,b1)
c=components(g)
# Split long edges for selecting a starting point anywhere on a route.
for a,b in list(g.edges):
 d=dist(a,b)
 if d>29:
  g.remove_edge(a,b)
  pts=ints(np.linspace(a,b,ceil(d/29)+1))
  nx.add_path(g,pts)
c=components(g)
V=[];E=[];I={}
for j,cc in enumerate(c):
 if len(cc)<8:continue
 for v in sorted(cc):I[v]=len(V);V.append([*v,j])
for a,b in g.edges:
 if a in I:E.append([I[a],I[b]])
def mesh(arr):
 out=[]
 for g in arr:
  for tri in sh.get_parts(sh.constrained_delaunay_triangles(g)):out.append(flat(tri.exterior.coords[:-1]))
 return out
# Keep a clear corridor for the camera where Venetian lanes go under a building.
cuts=sh.STRtree([LineString((V[i][:2],V[j][:2])) for i,j in E])
walkbuild=[]
for b in unpack(sh.union_all([b for b in B if b.area>85],grid_size=1)):
 if b.geom_type!='Polygon':continue
 ids=cuts.query(b,predicate='dwithin',distance=2.3)
 if len(ids):
  b=b.difference(sh.union_all(sh.buffer(cuts.geometries[ids],2.35,quad_segs=1,cap_style='square')))
 for outer in unpack(sh.set_precision(b,1)):
  if outer.geom_type=='Polygon' and outer.area>6:walkbuild.extend(rings(outer))
ground=mesh(L+P)
print(len(V),len(E),len(ground),len(walkbuild))
def save(name,data):
 s=json.dumps(data,ensure_ascii=False,separators=(',',':')).encode()
 payload=base64.b64encode(gzip.compress(s,9,mtime=0)).decode()
 print(name,len(s),len(payload))
 Path('dist/'+name+'.js').write_text('window.'+name+'="'+payload+'";')
save('venice',dict(isles=list(map(rings,L)),green=list(map(rings,G)),bridges=list(map(rings,P)),buildings=list(map(rings,B)),nodes=V,edges=E,streets=N,canals=C,sites=[(n,typ,x,y) for n,typ,(x,y) in POI if central.contains(Point(x,y))]))
save('blocks',dict(walls=walkbuild,floor=ground))
