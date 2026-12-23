'use strict';
const Visuals=(()=>{
let W,H,C,cam,g,small,mirror,clock;
const sky=new Image();sky.src='valley.webp';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let seed=3944;
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const TAU=2*Math.PI, sin=Math.sin, cos=Math.cos;
function rect(x,y,w,h,col){C.fillStyle=col;C.fillRect(x,y,w,h)}
function poly(col,...pts){C.beginPath();C.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)C.lineTo(pts[i],pts[i+1]);C.closePath();C.fillStyle=col;C.fill()}
function line(c,l,...pts){C.beginPath();C.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)C.lineTo(pts[i],pts[i+1]);C.lineWidth=l;C.strokeStyle=c;C.stroke()}
function oval(x,y,w,h,c,rot=0){C.beginPath();C.ellipse(x,y,Math.abs(w),Math.abs(h),rot,0,TAU);C.fillStyle=c;C.fill()}
function box(x,y,w,h,r,c,stroke,bw=1){C.beginPath();C.roundRect(x,y,w,h,r);if(c){C.fillStyle=c;C.fill()}if(stroke){C.lineWidth=bw;C.strokeStyle=stroke;C.stroke()}}
function grad(x,y,x2,y2,...cols){let a=C.createLinearGradient(x,y,x2,y2);for(let i=0;i<cols.length;i++)a.addColorStop(i/(cols.length-1),cols[i]);return a}
function glow(x,y,s,c){const a=C.createRadialGradient(x,y,0,x,y,s);a.addColorStop(0,c);a.addColorStop(1,'#fff5be00');rect(x-s,y-s,s*2,s*2,a)}
// Ink bounds account for cap-height changes when the local font loads.
const textCenters=new Map();
function signText(t,x,y,size,color,font='DM',max=1e4){
 C.textAlign='center';C.textBaseline='alphabetic';C.fillStyle=color;
 C.font='700 64px '+font+',sans-serif';
 const id=font+t;
 if(!textCenters.has(id)){
  const m=C.measureText(String(t));
  textCenters.set(id,((m.actualBoundingBoxAscent||45)-(m.actualBoundingBoxDescent||0))/128)
 }
 C.font='700 '+size+'px '+font+',sans-serif';
 C.fillText(String(t),x,y+textCenters.get(id)*size,max)
}
document.fonts?.addEventListener?.('loadingdone',()=>textCenters.clear());
function label(t,x,y,size,color,fam='Oswald',max=1e5){C.textAlign='center';C.textBaseline='middle';C.font='700 '+size+'px '+fam+',sans-serif';C.fillStyle=color;C.fillText(t,x,y,max)}
function paint(w,h,fn){let a=document.createElement('canvas');a.width=w;a.height=h;const prev=C;C=a.getContext('2d',{willReadFrequently:true});fn();C=prev;return a}
const leaves=[
 ['#583137','#8e3722','#b74518','#f68316','#ffbf36','#ffe06c'],
 ['#573238','#882f2b','#af2d21','#de3920','#fc7031','#ffae43'],
 ['#253d3a','#46552c','#6b761d','#aba323','#e7b62d','#ffe469'],
 ['#463335','#72452a','#b96413','#dd8a13','#ffc022','#ffef75'],
 ['#1c3c3b','#245040','#486c36','#6e942b','#b7bf3d','#f6d451']
];
function tree(i,snow=false){return paint(440,550,()=>{
 const l=snow?(i%2?['#233d48','#446175','#597a86','#8daab6','#d0e4ef','#f8fcff']:
  ['#293c4a','#445963','#6d899f','#aec5d5','#d7eaf8','#fff']):leaves[i%5];
 const bark=(x,y,ex,ey,w)=>{line('#433539',w,x,y,ex,ey);line('#a16c44',w*.26,x+w*.25,y,ex+w*.27,ey)};
 bark(220,549,212,287,21);bark(212,320,230,133,15);
 for(let m=0;m<23;m++){
  const v=rnd()*TAU,k=90+rnd()*83,x=220+cos(v)*k,y=208+sin(v)*k*.89;
  bark(215,380-rnd()*80,x,y,5+rnd()*6)
 }
 const cl=[];
 for(let n=0;n<105;n++){const a=rnd()*TAU,r=Math.sqrt(rnd());cl.push([220+cos(a)*r*161,206+sin(a)*r*159,28+rnd()*34])}
 cl.sort((a,b)=>b[1]-a[1]);
 cl.forEach(([x,y,s])=>{
  const j=clamp(Math.floor(1.5+(x-y)/143+1.6*rnd()),0,3);
  oval(x,y,s,s*.8,l[j]);
  for(let k=0;k<26;k++){const a=rnd()*TAU,r=rnd()*s*1.14;
   oval(x+cos(a)*r,y+sin(a)*r*.84,4+rnd()*10,4+rnd()*9,l[Math.min(5,j+(cos(a)-sin(a)+rnd()>1.02?1:0))],a)}
  for(let k=0;k<46;k++){const a=rnd()*TAU,r=rnd()*s*1.19,p=x+cos(a)*r+6,q=y+sin(a)*r*.85-4;
   poly(l[clamp(j+(cos(a)-sin(a)+rnd()>.85?2:0),0,5)],p-5,q+3,p+2,q-4,p+6,q,p,q+4)}
  // Broken planes of sunlight across each leaf cluster. This only runs
  // while painting a tree sprite, and leaves the town seed unchanged.
  const prior=seed;
  for(let n=0;n<39;n++){
   const a=rnd()*TAU,r=Math.sqrt(rnd())*s,u=cos(a),v=sin(a);
   const px=x+u*r,py=y+v*r*.82,w=1.6+rnd()*4.9,h=w*(.49+rnd()*.42);
   const light=(u-v)*r/s+rnd()-.54;
   poly(light>.58?(snow?'#ffffff70':'#ffe98756'):light<-.45?'#131d374a':'#ffebae21',
    px-w,py,px-.15*w,py-h*.85,px+w,py-.57*h,px+w*.2,py+h)
  }
  seed=prior
 });
 C.globalCompositeOperation='source-atop';
 rect(0,0,440,550,grad(75,399,347,24,'#111c3d64','#0e213117',snow?'#ebfcff37':'#ffd45929'))
})}
// Materials use an independent repeatable sequence. No frame time or
// traffic randomness goes into the surface art.
const materials=(()=>{
 let asphalt,brick,boards,leather,canopy,facades=[],glass=[],shopfronts=[];
 let seed=18503;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function grit(w,h,amount,coarse){
  const image=C.createImageData(w,h),data=image.data;
  const grain=new Float32Array(64*64);
  for(let i=0;i<grain.length;i++)grain[i]=random()-.5;
  function value(x,y){
   const i=x|0,j=y|0,u=x-i,v=y-j;
   const a=i&63,b=i+1&63,m=(j&63)*64,n=(j+1&63)*64;
   return (grain[m+a]*(1-u)+grain[m+b]*u)*(1-v)+(grain[n+a]*(1-u)+grain[n+b]*u)*v
  }
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
   const a=x/w,b=y/h;
   const r=(random()+random()-1)*amount+coarse*(value(a*64,b*64)*.75+value(a*16,b*16)+value(a*8,b*4));
   const bright=r>0;
   data[i]=bright?247:12;data[i+1]=bright?235:18;data[i+2]=bright?215:38;
   data[i+3]=Math.min(122,Math.abs(r)*(bright?.66:1.43))
  }
  C.putImageData(image,0,0)
 }
 function masonry(){
  brick=paint(504,448,()=>{
   grit(504,448,10,14);
   for(let j=0;j<32;j++){
    const y=j*14;
    rect(0,y,504,1.12,'#ffdab848');rect(0,y+1.1,504,1.1,'#411d1f20');
    for(let x=j%2?-18:0;x<504;x+=36){
     rect(x,y+1,1,13,'#fee4c94a');
     rect(x+1,y+2,35,12,['#52212b26','#ffcc6920','#50151410','#ffdaba13','#4d122710','#efa13a22'][random()*6|0])
    }
   }
   rect(0,0,504,448,grad(0,0,0,448,'#0b122f60','#28204507','#30203100','#1b203328'))
  });
  boards=paint(504,392,()=>{
   grit(504,392,5,10);
   for(let y=0;y<392;y+=14){
    rect(0,y,504,14,grad(0,y,0,y+14,'#17263734','#1827350b','#ffedc820','#fff9cd5c'));
    rect(0,y,504,1,'#25303a50')
   }
   rect(0,0,504,392,grad(0,0,0,392,'#21153270','#1b1b3300','#13183600','#20172b55'))
  });
  for(let v=0;v<3;v++)glass.push(paint(92,124,()=>{
   rect(0,0,92,124,v===1?grad(0,0,0,124,'#633924','#e5924c','#ffe6a0','#a05426'):
    grad(0,0,0,124,'#18364c','#45718a','#89b1c3','#2a5164','#172e43'));
   if(v===1){
    rect(12,8,68,108,'#ffe48969');glow(47,64,43,'#ffe4a484')
   }else{
    for(let j=0;j<17;j++){
     let x=random()*100,b=78+random()*39;
     oval(x,b,4+random()*19,6+random()*19,'#0b2e4164')
    }
    poly('#d0f3ff31',0,37,57,0,78,0,0,65);poly('#fbf9e627',70,0,81,0,0,85,0,75)
   }
   if(v!==0){
    poly('#ffefd973',0,0,20,0,12,73,17,124,0,124);
    poly('#fff6e761',92,0,74,0,82,73,74,124,92,124)
   }
   rect(0,0,92,15,'#101f36a8');rect(0,0,7,124,'#17283b99');rect(85,0,7,124,'#ffe2b64a')
  }))
 }
 function facade(kind,variant){
  const key=kind*16+variant;
  if(facades[key])return facades[key];
  return facades[key]=paint(504,kind?493:Math.round(56*(6.3+variant%3*.5)),()=>{
   const ht=C.canvas.height;
   C.drawImage(kind?brick:boards,0,0,504,ht);
   rect(0,0,504,ht,grad(0,0,504,0,'#37223636','#15274312','#fdc4761c'));
   rect(0,0,504,11,'#1220335e');rect(0,ht-28,504,28,'#29263470');
   rect(0,ht-28,504,3,'#eed5b448');
   if(!kind)for(const edge of [2,491]){
    rect(edge,0,10,ht-24,'#18293e69');rect(edge+3,0,6,ht-26,'#fff1d181')
   }
   const rim=kind?'#e9c694':homes[variant%4][2];
   for(let row=0;row<(kind?3:2);row++){
    const y=ht-56*(1+row*(kind?2.55:3.1)+1.92);
    for(let j=0;j<3;j++){
     const x=46+161*j;
     rect(x-6,y+5,93,114,'#07142f57');
     rect(x,y,84,107,rim);rect(x+3,y+4,78,99,'#263142');
     C.drawImage(glass[(variant+j+row*2)%9===6?1:(j+variant+row)%2?2:0],x+6,y+6,72,94);
     rect(x+6,y+52,72,6,'#0a21336b');rect(x+6,y+50,72,4,rim);rect(x+40,y+6,4,95,rim);
     rect(x-5,y-5,94,7,rim);rect(x-5,y-6,94,2,'#fff7d8');
     rect(x-6,y+107,96,6,'#282b38b8');rect(x-6,y+103,96,6,rim);rect(x-6,y+103,96,2,'#fff6d8');
     if(!kind&&variant%3!==1)for(let left of [x-18,x+87]){
      rect(left,y,15,102,homes[variant%4][1]);rect(left+2,y+3,11,96,'#12233552');
      for(let slat=6;slat<100;slat+=7)rect(left+2,y+slat,11,1.5,'#ffffff53')
     }
    }
   }
  })
 }
 function roadSheet(){
  return paint(1056,768,()=>{
   grit(1056,768,59,23);
   // Aggregate, old tar repairs, and small chips in the paint.
   for(let i=0;i<9500;i++){
    const x=random()*1056,y=random()*768;
    rect(x,y,.48+random()*1.8,.44+random()*1.33,i%3?'#161e325f':'#f0e8d161')
   }
   for(let i=0;i<37;i++){
    let x=random()*1056,y=20+random()*690;
    const slope=random()*8-4;
    C.beginPath();C.moveTo(x,y);
    for(let j=0;j<13;j++){
     x+=slope+random()*8-4;y+=1+random()*6;C.lineTo(x,y)
    }
    C.strokeStyle='#0a1b3044';C.lineWidth=1.45;C.stroke();
    C.strokeStyle='#0d13283d';C.lineWidth=.66;C.stroke()
   }
   for(let axis of [-5.4,-5.08,-1.94,-1.72,2.26,1.88,-1.79]){
    for(let i=0;i<180;i++){
     const x=(axis+12)*48,y=random()*768;
     rect(x-3+random()*6,y,1+random()*2,.88+random()*4.6,'#22304164')
    }
   }
   const falloff=C.createLinearGradient(0,0,1056,0);
   for(const [stop,opacity] of [[0,0],[.17,.25],[.278,.45],[.304,1],[.649,1],[.69,.4],[.78,.27],[1,0]])
    falloff.addColorStop(stop,'rgba(0,0,0,'+opacity+')');
   C.globalCompositeOperation='destination-in';rect(0,0,1056,768,falloff)
  })
 }
 function prepare(){
  if(asphalt)return;
  asphalt=roadSheet();
  masonry();
  leather=paint(160,160,()=>grit(160,160,27,3));
  canopy=paint(384,244,()=>{
   // Connected limbs and gaps of sunlight instead of a dense oval.
   C.lineCap='round';const ink='#162941';
   for(let j=0;j<11;j++){
    const angle=j*TAU/11+.14,rx=118+random()*23,ry=70+random()*12;
    const x=192+rx*cos(angle),y=122+ry*sin(angle);
    line(ink,4,192,122,(x+192)*.5+random()*21-10,(y+122)*.5,x,y);
    for(let k=0;k<6;k++){
     const a=x+(random()-.5)*42,b=y+(random()-.5)*29;
     line(ink,2,x,y,a,b)
    }
   }
   for(let i=0;i<98;i++){
    const a=random()*TAU,r=Math.sqrt(random());
    const x=192+146*cos(a)*r,y=122+83*sin(a)*r;
    oval(x,y,9+random()*15,6+random()*9,ink,a);
    for(let j=0;j<22;j++)oval(x+random()*58-29,y+random()*40-20,2+random()*6,1+random()*3,ink,random()*3)
   }
   C.globalCompositeOperation='destination-out';
   for(let i=0;i<710;i++){
    const a=random()*TAU,s=Math.sqrt(random());
    oval(192+170*cos(a)*s,122+108*sin(a)*s,1+random()*6,1+random()*3,'#000b',a)
   }
  })
 }
 // Perspective strips sample the same road coordinates at every speed.
 // A car stopped at a red light always sees the same patch of asphalt.
 function groundTexture(z,cy,f,eye,edge,centre,day,pixelRatio){
  const depth=f*eye,detail=pixelRatio>.81;
  const farEdge=detail?48:31;
  let y=Math.ceil((cy+depth/farEdge)*pixelRatio),end=Math.ceil(edge*pixelRatio);
  const alpha=C.globalAlpha;
  while(y<end){
   const next=Math.min(end,y+Math.max(detail?3:5,Math.round((y-cy*pixelRatio)*(detail?.045:.083))));
   const top=y/pixelRatio,bottom=next/pixelRatio,mid=(top+bottom)*.5;
   const d=depth/(mid-cy),near=depth/(bottom-cy),far=depth/(top-cy);
   const k=f/d,anchor=centre(z+d);
   const phase=((-(z+far)*48)%768+768)%768;
   const pixels=(far-near)*48,width=22*k,left=anchor-12*k;
   C.globalAlpha=alpha*(day.winter?.43:day.wet?.56:.70)*clamp((farEdge-d)/(farEdge-14));
   let height=bottom-top;
   if(phase+pixels<=768)C.drawImage(asphalt,0,phase,1056,pixels,left,top,width,height);
   else{
    const q=(768-phase)/pixels;
    C.drawImage(asphalt,0,phase,1056,768-phase,left,top,width,height*q);
    C.drawImage(asphalt,0,0,1056,pixels-768+phase,left,top+height*q,width,height*(1-q))
   }
   y=next
  }
  C.globalAlpha=alpha
 }
 function dashboardTexture(y){
  if(scale<.75)return;
  const p=C.createPattern(leather,'repeat');
  rect(0,y,W,H-y,p);
  rect(0,y,W,Math.min(12,H*.018),grad(0,y,0,y+12,'#c1e0ff45','#101c2d54','#07132000'))
 }
 // Sample the tree's footprint in road coordinates, just like the asphalt.
 // A patch beyond the visible near edge can never fold back up the windshield.
 function leafShade(P,x,z,span,length,eyeZ,cy,f,eye,bottom,pixelRatio,opacity){
  const depth=f*(eye-.025),far=z+length*.5-eyeZ;
  if(far<=0||bottom<=cy||depth>=far*(bottom-cy))return;
  const top=cy+depth/far,near=far-length;
  const end=Math.min(bottom,near>0?cy+depth/near:bottom);
  const x0=P(x,.025,z);
  if(x0[0]<-span*x0[2]||x0[0]>W+span*x0[2])return;
  const alpha=C.globalAlpha;
  C.globalAlpha=alpha*opacity;
  const start=Math.ceil(top*pixelRatio),finish=Math.floor(end*pixelRatio);
  for(let py=start;py<finish;){
   const next=Math.min(finish,py+(pixelRatio>.8?4:6));
   const a=py/pixelRatio,b=next/pixelRatio;
   const da=depth/(a-cy),db=depth/(b-cy),mid=depth/((a+b)*.5-cy);
   const src=Math.max(0,(far-da)/length*canopy.height);
   const size=Math.min(canopy.height-src,(da-db)/length*canopy.height);
   const [cx,,k]=P(x,.025,eyeZ+mid);
   if(size>0)C.drawImage(canopy,0,src,canopy.width,size,cx-span*k*.5,a,span*k,b-a);
   py=next
  }
  C.globalAlpha=alpha
 }
 function shadowTree(x,z,h){
  const d=z-cam.z,limit=scale>.8?70:48;
  if(d<1.6||d>=limit)return;
  const [a,b,k]=proj(x,.095,z);
  if(a+k<0||a-1.21*k*h>cam.w)return;
  const centre=x-h*.54,y=z-h*.155;
  const density=ease((limit-d)/16)*((g.day?.wet||g.day?.winter) ? .115 : .24);
  const alpha=C.globalAlpha;
  if(d-h*.155>.3&&b<cam.h){
   C.globalAlpha=alpha*density*.85;
   area('#162844',proj(x-.13,.025,z),proj(x+.13,.025,z),proj(centre+.13,.025,y),proj(centre-.12,.025,y));
   C.globalAlpha=alpha;
   oval(a,b,.52*k,k*(.04+cam.eye/d*.12),'#121b2c37')
  }
  leafShade(proj,centre,y,h*1.08,h*.63,cam.z,cam.y,cam.f,cam.eye,cam.h,scale,density)
 }
 return {prepare,facade,groundTexture,dashboardTexture,shadowTree,leafShade,glass,shopfronts,get brick(){return brick}}
})();

let trees=[];
const frosted=[];
function treeArt(index){
 if(!g?.day?.winter)return trees[index];
 const id=index%4;
 if(!frosted[id]){
  const prior=seed;seed=1470+id*157;
  frosted[id]=tree(id,true);seed=prior
 }
 return frosted[id]
}
// Distant trees use a smaller, filtered copy. In particular the entire
// horizon no longer resamples 19 large transparent images every frame.
const farTrees=new WeakMap();
function drawTree(index,x,y,w,h){
 const tree=treeArt(index);
 if(h*scale>167){C.drawImage(tree,x,y,w,h);return}
 let thumb=farTrees.get(tree);
 if(!thumb){
  thumb=paint(132,165,()=>{C.imageSmoothingQuality='high';C.drawImage(tree,0,0,132,165)});
  farTrees.set(tree,thumb)
 }
 C.drawImage(thumb,x,y,w,h)
}
function makeArt(){
 if(trees.length)return;
 for(let i=0;i<8;i++)trees.push(tree(i));
 materials.prepare();
}
const curvePhase=()=>.84*(g.bus.num-51);
const turn=z=>2.4*sin(.0305*z+curvePhase())+.78*sin(.047*z+.6);
const direction=z=>.0732*cos(.0305*z+curvePhase())+.03666*cos(.047*z+.6);
const junctions=stops.slice(0,3).map(s=>s.z+46);
const inCross=z=>junctions.some(u=>z>u-2&&z<u+27);
const openSight=z=>junctions.some(u=>z>u-14&&z<u+25);
const sector=z=>z>506?'campus':z>458?'park':inCross(z)?'junction':g.bus.terrain[clamp(Math.floor((z-2)/126),0,3)];
// The second drive shares the bus camera's world and the same distance
// coordinates. Some blocks open up on the left for a four-lane exercise.
function section(z){
 const i=Math.round((z-65)/126);
 return challenges[g.layout?.[i]]
}
function widthAt(z){
 const road=section(z);if(!road?.wide)return 0;
 const d=z-65-126*Math.round((z-65)/126);
 const width=road.median==='island'||road.striped?9.46:road.median?8.58:7.1;
 return width*ease((d+56)/21)*ease((35-d)/17)
}
// Raised curbs have thickness and a shadow. Yellow hatching lies flush
// with the road. The same world coordinates carry through every camera.
function centerStrip(kind,start,end,point,forward=true,mini=false){
 const island=kind==='island',paint=kind==='paint';
 const width=island||paint?2.06:1.13;
 const high=island?.31:.89;
 const sq=(c,l,r,a,b,y=.015)=>area(c,point(l,y,a),point(r,y,a),point(r,y,b),point(l,y,b));
 const n=Math.max(1,Math.ceil((end-start)/(mini?6:2)));
 for(let i=0;i<n;i++){
  const a=start+(end-start)*(forward?n-1-i:i)/n,b=a+(end-start)/n+.018;
  if(paint){
   sq('#565e67',0,width,a,b);
   for(const x of [.075,width-.175])sq('#ffce31',x,x+.115,a,b);
   continue
  }
  sq('#151e325a',-.32,width+.14,a,b);
  sq('#ffcf43',-.21,-.083,a,b);sq('#ffcf43',width+.09,width+.215,a,b);
  area(island?'#9b825b':'#727883',point(0,0,a),point(0,high,a),point(0,high,b),point(0,0,b));
  sq('#e9dfc8',0,width,a,b,high);
  if(island){
   area('#fdc43d',point(0,.09,a),point(0,high,a),point(0,high,b),point(0,.09,b));
   sq('#598047',.16,width-.16,a,b,high+.014);
   sq('#82a953',.34,width-.18,a,b,high+.019)
  }else{
   area('#9ba0a3',point(0,.21,a),point(.13,high,a),point(.13,high,b),point(0,.21,b));
   sq('#fff3cd',0,.12,a,b,high+.02)
  }
 }
 if(mini)return;
 for(let z=Math.floor((end-.05)/(paint?2.27:6.25))*(paint?2.27:6.25);z>start;z-=paint?2.27:6.25){
  if(paint){
   if(z-1.3>start)area('#ffcf44',point(.19,.02,z),point(.19,.02,z-.23),point(width-.18,.02,z-1.26),point(width-.18,.02,z-1.03));
   continue
  }
  const [x,y,k]=point(island?.46:0,high,z);
  if(island){
   rect(x-k*.044,y-k*.72,k*.088,k*.72,'#374c56');
   box(x-k*.093,y-k*.83,k*.186,k*.31,.03*k,'#fff7d1','#343f3b',.015*k);
   rect(x-.08*k,y-.763*k,.16*k,.14*k,'#f79120')
  }else{
   line('#37424f87',.021*k,x,y,x,y+.88*k);
   box(x-.14*k,y+.074*k,.28*k,.132*k,.022*k,'#ffbf1b','#684735',k*.016)
  }
 }
}
function medians(){
 const front=cam.dir===1;
 for(let i=0;i<4;i++){
  const r=challenges[g.layout?.[i]];
  if(!r?.median&&!r?.striped)continue;
  const z=65+126*i;
  const a=Math.max(z-36,front?cam.z+.9:cam.z-108),b=Math.min(z+18,front?cam.z+108:cam.z-.9);
  if(b<=a)continue;
  centerStrip(r.median||'paint',a,b,(x,h,v)=>cameraPoint(-5.46-x,h,v),front,cam.mini)
 }
}
function proj(x,y,z){
 if(g.layout&&x<=-1.55){
  const extra=widthAt(z);
  x-=extra*(x<=-2.1?1:.5)
 }
 return cameraPoint(x,y,z)
}
function cameraPoint(x,y,z){
 const d=(z-cam.z)*cam.dir,k=cam.f/Math.max(.18,d);
 const dx=turn(z)-cam.curve-cam.slope*(z-cam.z);
 return [cam.x+(x+dx)*k,cam.y+(cam.eye-y)*k,k];
}
function area(col,...pts){
 C.beginPath();C.moveTo(pts[0][0],pts[0][1]);
 for(let i=1;i<pts.length;i++)C.lineTo(pts[i][0],pts[i][1]);
 C.closePath();C.fillStyle=col;C.fill()
}
function lane(x1,x2,z1,z2,y,c){area(c,proj(x1,y,z1),proj(x2,y,z1),proj(x2,y,z2),proj(x1,y,z2))}
// Keep the lane paint visible through the slush and reflection layers.
function roadSurface(day,a,b,low){
 if(day.winter){
  lane(-6.21,-5.19,a,b,.036,'#d5e4ed');lane(2.36,3.49,a,b,.036,'#f3faff');
  if(!low)for(const x of [-3.6,.16]){
   lane(x-1.36,x+1.36,a,b,.003,'#26374926');
   lane(x-.5,x+.5,a,b,.004,'#e0f5ff2d');
   lane(x-1.16,x-.66,a,b,.004,'#1a253b40');
   lane(x+.66,x+1.16,a,b,.004,'#1a253b40')
  }
 }
 if(day.wet&&!low){
  lane(1.62,2.16,a,b,.007,'#eefaff19');lane(-4.87,-4.44,a,b,.007,'#bdd8ed1f');
  lane(-1.57,-1.15,a,b,.004,'#fff1b011')
 }
}
// One walk per stretch of sidewalk and side of the street. Endpoints stay
// outside the boarding area and the intersections, even on a long hold.
const footpaths=stops.slice(0,4).flatMap(({z},i)=>{
 const start=i?junctions[i-1]+32:4,finish=i===3?504:junctions[i]-15;
 return [[start,z-13],[z+13,finish]].flatMap(([lo,hi])=>[
  {lo:lo+1,hi:hi-1,left:true},{lo:lo+2,hi:hi-3,left:false}
 ])
});
const arrivals=new WeakMap();
function sidewalkWalkers(){
 let seen=arrivals.get(g);
 if(!seen){seen=[];arrivals.set(g,seen)}
 const rush=g.day.rush;
 for(let n=footpaths.length-1;n>=0;n--){
  const {lo,hi,left}=footpaths[n];
  if(hi-cam.z<2.35||hi-cam.z>71)continue;
  const id=n*7+g.bus.num;
  if(seen[n]===undefined||clock<seen[n])seen[n]=clock;
  const age=clock-seen[n],speed=1.02+(id%5)*.073;
  let end=lo;
  // Keep a clear space around the child waiting for a stray ball.
  const ball=g.hazards?.find(h=>h.type==='ball'&&(h.side<0)===left&&h.z>lo-2&&h.z<hi);
  if(ball)end=ball.z+2.2;
  const length=hi-end;
  if(length<4)continue;
  const steps=age*speed+(id%3)*.67,stop=clamp((steps-length+.7)/1.4);
  // Brake to a planted stance over the last two steps. Never rewind the
  // gait, turn around or teleport back to the start of the path.
  const walked=stop?length-.7*(1-stop)**2:steps;
  const z=hi-walked,depth=z-cam.z;
  if(depth<2.3)continue;
  const pair=(rush>1||g.bus.num===52)&&id%3!==0;
  const x=left?-6.96:4.23,alpha=C.globalAlpha;
  C.globalAlpha=alpha*ease((71-depth)/14);
  student(x+(pair?.33:0),z,id%8,walked,-.09,0,1-ease(stop));
  if(pair)student(x-.33,z-.52,(id+3)%8,walked,.09,0,1-ease(stop));
  C.globalAlpha=alpha
 }
}
function commuters(){
 if(!g.day?.rush)return;
 sidewalkWalkers();
 if(!g.oncoming)return;
 // An opposite-side vehicle may continue past a physical divider. It
 // never produces a warning, flashes a plate or awards a camera bonus.
 if(g.divided&&g.red){
  const z=g.z+46-((g.clock-g.redSince)*9.1)%65;
  C.globalAlpha=ease((46-z+g.z)/9)*ease((g.clock-g.redSince)/.49);
  if((z-cam.z)*cam.dir>3)roadCar({rear:false,mode:'traffic',model:2,body:'#418aa8',d:z-g.z-2.12});C.globalAlpha=1
 }
 for(let i=g.oncoming.length-1;i>=0;i--){
  const c=g.oncoming[i];
  if(c.z-cam.z<2.34||c.z-cam.z>96)continue;
  C.globalAlpha=ease((clock-c.born)/.41);
  if(g.day.wet||g.day.winter){
   for(const x of [-4.24,-2.94]){
    const [a,b,k]=proj(x,.01,c.z-2.72);
    if(c.z-cam.z>4.1)oval(a,b,k*.136,k*.18,'#ffefbe5f')
   }
  }
  roadCar({...c,rear:false,d:c.z-g.z-2.12,mode:'traffic'});C.globalAlpha=1
 }
}
function icePatch(z){
 for(const [radius,col] of [[1.04,'#deefffd9'],[1,'#89bedc'],[.93,'#6aa5c6']]){
  const p=[];
  for(let i=0;i<25;i++){
   const a=i*TAU/25,r=radius*(1+.07*sin(7*a)+.04*cos(5*a));
   p.push(proj(.16+1.55*r*cos(a),.026,z+2.24*r*sin(a)))
  }
  area(col,...p)
 }
 for(let n=0;n<21;n++){
  const d=1.8*sin(3.96*n),x=.16+.7*cos(n*2),w=.52-.073*d*d;
  area(n%2?'#d9f8ff9e':'#93d7fdab',proj(x-w,.03,z+d),proj(x+.45*w,.03,z+d+.17),proj(x+w,.03,z+d+.13))
 }
 for(const [x,delta] of [[-.89,1.14],[.88,.58],[-.13,-.55]]){
  const [u,v,k]=proj(x,.065,z+delta);
  glow(u,v,k*.31,'#ffffffde');
  poly('white',u-k*.17,v,u-k*.025,v-k*.026,u,v-k*.22,u+k*.027,v-k*.026,u+k*.17,v,u+k*.027,v+k*.02,u,v+k*.21,u-k*.025,v+k*.022)
 }
}
function fallenLimb(x,z){
 const [u,v,k]=proj(x,.1,z);
 oval(u,v+k*.07,k*.56,k*.09,'#1d293c8f',-.1);
 C.save();C.translate(u,v);C.scale(k,k);C.lineCap='round';
 const limbs=[[-.43,.03,-.12,-.05,.39,-.33,.125],[-.2,-.03,.14,-.06,.52,-.17,.069],[-.16,-.04,-.26,-.28,-.19,-.53,.066],[.19,-.22,.16,-.39,.29,-.57,.042],[-.26,-.29,-.39,-.34,-.5,-.49,.037],[.33,-.12,.43,-.08,.57,-.1,.025]];
 for(const [a,b,c,d,e,f,w] of limbs){
  line('#392321',w,a,b,c,d,e,f);
  line('#b36c36',w*.53,a,b-w*.1,c,d-w*.1,e,f-w*.1);
  line(g.day.winter?'#e4f3fd':'#e7a05d',w*.24,a,b-w*.34,c,d-w*.34,e,f-w*.34)
 }
 oval(-.43,.03,.063,.07,'#f7c68a');oval(-.43,.03,.032,.043,'#b8783f');
 for(const [a,b] of [[.38,-.34],[.26,-.53],[-.2,-.49],[-.45,-.43],[.52,-.17]]){
  oval(a,b,.083,.034,g.day.winter?'#f9fcff':'#e0851d',-.7);
  oval(a-.062,b-.06,.066,.024,g.day.winter?'#b1cfe3':'#b7421c',.77)
 }
 C.restore()
}
function snowPile(x,z){
 const [u,v,k]=proj(x,0,z);
 C.save();C.translate(u,v);C.scale(k,k);
 oval(0,.02,.61,.115,'#16293f8a');
 line('#8d372e',.052,.11,-.1,.17,-1.13);
 for(let i=0;i<3;i++)line('#ff7335',.073,.17-i*.013,-1.13+i*.18,.164-i*.013,-1.04+i*.18);
 line('#fffed9',.058,.166,-1.04,.16,-.96);
 for(const [a,b,r] of [[.03,-.28,.44],[.28,-.13,.29],[-.26,-.14,.32],[-.08,-.11,.25],[.36,.005,.166],[-.45,.01,.106]]){
  oval(a,b,r,r*.79,grad(a,b-r*.8,a,b+r*.8,'#ffffff','#e3f0fa','#90b3d1','#6683a1'));
  oval(a-r*.12,b-r*.5,r*.56,r*.19,'#ffffffc9',-.15)
 }
 C.restore()
}
function ground(){
 const {w,h,y,dir,z}=cam,low=cam.mini,modest=scale<=.81;
 rect(0,0,w,h,'#8fd2ea');
 if(sky.naturalWidth){const bh=cam.chase?h*.334:y*1.20,bw=Math.max(w*1.26,bh*2.8);C.drawImage(sky,(w-bw)/2-cam.slope*w*.6,cam.chase?y-bh*.65:0,bw,bh)}
 const groundY=y+(cam.chase?cam.eye*cam.f/152:2);
 const day=g.day||{},snow=day.winter,wet=day.wet;
 if(snow||wet)rect(0,0,w,groundY,grad(0,0,0,groundY,snow?'#94acbfd4':'#2b465fe0',snow?'#bfd7e9b5':'#7f9aaeb8',snow?'#e7f2ff8e':'#bdc8da69'));
 rect(0,groundY,w,h-groundY,snow?grad(0,groundY,0,h,'#aac0cf','#c6ddeb','#f3fbff'):grad(0,groundY,0,h,'#a3a651','#899144','#677e3c'));
 const road=snow?grad(0,y,0,h,'#bacad8','#91a9bb','#627c90','#596d81'):wet?
  grad(0,y,0,h,'#a9c1ce','#576b82','#32445c','#243349'):grad(0,y,0,h,'#a0a0a1','#646777','#414d5c','#394755');
 for(let i=155;i>1;){
  let n=Math.max(.6,i-(low?13:modest?(i>56?14:i>20?8:3.8):i>56?11:i>20?6:3.1)),a=z+i*dir,b=z+n*dir;i=n;
  if(sector((a+b)/2)==='river'){
   lane(4.92,8.4,a,b-.08*dir,.103,'#cec8bb');
   lane(8.3,8.82,a,b-.08*dir,.11,'#89928c');
   for(const [from,to] of [[-65,-8.1],[8.71,65]]){
    if(from>0&&onPlot((a+b)/2,20))continue;
    lane(from,to,a,b-.18*dir,-.46,'#418ca5');
    lane(from,to,a,b-.12*dir,-.4,'#53a7b6');
    const p=from<0?-1:1;
    for(let j=0;j<4;j++){
     const edge=p*(12+j*4+2.2*sin(a*5+j+clock*.52));
     lane(edge,edge+p*(.82+j*.55),a,a+.13*dir,-.25,'#b7e1d9')
    }
   }
  }
  lane(-5.58,2.74,a,b-.035*dir,0,road);
  lane(-5.68,-5.43,a,b,.052,'#cac2ac');lane(2.59,2.78,a,b,.052,'#e0cdb1');
  lane(-7.67,-6.24,a,b,.11,'#cac5bc');lane(3.49,4.97,a,b,.11,'#d4d0c7');
  if(!low&&i<(modest?23:35)){
   if(!snow){
    lane(2.32,2.59,a,b,.013,'#0b17283d');lane(-5.43,-5.12,a,b,.01,'#0c172633');
    if(!modest)for(const edge of [-4.42,-2.78,-.81,.84])lane(edge-.18,edge+.18,a,b,.007,wet?'#0f1c3440':'#0d1d320e');
    lane(2.62,2.78,a,b,.063,'#fff2d751');lane(3.51,3.58,a,b,.122,'#fff0d267')
   }
   lane(4.86,4.98,a,b,.116,'#34413835');lane(3.37,3.49,a,b,.096,'#31462b39')
  }
  if(snow||wet)roadSurface(day,a,b,low);
  lane(-1.99,-1.88,a,b,.009,'#ffd249');lane(-1.77,-1.66,a,b,.009,'#f5b432');
  if(!low){lane(-5.08,-5,a,b,.007,'#ddd8bf');lane(2.22,2.32,a,b,.007,'#f2ebcf');lane(2.53,2.61,a,b,.045,'#5b6170')}
 }
 if(low){medians();return}
 if(scale>.81&&!snow){
  for(let n=Math.ceil(z+3);n<z+32;n++){
   if(inCross(n))continue;
   for(const x of [-5.96,3.1]){
    const [a,b,k]=proj(x+.19*sin(n*72),.075,n);
    if(a<0||a>w)continue;
    oval(a,b,k*.196,k*.019,'#41462535');
    poly('#d1c95773',a-.13*k,b,a-.175*k,b-.078*k,a-.07*k,b-.018*k,a-.03*k,b-.107*k,a,b)
   }
  }
 }
 for(let i=Math.floor(z/2)*2+2;i<z+60;i+=2){lane(3.49,4.97,i,i+.027,.115,'#66657394');lane(-7.67,-6.24,i,i+.027,.115,'#71676b88')}
 if(g.layout){
  for(let i=Math.ceil(z/7);i*7<z+91;i++){
   const start=i*7,end=start+3,wide=widthAt(start);
   if(wide<5.9||start-z<.3)continue;
   for(const x of [-1.8,-1.8-wide]){
    area('#fff8dc',cameraPoint(x,.018,start),cameraPoint(x+.113,.018,start),cameraPoint(x+.113,.018,end),cameraPoint(x,.018,end))
   }
  }
 }
 if(wet||snow)for(let i=Math.floor(z/2)+1;i*2<z+45;i++){
  const v=2*i+sin(i*4),x=i%2?1.78+sin(i*19)*.28:-.96+sin(i*31)*.29;
  if(v<z+1)continue;
  const [a,b,k]=proj(x,.022,v),s=k*(.14+.22*Math.abs(sin(i)));
  oval(a,b,s,s*.19,wet?'#c8e7fa30':'#d7eefa42',.08*cos(i));
  oval(a+s*.28,b,s*.57,s*.047,wet?'#ebf9ff57':'#f1ffff56');
  if(wet&&!modest)for(let j=1;j<=3;j++)oval(a+s*.18*sin(i*j),b+j*s*.18,s*(.45-j*.09),s*.032,'#dfedf633');
  if(day.icy)oval(a-s*.36,b-s*.047,s*.32,s*.025,'#fffdf8b3')
 }
 medians();
 for(const j of g.junctions)roadMarkings(j);
 materials.groundTexture(z,cam.y,cam.f,cam.eye,h,s=>cameraPoint(0,0,s)[0],day,scale);
 // Occasional drains and flush joints break up the curb. Both stay
 // outside the white line, leaving the travel lane clear for hazards.
 for(let p=Math.floor(z/8)*8+8;p<z+36;p+=8){
  if(inCross(p)||p-z<2)continue;
  lane(2.6,2.78,p,p+.028,.063,'#675b55a8');
  if(p%32!==8)continue;
  lane(2.34,2.61,p,p+.69,.016,'#152635');lane(2.35,2.59,p+.015,p+.67,.017,'#728089');
  for(let n=0;n<7;n++)lane(2.37,2.58,p+.05+n*.084,p+.092+n*.084,.019,'#17222d')
 }
 for(let i=Math.floor(z/25)*25;i<z+66;i+=25)for(let q=0;q<39;q++){
  if(q===0)seed=211+i;
  const f=i+rnd()*25,x=rnd()>.5?2.5-3*rnd()**4:-5.35+3*rnd()**4;
  if(f<z+1)continue;
  let [a,b,k]=proj(x,.04,f);oval(a,b,k*.056,k*.021,snow?'#f1fbff90':['#efae25','#bd5022','#fc8127'][q%3],sin(f)*.63)
 }
}
function sideFace(x,z,d,y,h,c){area(c,proj(x,y,z),proj(x,y+h,z),proj(x,y+h,z+d),proj(x,y,z+d))}
function front(x,z,w,y,h,c){const [a,b,k]=proj(x,y+h,z);rect(a,b,w*k,h*k,c)}
const homes=[['#e0ad52','#087e84','#50ccc0','#7f5340'],['#80a4a8','#2e505a','#f5e8cf','#38434e'],['#c17957','#603f48','#fcdfa9','#384758'],['#e9d8b2','#495973','#fff0cd','#535769'],['#8e5240','#493537','#ffc78c','#425061']];
// Cache jambs, sills, glass and their shadows. Project each casement
// through the middle of its bay so both edges follow the street.
const sidePanes=new Map();
function casement(x,y,z,trim,edge,lit){
 const [u,v,k]=proj(x,y+1,z),[a,b,r]=proj(x,y+1,z+1.49);
 const w=a-u;
 if(Math.abs(w)<.52||Math.min(u,a)>cam.w||Math.max(u,a)<0||v+k*1.3<0)return;
 const id=trim+edge+(lit?1:0);
 let pane=sidePanes.get(id);
 if(!pane){
  pane=paint(90,138,()=>{
   rect(0,12,90,126,'#111e3159');rect(0,0,90,124,trim);
   C.drawImage(materials.glass[lit?1:0],7,7,76,110);
   rect(6,61,79,5,edge);rect(42,7,5,110,edge);
   rect(0,0,90,7,edge);rect(0,118,90,8,edge)
  });
  sidePanes.set(id,pane)
 }
 const h=k+r;
 C.save();C.transform(w/90,(b-v)/90,0,h/124,u,v-h*.5);
 C.drawImage(pane,0,0);C.restore()
}
function house(x,z,i,style){
 const side=Math.sign(x),d=(style===2?13:10)*cam.dir,w=9*side,base=side===1?x:x+w;
 const [wall,trim,edge,roof]=homes[style===2?4:i%4];
 const ht=style===2?8.8:6.3+i%3*.5;
 const [xx,yy,k]=proj(x,0,z);
 if((side>0&&xx>cam.w+k*3)||(side<0&&xx<-k*3))return;
 if(!cam.mini&&k>8){
  const porch=x-side*1.62;
  lane(Math.min(x,porch)-.75,Math.max(x,porch)+.3,z-1.05,z+d,.11,'#30334443');
  lane(Math.min(base,base+9)-.45,Math.max(base,base+9),z-.7,z,.09,'#20263851')
 }
 const flank=cam.mini?wall:grad(xx,yy-ht*k,xx,yy,wall,wall,trim);
 sideFace(x,z,d,0,ht,flank);
 if(!cam.mini){
  sideFace(x,z,d,0,ht,side===1?'#14253c36':'#ffcf6b13');
  sideFace(x,z,d,ht-.65,.55,'#18203540');
  sideFace(x,z,d,0,.48,'#1b1c2566')
 }
 front(base,z,9,0,ht,wall);front(base,z,9,0,ht,'#1b2f4b48');
 if(style!==2){
  area(g.day?.winter?'#eff9ff':roof,proj(x-.5*side,ht,z-.25),proj(x+w*.5,ht+3.2,z-.25),proj(x+w*.5,ht+3.2,z+d+.3),proj(x-.5*side,ht,z+d+.3));
  area(trim,proj(x-.45*side,ht,z),proj(x+w*.5,ht+3.2,z),proj(x+w+.45*side,ht,z));
  front(base+3.95,z,1.12,ht+.29,1.3,edge);front(base+4.12,z,.77,ht+.4,1.1,'#203947');
  front(base+6.8,z+.7,.75,ht+.7,2.8,'#743e32');sideFace(x,z-.4,d+.8,ht-.18,.28,edge);
  if(!cam.mini){
   area(wall,proj(x,ht,z+.4),proj(x,ht+2.8,z+4),proj(x,ht,z+7.6));
   for(let j of [0,.26]){
    let p=proj(x,ht+j,z+.32),q=proj(x,ht+2.8+j,z+4),r=proj(x,ht+j,z+7.67);
    line(j?edge:trim,k*.16,...p.slice(0,2),...q.slice(0,2),...r.slice(0,2))}
   for(let m=0;m<3;m++)sideFace(x,z+3.2+m*.46,.22,ht+.42,1,trim)
  }
 }else{
  sideFace(x,z,d,ht-.3,.46,'#edc898');front(base,z,9,ht-.3,.46,edge);
  sideFace(x,z,d,ht+.16,.15,'#423139');front(base,z,9,ht+.16,.15,'#563a42')
 }
 if(cam.mini||k<9)return;
 const [tx,ty]=proj(base,ht,z);
 C.drawImage(materials.facade(style===2?1:0,style===2?i%4:i%12),tx,ty,9*k,ht*k);
 const close=k*scale>23;
 if(k*scale>32)for(let s=.18;s<ht;s+=style===2?.32:.23)
  sideFace(x,z,d,s,.015,style===2?'#ffc98245':'#073b4d55');
 for(let m=0;m<(style===2?3:2);m++){
  const y=1+m*(style===2?2.55:3.1);
  if(m>0){front(base,z,9,y-.8,.115,edge);sideFace(x,z,d,y-.8,.115,edge)}
  for(let b=0;b<(style===2?5:4);b++){
   const zp=z+.6+b*2.42;
   const lit=b===2&&i%2;
   casement(x,y,zp,trim,edge,lit)
  }
 }
 const fx=x-1.58*side;
 const deck=style===2?.165:.515;
 if(close){
  const door=z+(style===2?5.28:5.22);
  sideFace(x,door,1.72,deck,2.43,edge);
  sideFace(x,door+.09,1.54,deck,2.31,style===2?'#23394c':trim);
  sideFace(x,door+.25,1.21,deck+.99,1.12,i%3?'#7193a1':'#f7c573');
  sideFace(x,door+.81,.075,deck+.98,1.14,trim);
  sideFace(x,door+.25,1.21,deck+.18,.54,'#15274045')
 }
 sideFace(x,z,d,deck,2.84-deck,'#1921374f');
 sideFace(x,z,d,2.56,.53,'#10153344');
 lane(Math.min(x,fx),Math.max(x,fx),z,z+d,deck,style===2?'#9d9690':'#705b50');
 front(Math.min(x,fx),z,1.58,0,deck,'#48353b');
 front(Math.min(x,fx),z,1.58,deck-.085,.085,'#cfac82');
 for(let j=0;j<5;j++){
  const post=z+j*(d/4);
  sideFace(fx,post,.145,deck,3.17-deck,style===2?edge:trim);
  if(close){
   sideFace(fx,post-.042,.247,deck,.27,edge);
   front(Math.min(fx,fx+.11*side),post,.11,deck,3.17-deck,'#1b23376e')
  }
 }
 sideFace(fx,z-.3,d+.6,3,.27,edge);
 area(g.day?.winter?'#eff9ff':roof,proj(fx,3.27,z-.3),proj(fx,3.27,z+d+.3),proj(x,3.77,z+d+.3),proj(x,3.77,z-.3));
 if(style===2)sideFace(fx,z,d,2.64,.64,i%3?'#9b3027':'#166058');
 if(style===2){
  sideFace(fx,z,d,2.64,.07,'#ffda86');
  for(let m=0;m<20;m+=2)sideFace(fx,z+m*.65,.65,2.72,.53,'#fff4c9be');
  sideFace(fx,z,d,2.5,.13,'#1b24354a')
 }
 else {
  sideFace(fx,z,d,0,.52,'#604d4a');sideFace(fx,z,d,.42,.1,'#bf9676');
  sideFace(fx,z,5.12,1.15,.12,edge);sideFace(fx,z+7.3,2.72,1.15,.12,edge);
  for(let n=0;n<16;n++)if(n<9||n>=12)sideFace(fx,z+n*.63,.063,.52,.61,edge);
  if(close)for(let n=0;n<3;n++){
   const ledge=fx-side*.34*n,lip=ledge-side*.34,h=.4-n*.12;
   lane(Math.min(lip,ledge),Math.max(lip,ledge),z+5.07,z+7.38,h,'#c5ae93');
   sideFace(lip,z+5.07,2.31,0,h,'#806d68')
  }
 }
}
function landmark(x,z,campus){
 const [a,b,k]=proj(x,0,z);
 if(a<-k*22||a>cam.w+k*22)return;
 C.save();C.translate(a,b);C.scale(k,-k);
 const school=g.bus.campus;
 const wall=campus?({dhs:'#b48256',irving:'#ad5841',bradley:'#c49469',lru:'#dfb47a',dms:'#974b3b'})[school.id]:'#b55f3b',trim='#ffe5b3',r=campus?16:9,h=campus?8:12;
 oval(-1,.08,r+1.7,1.08,'#1a273440');
 rect(-r,0,r*2,h,wall);
 for(let left=-r;left<r;left+=8)C.drawImage(materials.brick,left,0,Math.min(8,r-left),h);
 rect(-r,h-.99,r*2,.58,'#241d2b52');rect(-r,0,r*2,.49,'#29253471');
 rect(-r,h-.45,r*2,.62,trim);rect(-r,h+.16,r*2,.23,'#473339');
 for(let s=-r+.7;s<r-.5;s+=1.7)for(let y=1.2;y<h-1.2;y+=3.3){
  if(Math.abs(s)<4)continue;
  rect(s-.55,y-.1,1.38,2.3,trim);rect(s-.45,y,1.18,2.07,'#2c4350');rect(s-.4,y+.65,1.08,1.22,'#476575');
  rect(s-.45,y+1.85,1.18,.27,'#1e253ca9');rect(s-.45,y+.68,1.18,.07,trim);
  rect(s-.65,y-.24,1.54,.16,'#351d1e93');rect(s-.66,y-.125,1.58,.12,trim);
  rect(s+.1,y,.06,2.02,trim)
 }
 rect(-4.35,0,8.7,h+.52,campus?'#c59365':'#edcf95');
 for(let s of [-2.4,0,2.4]){
  rect(s-.88,.25,1.76,3.1,'#283644');rect(s-.76,.96,1.5,1.92,'#497082');
  rect(s-.05,.25,.1,3.1,trim);rect(s-1.2,0,.23,h,trim)
 }
 if(!campus){
  poly('#334754',-5,12.5,0,16.6,5,12.5);poly('#e3be82',-4.2,12.5,0,15.75,4.2,12.5);
  oval(0,13.78,.66,.66,'#364757');
  for(let s of [-2.4,0,2.4]){oval(s,9.27,.75,.79,'#253645');rect(s-.75,7,1.5,2.36,'#243b4e');rect(s-.08,7,.14,2.34,trim)}
  rect(-4.8,6.7,9.6,.32,'#693931');rect(-4.7,6.38,9.4,.32,trim)
 }else{
  rect(-8,3.53,16,.32,'#6b2830');rect(-8,3.85,16,.21,'#ffdaa8');
  line('#eae5d0',.085,6,0,6,13);
  for(let i=0;i<11;i++)rect(6,12.7-i*.155,3.03,.175,i%2?'#fff9e2':'#c64232');
  rect(6,11.84,1.18,1,'#1f3b6d')
 }
 if(campus){
  const ink=school.tone;
  rect(-16,7.63,32,.19,ink);
  rect(-5.9,3.47,11.8,.18,ink);
  for(let f of [-1,1]){
   for(let x=6.7;x<15.2;x+=3.4)rect(x*f-.12,0,.24,7.63,'#eed9ad');
   rect(f*5.1-.44,.12,.88,3.5,'#debb90');
  }
  if(school.id==='dhs'){
   rect(-14,6,28,1.9,'#f5e6d3');
   for(let j=-1;j<=1;j++){
    rect(j*4-2,6,.08,1.9,ink);
    C.save();C.scale(1,-1);label('DHS'[j+1],j*4,-6.91,1.56,ink);C.restore()
   }
  }else if(school.id==='irving'){
   poly('#453745',-5,8.35,0,11.65,5,8.35);
   poly('#faf0ce',-4.03,8.48,0,11.14,4.03,8.48);
   oval(0,9.51,.76,.76,ink);oval(0,9.51,.61,.61,'#fff3d8');line('#3c3c3a',.09,0,9.94,0,9.51,.36,9.47)
  }else if(school.id==='bradley'){
   poly('#2b584e',-8,7.84,-5,9.54,5,9.54,8,7.84);
   for(let u=-3;u<=3;u++){rect(u*1.08-.47,6,.91,1.48,'#315b64');rect(u*1.08-.42,6.4,.71,.96,'#668c91')}
  }else if(school.id==='lru'){
   const colors=['#eb5644','#f99527','#eec331','#298865','#298fbc','#835d9c'];
   for(let j=0;j<6;j++){
    rect(-5.8+j*1.935,3.57,1.94,.69,colors[j]);oval(-4.84+j*1.935,3.61,.964,.28,colors[j]);
    oval(-3.94+j*1.57,6.95,.65,.66,colors[j])
   }
  }else{
   rect(-3.8,6.12,7.6,1.88,ink);
   C.save();C.scale(1,-1);label('D M S',0,-7.02,1.35,'#fff6de');C.restore()
  }
 }
 const half=campus?6.35:4.23;
 rect(-half,4.45,half*2,1.37,campus?school.tone:'#413539');
 C.scale(1,-1);label(campus?school.name.toUpperCase():'STERLING OPERA HOUSE',0,-5.15,campus?1.06:.73,'#ffefd5','Oswald',half*1.88);
 C.restore()
}
function lamp(x,z){
 const [a,b,k]=proj(x,.1,z);if(a<-k||a>cam.w+k)return;
 C.save();C.translate(a,b);C.scale(k,k);
 oval(-.23,.018,.56,.069,'#1a273866');
 poly('#0d20303b',-.11,.011,-2.54,.38,-2.69,.31,.066,.011);
 rect(-.058,-4.3,.116,4.3,'#203648');rect(-.15,-.62,.3,.62,'#18303f');
 rect(.016,-4.28,.025,3.9,'#74959a');rect(.055,-.6,.055,.56,'#425461');
 rect(-.18,-.07,.36,.09,'#142537');rect(-.13,-.68,.26,.08,'#35495a');
 poly('#102d40',-.23,-4,.23,-4,.35,-4.87,-.35,-4.87);
 poly('#ffdd91',-.15,-4.11,.15,-4.11,.25,-4.84,-.25,-4.84);
 if(g.day?.wet&&!cam.mini){
  glow(0,-4.46,.97,'#ffce797b');
  oval(0,-4.48,.106,.249,'#fff9e0')
 }
 poly('#284152',-.46,-4.88,0,-5.32,.46,-4.88);oval(0,-5.3,.065,.13,'#1a2b3e');
 rect(.04,-3.86,.78,.046,'#c39054');rect(.18,-3.78,.59,1.1,'#9b352a');label('D',.47,-3.28,.48,'#fff2d9');C.restore()
}
// Compact silhouettes with separate heads, shoulders, hands and two feet.
// Both warning signs use the same marks in the bus and the car.
function walkingMark(x,y,s,child=false){
 const ink='#122027';
 C.save();C.translate(x,y);C.scale(s,s);
 C.lineCap='round';C.lineJoin='round';
 oval(-.071,-.365,.091,.091,ink);
 if(child)box(.079,-.204,.087,.198,.034,ink);
 // Arms stop above the hip. The two legs are a single continuous outline.
 line(ink,.071,-.047,-.19,-.154,-.073,-.258,-.047);
 line(ink,.075,.003,-.209,.163,-.125,.17,-.009);
 line(ink,.14,-.028,-.168,-.044,.049);
 line(ink,.107,-.044,.032,.106,.217,.155,.384);
 line(ink,.107,-.044,.042,-.132,.224,-.291,.353);
 line(ink,.061,.207,.408,.122,.412);line(ink,.06,-.303,.376,-.35,.346);C.restore()
}
function warningSign(a,b,k,school){
 C.save();C.translate(a,b);C.scale(k,k);C.lineJoin='round';
 const ink='#152430',face=school?'#e5f442':'#ffce23';
 if(school){
  for(const [f,c] of [[1.04,ink],[1,face],[.938,ink],[.881,face]]){
   poly(c,0,-.87*f,.73*f,-.334*f,.73*f,.635*f,-.73*f,.635*f,-.73*f,-.334*f)
  }
  walkingMark(-.252,.089,.74,true);walkingMark(.205,-.016,.988);
  line(ink,.036,-.56,.465,.55,.465)
 }else{
  C.save();C.rotate(TAU/8);box(-.632,-.632,1.264,1.264,.073,face,ink,.019);
  box(-.58,-.58,1.16,1.16,.042,null,ink,.041);C.restore();
  walkingMark(.014,0,1.12);
  box(-.488,.94,.976,.47,.05,face,ink,.03);
  poly(ink,.277,1.026,.363,1.13,-.072,1.27,-.015,1.35,-.377,1.312,-.173,1.042,-.155,1.131)
 }
 C.restore()
}
function signPost(a,b,k,height){
 rect(a-.049*k,b-height*k,.1*k,height*k,'#566776');
 rect(a-.046*k,b-height*k,.04*k,height*k,'#d1d8d6');
 if(k>39)for(let n=.2;n<height;n+=.15)oval(a,b-n*k,.012*k,.013*k,'#344648')
}
function roadSign(x,z,id){
 const [a,b,k]=proj(x,.05,z);if(a>cam.w+3*k||a<-3*k)return;
 if(id===-1){signPost(a,b,k,2.68);warningSign(a,b-k*2.68,k*.92,true);return}
 const title=g.stops[id].name.replace(/ Street$/,' St').replace(/ Avenue$/,' Ave').replace(/ Road$/,' Rd').replace(/ Boulevard$/,' Blvd');
 C.save();C.translate(a,b);
 signPost(0,0,k,3);
 // Draw type at screen resolution to keep the letterforms stable on approach.
 const fs=k*.34;
 C.font='700 '+fs+'px DM,sans-serif';
 const width=Math.max(k*1.74,C.measureText(title).width+.38*k),ht=k*.59;
 const y=-2.84*k;
 box(-width/2,y-ht/2,width,ht,.054*k,'#123435');
 box(-width/2+.018*k,y-ht/2+.017*k,width-.036*k,ht-.034*k,.042*k,'#086243');
 box(-width/2+.05*k,y-ht/2+.05*k,width-.10*k,ht-.10*k,.026*k,null,'#f1fff6',.022*k);
 signText(title,0,y,fs,'#fff','DM',width-.25*k);
 C.restore()
}
function park(x,z){
 const [a,b,k]=proj(x,0,z);C.save();C.translate(a,b);C.scale(k,k);
 rect(-4,-.86,8,.86,'#715349');rect(-3.75,-1.15,7.5,.34,'#e5c593');
 for(let n=-3;n<=3;n++){rect(n*1.12,-4.04,.14,3.02,'#fff3d3');rect(n*1.12,-1.84,1.12,.13,'#f9d4ab')}
 rect(-4,-4.4,8,.44,'#fff0cb');poly('#26475d',-4.84,-4.38,-1.02,-6.23,1.02,-6.23,4.84,-4.38);poly('#397467',-2.11,-4.38,-.53,-6.23,.66,-6.23,2.45,-4.38);
 rect(-.68,-7.18,1.36,.96, '#f4dcb2');poly('#235353',-1.14,-7.18,0,-8.34,1.14,-7.18);C.restore()
}
// The same eight students appear in the front and profile rows. Their
// anchors are measured at the base of the neck, independent of hair height.
const students=new Image();
students.src='students.webp';
const portraitAnchors=[
 [166,293,1],[466,292,1],[783,295,1],[1091,297,1],
 [164,594,1.04],[464,594,1],[764,593,1.02],[1103,594,1],
 [171,913,1],[474,913,1],[781,915,1],[1091,916,1],
 [164,1226,1.04],[469,1224,1],[779,1228,1.02],[1107,1224,1]
];
const studentSkin=['#a25932','#f8b986','#c97a45','#84452c','#f4b986','#e9955d','#bc673f','#77432f'];
function studentHead(i,side,skin){
 const profile=side>.58,id=i%8+(profile?8:0);
 if(!students.naturalWidth){
  oval(-.014,-1.24,.152,.167,skin);oval(.008,-1.36,.17,.097,'#412a20');return
 }
 const x0=[0,319,630,947][id%4],y0=[0,312,623,937][id>>2];
 const w=[319,311,317,307][id%4],h=[312,311,314,317][id>>2];
 const [anchor,base,ratio]=portraitAnchors[id];
 const sc=.00139*ratio;
 C.drawImage(students,x0,y0,w,h,(x0-anchor)*sc-.013*side,-1.038+(y0-base)*sc,w*sc,h*sc)
}
// Foot travel is a function of distance. Each sole stays low for its
// stance phase and rises on the return stroke. Faces follow the path.
function walker(a,b,k,i,meters=0,facing=0,ground=0,effort=1){
 if(k<=0||k>H*1.5||a<-k||a>W+k)return;
 const h=k*[1,.94,.99,.92][i%4],moving=meters>0?effort:0;
 const coat=['#d84931','#2877b9','#df8515','#327671','#793e84','#ac3144','#275778','#cb461e'][i%8];
 const skin=studentSkin[i%8],pack=['#223653','#932d33','#275858'][i%3];
 const stride=1.11+i%3*.06,phase=meters/stride+i*.37,side=Math.abs(facing);
 C.save();C.translate(a,b-ground*k);C.scale(facing>0?-h:h,h);
 oval(-.08,.01,.34,.052,'#12203156');
 const leg=s=>{
  const u=(phase+(s>0?.5:0))%1,air=u>.5&&moving;
  const lift=air?.091*sin((u-.5)*TAU)*moving:0;
  const reach=moving*stride*.25*(air?1-2*ease((u-.5)*2):4*u-1);
  const foot=s*.086*(1-side)+reach*(.048+.952*side);
  const hip=.069*s*(1-side*.77);
  line('#182b43',.113,hip,-.61,(foot+hip)*.47-.86*lift,-.34-lift*.44,foot,-.079-lift);
  box(foot-.117,-.102-lift,.185,.1,.037,s>0?'#102136':'#30415b');
  rect(foot-.114,-.031-lift,.181,.029,'#f3ead9');
 };
 leg(-1);leg(1);
 C.translate(0,-moving*.011*(1-cos(phase*TAU*2)));
 // Swing opposite the leg. Most of a forward swing is in depth, so
 // viewed head-on the sleeves hang close to the seams of the jacket.
 const arm=s=>{
  const swing=-s*cos(phase*TAU)*moving,front=1-side;
  const shoulder=s*(.159*front+.022*side);
  const hand=s*(.202*front+.018*side)+swing*(.184*side+.009*front);
  const rise=.05*Math.max(0,-swing)+.025*swing*swing;
  const elbow=(shoulder+hand)*.5+.042*side+s*.024*front;
  const wristY=-.64-rise;
  const elbowY=-.812-rise*.28;
  line(coat,.103,shoulder,-.984,elbow,elbowY,hand,wristY);
  line('#09244032',.031,elbow+.023,elbowY,hand+.02,wristY);
  box(hand-.039,wristY-.008,.078,.075,.034,skin);
  line('#13243f61',.018,hand-.04,wristY-.014,hand+.041,wristY-.014)
 };
 arm(-1);
 const packX=.034+side*.054;
 box(packX,-1.018,.226,.446,.076,pack,'#142837',.015);
 box(packX+.086,-.823,.136,.176,.037,pack,'#0a243692',.014);
 rect(packX+.097,-.766,.119,.025,'#ffc660');
 const width=.367-.074*side;
 const edge=-width/2-.018*side;
 box(edge,-1.063,width,.499,.095,coat);
 box(edge,-1.063,width,.499,.095,grad(edge,0,edge+width,0,'#ffecd947','#ffffff03','#091a354d'));
 line('#09284254',.026,edge+.042,-.594,edge+width-.042,-.594);
 const zip=-.018-.128*side;
 line('#ffeace91',.009,zip,-1.01,zip,-.61);
 box(zip-.01,-.987,.02,.056,.007,'#ebe2bf');
 for(const n of [-1,1]){
  if(n<0&&side>.45)continue;
  const x=n*.124*(1-side*.59);
  line(pack,.04,x,-1.016,x*.82,-.891,x,-.761);
  line('#ffffff40',.012,x-.008,-1.005,x*.82-.008,-.891)
 }
 arm(1);
 box(-.052,-1.142,.106,.124,.032,skin);
 oval(-.004,-1.045,.138,.048,'#13294169');
 line(i%2?'#d19a3a':pack,.042,-.114,-1.05,zip,-1.004,.099,-1.045);
 studentHead(i,side,skin);
 C.restore()
}
function student(x,z,i,meters=0,facing=0,rise=0,effort=1){
 const [a,b,k]=proj(x,.095,z);
 if(a>=-k&&a<=cam.w+k)walker(a,b,k,i,meters,facing,rise,effort)
}
function car(c){
 const dist=c.d+(c.rear?2.4:2.25),z=cam.z+cam.dir*dist;
 if(dist<1)return;
 const px=c.rear?.27+passX(c):-3.59;
 let [a,b,k]=(c.rear?cameraPoint:proj)(px,0,z);
 if(c.rear){
  // Keep the two rear lanes distinct as the mirror compresses depth.
  const bounds=c.inner?[.105,.379]:[.465,.67];
  if(c.inner||!c.runner||c.d>20)a=clamp(a,cam.w*bounds[0],cam.w*bounds[1]);
  k*=1.06
 }
 const u=c.model===1?1.13:c.model===2?1.06:1;
 if(a<-k*2||a>cam.w+k*2)return;
 C.save();C.translate(a,b);C.scale(k,k*u);
 const paint=c.body;
 oval(.04,.014,1.19,.139,'#111c2b75');oval(.22,.01,1.16,.065,'#111c2b7a');
 for(const s of [-1,1]){box(s*.818-.124,-.47,.25,.47,.05,'#13212a');box(s*1.01-.13,-1.03,.26,.14,.068,'#192b36')}
 poly(paint,-.96,-.76,-.74,-1.4,-.61,-1.53,.56,-1.53,.76,-1.46,.95,-.76);
 poly('#152439',-.848,-.948,-.69,-1.412,-.59,-1.46,.592,-1.46,.691,-1.415,.845,-.948);
 poly(grad(0,-1.45,0,-1,'#6ba9c9','#253c56'),-.783,-.976,-.65,-1.39,.65,-1.39,.775,-.976);
 oval(.407,-1.129,.113,.13,'#273445');oval(.374,-.972,.23,.088,'#243748');
 poly('#fff9dd47',-.64,-1.39,.28,-1.39,-.27,-1.005,-.771,-1.008);
 line('#fffde1bb',.02,-.68,-1.427,-.55,-1.47,.56,-1.47);
 box(-.96,-.93,1.92,.78,.17,paint);
 poly('#000d2346',-.962,-.718,.96,-.718,.937,-.209,.734,-.154,-.736,-.154,-.94,-.26);
 poly('#ffffff55',-.852,-.765,-.653,-.919,.714,-.919,.826,-.79,-.16,-.84);
 line('#fef4cd8a',.021,-.85,-.765,.86,-.765);
 box(-.815,-.429,1.63,.233,.083,'#182631');box(-.466,-.685,.932,.354,.095,'#132431','#adc3cd',.026);
 for(let n=0;n<5;n++)rect(-.424,-.642+n*.056,.848,.018,'#4d5962');
 box(-.198,-.385,.396,.141,.012,'#e2ebdf');line('#597188',.023,-.119,-.318,.105,-.318);
 for(const s of [-1,1]){
  box(s*.70-.174,-.676,.348,.141,.051,'#d9eafa','#102137',.016);
  oval(s*.77,-.602,.056,.062,'#fffbd4');rect(s*.863-.036,-.647,.069,.098,'#ff9b27');
  glow(s*.747,-.613,.204,'#fff6b283');box(s*.697-.074,-.357,.148,.041,.014,'#d8ded6')
 }
 if(c.model===1)for(let s of [-.57,.57])box(s-.08,-1.592,.16,.062,.022,'#1a3447');
 C.restore();
 if(c.mode==='danger'&&g.danger===c){
  const size=clamp(k*1.4,cam.mini?21:29,cam.mini?34:42);
  const py=b-k*1.56*u-size*.84;
  C.save();C.translate(a,py);C.lineJoin='round';C.beginPath();C.moveTo(0,-size*.61);C.lineTo(size*.55,size*.42);C.lineTo(-size*.55,size*.42);C.closePath();
  C.lineWidth=3;C.strokeStyle='white';C.stroke();C.fillStyle='#e6321e';C.fill();
  label('!',0,-size*.011,size*.68,'#fff');C.restore()
 }
}
// A rigid 10.6 metre school bus with its own coordinate frame, hanging mirrors,
// tyre rotation, folding stop arm, alternating lights and suspension travel.
function octagon(x,y,r){
 C.save();C.translate(x,y);C.scale(r,r);C.beginPath();
 for(let n=0;n<8;n++){let a=n*TAU/8+TAU/16;C.lineTo(cos(a),sin(a))}
 C.closePath();C.fillStyle='#c62224';C.fill();C.strokeStyle='#7b2122';C.lineWidth=.018;C.stroke();
 C.beginPath();for(let n=0;n<8;n++){const a=n*TAU/8+TAU/16;C.lineTo(.927*cos(a),.927*sin(a))}
 C.closePath();C.strokeStyle='white';C.lineWidth=.052;C.stroke();
 signText('STOP',0,0,.68,'white','Oswald',1.53);C.restore()
}
function coach(){
 const anchor=g.z-BUS_LENGTH*.5,ax=turn(anchor)+.16+g.offset,slope=direction(anchor);
 const bounce=0;
 const P=(x,y,l)=>{
  const z=g.z-BUS_LENGTH+l;
  // A widening road moves the lanes, never the mirrors or stop arm.
  return cameraPoint(x+ax+slope*(z-anchor)-turn(z),y+bounce,z)
 };
 const paint=(col,...v)=>area(col,...v.map(p=>P(...p)));
 const ribbon=(col,x,y,l,w,h)=>{if(g.parade)x=-x;paint(col,[x,y,l],[x,y+h,l],[x,y+h,l+w],[x,y,l+w])};
 const top=(col,x,y,l,w,d)=>paint(col,[x,y,l],[x+w,y,l],[x+w,y,l+d],[x,y,l+d]);
 const rear=(col,x,y,w,h,l=0)=>{let [u,v,k]=P(x,y+h,l);rect(u,v,k*w,k*h,col)};
 const light=(x,y,r,color,power=false,l=0)=>{
  const [u,v,k]=P(x,y,l);oval(u,v,k*r,k*r,color);if(power)glow(u,v,k*r*2.3,'#ff542da8')
 };
 const word=(v,x,y,h,w,col,l=0)=>{const [j,k,u]=P(x,y,l);label(v,j,k,u*h,col,'Oswald',u*w)};
 const black='#14212a',rubber='#0b171f',trim='#343938',body='#ffc123';
 const braking=g.state==='braking'||g.state==='halting'||g.foot||g.v===0;
 const pulse=(Math.floor(g.clock*2.5)&1)?1:-1;
 const skyglass=grad(0,H*.39,0,H*.7,'#30556c','#62848e','#20344b','#0c1927');
 top('#07172b45',-1.63,.02,-.27,3.46,11.1);
 top('#07172770',-1.31,.06,-.15,2.69,10.88);
 top('#0c18296b',-1.16,.08,0,2.33,10.1);
 for(let a of [-1,1]){
  rear('#101c23',a*.94-.23,.04,.46,.75,1.68);
  rear('#081316',a*.96-.23,.03,.46,.65,.16)
 }
 ribbon(rubber,-1.13,.33,0,10.29,.63);rear('#182533',-1.18,.45,2.36,.27);
 // Hood and headlight housing beyond the cabin.
 top('#f6b919',-1.04,2.04,9.02,2.08,1.57);
 ribbon('#cb7817',-1.07,.64,8.66,1.88,1.39);
 top('#333a3e',-1.18,.64,10.35,2.36,.32);
 ribbon('#fbb12b',-1.22,.67,.0,9.28,2.46);
 ribbon('#b27614',-1.23,.68,.0,9.3,.18);
 ribbon('#ffed76',-1.232,3.07,0,9.36,.055);
 ribbon('#0e2131',-1.233,1.963,.04,9.19,1.01);
 for(let i=0;i<10;i++){
  let l=.14+i*.895;
  ribbon('#f2a918',-1.25,1.95,l-.07,.085,1.08);
  ribbon('#ffcd54',-1.252,2.011,l-.07,.026,.95);
  ribbon(i%2?'#315568':'#3c596b',-1.247,2.08,l,.77,.812);
  ribbon('#76949e',-1.25,2.63,l,.77,.21);
  ribbon(black,-1.252,2.568,l,.775,.045);
  ribbon('#182f3d',-1.25,2.07,l+.06,.64,.23);
  paint('#c1edfc36',[-1.25,2.09,l],[-1.25,2.888,l+.32],[-1.25,2.888,l+.55],[-1.25,2.09,l+.18])
 }
 for(let h of [.86,1.25,1.84,2.96]){
  ribbon(black,-1.26,h,0,9.38,.093);
  ribbon('#fce89680',-1.26,h+.1,0,9.38,.014)
 }
 for(let l of [.27,4.7,8.37])ribbon('#fff5a5',-1.278,.754,l,.29,.063);
 // Elliptical wheels projected along the bus.
 for(let l of [1.94,8.86]){
  const side=g.parade?1.255:-1.255;
  const [u,v,k]=P(side,.518,l),[s,t]=P(side,.518,l+.56);
  const sy=.51*k;
  C.save();C.translate(u,v);
  C.transform((s-u),t-v,0,sy,0,0);
  oval(0,0,1.15,1.1,'#513822');oval(0,0,1,1,'#131c28');
  oval(0,0,.66,.66,'#43505b');oval(0,0,.55,.55,'#b1ad95');
  oval(0,0,.46,.46,'#303541');oval(0,0,.25,.25,'#808893');
  for(let i=0;i<6;i++){const a=g.z/.52+TAU*i/6;oval(.38*cos(a),.38*sin(a),.064,.064,'#f5e2b0')}
  C.restore()
 }
 if(g.parade){
  const slide=ease((g.parade-2.5)/.43);
  ribbon('#102437',-1.28,.39,6.79,1.36,2.68);
  for(let j=0;j<3;j++)ribbon('#a9b5bd',-1.291,.42+j*.18,6.86,1.23,.052);
  for(const side of [-1,1]){
   const l=7.47+side*(.31+.24*slide),w=.63-.43*slide;
   ribbon('#eaaa17',-1.3,.57,l-w/2,w,2.43);
   ribbon('#263e4e',-1.31,.85,l-w*.4,w*.8,2.02);
   ribbon('#90bdd0',-1.316,2.24,l-w*.37,w*.74,.59)
  }
 }
 // Mirrors and reflective roof panels.
 for(let s of [-1,1]){
  const pt=P(s*1.17,2.86,8.68),q=P(s*1.56,2.91,9.4),[x,y,k]=P(s*1.56,2.12,9.4);
  line('#131d2b',k*.079,pt[0],pt[1],q[0],q[1],x,y);
  box(x-.155*k,y-.59*k,.31*k,.63*k,.06*k,black);
  box(x-.112*k,y-.555*k,.224*k,.38*k,.03*k,'#7298ac');
  box(x-.112*k,y-.14*k,.224*k,.108*k,.02*k,'#ffc533')
 }
 const L=9.42;
 top('#d89717',-1.23,3.135,0,2.46,L);
 paint('#ffbd23',[-1.235,3.105,0],[-1.005,3.325,0],[-1.005,3.325,L],[-1.235,3.105,L]);
 paint('#ffe25e',[1.235,3.105,0],[1.005,3.325,0],[1.005,3.325,L],[1.235,3.105,L]);
 top('#ffd142',-1.005,3.328,0,2.01,L);
 top('#ffea7b',-.972,3.335,0,.06,L);top('#c58513',.943,3.335,0,.04,L);
 for(let j=1;j<=9;j++){top('#bf841b6b',-1.02,3.34,j,2.04,.024);top('#ffeb93',-1,3.35,j+.03,2,.022)}
 for(let j of [2.02,6.93]){
  top('#bf831996',-.54,3.342,j-.14,.98,1.03);top('#614e2f',-.48,3.36,j,.96,.88);
  top('#e6e4d9',-.431,3.42,j,.862,.8);top('#f8f6e9',-.38,3.45,j+.064,.76,.64);
  top('#d0d0c7',-.24,3.455,j+.29,.48,.145)
 }
 // The rear face reads at all heights. Lighting is synchronized to the HUD.
 paint('#ed921b',[-1.25,.57,0],[-1.25,3.07,0],[-1,3.34,0],[1,3.34,0],[1.25,3.07,0],[1.25,.57,0]);
 rear(body,-1.205,.67,2.41,2.452);rear('#ffe87b',-.94,3.267,1.88,.024);
 rear('#132737',-1.212,1.645,2.424,1.064);rear('#21303c',-1.26,.522,2.52,.264);
 rear('#4c5054',-1.23,.747,2.46,.056);rear('#f5b21f',-1.19,.66,2.38,.031);
 rear('#192734',-1.22,.98,2.44,.084);rear('#172332',-1.22,1.512,2.44,.076);
 rear('#99650f',-.47,.81,.94,1.96);rear('#ffd041',-.438,.818,.876,1.936);
 for(let s of [-1,1]){
  const x=s===-1?-1.133:.5;rear(skyglass,x,1.817,.64,.768);rear('#a2cfdb94',x+.022,2.53,.594,.034);
  rear('#132b39',x+.048,1.874,.544,.22);rear('#162737',x+.308,1.83,.03,.7);
 }
 rear('#152736',-.372,1.838,.744,.753);rear(skyglass,-.326,1.89,.652,.65);
 rear('#68919f',-.326,2.51,.65,.037);rear('#061b2d',-.318,1.905,.636,.194);
 rear(black,-.369,.947,.738,.446);rear('#456277',-.324,.978,.65,.35);
 rear('#172332',-.36,1.512,.72,.037);rear('#2e3841',.158,1.64,.17,.047);
 rear('#faaf16',-.632,2.78,1.264,.347);word('SCHOOL BUS',0,2.957,.258,1.16,'#0c1923');
 word('EMERGENCY DOOR',0,2.682,.09,.79,'#11212d');word(String(g.bus.num),.75,1.266,.285,.41,black);
 rear('#efe7cb',-.92,1.123,.413,.228);word('D · '+g.bus.num,-.72,1.234,.118,.373,black);
 for(let l of [-.37,0,.37])light(l,3.216,.045,'#b52812');
 for(let s of [-1,1]){
  for(let i=0;i<2;i++){
   let x=s*(1.04-i*.285),active=s===pulse&&(i?g.amber:g.red);
   light(x,2.95,.154,rubber);light(x,2.95,.121,active?(i?'#fff573':'#ff2720'):(i?'#bd691f':'#842628'));
   if(active){light(x,2.95,.091,i?'#fff395':'#ff5645',true);light(x,2.95,.047,'#fff9cc')}
  }
  light(s*1.067,1.352,.139,black);light(s*1.067,1.352,.113,braking?'#ff422a':'#9e2d24',braking);
  light(s*1.067,1.115,.073,'#eee3c5');light(s*1.067,.907,.074,'#9b281c');
  rear('#d3cc93',s*.865-.164,.832,.328,.059)
 }
 if(g.red){
  const swing=g.armSwing;
  const u=P(-1.24,1.81,7.63),v=P(-1.26-.92*swing,1.85,7.57);
  line('#26303c',v[2]*.12,u[0],u[1],v[0],v[1]);
  const r=v[2]*.47*clamp(swing,.08,1);
  octagon(v[0],v[1],r);
  if(swing>.78)for(let i of [-1,1])oval(v[0],v[1]+i*r*.6,.098*r,.098*r,i===pulse?'#fffebc':'#7c2318')
 }
}
// Low-detail vehicles for the moving street and mirrors.
function sedan(P,c,near,side){
 const tint=c.body,h=c.model===1?1.72:c.model===2?1.58:1.5;
 const q=(col,...v)=>area(col,...v.map(p=>P(...p)));
 const stripe=(col,x,y,z,a,b)=>q(col,[x,y,z],[x,y+b,z],[x,y+b,z+a],[x,y,z+a]);
 const band=(col,x,y,w,d,z)=>q(col,[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]);
 const A=-2.12,B=2.12,glass='#173248',dark='#122337';
 q('#0b1d3230',[-1.47,.009,-1.88],[1,.009,-1.97],[1.01,.009,2.23],[-1.62,.009,2.5]);
 q('#10213157',[-1.05,.01,-2.2],[1.13,.01,-2.2],[1.13,.01,2.24],[-1.05,.01,2.24]);
 function tyre(x,z){
  for(let [color,r] of [['#151e29',.344],['#a7acb2',.227],['#394554',.18],['#8999a6',.079]]){
   let pts=[];
   for(let i=0;i<14;i++){const a=TAU*i/14;pts.push([x,.34+r*sin(a),z+r*cos(a)])}
   q(color,...pts)
  }
 }
 if(side){
  const s=side;stripe(tint,s*.94,.25,A,4.24,.63);stripe('#12203455',s*.95,.25,A,4.24,.63);
  q(tint,[s*.94,.87,-1.37],[s*.712,h,-.52],[s*.712,h,1.02],[s*.94,.87,1.72]);
  q(glass,[s*.955,.94,-1.25],[s*.725,h-.063,-.49],[s*.725,h-.063,.98],[s*.955,.94,1.58]);
  q('#667d8d',[s*.949,.96,-1.16],[s*.724,h-.07,-.47],[s*.724,h-.07,-.21],[s*.95,.96,-.56]);
  q('#142735',[s*.953,.88,.18],[s*.726,h,.18],[s*.726,h,.3],[s*.953,.88,.3]);
  stripe('#131e28',s*.962,.24,A,4.24,.092);stripe('#e3ecdb70',s*.962,.773,-1.64,3.44,.037);
  stripe('#243239',s*.971,.68,-.12,.23,.048);stripe('#263746',s*.971,.68,1.1,.23,.048);
  for(let l of [-1.35,1.36])tyre(s*.973,l)
 }
 for(let t of [-1,1]){
  const edge=t===-1?-1.37:1.72,top=t===-1?-.52:1.02;
  q(tint,[-.94,.86,t*2.12],[.94,.86,t*2.12],[.94,.94,edge],[-.94,.94,edge]);
  q('#fff7c934',[-.91,.88,t*2.12],[.91,.88,t*2.12],[.91,.94,edge],[-.91,.94,edge]);
  q(tint,[-.94,.94,edge],[.94,.94,edge],[.715,h,top],[-.715,h,top]);
  q('#224359',[-.835,.95,edge],[.835,.95,edge],[.65,h-.05,top],[-.65,h-.05,top]);
  q('#77bdd456',[-.81,.95,edge],[-.25,.95,edge],[.22,h-.05,top],[-.6,h-.05,top])
 }
 q(tint,[-.715,h,-.52],[.715,h,-.52],[.715,h,1.02],[-.715,h,1.02]);
 q('#fff4d435',[-.65,h,-.52],[.71,h,-.52],[.71,h,.68],[-.65,h,.21]);
 if(near){
  const end=near*2.12;
  for(let x of [-.88,.63])band('#142034',x,.03,.25,.36,end);
  band(tint,-.94,.24,1.88,.63,end);band('#11203140',-.935,.22,1.87,.43,end);
  band('#172332',-.89,.23,1.78,.145,end);
  for(let s of [-1,1]){
   band('#172134',s*.693-.193,.586,.386,.212,end);band(near===-1?'#fff5d0':'#f44326',s*.693-.17,.606,.34,.16,end);
   band(near===-1?'#ff9c30':'#ffae82',s*.825-.044,.611,.088,.15,end);
  }
  if(near===-1){
   band('#112537',-.45,.47,.9,.32,end);
   for(let m=0;m<4;m++)band('#57707b',-.4,.52+m*.066,.8,.018,end)
  }
  // Both edges of the plate lie on the bumper, including in side views.
  band('#26394a',-.279,.341,.558,.196,end);
  band('#d8e3da',-.25,.362,.50,.153,end);
 }
}
function passX(c){return c.inner?-3.42:c.rear?(c.runner?-3.59*ease((20-c.d)/17)*(1-ease((-c.d-PASS_LENGTH)/14)):0):-3.59}
function roadCar(c){
 const pos=c.rear?g.z-BUS_LENGTH-c.d-2.12:g.z+c.d+2.12;
 const x=passX(c)-(c.rear?0:widthAt(pos)),dir=c.rear?-1:1;
 const d=(pos-cam.z)*cam.dir;
 if(d<2.34||d>96)return;
 const viewX=cam.curve+cam.slope*(pos-cam.z)-turn(pos)-x;
 // Keep the vehicle rigid through a median taper.
 const P=(u,h,t)=>cameraPoint(x+u+turn(pos)+direction(pos)*t*dir-turn(pos+t*dir),h,pos+t*dir);
 sedan(P,c,-cam.dir*dir,Math.abs(viewX)>.86?Math.sign(viewX):0);
 if(c.mode==='danger'&&g.danger===c){
  const [a,b,k]=P(0,1.8,0);
  const r=clamp(k*.83,13,21);oval(a,b-r,r,r,'#fff8e4');oval(a,b-r,r*.85,r*.85,'#cb2c1e');label('!',a,b-r,r*1.32,'white')
 }
}
// Cache just the current car. At the larger size used in the photo, the
// road mesh is replaced by a continuous silhouette with the same paint,
// model and fictional plate. The camera tracks it without a sudden pivot.
let photoCar;
function closeup(c){
 if(photoCar?.target===c)return photoCar.image;
 const image=paint(768,500,()=>{
  C.scale(2,2);C.translate(192,9);C.lineJoin='round';C.lineCap='round';
  const tint=c.body,tall=c.model===1,sport=c.model===0,roof=tall?6:sport?23:14;
  const shape=(d,color,edge,width=1)=>{
   const p=new Path2D(d);
   if(color){C.fillStyle=color;C.fill(p)}
   if(edge){C.strokeStyle=edge;C.lineWidth=width;C.stroke(p)}
  };
  const sides=fn=>{for(let sign of [-1,1]){C.save();C.scale(sign,1);fn();C.restore()}};
  oval(0,221,174,12,'#0c1a2844');oval(0,220,150,9,'#09132291');
  box(-137,186,274,33,10,'#142538');
  sides(()=>{
   box(103,151,40,73,9,'#101c29');rect(111,207,3,16,'#22303d');rect(132,207,3,16,'#22303d');
   shape('M116 90 L143 73 Q148 65 169 69 Q179 70 176 82 Q174 88 154 88 L131 99Z','#152637','#112033',2);
   shape('M141 78 Q143 66 165 69 Q177 70 175 78Z',tint);
   line('#ffe7a9',2,153,80,171,79)
  });
  C.save();C.translate(0,roof);C.scale(1,(101-roof)/90);
  shape('M-137 91 L-108 22 Q-104 9 -85 5 C-45 0 45 0 85 5 Q104 9 108 22 L137 91Z',tint,'#112336',3);
  shape('M-92 10 Q0 -2 92 10',null,'#ffffff99',3);
  if(tall)sides(()=>line('#23384a',4,83,6,88,2,98,3,103,11));
  shape('M-121 83 L-98 24 Q-96 17 -86 16 Q0 9 86 16 Q96 17 98 24 L121 83Z',grad(0,12,0,89,'#70a5c1','#355976','#112940'),'#0d263b',5);
  sides(()=>{box(49,46,31,26,8,'#1d384d');box(36,66,59,18,6,'#182f46')});
  shape('M-96 42 L-90 23 Q-60 19 -6 20 L-69 68 L-107 68Z','#e1f6ff37');
  shape('M-54 75 L19 19 L34 19 L-37 75Z','#d5f3ff20');
  box(-17,24,34,8,4,'#18354a');
  shape('M-116 80 Q0 68 116 80 L118 86 H-118Z','#132738');
  C.restore();
  shape('M-148 184 Q-151 148 -146 117 L-127 87 Q-116 79 -96 79 Q0 74 96 79 Q116 79 127 87 L146 117 Q151 148 148 184 L143 198 Q140 207 123 208 L-123 208 Q-140 207 -143 198Z',tint,'#132233',3);
  shape('M-143 119 Q-105 109 0 116 Q105 109 143 119 Q146 145 144 183 L138 199 H-138 L-144 183Z',grad(0,114,0,204,'#07193630','#0f243846','#0b152c9c'));
  shape('M-125 88 Q0 74 125 88 L101 105 Q0 112 -101 105Z',grad(0,78,0,112,'#fffde678','#ffffff0a'));
  sides(()=>{
   line('#f9f9ed99',2,118,88,88,110,70,113);
   shape('M141 151 L136 189 L91 189 L108 158Z','#0e2234');
   box(112,168,19,7,3,'#ffe8bd');
   shape(sport?'M138 116 Q108 116 60 129 L71 141 Q110 143 136 133Z':'M137 114 Q99 115 63 123 L73 145 Q115 144 138 136Z','#182c40','#9cb3c5',1.7);
   line('#ffe8b9',sport?6:9,79,131,111,126,130,124);
   line('#ffffff',3,77,131,111,126,129,124);
   line('#ffad3d',4,134,123,133,131);
   shape('M144 145 L140 192 L83 194',null,'#ffffff54',2)
  });
  const grille=tall?'M-70 122 H70 L60 177 H-60Z':'M-73 124 Q0 130 73 124 L55 179 H-55Z';
  shape(grille,'#0f2233','#b5cdd8',3);
  for(let i=0;i<4;i++)line('#3a5365',2,-61+i*3,133+i*6,61-i*3,133+i*6);
  oval(0,133,10,7,'#b1c6d0');oval(0,133,7,4,'#18374e');
  box(-132,196,264,10,4,'#14293b');line('#bfd4d7',3,-112,197,112,197);
  box(-59,146,118,43,6,'#0a1726');
  box(-55,149,110,36,4,grad(0,149,0,180,'#a7daec','#f6fcff','#f3f4ec'),'#9ebcca',1.6);
  signText(c.plate,0,167,24,'#0e3246','Oswald',97)
 });
 photoCar={target:c,image};return image
}
function cameraImage(cv,c){
 const prior=C,w=640,h=352;
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 C=cv.getContext('2d',{alpha:false});
 try{
  C.lineJoin='round';C.lineCap='round';
  const running=c.mode==='passing',progress=running?clamp(c.age/c.duration):0;
  const zoom=running?1+.054*ease(progress):1/(1+Math.max(0,c.d)*.048);
  const dir=c.rear?-1:1,shift=dir*(running?24*ease(progress):-16*(1-zoom));
  const wet=g.day.wet,snow=g.day.winter;
  rect(0,0,w,112,grad(0,0,0,112,'#60a6d8','#e5f0ec'));
  rect(0,67,w,h-67,snow?'#f0f5fb':'#7a934b');
  for(let i=-1;i<9;i++)drawTree((i+5)%8,92*i-6-shift*.7,-29+(i%3)*8,104,123);
  poly(grad(0,72,0,h,wet?'#758490':'#878884',wet?'#344c60':'#484f58'),161,73,479,73,1014,352,-374,352);
  for(let s of [-1,1]){
   line(snow?'#e1eaf2':'#c8c8b8',10,320+161*s,74,320+680*s,346);
   const x=320+s*113;
   line(s===-dir?'#ffd46a':'#fff8dd',5,x,77,320+s*462,351);
   if(s===-dir)line('#ffd46a',5,x-10*dir,77,320+s*482,351)
  }
  const width=380*zoom,height=width*500/768;
  C.drawImage(closeup(c),320+shift-width/2,94+zoom*77-height/2,width,height);
  const gold=running?'#ffda55':'#f6fbff',edge=running?'#ffcf45':'#fffc';
  rect(0,0,w,49,'#051c30f2');rect(0,h-53,w,53,'#051c30f5');
  oval(24,24,8,8,'#ff5c51');
  signText('BUS '+g.bus.num+'  ·  '+t(c.rear?'lensRear':'lensFront'),148,24,24,'white','DM',207);
  C.font='700 24px DM, sans-serif';C.textBaseline='middle';C.textAlign='right';C.fillStyle='#cde1ed';C.fillText(g.dest.name,w-17,24,345);
  for(let a of [-1,1])for(let b of [-1,1]){
   const x=320+231*a,y=174+b*108;
   line(edge,5,x-a*31,y,x,y,x,y-b*22)
  }
  C.textAlign='left';C.fillStyle=gold;C.font='700 27px DM,sans-serif';
  C.fillText(running?'DERBY  ·  CT':t('photoWait'),20,326);
  C.textAlign='right';C.font='700 35px DM,sans-serif';C.fillStyle=gold;C.fillText(running?c.plate:'— — —',w-21,326)
 }finally{C=prior}
}
// Road hazards are projected at the same world positions in the road and zoom panel.
function hazardProgress(h){
 if(h.cleared||g.state==='watch')return 1;
 if(g.state==='halting')return h.approach+(1-h.approach)*ease(g.t/g.stopTime);
 return clamp((g.z-h.start)/(h.z-11-h.start))
}
function hazardArt(h,inset=false){
 const z=h.z,d=z-cam.z;
 if(d<2.7||d>68||cam.mini)return;
 const focus=(x,rise)=>{
  if(inset||!(g.hazardActive||g.manual&&g.driver?.steerZone)||h.steer||g.roadClear||g.state==='watch'||g.state==='halting')return;
  const [u,v,k]=proj(x,rise,z);
  const r=clamp(k*.53,small?8:10,21);
  const top=v-r*(reduced?1:1+.15*sin(clock*6));
  for(const [col,size] of [['#40290f',.72],['#ffce3a',.45]])line(col,r*size,u-r*.82,top-r*.59,u,top,u+r*.82,top-r*.59)
 };
 if(h.type==='ice'){icePatch(z);if(!h.set)focus(.12,.26);return}
 if(h.fixed){
  const x=.16+h.side*1.29;
  if(h.type==='branch'){fallenLimb(x,z);focus(x,.72)}
  else if(h.type==='snowbank'){snowPile(x,z);focus(x,1.28)}
  else if(h.type==='pothole'){
   for(let i=0;i<10;i++){
    let a=i*TAU/10+.11,px=cos(a)*.51,pz=sin(a)*.76;
    const [u,v,k]=proj(x+px,.012,z+pz),[a1,b1]=proj(x+px*1.14+.06*sin(i),.013,z+pz*1.18),[a2,b2]=proj(x+px*(1.3+.35*sin(i)),.013,z+pz*1.35);
    line('#242435',k*.019,u,v,a1,b1,a2,b2);
    let s=(i%3+3)*.009*k;
    oval(a1,b1,s*1.21,s*.51,'#39353a');oval(a1,b1-.36*s,s,s*.49,'#baa38c')
   }
   for(let [scale,shift,col] of [[1.19,0,'#c3aa8a'],[1.08,.013,'#5e5149'],[.98,-.012,'#211e26'],[.84,-.068,'#322d32'],[.72,-.124,'#594b44'],[.59,-.15,'#413833']]){
    const points=[];
    for(let i=0;i<23;i++){
     const a=i*TAU/23,jig=(.9+.071*cos(a*4)+.052*sin(a*9)+.044*sin(a*13))*scale;
     points.push(proj(x+.455*jig*cos(a),.016,z+shift+.804*jig*sin(a)))
    }
    area(col,...points)
   }
   for(let i=0;i<13;i++){
    const a=i*TAU/13,[u,v,k]=proj(x+.39*cos(a),.021,z+.66*sin(a));
    oval(u,v,k*.038,k*.018,i%3?'#756154':'#c1ad90')
   }
   focus(x,.23)
  }else{
   for(const n of [1.7,0,-1.7]){
    const zz=z+n;
    const [a,b,k]=proj(x,.04,zz);
    oval(a+k*.155,b,k*.42,k*.087,'#19243277');
    lane(x-.27,x+.27,zz-.23,zz+.23,.056,'#151e29');lane(x-.23,x+.23,zz-.20,zz+.20,.09,'#fa5712');
    const segment=(bottom,top,col)=>{
     const w=(y)=>.232-.205*y;
     const y=(v)=>b-k*v;
     poly(col,a-k*w(bottom),y(bottom),a-k*w(top),y(top),a+k*w(top),y(top),a+k*w(bottom),y(bottom))
    };
    segment(.045,.901,'#ff5a0b');segment(.29,.45,'#fffae6');segment(.61,.727,'#fff7e3');
    poly('#97310359',a,b-.045*k,a+.027*k,b-.898*k,a+.051*k,b-.898*k,a+.226*k,b-.045*k);
    oval(a,b-.884*k,k*.055,k*.027,'#953819')
   }
   focus(x,1.19)
  }
  return
 }
 const before=hazardProgress(h);
 const time=h.cleared?6:g.state==='watch'?g.t:0;
 const S=h.side,mid=-1.467,from=5.68;
 if(h.type==='ball'){
  const t=before*.68+clamp(time/2.37)*.32;
  const x=mid+S*(from-2*from*t);
  const rise=.221+(1-t)*.76*Math.abs(sin(TAU*t*2.5));
  const [a,b,k]=proj(x,rise,z);
  const rad=.226*k;
  oval(a,b+k*rise,rad*1.23,rad*.27,'#1e232d97');
  const m=C.createRadialGradient(a-.33*rad,b-.53*rad,.01*rad,a,b,1.1*rad);
  m.addColorStop(0,'#ffca68');m.addColorStop(.54,'#ff6f0c');m.addColorStop(1,'#862914');
  oval(a,b,rad,rad,m);
  C.save();C.translate(a,b);C.rotate(-S*t*43);
  line('#512512',rad*.085,-rad,0,rad,0);line('#512512',rad*.08,0,-rad,0,rad);
  for(let s of [-1,1]){
   C.beginPath();C.moveTo(s*.52*rad,-.81*rad);C.bezierCurveTo(s*.12*rad,-.28*rad,s*.12*rad,.28*rad,s*.52*rad,.81*rad);C.stroke()
  }
  C.restore();
  if(!inset&&z>cam.z+3)student(mid+S*from,z+.76,1,0);
  focus(x,.28+rise);
 }else{
  const lead=mid+S*(from-4.97*before-9.38*clamp(time/4.1));
  for(let i=3;i>=0;i--){
   const x=lead+S*i*.93,zz=z+.132*cos(i*4);
   const [a,b,k]=proj(x,.028,zz),p=i===0?1:.62;
   const stride=time>4.12?0:sin(13*clock+i*1.8);
   C.save();C.translate(a,b);C.scale(-S*k*p,k*p);
   oval(-.025,0,.435,.094,'#17182966');
   for(let s of [-1,1])line('#ff9c0a',.047,s*.076,-.213,s*(.067+stride*.089),-.023,s*(.067+stride*.089)+.074,-.023);
   C.translate(0,.013*stride);
   poly(i?'#ebac27':'#674134',-.21,-.21,-.48,-.456,-.156,-.364);
   oval(0,-.298,.369,.217,i?'#ffdf4c':'#eac896',-.073);
   oval(-.112,-.307,.232,.137,i?'#eda518':'#724e3b',.163);
   oval(.199,-.439,.131,.212,i?'#ffe055':'#fffbdb');
   oval(.225,-.608,.18,.182,i?'#ffdf4b':'#12654e');
   oval(.432,-.554,.139,.046,'#ff9016');oval(.286,-.629,.043,.046,'#12202d');oval(.298,-.646,.014,.015,'#fff');
   C.restore()
  }
  focus(lead,.995)
 }
}
function roadDetail(cv,h){
 const prior=C,base=cam,w=cv.width,height=cv.height;
 C=cv.getContext('2d',{alpha:false});C.lineJoin='round';C.lineCap='round';
 const f=h.type==='cones'?570:578,depth=h.type==='cones'?6.35:5.48;
 // A fixed view shows both lane edges. The close-up follows moving obstacles.
 const travel=g.state==='watch'?g.t:0;
 const progress=hazardProgress(h);
 let center=.16;
 if(h.type==='ball')center=-1.467+h.side*5.68*(1-2*(.68*progress+clamp(travel/2.37)*.32));
 else if(h.type==='ducks')center=-1.467+h.side*(6.84-4.97*progress-9.38*clamp(travel/4.1));
 cam={w,h:height,z:h.z-depth,dir:1,x:w/2,y:h.type==='cones'?-106:-130,eye:h.fixed?2.63:2.86,curve:turn(h.z)+center,slope:0,f};
 rect(0,0,w,height,grad(0,0,0,height,'#77834a','#74934c'));
 for(const [a,b,col] of [[-8.5,-6.15,'#e2ceb3'],[3.45,5.6,'#e2ceb3'],[-5.65,2.72,'#b9ad9d'],[-5.45,2.57,grad(0,0,0,height,'#777d84','#414759')],[-5.14,-5.06,'#fff2d7'],[-1.99,-1.88,'#ffbc1c'],[-1.77,-1.66,'#ffcd3b'],[2.22,2.32,'#fff2dc']])lane(a,b,h.z-3.05,h.z+9,0,col);
 hazardArt(h,true);
 rect(0,0,w,30,grad(0,0,0,30,'#0b152344','#0b152300'));C=prior;cam=base
}

function roadMarkings(j){
 const at=j.z+6;
 if(at-cam.z>108||at+15<cam.z)return;
 // The bus target is the front bumper. The line sits just ahead of it.
 if(j.type!=='walk'&&at+14>cam.z){
  const base=Math.max(at+5.75,cam.z+.55);
  if(base<at+13.9){
   lane(-124,124,base,at+14,.025,'#676e77');
   for(const [x,y] of [[-124,-6],[3,124]]){
    lane(x,y,at+14.26,at+15.86,.08,'#ddd5c7');
    if(at+3.93>cam.z)lane(x,y,at+3.94,at+5.48,.09,'#e7dece');
    lane(x,y,at+9.73,at+9.85,.038,'#ffbe40');lane(x,y,at+10.02,at+10.13,.038,'#ffcb41');
    lane(x,y,at+13.6,at+13.76,.051,'#f8e8c7');
    if(at+5.9>cam.z)lane(x,y,at+5.94,at+6.12,.051,'#f8e8c7')
   }
  }
 }
 if(j.z+1.3>cam.z+.6)lane(-1.65,2.38,j.z+1.34,j.z+1.83,.031,'#fff6d8');
 if(at+5.05>cam.z+.6){
  const base=Math.max(at+2.5,cam.z+.58);
  lane(-5.38,2.52,base,at+5.05,.025,'#31405840');
  for(let i=0;i<8;i++){
   const x=-5.16+i*.98;
   lane(x,x+.585,base,at+5.05,.033,'#fff9e7')
  }
 }
}
function junctionArt(j){
 const at=j.z+6,m=j.type==='signal',ped=j.type==='walk';
 if(at+17<cam.z||at-cam.z>99)return;
 if(m&&at+15.4>cam.z+2){
  const z=at+15.4,[x,y,k]=proj(3.22,0,z),[a,b]=proj(-.12,5.84,z);
  line('#344459',k*.18,x,y,x,b-.35*k,a-1.8*k,b-.35*k);
  line('#8e9ba2',k*.055,x-k*.046,y,x-k*.046,b-.39*k,a-1.8*k,b-.39*k);
  const ready=j.passed||j===g.junction&&g.green;
  for(let i of [0,1]){
   let u=a-i*2.18*k;
   C.save();C.translate(u,b);C.scale(k*1.33,k*1.33);
   box(-.464,-.34,.928,2.18,.101,'#efac28','#2b2a29',.064);
   box(-.384,-.262,.768,2.02,.081,'#122031');
   for(let d=0;d<3;d++){
    let on=d===(ready?2:0);
    let col=on?(ready?'#36ec89':'#ff3125'):'#303b39';
    oval(0,.156+d*.595,.24,.24,col);if(on)glow(0,.156+d*.595,.59,col+'8c')
   }
   C.restore()
  }
 }
 if(!m&&at+4.8>cam.z+1.4){
  const [a,b,k]=proj(3.11,0,at+4.8);
  signPost(a,b,k,2.76);
  if(!ped)octagon(a,b-2.71*k,k*.727);
  else warningSign(a,b-2.91*k,k*.94,false)
 }
 if(g.junction!==j||(g.manual&&j.passed))return;
 const active=g.state==='crossing',t=active?g.t:0;
 if(ped){
  for(let n=0;n<j.walkers;n++){
   const elapsed=t-(j.stride??.78)*n;
   // Old checkpoints can carry a shorter crossing. Match the saved light.
   const duration=clamp(j.until-.23-(j.walkers-1)*(j.stride??.78),3.8,WALK_TIME);
   const sign=j.flip?-1:1,u=clamp(elapsed/duration);
   const p=.8*u+.2*ease(u),x=-1.46+sign*(5.67-11.34*p);
   const gait=ease(Math.min(u,1-u)*12);
   const curb=-.088*ease((5.15-Math.abs(x+1.46))/.58);
   student(x,at+2.88+n*.58,4+n,p*11.34,-sign*(.78+.22*gait),curb,gait)
  }
 }else if(active){
  for(let n=0;n<(j.flow??(j.second?2:1));n++){
   const s=(n%2===0?1:-1)*(j.flip?-1:1),age=t-n*(j.interval??1.3);
   if(age<-.29||age>2.62)continue;
   const x=-1.5+s*(age-.95)*11.27,z=at+(s<0?11.82:7.84);
   // Project as one rigid car. The visible bumper changes only as its
   // end clears the actual viewer, which can be offset in the chase view.
   const distance=z-cam.z,centre=x+turn(z)-cam.curve-cam.slope*distance;
   const P=(u,h,t)=>{
    const k=cam.f/Math.max(.18,distance+u);
    return [cam.x+(centre-s*t)*k,cam.y+(cam.eye-h)*k,k]
   };
   const along=centre*s,near=along>2.12?1:along< -2.12?-1:0;
   C.globalAlpha=ease((age+.29)/.37)*ease((2.62-age)/.62);
   sedan(P,{body:palette[(g.bus.num+g.idx+n)%8],model:(g.idx+n)%3},near,-1);C.globalAlpha=1
  }
 }
}

const list=[];
function place(z,fn){list.push({z,fn})}
// Keep each property clear from the approach through the curbside stop.
const plotSpacing=stops[1].z-stops[0].z;
function onPlot(z,margin=0){
 const i=Math.round((z-stops[0].z)/plotSpacing);
 return i>=0&&i<4&&z>=stops[i].z-4-margin&&z<=stops[i].z+41
}
function roadside(i,z){
 if(cam.mini)return;
 const p=DerbyPlaces.of(g.bus.num)[i],parkland=DerbyPlaces.isPark(p);
 const w=20.7,x=16.4;
 const [u,v,k]=proj(x,.1,z);
 if(u-k*w/2>cam.w||u+k*w/2<0||z-cam.z<2)return;
 const left=5,right=28;
 const frontEdge=Math.max(cam.z+1,z-14.5);
 if(frontEdge<z){
  lane(left,right,frontEdge,z+8,.124,parkland?'#839743':'#989586');
  lane(left,right,frontEdge,z-13.92,.129,parkland?'#4b7240':'#d3c6a8');
  if(!parkland){
   lane(left,right,Math.max(frontEdge,z-10.6),z+5,.144,'#77787a');
   for(let x=10;x<=26;x+=3.18)lane(x,x+.092,Math.max(frontEdge,z-10.59),z-5.7,.152,'#e6dcbe');
   lane(5,27,Math.max(frontEdge,z-3.1),z+1,.154,'#dfceb0');
   lane(5,27,Math.max(frontEdge,z-3.16),z-3.07,.151,'#9e927d')
  }else{
   lane(5.1,16,Math.max(frontEdge,z-6.8),z-4.8,.156,'#ceb884');
   lane(14,16,Math.max(frontEdge,z-5.3),z+2,.158,'#dbc9a4')
  }
 }
 // The same transparent artwork is used on the neighborhood postcards.
 const art=DerbyPlaces.art(p),scale=k*w/640;
 const top=v-321*scale;
 C.drawImage(art,u-scale*320,top,640*scale,360*scale)
}
// Small details in the foreground give each block some depth. Keep students
// and sight lines clear and keep parked vehicles well away from moving traffic.
function frontage(i,z){
 if(cam.mini||cam.dir<0)return;
 const p=DerbyPlaces.of(g.bus.num)[i],green=DerbyPlaces.isPark(p);
 const [u,v,k]=proj(9.4,.13,z);if(u-4*k>cam.w)return;
 const start=Math.max(z-5.6,cam.z+.35);
 lane(4.98,12.8,start,z+2.85,.125,green?'#bca780':'#b3a897');
 lane(4.98,12.8,Math.max(start,z-2.5),z+1.8,.134,green?'#e3cda0':'#d9cdb6');
 lane(12.6,14.15,Math.max(start,z+.33),z+8.5,.138,green?'#d8bd91':'#c3b6a3');
 for(let j=6;j<13;j+=1.5)lane(j,j+.024,Math.max(start,z-2.45),z+1.8,.14,'#90887680');
 C.save();C.translate(u,v);C.scale(k,k);
 const bench=green||p.id==='rose'||p.id==='library'||p.id==='neck'||p.id==='opera'||p.id==='diner';
 const dark='#21383f',wood=green?'#995635':'#824334';
 if(bench){
  oval(-.07,.01,1.75,.17,'#27233666');
  for(let a of [-1.22,1.22]){
   rect(a-.063,-1.06,.12,1.06,dark);rect(a-.16,-.1,.32,.1,dark);
   rect(a-.07,-.71,.15,.3,dark);
  }
  for(let j=0;j<3;j++){
   rect(-1.43,-1.12+j*.18,2.86,.155,wood);
   rect(-1.43,-1.13+j*.18,2.86,.034,'#edb278')
  }
  poly('#c18b5d',-1.42,-.55,1.42,-.55,1.5,-.45,-1.5,-.45);
  rect(-1.5,-.46,3,.125,wood);
  for(let a of [-1.27,1.27])rect(a-.115,-.73,.23,.055,dark)
 }
 function planter(x){
  oval(x,.032,.78,.116,'#22253754');poly('#854930',x-.57,-.47,x+.57,-.47,x+.44,0,x-.44,0);
  rect(x-.62,-.54,1.24,.153,'#cc8553');rect(x-.62,-.54,1.24,.035,'#ffd399');
  oval(x,-.68,.61,.35,'#3a5836');oval(x+.04,-.81,.52,.285,'#65813c');
  for(let j=0;j<21;j++){
   const a=x+.44*cos(j*3.8)*sin(j),b=-.85+.194*cos(j*4.2);
   oval(a,b,.065,.061,['#fff1cd','#ffb219','#d8561d','#f8ca4a'][j%4])
  }
 }
 if(bench){planter(2.38);planter(-2.18)}
 else{
  for(let j=0;j<3;j++)planter(.96+1.36*j);
  // Put the rack behind the back wheel, leaving the bicycle silhouette clear.
  C.save();C.translate(-1.02,0);C.lineJoin='round';C.lineCap='round';
  oval(-.22,.01,1.73,.112,'#3a36334d');
  for(let cx of [-1.45,-.78]){
   for(let side of [-1,1])box(cx+.23*side-.095,-.077,.19,.045,.02,'#263942');
   const u=new Path2D();
   u.moveTo(cx-.23,-.074);u.lineTo(cx-.23,-.74);
   u.bezierCurveTo(cx-.23,-1.02,cx+.23,-1.02,cx+.23,-.74);u.lineTo(cx+.23,-.074);
   C.strokeStyle='#384c58';C.lineWidth=.078;C.stroke(u);
   C.strokeStyle='#adc3cc';C.lineWidth=.027;C.stroke(u)
  }
  for(const x of [-.57,.63]){
   oval(x,-.006,.39,.031,'#17293988');
   if(k>27)for(let i=0;i<8;i++){
    const a=i*Math.PI/8,dx=.32*cos(a),dy=.32*sin(a);
    line('#647984',.011,x-dx,-.36-dy,x+dx,-.36+dy)
   }
   for(const [color,r,width] of [['#142431',.332,.056],['#e3ebdf',.302,.019]]){
    C.beginPath();C.arc(x,-.36,r,0,TAU);C.strokeStyle=color;C.lineWidth=width;C.stroke()
   }
   oval(x,-.36,.048,.048,'#344852')
  }
  const frame=(...pts)=>{line('#073e51',.061,...pts);line('#11b9be',.033,...pts)};
  line('#17222b',.032,-.57,-.375,-.035,-.44,.048,-.285,-.57,-.338);
  line('#425561',.047,-.13,-.81,-.19,-1.005);
  frame(-.57,-.36,-.128,-.844,.016,-.356,-.57,-.36);
  frame(-.128,-.844,.408,-.863,.016,-.356);
  frame(.385,-.925,.495,-.555,.63,-.36);
  line('#425966',.042,.393,-.92,.354,-1.056,.552,-1.078);
  line('#152834',.059,.493,-1.07,.598,-1.082);
  box(-.343,-1.023,.302,.074,.035,'#30272b');
  oval(.016,-.356,.091,.091,'#152c38');oval(.016,-.356,.054,.054,'#93a9ab');
  line('#2c3e48',.032,.016,-.356,.094,-.218);
  line('#13202e',.04,.038,-.215,.146,-.215);
  oval(-.32,-.88,.049,.034,'#db3e23');
  C.restore()

 }
 C.restore();
}
function parked(x,z,tone){
 const [a,b,k]=proj(x,.15,z);if(a-1.2*k>cam.w)return;
 C.save();C.translate(a,b);C.scale(k,k);
 oval(-.24,.025,1.64,.177,'#1e263378');
 for(let j of [-.93,.69])box(j,-.55,.25,.55,.07,'#152335');
 box(-1,-.98,2,.81,.16,tone);
 poly(tone,-1,-.8,-.78,-1.54,.78,-1.54,1,-.8);
 poly('#25364c',-.83,-.93,-.69,-1.46,.69,-1.46,.83,-.93);
 poly('#6585a0',-.7,-1.36,-.67,-1.45,.66,-1.45,.72,-1.29);
 rect(-.16,-.89,.32,.05,'#e64839');rect(-1,-.49,2,.19,'#243143');
 for(let x of [-.96,.51]){rect(x,-.78,.45,.195,'#bd3237');rect(x+.05,-.672,.23,.05,'#ffd0aa')}
 rect(-.24,-.59,.48,.21,'#eed9af');C.restore()
}
for(let i=0;i<4;i++){
 const z=stops[i].z+29;
 place(z,()=>roadside(i,z));
 place(z-18.5,()=>frontage(i,z-18.5));
 place(z-7.5,()=>{
  const p=DerbyPlaces.of(g.bus.num)[i];
  if(cam.mini||DerbyPlaces.isPark(p))return;
  if(!['storm','hook','hose'].includes(p.id))parked(23.9,z-7.5,['#b6c9cd','#326f7e','#905447','#d9c492'][i]);
  if(['bigy','rose','diner','wings','hospital'].includes(p.id))parked(20.95,z-7.5,'#334359')
 });
 place(z-21.5,()=>{
  if(cam.mini)return;
  fringe(19.5,z-21.5,8.7+sin(i*1.8),g.bus.num+i+3);
  fringe(24.5,z-22.7,9.4,g.bus.num+i+4);
  if(cam.chase){
   fringe(13.25,z-31.8,6.9,g.bus.num+i);
   fringe(16.9,z-31,7.7,g.bus.num+i+1)
  }
 });
 place(z-3,()=>{if(!cam.mini)for(let j=0;j<6;j++)fringe(32+j*4.5,z-3,8+1.8*cos(j*1.7),g.bus.num+j+i*4)});
 place(z+7,()=>{if(!cam.mini)for(let j=0;j<6;j++)fringe(8.45+j*4.9,z+7,7+2.2*Math.sin(j*5),g.bus.num+i*3+j)});
 place(z-9,()=>{if(!cam.mini)fringe(27,z-9,7,g.bus.num+i+2)})
}

// Neighborhoods are selected per bus. Draw only visible blocks.
for(let i=-8;i<=45;i++){
 const z=i*14+2;
 for(const side of [-1,1]){
  const zz=z+(side===1?2:0);
  if(side>0&&onPlot(zz,14)||zz>510&&zz<580||inCross(zz)||inCross(zz+10)||junctions.some(at=>zz>at+22&&zz<at+37))continue;
  place(zz,()=>{
   const area=sector(zz);
   if(area==='woods'||area==='river'||area==='green'||area==='park'&&side===1)return;
   const home=area==='hill'&&i%3===1;
   if(home)return;
   const X=side===1?8.7:-10.6;
   house(X+(area==='hill'?1.9*side:0),zz,Math.abs(i+6*side)+g.bus.num,area==='shops'?2:0);
  });
 }
}
for(let i=-5;i<117;i++){
 const z=5*i;
 place(z,()=>{
  if(sector(z)!=='river')return;
  for(const x of [-7.9,8.07]){
   if(x>0&&onPlot(z,19))continue;
   const dir=cam.dir;
   sideFace(x,z,5.2*dir,.14,.21,'#5e6369');
   sideFace(x,z,5.2*dir,.84,.13,'#235254');
   sideFace(x,z,5.2*dir,.98,.05,'#d2d8bf');
   for(let j=0;j<4;j++)sideFace(x,z+dir*j*1.25,.095*dir,.25,.66,'#294950');
   front(x-.14,z,.28,.1,1,'#505256');front(x-.17,z,.35,1.1,.15,'#f1dbab')
  }
 })
}
for(let i=0;i<88;i++){
 const z=i*6.1+1;
 place(z,()=>{
  let type=sector(z);if(cam.mini||openSight(z)||!['woods','park','hill'].includes(type))return;
  for(const side of [-1,1]){
   if(type==='park'&&side<0)continue;
   if(side>0&&onPlot(z,11))continue;
   const x=side*(type==='hill'?17:11.4)+cos(i*17),[a,b,k]=proj(x,0,z);
   const h=k*(type==='woods'?13:9)+k*2*sin(z);
   if(a+.5*h<0||a-.5*h>cam.w)continue;
   drawTree((i*5+side+g.bus.num)%8,a-h*.4,b-h,h*.8,h);
   if(type==='woods'){
    const [u,v,r]=proj(x*1.7,0,z+3);drawTree((i*7+g.bus.num)%8,u-r*7,v-r*18,14*r,18*r)
   }
  }
 })
}
place(559,()=>landmark(small?4.4:1.9,559,true));
// School drop-off loop with a raised walkway and a striped crossing.
place(558,()=>{
 if(cam.mini)return;
 lane(-23,23,548,559,.01,'#7e9349');lane(-2,9,548,559,.013,'#d6c5aa');
 lane(-23,23,539,548,.015,'#606a77');lane(-23,23,547.7,548.1,.02,'#e5cb7d');
 lane(-23,23,547.55,547.81,.02,'#ad8734');
 for(let i=-14;i<16;i+=1.6)if(i<-5||i>3)lane(i,i+.9,543,543.13,.03,'#f9c342');
 for(let i=-5.35;i<=2.4;i+=1.02)lane(i,i+.56,536,539,.03,'#fff4db');
 lane(-1.28,2.2,534.6,534.94,.04,'#fff5dc');
 for(let x of [-8,-5,-4,10,11,12,14]){
  let [a,b,k]=proj(x,.02,553);
  oval(a,b,k*1.34,k*.13,'#404b36');oval(a,b-k*.46,k*1.13,k*.68,'#304a37');oval(a+k*.17,b-k*.78,k*.9,k*.48,'#657f36');oval(a+k*.51,b-k*1.01,k*.58,k*.21,'#abc556')
 }
});
const treeList=[];
for(let i=-9;i<59;i++){
 let z=i*11.7+2.9;
 for(let side of [-1,1]){
  let zz=z+(side<0?4:0);
  if(side>0&&onPlot(zz,11)||zz>536&&zz<562||openSight(zz)||stops.some(s=>Math.abs(s.z+11-zz)<6))continue;
  let x=side===1?(i%3===0?7.6:5.5):(i%3===1?-10.45:-8.75);
  if(zz>38&&zz<93||zz>506)x*=1.18;
  const t={x,z:zz,ht:7+4.4*rnd(),id:Math.abs(i*3+side)%8};treeList.push(t);
  place(zz,()=>{
   if(g.parade&&x>0&&zz>505&&zz<535)return;
   if(sector(zz)==='river'||sector(zz)==='green'&&stops.some(s=>Math.abs(s.z+19-zz)<9))return;
   const [a,b,k]=proj(x,.1,zz),h=k*t.ht,w=h*.8;if(a+w/2<0||a-w/2>cam.w||h>cam.h*5)return;
   drawTree((t.id+g.bus.num-51)%8,a-w/2,b-h,w,h)
  })
 }
 if(i%2&&!inCross(z)&&!inCross(z+8)){place(z,()=>lamp(-5.87,z));if(!onPlot(z+8,7)&&!stops.some(s=>Math.abs(s.z+12-z-8)<6||Math.abs(s.z-9-z-8)<5))place(z+8,()=>lamp(3.11,z+8))}
}
for(let i=0;i<4;i++){
 const s=stops[i];
 place(s.z-9,()=>roadSign(3.25,s.z-9,-1));
}
// Streetfronts sit beyond the crossing, with a continuous clear sight line.
function shop(x,z,index){
 const [a,b,k]=proj(x,0,z);
 if(a+k*6<0||a-k*6>cam.w)return;
 const cached=materials.shopfronts;
 if(!cached[index])cached[index]=paint(640,544,()=>{
 C.translate(320,528);C.scale(64,64);
 const tone=['#ae553e','#c2915a','#974735','#824537'][index],awning=['#154f5b','#933c32','#274e41','#31455a'][index],trim='#ffe7b2';
 rect(-4.63,-7.8,9.26,7.8,tone);
 C.drawImage(materials.brick,-4.63,-7.8,9.26,7.8);
 rect(-4.63,-7.65,9.26,.6,grad(0,-7.65,0,-7.05,'#321c2589','#321c2500'));
 for(let j=-4.42;j<4.6;j+=.48)rect(j,-7.54,.16,.22,'#edcf9e');
 rect(-4.77,-7.88,9.54,.22,trim);rect(-4.71,-7.5,9.42,.14,'#512f29');
 rect(-4.71,-.19,9.42,.19,'#7b6d60');
 for(let n=-3;n<=3;n+=2){
  rect(n-.67,-6.92,1.34,2.3,trim);rect(n-.57,-6.83,1.14,2.09,'#21394b');rect(n-.57,-6.83,.55,1.98,'#547381');
  C.drawImage(materials.glass[(n+index+3)%3],n-.57,-6.83,1.14,2.09);
  rect(n-.77,-7.04,1.54,.15,trim);rect(n-.78,-4.53,1.6,.114,'#431f1eb5');
  rect(n-.79,-4.64,1.58,.15,trim);rect(n-.65,-5.9,1.3,.07,trim);rect(n-.04,-6.86,.08,2.21,trim)
 }
 rect(-4.5,-4.19,9,.92,awning);label(['VALLEY MUSIC','BAKERY','BOOKS','PIZZA'][index],0,-3.76,.72,'#fff7db','Oswald',8);
 rect(-4.5,-3.34,9,.06,trim);
 for(let n of [-4.08,.92]){
  rect(n,-2.87,3.16,2.6,trim);rect(n+.1,-2.66,2.96,2.28,'#365871');
  rect(n+.1,-2.66,2.96,2.28,grad(0,-2.66,0,-.38,'#162537','#577787','#2c4658','#231e24'));
  for(let light of [.55,1.55,2.5]){
   glow(n+light,-2.22,.47,'#ffce5382');oval(n+light,-2.22,.085,.061,'#fff0bb')
  }
  for(let j=0;j<9;j++){
   const ht=.1+.34*(.5+.5*cos(2.75*j+index));
   rect(n+.16+j*.32,-.56-ht,.29,ht,['#cb653a','#ecaf55','#498578','#cdd5c4'][(j+index)%4])
  }
  rect(n+.11,-.58,2.96,.2,'#846347');
  rect(n+1.54,-2.67,.08,2.34,trim);
  poly('#ffeabe45',n+.1,-.43,n+.1,-1.5,n+1.0,-2.65,n+2.44,-2.65)
 }
 rect(-.82,-2.81,1.64,2.81,'#253849');rect(-.55,-2.49,1.1,1.6,'#568387');
 rect(.29,-1.19,.09,.44,trim);rect(-4.56,-2.87,9.11,.27,'#16243583');
 for(let m=0;m<16;m++){
  const x=-4.54+m*.57;
  rect(x,-3.22,.573,.47,m%2?trim:awning);
  rect(x,-3.22,.573,.36,'#fff6e745');
  oval(x+.285,-2.77,.284,.09,m%2?trim:awning)
 }
 });
 oval(a-k*.43,b,5.23*k,.32*k,'#10263860');
 C.drawImage(cached[index],a-5*k,b-8.25*k,10*k,8.5*k)
}
function fringe(x,z,sz,kind){
 if(scale<=.81&&(Math.abs(x)>31||z-cam.z>78))return;
 const [a,b,k]=proj(x,0,z),h=k*sz;
 if(a+h*.46<0||a-h*.46>cam.w)return;
 oval(a,b,h*.4,h*.042,'#273c2d36');drawTree(kind%8,a-h*.405,b-h,h*.81,h)
}
function fence(x,z,L){
 sideFace(x,z,L,.81,.11,'#ede4c9');sideFace(x,z,L,.26,.12,'#e3dbbb');
 for(let n=0;n<L;n+=1.55){
  front(x-.064,z+n,.128,0,1.14,'#ffecc9');
  sideFace(x+.056,z+n,.132,0,1.14,'#b7a47f')
 }
}
for(let i=0;i<3;i++){
 const at=junctions[i];
 for(let side of [-1,1]){
  for(let n=0;n<5;n++){
   const x=(11+n*9.94)*side-1.42,z=at+24+n*.44;
   place(z,()=>{
    if(cam.mini)return;
    if(n>0&&['woods','park','hill'].includes(g.bus.terrain[i+1])||g.junctions[i].type==='walk'){
     if(n%2)house(x,z,3+n,0);
     else fringe(x,z,9+n,n+i+2)
    }else if(g.bus.terrain[i+1]!=='river'||n<2)shop(x,z,(i+n+g.bus.num+(side>0?2:0))%4);
    else fringe(x,z,10,n+3)
   });
   place(z-1.2,()=>{if(!cam.mini)fringe(x+4.73*side,z-1.2,6.15+sin(x),n+i)})
  }
  // Short hedges and fences on the near side of each junction.
  const u=side*9-1.38;
  place(at-5,()=>{if(!cam.mini)fence(u,at-5,14.4)});
  for(let n=0;n<5;n++){
   const z=at-13+n*5.6,x=side*(12.6+3.7*(n%2))-1.1;
   place(z,()=>{
    if(cam.mini||side>0&&onPlot(z))return;
    fringe(x,z,7+.76*n,i*2+n);
    fringe(x+7.6*side,z,8.8,i*3+n+4)
   })
  }
 }
}
for(let i=0;i<65;i++){
 const z=9*i+5;
 if(inCross(z))continue;
 place(z,()=>{
  if(cam.mini||sector(z)==='river')return;
  for(let side of [-1,1]){
   if(side>0&&onPlot(z,8))continue;
   const x=side*(22.4+3*sin(i*5))+1;
   fringe(x,z,9+2*sin(i*11),i+g.bus.num+side);
   if(z-cam.z>23)fringe(x*1.57,z,12+sin(i*9),i*3+g.bus.num-side)
  }
 })
}

list.sort((a,b)=>b.z-a.z);
function street(w,h,mini,chase=false,curb=false,carLens=null){
 const dir=mini?-1:1;
 let z=g.z-(mini?BUS_LENGTH:1.5);
 let f=mini?Math.min(w*1.13,h*1.57):Math.min(w*.714,H*1.46);
 const bob=0;
 cam={w,h,z,dir,mini,curb,chase,x:w*(mini?.54:.494),y:mini?h*.36:H*(small?.424:.355)+bob,eye:mini?2.55:2.44,curve:turn(z),slope:direction(z),f};
 if(chase){
  // Keep a constant lens and follow distance. Ease the viewing angle
  // slightly over crosswalks, independent of player input and simulation phase.
  const jDist=Math.min(...junctions.map(v=>Math.abs(v+5-g.z)));
  const liftAtStop=reduced?0:ease((43-jDist)/35);
  f=Math.min(w*.884,H*.97);
  const horizon=H*((small?.202:.135)-.022*liftAtStop),lift=10.34+1.93*liftAtStop;
  const D=BUS_LENGTH+10.34*f/((small?.718:.72)*H-H*(small?.202:.135));
  const offset=g.parade?-(small?4.6:7.5):small?2.35:4.0,anchor=g.z-BUS_LENGTH/2,s=direction(anchor);
  z=g.z-D;cam={w,h,z,dir,mini,curb,chase,
   x:w*.49-offset*f/D,y:horizon+bob*.42,eye:lift,curve:turn(anchor)+s*(z-anchor)-offset,slope:s,f}
 }
 if(curb){
  cam.curve+=2.3;cam.x=w*.25;
 }
 if(!mini&&!chase){
  cam.curve+=.16+g.offset;
  if(!reduced){
   const distance=Math.min(...stops.slice(0,4).map(s=>Math.abs(s.z-g.z)));
   const look=ease((62-distance)/48);
   cam.f*=1-look*.124;cam.x-=look*w*.045
  }
 }
 if(carLens){
  z=g.z-8.8*.3048;
  cam={...cam,x:carLens.cx,y:carLens.cy,eye:carLens.eye*.3048,curve:turn(z)+(carLens.offset||0),slope:direction(z),z,f:carLens.f}
 }
 const cache=mini?(curb?still[2]:still[1]):still[0];
 const reuse=!g.v&&cache.cv&&cache.x===cam.x&&cache.curve===cam.curve&&cache.scene===g&&cache.z===z&&cache.w===w&&cache.h===h&&cache.f===cam.f&&cache.scale===scale;
 if(reuse)C.drawImage(cache.cv,0,0,w,h);
 else{
 const target=C;
 if(!g.v){
  const cv=cache.cv||(cache.cv=document.createElement('canvas'));
  cv.width=Math.ceil(w*scale);cv.height=Math.ceil(h*scale);
  C=cv.getContext('2d',{alpha:false});C.setTransform(cv.width/w,0,0,cv.height/h,0,0);C.lineCap=C.lineJoin='round';
  Object.assign(cache,{scene:g,z,w,h,curve:cam.curve,x:cam.x,f:cam.f,scale});
 }
 ground();
 // Distant treeline beyond the near blocks.
 if(!mini){
  const farY=cam.y+cam.f*(chase?cam.eye/150:.0145);
  C.save();C.beginPath();C.rect(0,0,w,farY);C.clip();
  for(let j=-9;j<=9;j++){
   const hei=H*(.065+.077*(.5+.5*cos(j*21.5)));
   const left=.5*W+W*j*.081-W*cam.slope*.6;
   C.globalAlpha=chase?.83:.65;drawTree((j+11)%8,left-hei*.71,farY+.028*H-hei,hei*1.42,hei)
  }
  C.restore();
  const haze=g.day?.winter?'#d4e6f399':g.day?.wet?'#aecadd88':'#ffe3ac61';
  rect(0,farY-H*.09,w,H*.121,grad(0,farY-H*.09,0,farY+H*.031,'#ffffff00',haze,haze,'#ffffff00'))
 }
 if(!mini){
  for(const t of treeList){
   if(g.parade&&t.x>0&&t.z>505&&t.z<535)continue;
   if(t.z-z<1.6||t.z-z>70||sector(t.z)==='river')continue;
   materials.shadowTree(t.x,t.z,t.ht)
  }
 }
 const horizonLimit=mini?65:scale<=.81?102:125;
 for(let n=0;n<list.length;n++){
  const l=list[mini?list.length-1-n:n],d=(l.z-z)*dir;
  if(d<1||chase&&d<(small?6:9))break;
  if(d>horizonLimit)continue;
  C.globalAlpha=clamp((horizonLimit+1-d)/(mini?13:26));l.fn()
 }
 C.globalAlpha=1;
 if(target!==C){C=target;C.drawImage(cache.cv,0,0,w,h)}
 }
 C.globalAlpha=1;
 if(!mini){
  for(const j of g.junctions)junctionArt(j);
  commuters();
  if(g.hazard&&(g.hazard.fixed||g.hazard.type==='ice'||g.hazardActive))hazardArt(g.hazard);
  for(let i=0;i<4;i++){const signZ=stops[i].z+19.3;if(signZ-g.z>2&&signZ-g.z<79)roadSign(3.24,signZ,i)}
  if(g.idx<4&&!['sweep','close'].includes(g.state)){
   for(let j=1;j>=0;j--){
    const timing=boardingTime(j);
    const u=g.state==='board'?clamp((g.t-timing.start)/timing.duration):0;
    if(u>=1)continue;
    const m=.66*u+.34*ease(u),dist=(3.09+.91*j)*m;
    const turn=ease((m-.045)/.92),x=4.08+.14*j-(2.49+.14*j)*turn;
    const facing=-.15-.68*ease(u/.4)-.14*ease((u-.72)/.25);
    const rise=-.084*ease((3.52-x)/.48)+.37*ease((u-.82)/.18);
    const alpha=C.globalAlpha;
    C.globalAlpha=alpha*(1-ease((u-.944)/.056));
    student(x,g.dest.z+1.18+.91*j-dist,g.idx*2+j,dist+.94*turn,facing,rise,ease(u/.11));
    C.globalAlpha=alpha
   }
  }
  if(!g.day?.winter&&!g.day?.wet)glow(w*.84,h*.08,w*.45,'#ffe39447');
  rect(0,0,w,h*.26,grad(0,0,0,h*.26,'#002a4680','#005e8600'));
 }
 if(mini&&!curb&&g.oncoming)for(const c of g.oncoming){
  if(c.z>=cam.z-2.34)continue;
  C.globalAlpha=clamp((c.z-g.z+29)/5);
  roadCar({...c,rear:false,d:c.z-g.z-2.12,mode:'traffic'});C.globalAlpha=1
 }
 for(const c of g.cars){
  if(c.mode==='waiting'||c.mode==='gone'||curb)continue;
  C.globalAlpha=c.mode==='coming'?ease(c.age/.28):c.mode==='leaving'?ease((1.2*g.day.pace-c.age)/.41):ease((72-c.d)/12);
  if(chase){
   if(!c.rear||c.runner&&c.d<=10)roadCar(c)
  }else if(c.rear===mini&&c.d>-.75)car(c);
  else if(c.rear!==mini&&c.d<-BUS_LENGTH-2.2)roadCar(c);
  C.globalAlpha=1
 }
 if(chase)coach();
 if(curb){
  poly('#ffb913',0,0,w*.164,0,w*.154,h,0,h);
  for(let i=0;i<3;i++)line('#142230',h*.027,0,h*(.58+i*.109),w*.158,h*(.50+i*.10));
  return
 }
 if(mini){
  poly('#f3ae14',w*.97,0,w,0,w,h,w*.80,h,w*.814,h*.27);
  poly('#142439',w*.97,0,w,0,w,h*.22,w*.82,h*.36,w*.82,h*.25);
  for(let i=0;i<3;i++)line('#142230',h*.028,w*.81,h*(.56+i*.10),w,h*(.64+i*.12));
  rect(0,0,w,h,grad(0,0,w,h,'#daffff29','#33141100','#0073af14'))
 }
}
function rearview(chase){
 const nearSchool=ease((g.z-478)/36);
 const w=small?W*(.283-nearSchool*.058):Math.min(W*.185,H*.318),h=small?Math.min(H*.137,W*.25):Math.min(H*.218,w*.78);
 const x=small?W*.036:W*.047,y=H*(small?.176:.198);
 const hot=g.danger?.rear||g.liveCam?.rear;
 line('#0c1623',14,0,y+h*.64,x+w*.25,y+h*.64);line('#536478',4,0,y+h*.64-4,x+w*.25,y+h*.64-4);
 box(x-7,y-7,w+14,h+14,19,'#101f2c',hot?'#ff583c':'#546374',hot?5:2);
 C.save();C.translate(x,y);
 box(0,0,w,h,13);C.clip();street(w,h,true);C.restore();
 if(g.armSwing>.01){
  const swing=g.armSwing,bx=x+w*(.9-.19*swing),by=y+.74*h;
  line('#17212c',h*.05,x+w*.92,by,bx,by);octagon(bx,by,h*.184*swing)
 }
 mirror={x:x+w*.5,y:y+h};
 if(g.state==='sweep'){
  const rx=W-x-w;
  for(const p of [x,rx])box(p-5,y-5,w+10,h+10,16,null,'#75efba',4);
  C.save();C.translate(rx,y);box(0,0,w,h,13);C.clip();street(w,h,true,false,true);C.restore()
 }
}
// A stable field of drops or flakes. Derive positions from simulation time
// so pausing, resizing and varying frame rates don't shuffle the weather.
function weather(day,bottom,time,open=false){
 if(!day||!day.wet&&!day.winter)return;
 const rain=day.wet,heavy=day.sky==='storm'||day.sky==='squall';
 const t=reduced?0:time,horizon=H*(open?.2:.36);
 C.save();C.beginPath();C.rect(0,0,W,bottom);C.clip();
 rect(0,0,W,bottom,grad(0,0,0,bottom,rain?'#16314b70':'#abc5d74d',rain?'#43637f40':'#d3e9fc38',rain?'#243c5e46':'#7cb4cf27'));
 rect(0,horizon-.14*H,W,.32*H,grad(0,horizon-.14*H,0,horizon+.18*H,'#c5dcef00',heavy?'#d4e9ff3a':'#d4e9ff18','#e5f4ff00'));
 const m=clamp(Math.sqrt(W*bottom/650000),.54,1.21);
 const count=Math.round((heavy?295:day.sky==='ice'?62:156)*m);
 const spacing=bottom+40,span=W+54;
 for(let i=0;i<count;i++){
  const s=.46+.54*((i*97)%131)/131;
  const speed=rain?(heavy?1.57:1.31)*s:(heavy?.28:.161)*s;
  const y=((i*.763932+speed*t)%1)*spacing-20;
  const wind=rain?(heavy?.265:.134):heavy?.56:.123;
  const x=(((i*.356157-speed*t*wind*spacing/span)%1+1)%1)*span-27+(rain?0:8*sin(t*1.4+i));
  if(rain){
   const h=(heavy?29:21)*m*s;
   line(i%3?'#d8ecff61':'#c7e6f049',(.48+.85*s)*m,x,y,x-wind*h,y+h)
  }else{
   const r=(.4+2.29*s*s)*m;
   if(heavy&&s>.81)line('#f5fcff74',r*1.6,x,y,x-r*1.52,y+r*1.54);
   oval(x,y,r,r,i%3?'#faffffe0':'#fbffff9c')
  }
 }
 // A few beads gather around the unswept edges of the glass.
 if(rain&&!open)for(let n=0;n<(heavy?46:27);n++){
  const r=(1.2+1.25*(1+cos(n*4.98)))*m;
  const x=W*(.031+.063*((n*.704)%1));
  const a=n%2?W-x:x,b=bottom*((n*.6123+t*.027*r)%1);
  oval(a,b,r,1.4*r,'#132c423b');oval(a,b-r*.24,r*.87,r*1.24,'#cdecff45');
  oval(a-r*.27,b-r*.86,.41*r,.24*r,'#f9ffffb8')
 }
 C.restore()
}
function wiper(day,time,top){
 const active=day&&(day.wet||day.winter)&&!reduced;
 const cycle=active?day.sky==='storm'?1.56:day.sky==='squall'?2.34:day.wet?3.32:5.6:1;
 const t=active?Math.min(1,(time%cycle)/Math.min(1.6,cycle)):0;
 const sweep=.5-.5*cos(t*TAU);
 const reach=Math.min(1.12,Math.asin(Math.min(.96,.42*H/(.34*W))));
 const blade=.337*W,thickness=clamp(H*.0095,3.2,10);
 C.save();C.translate(.08*W,top);C.rotate(-sweep*reach);
 line('#101a24',thickness*.8,0,0,blade*.16,-.036*H,blade*.48,-.031*H);
 line('#121d28',thickness,.014*W,-.04*H,blade,-.028*H);
 line('#93a1ad',1,.014*W,-.04*H-thickness*.23,blade,-.028*H-thickness*.23);
 oval(blade*.48,-.035*H,thickness*.84,thickness*.67,'#1a2736');C.restore()
}
function cockpit(){
 const w=W,h=H,top=small?.743*h:.754*h;

 poly('#11202b',0,0,.04*w,0,.022*w,top,0,top);poly('#283c50',w,0,.96*w,0,.981*w,top,w,top);
 poly('#efa413',0,0,.01*w,0,.006*w,top,0,top);poly('#f7ad14',w,0,.99*w,0,.994*w,top,w,top);
 // The bus hood, rub strips, wiper blades and instrument panel.
 const yy=top-h*.061;
 poly(grad(0,yy,0,top,'#ffdd5f','#ffb31c','#c77b0d'),w*.261,yy,w*.747,yy,w*.89,top,w*.13,top);
 line('#ffeb88',2,w*.275,yy+1,w*.738,yy+1);
 poly('#fff4ae69',w*.35,yy+2,w*.46,yy+2,w*.34,top-5,w*.2,top-5);
 line('#a9651680',1.8,w*.325,yy+2,w*.22,top);
 line('#fff3b2b8',2,w*.675,yy+1,w*.78,top);
 poly('#98671966',w*.715,yy+1,w*.745,yy+1,w*.88,top,w*.84,top);
 for(let f of [0,1]){
  C.save();if(f){C.translate(w,0);C.scale(-1,1)}
  poly('#7141134d',w*.167,top,w*.286,yy+2,w*.33,yy+3,w*.241,top);
  wiper(g.day,clock,top);
  C.restore()
 }
 rect(0,top-4,w,h,grad(0,top,0,h,'#465a69','#1a2a39','#0a1521','#06111b'));rect(0,top,w,5,'#172431');rect(0,top+5,w,1.2,'#62717b');
 // Continuous dashboard trim beneath the left wheel and twin pedals.
 materials.dashboardTexture(top+6);
 rect(0,top+8,w,h*.043,grad(0,top+8,0,top+8+h*.043,'#13233155','#13233100'));
 line('#0a1728',1.6,0,h*.974,w,h*.974);
 line('#455b6c',.75,0,h*.976,w,h*.976);
 if(['board','sweep','close'].includes(g.state)){
  const t=g.state==='close'?1-ease(g.t*2.2):ease(g.t*2.6);
  poly('#101f2d',w,top,w*(.98-.048*t),top,w*(.96-.04*t),0,w,0);
  line('#c6c6ad',3,w*(.99-.04*t),top,w*(.97-.04*t),0)
 }
}
const still=[{},{},{}];
let scale=1;
function prepare(bus){
 makeArt();for(const p of DerbyPlaces.of(bus.num))DerbyPlaces.art(p);
 for(const item of still)item.scene=null
}
function draw(canvas,state,chase=false,budget=1){
 g=state;clock=g.clock;
 W=canvas.clientWidth;H=canvas.clientHeight;
 if(W<=0||H<=0)return;
 const dpr=scale=Math.min(1.65,window.devicePixelRatio||1,Math.sqrt(1160000/(W*H)))*budget;
 if(canvas.width!==Math.round(W*dpr)||canvas.height!==Math.round(H*dpr)){canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr)}
 C=canvas.getContext('2d',{alpha:false});C.setTransform(dpr,0,0,dpr,0,0);C.lineJoin='round';C.lineCap='round';
 makeArt();small=W/H<1.05;
 if(chase){
  street(W,H,false,true);weather(g.day,H,clock,true);
  rect(0,H*.742,W,H*.26,grad(0,H*.742,0,H,'#00101e00','#0016299e','#071625ef'))
 }else{
  C.save();C.beginPath();C.rect(0,0,W,H*.755);C.clip();
  street(W,H*.78,false);weather(g.day,H*.76,clock);C.restore();cockpit()
 }
 if(state.parade){
  if(state.parade>2.6)for(let j=0;j<4;j++){
   const age=state.parade-2.92-j*.60;
   if(age<0)continue;
   const steps=Math.min(5.9,age*1.73);
   student(1.65+Math.min(steps,2.72)+(j%2?-.34:.26)*ease((steps-1.84)/1.5),g.z-3.11+Math.max(0,steps-2.72),j,steps,.95-.80*ease((steps-2.19)/1.06),.31*(1-ease(steps/.67)),ease((5.9-steps)/.6))
  }
 }else rearview(chase);
 return mirror
}
function postcard(cv,p){
 makeArt();
 const old=C;C=cv.getContext('2d',{alpha:false});
 cv.width=896;cv.height=358;C.translate(80,0);
 rect(-80,0,896,358,grad(0,0,0,263,'#4fa4c6','#aedfe2','#ffe1af'));
 if(sky.naturalWidth)C.drawImage(sky,-86-(p.idx%3)*90,-24,1200,322);
 for(let i=0;i<15;i++){
  const h=92+Math.sin(i*7+p.bus)*34,x=67*i-80;
  C.drawImage(trees[(p.idx+i+p.bus)%8],x,282-h,h*.87,h)
 }
 rect(-80,261,896,98,grad(0,261,0,358,'#809146','#adad51','#718539'));
 for(let n=0;n<4;n++){
  const x=n<2?-50+n*55:546+(n-2)*90,h=n%2?227:307;
  C.drawImage(trees[(p.bus+n*3+p.idx)%8],x,303-h,h*.71,h)
 }
 const parkland=DerbyPlaces.isPark(p);
 poly(parkland?'#d8bb88':'#938c7e',33,361,128,292,613,292,718,361);
 if(!parkland){rect(-80,332,896,30,'#656771');rect(-80,332,896,5,'#eee1be')}
 C.drawImage(DerbyPlaces.art(p),65,13,606,341);
 rect(-80,308,896,50,grad(0,308,0,358,'#1c304000','#1c304034'));C=old
}
// Valley Delivery on Route 8. Every panel shares the rigid frame of the
// truck, including the cab that stays in view after the rear doors pass.
function deliveryTruck(d,x,yaw,f,cx,cy,eye){
 const c=cos(yaw),s=sin(yaw),vx=d*s-x*c,vz=-d*c-x*s;
 const side=Math.sign(vx),rear=-2.41,nose=2.68;
 const dark='#14273a',trim='#35516a',blue='#16669b',sky='#e8f3f7',amber='#ffbe32';
 if(d+3.1<.25||Math.abs(x)>1.9+(d+3.2)*cx/f)return;
 const point=(u,y,z)=>[x+u*c+z*s,y,d+z*c-u*s];
 const screen=([u,y,z])=>[cx+f*u/z,cy+f*(eye-y)/z];
 const face=(ink,...v)=>{
  let p=v.map(a=>point(...a));
  // Clip a passing panel before projection so it leaves through the
  // edge of the windscreen instead of flipping or vanishing all at once.
  if(p.some(a=>a[2]<.25)){
   const out=[];
   for(let i=0;i<p.length;i++){
    const a=p[(i+p.length-1)%p.length],b=p[i];
    if((a[2]<.25)!==(b[2]<.25)){
     const t=(.25-a[2])/(b[2]-a[2]);
     out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),.25])
    }
    if(b[2]>=.25)out.push(b)
   }
   if(out.length<3)return;
   p=out
  }
  area(ink,...p.map(screen))
 };
 const end=(col,z,l,r,low,high)=>face(col,[l,low,z],[r,low,z],[r,high,z],[l,high,z]);
 const wall=(col,u,a,b,low,high)=>face(col,[u,low,a],[u,low,b],[u,high,b],[u,high,a]);
 const flank=(ink,u,...path)=>face(ink,...path.map(([z,y])=>[u,y,z]));
 const wheel=(u,z)=>{
  const circle=(r,col)=>{
   const pts=[];
   for(let j=0;j<24;j++){
    const a=TAU*j/24;
    pts.push([u,.375+r*sin(a),z+r*cos(a)])
   }
   face(col,...pts)
  };
  circle(.423,'#263846');circle(.376,'#101926');circle(.245,'#75899c');
  circle(.211,'#c3d2da');circle(.16,'#495e73');circle(.084,'#b9ccd8')
 };
 face('#14213566',[-1.34,.012,-2.64],[1.17,.012,-2.57],[1.1,.012,2.67],[-1.65,.012,2.61]);
 face('#111f2d80',[-1.06,.014,-2.48],[1.03,.014,-2.48],[1.01,.014,2.45],[-1.2,.014,2.5]);
 // Full-depth tyres and chassis beneath the box.
 for(const u of [-.81,.81]){
  for(const z of [-1.54,1.77])end('#101927',z-.15,u-.15,u+.15,.012,.61)
 }
 end(dark,rear,-.93,.93,.26,.55);
 if(vz>.53)end('#b3c9d6',.53,-1.05,1.05,.43,2.52);
 if(Math.abs(vx)>.94){
  const a=side*1.05,u=side*.965;
  wall(dark,u,rear,2.62,.285,.63);
  wall('#9bb3c5',a,rear,.53,.46,2.52);
  wall('#c7dce7',a,rear+.04,.48,.59,2.44);
  wall('#53708a',a,rear,.53,.435,.534);
  wall('#e7f5fc',a,rear,.53,2.448,2.5);
  wall('#16547e',a,rear,.48,.97,1.85);
  wall(amber,a,rear,.48,.94,.99);
  // Diagonal fleet mark on the cargo panel.
  for(let j=0;j<3;j++){
   const b=-1.67+j*.33;
   flank(j===2?amber:'#d3edf5',a,[b,1.13],[b+.21,1.13],[b+.55,1.68],[b+.34,1.68])
  }
  for(const z of [-2.31,.31]){
   wall(trim,a,z,z+.047,.55,2.44);
   wall(amber,a,z-.03,z+.09,2.31,2.39)
  }
  // Cab pillars, sloped side glass, inset door, mirror and wraparound lamp.
  flank('#b0c8d8',u,[.48,.39],[2.65,.39],[2.65,1.03],[2.49,1.17],[2.04,1.24],[1.53,2.12],[.48,2.12]);
  wall(trim,u,.49,.59,.41,2.115);
  flank('#d6e6ed',u,[.61,.56],[1.91,.56],[1.91,1.21],[1.47,2.052],[.61,2.052]);
  flank(dark,u,[.68,1.225],[1.903,1.225],[1.454,2],[.68,2]);
  flank('#29516c',u,[.736,1.299],[1.81,1.299],[1.412,1.939],[.736,1.939]);
  flank('#78a5bb',u,[.745,1.663],[1.548,1.696],[1.412,1.939],[.745,1.939]);
  flank('#cee5ef65',u,[.839,1.3],[.994,1.3],[1.396,1.936],[1.215,1.936]);
  wall(blue,u,.61,1.9,.89,.995);wall(dark,u,.75,.978,1.085,1.147);
  wall(dark,u,1.936,1.969,.684,1.205);wall('#e9faff',u,1.98,2.51,1.096,1.148);
  wall('#ffe3a2',u,2.345,2.65,.793,.99);wall('#fd9624',u,2.32,2.415,.793,.99);
  wall(dark,u,2.269,nose,.319,.554);
  wall('#61798c',u,.57,1.22,.294,.37);
  wheel(a,-1.54);wheel(u,1.77);
  face(trim,[u,1.32,1.69],[u,1.41,1.69],[side*1.225,1.44,1.63],[side*1.225,1.36,1.63]);
  wall(dark,side*1.2,1.51,1.734,1.31,1.622);
  end(dark,1.515,side*1.05,side*1.225,1.302,1.625);
  if(vz<1.51)end('#7494a8',1.51,side*1.071,side*1.203,1.35,1.595)
 }
 // The windscreen and hood have their own planes. Only paint the front
 // fascia when it faces the camera. The doors face following traffic.
 if(vz>1.5){
  const wind=(y,z,u)=>[-u,y,z];
  face(sky,[-.965,2.12,1.53],[.965,2.12,1.53],[.965,1.24,2.04],[-.965,1.24,2.04]);
  face(dark,wind(2.04,1.58,.895),[.895,2.04,1.58],[.895,1.28,2.02],wind(1.28,2.02,.895));
  face('#40738e',wind(1.995,1.606,.85),[.85,1.995,1.606],[.85,1.407,1.944],wind(1.407,1.944,.85));
  face('#afd3e47a',[-.84,1.99,1.607],[-.15,1.99,1.607],[.42,1.409,1.943],[-.33,1.409,1.943]);
  face(sky,[-.965,1.24,2.04],[.965,1.24,2.04],[.965,1.035,2.66],[-.965,1.035,2.66]);
  if(vz>2.65){
   end('#dae6e9',2.65,-.965,.965,.38,1.045);
   end(dark,nose,-.98,.98,.33,.55);end(dark,nose,-.52,.52,.58,.99);
   for(let y=.64;y<.98;y+=.09)end('#7e94a7',nose,-.48,.48,y,y+.033);
   for(const i of [-1,1]){
    end(trim,nose,i*.744-.199,i*.744+.199,.71,1.012);
    end('#fff5cf',nose,i*.744-.163,i*.744+.163,.764,.961)
   }
   end('#d8e1dc',nose,-.214,.214,.381,.515)
  }
 }
 if(vz<rear){
  end(trim,rear,-1.05,1.05,.36,2.52);
  end(sky,rear,-1.02,1.02,.435,2.49);
  end('#b3cbd9',rear,-.961,.961,.507,2.366);
  end('#e8f1f5',rear,-.913,.913,.563,2.32);
  end('#718a9b',rear,-.014,.014,.57,2.39);
  end(blue,rear,-1.02,1.02,.97,1.85);
  end(amber,rear,-1.02,1.02,.94,.99);
  for(const sign of [-1,1]){
   const u=.903*sign;
   end(dark,rear,u-.095,u+.095,.51,.925);
   end('#d92a29',rear,u-.066,u+.066,.55,.768);
   end('#ffad40',rear,u-.066,u+.066,.797,.891);
   end('#cf4728',rear,u-.073,u+.073,2.369,2.451);
   end(trim,rear,sign*.178-.087,sign*.178+.087,.768,.82)
  }
  end(dark,rear,-1.036,1.036,.304,.461);end('#516579',rear,-1.022,1.022,.424,.452);
  end('#21394a',rear,-.245,.245,.534,.733);end('#f3e7bf',rear,-.222,.222,.556,.71);
  const center=point(0,1.518,rear);
  if(center[2]>.5){
   const [u,v]=screen(center),k=f/center[2];
   C.save();C.translate(u,v);C.scale(k*Math.max(.1,(rear-vz)/center[2]),k);
   signText('VALLEY',0,0,.357,'#f5fcff','DM',1.83);
   signText('DELIVERY',0,.306,.186,'#ffda57','DM',1.64);C.restore()
  }
 }
}
// Passenger car. The road is in feet, with a separate projection for the
// windshield and the near dashboard. Only the roadway advances when driving.
// Route 8 approach. Coordinates are metres in a continuous road frame,
// with a second path for the off-ramp and a smooth lane-change camera.
function highwayView(cv,r,day,budget=1){
 W=cv.clientWidth;H=cv.clientHeight;if(!W||!H)return;
 makeArt();small=W/H<1.02;clock=r.clock;g={day};
 const dpr=scale=Math.min(devicePixelRatio||1,1.66,Math.sqrt(1200000/(W*H)))*budget;
 if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){
  cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)
 }
 C=cv.getContext('2d',{alpha:false});C.setTransform(dpr,0,0,dpr,0,0);C.lineJoin=C.lineCap='round';
 const z=r.z,port=small,bottom=H*(port?.714:.742),h=H*(port?.392:.365);
 const f=Math.min(W*(port?.835:.656),H*1.125),eye=1.57;
 const freeway=s=>10*sin(s*.012-.3)+3.25*sin(s*.023);
 const ramp=s=>17.5*(1-cos(clamp((s-r.fork+4)/155)*Math.PI));
 const track=s=>freeway(s)+ramp(s);
 const x=track(z)-r.side*3.6+r.rack.offset*.43,dir=(track(z+4)-track(z-4))*.125;
 const P=(a,y,s,off=false)=>{
  const d=s-z,k=f/Math.max(.15,d),l=(off?track:freeway)(s);
  return [W*.5+(a+l-x-d*dir)*k,h+(eye-y)*k,k]
 };
 const strip=(l,m,a,b,y,c,off=false)=>area(c,P(l,y,a,off),P(m,y,a,off),P(m,y,b,off),P(l,y,b,off));
 const panel=(p,a,b,lo,hi,col,off=false)=>area(col,P(p,lo,a,off),P(p,hi,a,off),P(p,hi,b,off),P(p,lo,b,off));
 const skyline=grad(0,0,0,h,'#378bc0','#88c7e4','#ffe8c2');
 rect(0,0,W,H,skyline);
 if(sky.naturalWidth){
  const sh=h*1.21,sw=Math.max(W*1.8,sh*3.9);
  C.drawImage(sky,(W-sw)*.49-dir*W*.65,0,sw,sh)
 }
 const snow=day.winter;
 if(day.wet||snow)rect(0,0,W,h,snow?'#b7d3e998':'#58758f89');
 else glow(W*(.73-dir*.36),h*.54,W*.24,'#ffdc9287');
 rect(0,h,W,H-h,grad(0,h,0,bottom,'#6096ae','#327a93','#1b546d'));
 for(let n=0;n<90;n++){
  const a=((n*.618+1-dir*.49)%1)*W,y=h+(.015+.24*((n*.423)%1)**2)*H;
  rect(a,y,W*(.005+.022*(n%7)/7),.77,n%2?'#c7ede976':'#173d654a')
 }
 // A riverfront silhouette, low mills, smokestacks and a white steeple.
 for(let i=-40;i<=40;i++){
  const a=W*(.5-dir*.49+i*.032),b=h+H*.012,d=H*(.012+.043*(1+sin(i*6.75))*.5);
  const w=W*.035;
  if(a< -w||a>W)continue;
  rect(a,b-d,w,d,i%3?'#785859':'#b1795b');rect(a,b-d,w,.1*d,'#37465a');
  for(let j=1;j<=4;j++)rect(a+w*.187*j,b-d*.66,w*.097,d*.33,'#2a475c');
  if(i%9===0){rect(a+w*.27,b-d*1.58,w*.16,d*.58,'#995837');rect(a+w*.25,b-d*1.64,w*.2,d*.08,'#67453b')}
  if(i%17===4){rect(a,b-d*1.82,w*.48,d*1.82,'#fff6dd');poly('#31415a',a-w*.08,b-d*1.78,a+w*.23,b-d*2.94,a+w*.56,b-d*1.78)}
 }
 rect(0,h-H*.096,W,H*.12,grad(0,h-.096*H,0,h+.023*H,'#c2dce300','#b1d3dc5d'));
 const asphalt=grad(0,h,0,bottom,snow?'#aabcca':'#8794a2',day.wet?'#455573':'#4a5667','#2d3b50');
 const bridge=s=>s>=85&&s<=358;
 const far=z+246;
 const divider=(a,b,l,m,off=false)=>{
  panel(l,a,b,0,.78,'#727e87',off);
  panel(l,a,b,.54,.775,'#8e999e',off);
  if(a-z<66){
   panel(l,a,a+.037,.045,.76,'#3e495893',off);
   panel(l,a+.038,a+.062,.045,.76,'#c6c9c3a8',off)
  }
  strip(l,m,a,b,.78,'#d7dbd3',off);
  panel(l,a,b,.09,.19,'#455261',off)
 };
 // Draw far to near. Dash phase is locked to physical distance.
 for(let i=Math.ceil(far/4);i>=Math.floor(z/4);i--){
  const a=Math.max(i*4,z+.5),b=i*4+4.042;
  if(a>=b)continue;
  if(!bridge(a)){
   const verge=snow?'#d6e5ed':'#899244';
   strip(-120,120,a,b,-.23,verge)
  }
  strip(-16.95,3.67,a,b,0,asphalt);
  for(const l of [-15.53,-5.52,1.82])strip(l,l+.128,a,b,.01,l===-5.52?'#ffcb41':'#fffbe5');
  if(i%3===1)for(const l of [-11.8,-1.87])strip(l,l+.15,a,b,.02,'#f1f3ea');
  if(i%2===0)strip(2.28,2.48,a,a+.14,.017,'#1e2d3988');
  if(b>=r.fork){
   strip(-2.84,3.1,a,b,.01,asphalt,true);
   strip(1.84,1.98,a,b,.03,'#fff9d7',true);
   // Pave and stripe the gore only until the raised separation starts.
   if(ramp(a)>4.28){
    if(ramp(a)<10.8){
     area(asphalt,P(2.02,.01,a),P(2.02,.01,b),P(-2.12,.01,b,true),P(-2.12,.01,a,true));
     area('#efeace',P(2.13,.03,a),P(2.13,.03,a+.59),P(-2.24,.03,b,true),P(-2.24,.03,b-.59,true))
    }else divider(a,b,-2.67,-2.91,true);
    strip(-2.04,-1.9,a,b,.03,'#fff2b9',true)
   }
  }
  divider(a,b,-6.46,-7.03);
  if(bridge(a))divider(a,b,-16.88,-17.17);
  if(a<r.fork||ramp(a)>7.3){
   const right=a<r.fork?3.31:2.88;
   const out=a>=r.fork;
   panel(right,a,b,.42,.57,'#dbe4e8',out);panel(right,a,b,.32,.4,'#6b808a',out);
   if(bridge(a)){
    panel(right,a,b,.08,.31,'#838a8e');
    for(const y of [.91,1.08])panel(right,a,b,y,y+.055,'#344d64')
   }
   const [px,py,k]=P(right,0,a,out);
   if(px>=-k&&px<W+k){
    rect(px-.075*k,py-(bridge(a)?1.14:.69)*k,.15*k,k*(bridge(a)?1.14:.69),'#35495d');
    rect(px-.062*k,py-.64*k,.132*k,.13*k,'#fff3c1')
   }
  }
  if(i%3===0){
   const [u,v,k]=P(-6.45,.7,a);if(u>0&&u<W)rect(u,v,.19*k,.103*k,'#ffcc43')
  }
 }
 materials.groundTexture(z,h,f,eye,bottom,s=>P(0,0,s,s>=r.fork)[0],day,dpr);
 for(let i=Math.ceil((z+1)/4);i*4<z+47;i++){
  const s=i*4,out=s>r.fork,side=out?2.89:3.31;
  if(!out||ramp(s)>7.3){
   strip(side-.72,side,s,s+.083,.01,'#0e213746',out);
   strip(side-.68,side-.52,s,s+3.97,.01,'#14284131',out)
  }
  if(!out&&bridge(s)&&i%4===0){
   strip(-6.41,3.3,s,s+.079,.02,'#1f2a3e8a');
   strip(-6.41,3.3,s+.08,s+.107,.02,'#d9d7bf5f')
  }
  if(!bridge(s)&&i%2===0){
   const density=((day.wet||snow) ? .10 : .22)*ease((47-(s-z))/12);
   materials.leafShade((a,b,c)=>P(a,b,c,out),5+3*cos(i/2),s,9.6,5.1,z,h,f,eye,bottom,dpr,density)
  }
 }
 const objects=[];
 for(let i=Math.ceil((z+3)/8);i*8<=far;i++){
  const s=i*8;
  objects.push([s,()=>{
   if(!bridge(s)&&s<r.fork+20||s>r.fork+45){
    for(const side of [-1,1]){
     const out=side===1&&s>r.fork;
     const [a,b,k]=P(side<0?-21-4*cos(i):9+3*cos(i),0,s,out);
     if(a<-k*7||a>W+k*7)continue;
     const ht=k*(7.3+2.3*sin(i*15));
     oval(a-.49*k,b,.98*k,.087*k,'#1a2d4357');
     drawTree((i+5)%8,a-.414*ht,b-ht,ht*.84,ht)
    }
   }
   if(ramp(s)>16){
    const [a,b,k]=P(-8.25-1.56*sin(i*9),0,s,true);
    const ht=k*(5.62+1.65*sin(i*15));
    if(a> -ht&&a<W+ht)drawTree((i+3)%8,a-.414*ht,b-ht,ht*.84,ht)
   }
   if(i%4===0){
    const side=i%8?1:-1;
    const [a,b,k]=P(side===1?3.65:-6.79,0,s,s>r.fork);
    if(a<-k*4||a>W+k*4)return;
    line('#394955',k*.143,a,b,a,b-7.06*k,a-side*1.02*k,b-7.68*k,a-side*2.49*k,b-k*7.68);
    line('#adbec5',k*.04,a+k*.052,b,a+k*.052,b-7.08*k);
    box(a-side*2.26*k-k*.52,b-7.81*k,k*1.04,.223*k,k*.085,'#22384b');
    rect(a-side*2.26*k-k*.38,b-k*7.62,.76*k,.08*k,'#ffecbb')
   }
  }])
 }
 function guide(s,finish=false){
  const [a,b,k]=P(finish?0:-1.76,5.99,s,finish);
  if(k<.8||s-z<2.2)return;
  C.save();C.translate(a,b);C.scale(k,k);
  const col='#33475a',bar=finish?4.96:7.03;
  for(const t of [-1,1]){
   rect(t*bar-.12,-2.41,.24,8.4,col);rect(t*bar-.1,-2.41,.066,8.4,'#acbcc6')
  }
  for(const y of [-2.46,-1.36])rect(-bar-.15,y,2*bar+.3,.124,col);
  for(let n=-bar;n<bar-.36;n+=1)line('#536979',.064,n,-2.45,n+.5,-1.31,n+1,-2.45);
  const tile=(x,y,w,h,green='#096046')=>{
   box(x,y+.09,w,h,.134,'#133842');box(x,y,w,h,.118,green,'#fffde9',.063)
  };
  if(finish){
   tile(-3.93,-2.82,7.86,3.15);
   signText('WELCOME TO',0,-2.22,.415,'#f7fbea','DM');
   signText('DERBY',0,-1.13,1.56,'white','DM');
   rect(-2.22,-.29,4.44,.062,'#faf5d3')
  }else{
   tile(-6.15,-2.78,5.87,3.26);
   tile(-.036,-2.78,6.25,3.26);
   tile(2.04,-3.71,4.18,.94);
   signText('EXIT 12B',4.12,-3.243,.65,'white','DM');
   for(const [x,num] of [[-4.19,'8'],[3.02,'34']]){
    box(x-.57,-2.56,1.14,.9,.084,'#fffdf2');signText(num,x,-2.11,.75,'#152834','DM')
   }
   signText('NORTH',-2.31,-2.11,.5,'#fff','DM');
   signText('Waterbury',-3.22,-1.095,.86,'white','DM');
   signText('Derby',2.53,-1.011,1.02,'white','DM');
   signText('New Haven',2.53,-.046,.561,'white','DM');
   poly('white',-3.35,.28,-3.35,-.14,-3.66,-.14,-3.21,-.61,-2.76,-.14,-3.067,-.14,-3.067,.28);
   poly('white',4.39,-.22,5.15,-.98,4.64,-.98,5.82,-1.98,5.82,-.6,5.47,-.82,4.69,-.014)
  }
  C.restore()
 }
 for(const s of [46,196,331,419,r.gate])if(s>z+2&&s<far)objects.push([s,()=>guide(s,s===r.gate)]);
 for(const s of [r.fork+22,r.gate-55,r.gate-11]){
  if(s-z<=2.2||s-z>154)continue;
  objects.push([s,()=>{
   const [u,v,k]=P(3.49,.04,s,true);
   signPost(u,v,k,2.91);
   C.save();C.translate(u,v-2.77*k);C.scale(k,k);
   box(-.76,-.97,1.52,1.94,.099,'#ffda47','#252921',.053);
   signText('25',0,-.208,1.02,'#172436','DM');signText('MPH',0,.582,.34,'#172436','DM');
   C.restore()
  }])
 }
 for(const s of [r.fork+64,r.fork+78,r.fork+95]){
  if(s-z<2||s-z>143)continue;
  objects.push([s,()=>{
   const [u,v,k]=P(-3.43,0,s,true);
   signPost(u,v,k,1.72);
   box(u-.43*k,v-2.33*k,.86*k,1.22*k,k*.05,'#ffcf2e','#30271a',.041*k);
   poly('#1a2841',u-.31*k,v-2.24*k,u+.02*k,v-2.24*k,u+.345*k,v-1.729*k,u+.02*k,v-1.23*k,u-.31*k,v-1.23*k,u+.028*k,v-1.725*k)
  }])
 }
 // Only the van occupies the passing exercise. Far traffic stays clear
 // of the player's lane changes and continues on the main carriageway.
 function traffic(s,x,model,body,front=false){
  if(s-z<2.6||s-z>196)return;
  objects.push([s,()=>{
   const [u,v,k]=P(x,0,s);
   if(u< -2*k||u>W+2*k)return;
   C.globalAlpha=ease((196-s+z)/22);
   const side=Math.sign(W*.5-u);
   sedan((a,b,c)=>P(a+x,b,s+(front?c:-c)),{model,body},front?-1:1,side);C.globalAlpha=1
  }])
 }
 if(r.gap>-3.1&&r.gap<196){
  const s=r.van,d=r.gap,offset=freeway(s)-x-d*dir;
  const yaw=Math.atan((freeway(s+.5)-freeway(s-.5))-dir);
  objects.push([s,()=>{
   C.save();C.globalAlpha=ease((196-d)/22);
   deliveryTruck(d,offset,yaw,f,W*.5,h,eye);C.restore()
  }])
 }
 for(const car of r.fleetPositions())traffic(car.z,car.lane,car.id%3,palette[car.id+4]);
 for(let i=0;i<6;i++){
  const s=205+55*i-clock*20.4+Math.floor((z+clock*20.4-205-55*i+315)/330)*330;
  traffic(s,i%2?-9.4:-13.24,i%3,palette[(i+1)%8],true)
 }
 objects.sort((a,b)=>b[0]-a[0]);
 for(const [,fn] of objects)fn();
 weather(day,bottom,clock);
 dashboard(bottom,port,day,clock,r.v/.3048,r.turn+dir*.44,true)
}
function carView(cv,r,b,budget=1){
 W=cv.clientWidth;H=cv.clientHeight;if(!W||!H)return;
 makeArt();
 const pix=Math.min(1.7,window.devicePixelRatio||1,Math.sqrt(1420000/(W*H)))*budget;
 if(cv.width!==Math.round(W*pix)||cv.height!==Math.round(H*pix)){
  cv.width=Math.round(W*pix);cv.height=Math.round(H*pix)
 }
 C=cv.getContext('2d',{alpha:false});C.setTransform(pix,0,0,pix,0,0);C.lineCap=C.lineJoin='round';
 const tail=r.iron&&r.tail;
 const activeRoad=tail?challenges[tail.kind]:r.road;
 const port=W/H<1.02,{wide,median,striped,turn:corner,front}=activeRoad;
 const mid=wide?-17.25:-5.75,split=median==='island'||striped?7.6:median?4.5:0;
 const a=mid-(wide?23:11.5)-split,d=mid+(wide?23:11.5);
 const bottom=H*(r.manual?(port?.714:.742):(port?.64:.696)),cy=H*(r.manual?(port?.392:.365):(port?.376:.362));
 const view=tail?1-ease((tail.age-.5)/2.65):r.iron?ease((170-r.distance)/115):1;
 const aim=corner?.337:front?wide?.749:.607:.51;
 const cx=W*(.51+(aim-.51)*view);
 const base=r.manual?(port?.835:.656):port?1.015:.8,lens=corner?.56:front&&wide?.415:base;
 let f=Math.min(W*(base+(lens-base)*view),H*(r.manual?1.125:port?1.14:1.019));
 // Keep the opposite curb in view when stopping close to the bus.
 if(r.manual&&front&&!tail&&!r.oppositeMedian)f=Math.min(f,W*(wide?.595:.47)*Math.max(wide?18:12,r.distance+8.8)/(wide?34.5+split:11.5));
 const eye=4.18,near=f*eye/(bottom-cy);
 const P=(x,y,z)=>r.iron?cameraPoint(x*.3048,y*.3048,cam.z+z*.3048):[cx+x*f/z,cy+(eye-y)*f/z];
 const stripe=(l,j,from,to,col,h=0)=>{
  if(from>to||to<near*.7)return;
  from=Math.max(near*.7,from);
  area(col,P(l,h,from),P(l,h,to),P(j,h,to),P(j,h,from))
 };
 const dist=(tail?(tail.z-r.world.z)/.3048:r.distance)+8.8;
 const streetEnd=corner?dist+5:580;
 const shift=r.travel;
 if(r.iron){
  g=r.world;clock=r.clock;small=port;scale=pix;
  C.save();C.beginPath();C.rect(0,0,W,bottom+1);C.clip();
  street(W,H*.77,false,false,false,{cx,cy,eye:r.manual?5.15:eye,f,offset:r.manual?g.offset:0});
  C.restore()
 }else{
 rect(0,0,W,H,'#70b8dc');
 if(sky.naturalWidth){const sw=Math.max(W*1.12,cy*3.55);C.drawImage(sky,(W-sw)/2,0,sw,cy*1.12)}
 glow(W*.76,cy*.68,cy*.89,'#ffe7ab96');
 rect(0,cy,W,H-cy,grad(0,cy,0,bottom,'#93a34c','#b2a65d','#87913e'));
 for(let n=0;n<19;n++){
  let x=n*W/17-W*.06,ht=H*(.052+.048*(1+sin(n*18.6))/2);
  C.drawImage(trees[(n+b.num)%8],x-ht*.38,cy-ht*.82,ht*.83,ht)
 }
 const road=grad(0,cy,0,bottom,'#848897','#555d6e','#323d50');
 stripe(a-.78,d+.78,1,540,'#d0c7b5');
 stripe(a,d,1,540,road);
 for(let n of [a+.35,d-.50])stripe(n,n+.17,1,streetEnd,'#fff2d7');
 stripe(a-6.3,a-2.1,1,520,'#d9ccaf');stripe(d+2.1,d+6.3,1,520,'#ddd4bb');
 for(let k=1;k<28;k++){
  let z=k*14-shift%14;
  for(let x of [d+2.11,a-6.29])stripe(x,x+4.17,z,z+.08,'#8e887c');
  if(wide&&(k+Math.floor(shift/14))%2)for(let x of [mid+11.5,mid-11.5-split])stripe(x-.115,x+.115,z,z+9,'#fffef3');
 }
 for(let x of [mid+.19,mid-.33-split])stripe(x,x+.17,1,streetEnd,'#ffce37');
 if(corner){
  // The right turn would take the motorist toward the loading bus.
  stripe(-170,170,streetEnd,streetEnd+26,'#606673');
  stripe(-170,170,streetEnd+12.8,streetEnd+13.1,'#f7c447');
  stripe(-170,170,streetEnd+13.46,streetEnd+13.78,'#f7c447');
  stripe(-5.63,5.7,dist,dist+1.09,'#fff6d9');
  for(let j=-16;j<5.5;j+=2.6)stripe(j,j+1.34,dist+1.93,dist+5.35,'#f7f6ed');

 }
 // A familiar building from the same route frames every lesson.
 const lotZ=corner?dist+47:Math.max(30,r.origin-shift+47);
 const art=DerbyPlaces.art(DerbyPlaces.of(b.num)[(r.level-1+r.part)%4]);
 for(let n=30;n>=1;n--){
  const z=n*15-shift%15;
  if(z<=lotZ&&z+15>lotZ){
   const [bx,by]=P(d+35,0,lotZ),bk=f/lotZ;
   C.drawImage(art,bx-28*bk,by-28.1*bk,56*bk,31.5*bk)
  }
  if(z<7||corner&&z<streetEnd+33&&z>streetEnd-12)continue;
  for(let side of [-1,1]){
   if(side===1&&z>lotZ-62&&z<lotZ+24)continue;
   let j=n+Math.floor(shift/15)+b.num+(side===1?4:0);
   const x=(side===1?d:a)+side*(j%3===1?12:16);
   const [u,v]=P(x,0,z),k=f/z,h=k*(22+7*sin(j*1.43));
   if(u+h*.47<0||u-h*.47>W)continue;
   if(j%4===1){
    const home=homes[Math.floor(j/4)%homes.length],size=22*k;
    rect(u-size*.5,v-size*.61,size,size*.61,home[0]);
    poly(home[3],u-size*.55,v-size*.59,u,v-size*.87,u+size*.55,v-size*.59);
    for(let m of [-1,1])for(let l of [.16,.414]){
     const ux=u+m*.29*size,uy=v-l*size;
     rect(ux-size*.077,uy-size*.09,size*.154,size*.17,'#fff6d7');
     rect(ux-size*.064,uy-size*.08,size*.128,size*.143,'#2f4d5d')
    }
    rect(u-.09*size,v-.25*size,.18*size,.25*size,home[1])
   }else{
    oval(u,v,h*.33,h*.023,'#23353544');
    C.drawImage(trees[j%8],u-h*.41,v-h,h*.82,h)
   }
  }
 }
 for(let j=10;j>=1;j--){
  const z=j*42-shift%42;if(z<near||corner&&z<streetEnd+32)continue;
  const [u,v]=P(a-2,0,z),k=f/z;
  if(u<-k*5)continue;
  rect(u-.115*k,v-16*k,.23*k,16*k,'#223546');
  poly('#152e42',u-k,v-16*k,u+k,v-16*k,u+.61*k,v-13.6*k,u-.61*k,v-13.6*k);
  rect(u-.54*k,v-15.78*k,k*1.08,1.78*k,'#ffedb1');
  poly('#21374c',u-1.34*k,v-16*k,u,v-17.5*k,u+1.34*k,v-16*k);
  rect(u,v-13*k,k*2,.14*k,'#4f4940');rect(u+.38*k,v-12.85*k,1.38*k,2.68*k,'#a63429');
  label('D',u+1.07*k,v-11.46*k,k,'#ffe7b9')
 }
 }
 function drawDivider(){
  if(r.iron){
   // The center strip must mask the lower edge of the far-side bus.
   if(front&&median)medians();
   return
  }
  if(!median&&!striped)return;
  centerStrip(median||'paint',1.3,106,(x,h,z)=>P(mid-.4-x/.3048,h/.3048,z/.3048))
 }
 if(!front||striped)drawDivider();
 // Vehicle modeled in local units. The front, rear, and cross-street
 // views share the numbered plate, lamps and synchronized stop arm.
 const flash=Math.floor(r.clock*2.3)%2;
 const light=(x,y,rad,lit,amber=false)=>{
  oval(x,y,rad*1.27,rad*1.27,'#131e2b');
  const col=amber?'#ffba1c':'#f53822';
  oval(x,y,rad,rad,lit?col:amber?'#ab5115':'#822327');
  if(lit){glow(x,y,rad*3.8,amber?'#ffb516dd':'#ff2907cf');oval(x,y,rad*.62,rad*.62,amber?'#fffbb6':'#ff9981');oval(x,y,rad*.33,rad*.33,'#fffdf6')}
 };
 const body='#ffc126',dark='#17293b',amber=r.lights==='amber',red=tail?tail.median:r.lights==='red';
 const displacement=tail?tail.feet:r.busTravel;
 const displayArm=tail?(tail.median?1:0):r.arm;
 const busVisible=tail||!r.iron||r.activeStop;
 C.save();
 C.globalAlpha=tail?1-ease((tail.age-2.65)/1.6):r.iron?ease((194-dist)/62):1;
 let zBus=front?dist-displacement:dist+displacement;
 const busX=front?mid-split-(wide?17.25:5.75):0;
 if(corner){
  const z=dist+(r.iron?57:24),[u,v]=P((r.iron?39:29)-displacement,0,z),k=f/z;
  C.save();C.translate(u,v);C.scale(k,k);
  oval(0,.07,17,.67,'#14273670');
  for(let n of [-10,10]){oval(n,-1.44,1.69,1.69,'#111b28');oval(n,-1.44,.81,.81,'#b3ae97')}
  box(-13,-10.46,28,8.56,.44,body);box(-16.85,-6,5,4.1,.52,body);
  rect(-16.86,-2.37,32,.55,dark);
  rect(-13,-8.53,28,3.82,dark);
  for(let n=0;n<10;n++){
   const x=-12.56+n*2.72;rect(x,-8.35,2.48,3.36,'#558199');
   rect(x,-6.88,2.51,.14,'#223341')
  }
  rect(-12.2,-4.25,27,.18,dark);rect(-12.2,-2.92,27,.18,dark);
  label('DERBY   •   '+b.num,1,-3.62,.93,dark,'Oswald',13);
  rect(-10.9,-10.65,23.9,.24,'#fff090');
  if(displayArm>.08)octagon(-8,-5.7,1.88*displayArm);
  for(let j=0;j<2;j++)light(-12.1+26*j,-9.54,.65,red&&j===flash);
  C.restore();
  if(!r.iron){
   const [sx,sy]=P(7.7,0,dist+1),sk=f/(dist+1);
   rect(sx-.095*sk,sy-8*sk,.19*sk,8*sk,'#5f6366');octagon(sx,sy-7.6*sk,1.62*sk)
  }
 }else if(busVisible&&zBus>7){
  const [u,v]=P(busX,0,zBus),k=f/zBus;C.save();C.translate(u,v);C.scale(k,k);
  oval(-1.51,.14,6.7,.57,'#0a173149',-.049);
  oval(.13,.035,5.3,.47,'#0a1727a3');
  for(let n of [-1,1])box(n*3.06-.68,-2.7,1.36,2.73,.25,'#141c29');
  box(-4.2,-10.92,8.4,9.69,.64,dark);box(-4.12,-10.87,8.24,9.5,.56,grad(-4.12,0,4.12,0,'#b4651a','#ffb81c','#ffd54b','#faaa17','#ffe681'));
  box(-3.8,-11.03,7.6,.34,.17,'#ffe88e');
  for(let j=-1;j<=1;j++)light(j*.93,-10.6,.139,true);
  rect(-4,-9.04,8,3.89,dark);
  const glass=grad(0,-9,0,-5,'#7db7cd','#43667e','#142636');
  if(front){
   for(let j of [-3.82,.102]){rect(j,-8.83,3.71,3.4,glass);line(dark,.095,j+.25,-5.52,j+2.85,-6)}
   oval(1.82,-7.01,.53,.59,'#402f27');oval(1.85,-5.89,1.09,.7,'#223952');
   for(let n of [-1,1]){
    line(dark,.156,n*3.75,-8.75,n*4.81,-8.59,n*4.84,-6.34);
    box(n*4.83-.37,-7.97,.74,1.97,.12,'#1b2430')
   }
   box(-3.84,-5.35,7.68,3.55,.47,'#f7a812');
   box(-2.32,-5.33,4.64,3.81,.37,body);
   box(-1.97,-4.45,3.94,2.49,.26,dark);
   for(let n=0;n<6;n++)rect(-1.8,-4.21+n*.361,3.6,.114,'#7894a3');
   for(let n of [-1,1]){box(n*3.11-.73,-3.68,1.46,.77,.18,dark);box(n*3.11-.6,-3.62,1.2,.54,.14,'#fffbd5')}
  }else{
   for(let y of [-5.14,-3.95,-2.43])rect(-4.1,y,8.2,.24,dark);
   for(let j of [-3.87,1.72]){rect(j,-8.71,2.16,2.66,glass);rect(j,-6.35,2.16,.16,dark)}
   rect(-1.63,-9.25,3.26,7.36,'#b18029');rect(-1.5,-9.17,3,7.21,body);
   box(-1.28,-8.24,2.56,3.12,.14,dark);rect(-1.14,-8.08,2.28,2.84,glass);
   box(-1.28,-4.8,2.56,1.79,.11,dark);rect(-1.13,-4.65,2.26,1.49,glass);
   rect(-1.44,-5.6,2.88,.16,dark);rect(.43,-5.84,.78,.23,'#ccd1cc');
   label('EMERGENCY DOOR',0,-8.7,.326,dark,'Oswald',2.88);
   label(String(b.num),2.49,-4.62,.98,dark);
   for(let j of [-1,1]){light(j*3.47,-4.51,.432,red);light(j*3.47,-3.27,.278,false);oval(j*2.61,-3.28,.3,.3,'#f7eed4')}
  }
  for(const sign of [-1,1]){
   const l=sign===1?1.78:-3.73;
   poly('#edfcff31',l,-8.67,l+1.91,-8.67,l+.45,-6.55,l,-6.55);
   rect(3.87*sign,-5.13,.058,3.03,'#fff1a689')
  }
  box(-4.27,-2,8.54,1,.15,grad(0,-2,0,-1,'#627080','#1c2c40','#0b1728'));rect(-4.03,-1.84,8.06,.106,'#576173');
  const px=front?0:-2.55;rect(px-.658,-1.73,1.316,.55,'#ffecb5');label('D '+b.num,px,-1.46,.398,dark);
  label('SCHOOL BUS',0,-9.83,.819,'#151f26','Oswald',4.22);
  for(let i=0;i<2;i++){
   let j=i===0?-1:1;light(j*3.56,-9.87,.455,red&&i===flash);
   light(j*2.59,-9.87,.375,amber&&flash===i,true)
  }
  if(displayArm>.01){
   const s=front?1:-1;
   line('#213548',.37,4*s,-6.65,(4+displayArm*2.18)*s,-6.65);
   octagon((4+2.18*displayArm)*s,-6.65,1.68*displayArm)
  }
  C.restore()
 }
 C.restore();
 if(red&&!tail&&!r.oppositeMedian&&!corner){
  // Pedestrians remain inside the sidewalk until the player has stopped.
  const z=dist+(front?3:7),j=front?-1:1;
  for(let n=1;n>=0;n--){
   const walk=r.focus==='release'?r.smooth((r.t-.25*n)/1.04):0;
   if(walk>=1)continue;
   const zz=z+2.8*n+walk*(front?-1:4.5);
   const [u,v]=P((front?a-3:d+3)+n*j*1.44-walk*j*(4.8+1.44*n),0,zz);
   C.save();C.globalAlpha=1-r.smooth((walk-.76)/.24);
   walker(u,v,f/zz/.3048,n+3,walk*(2+n*.33),-j,.17*walk);
   C.restore()
  }
 }
 if(median&&front)drawDivider();
 const day=r.iron?r.world.day:null;
 weather(day,bottom,r.clock);
 dashboard(bottom,port,day,r.clock,r.speed,r.iron?direction(g.z+8)*1.23:corner&&r.phase==='leave'?.34*ease(r.t/2):0,r.manual)
}
function dashboard(bottom,port,day,time,speed,angle,manual=false){
 // Sedan windscreen, dashboard, gauges, steering column and wheel.
 const top=bottom-H*.029;
 poly('#182938',0,0,.057*W,0,.022*W,top,0,bottom,W,bottom,.974*W,top,.939*W,0,W,0,W,H,0,H);
 poly('#334957',0,0,.042*W,0,0,top);poly('#334957',W,0,.955*W,0,W,top);
 line('#99c0cf5e',2,W*.057,0,W*.022,top);
 line('#c9d8e780',2,W*.939,0,W*.974,top);
 const hood=grad(0,top-.06*H,0,bottom,'#b8dbea','#619bbd','#0d5580');
 poly(hood,0,bottom,.08*W,top-H*.014,.32*W,top-H*.033,.66*W,top-H*.033,.941*W,top-H*.014,W,bottom);
 poly('#12355975',.94*W,top-.013*H,.836*W,top-.012*H,.73*W,top+.004*H,.949*W,top+.02*H);
 line('#e2f6ffb8',1.4,.09*W,top-H*.014,.32*W,top-H*.033,.66*W,top-H*.033,.938*W,top-H*.014);
 poly('#d5effe80',.045*W,bottom,.085*W,top-H*.008,.35*W,top-H*.024,.143*W,top);
 rect(0,bottom,W,H-bottom,grad(0,bottom,0,H,'#314453','#112231','#08131e'));
 for(let n=0;n<2;n++){
  C.save();if(n){C.translate(W,0);C.scale(-1,1)}
  wiper(day,time,bottom);C.restore()
 }
 if(manual){
  materials.dashboardTexture(bottom);
  rect(0,bottom,W,3,'#6992af');
  for(const s of [-1,1]){
   const x=W*(s===1?.823:.158);
   box(x-.112*W,bottom+H*.024,.224*W,.021*H,.01*H,'#0a1725','#425b71',1.55);
   for(let n=0;n<13;n++)rect(x+W*.015*n-.09*W,bottom+H*.03,.009*W,.008*H,'#1b3248')
  }
  return
 }
 const rr=Math.min(W*(port?.314:.185),H*.292);
 C.save();C.translate(W*.51,bottom+rr*.55);C.scale(rr,rr);
 box(-1.252,-1.014,2.504,1.15,.59,'#111b29','#455968',.047);
 for(let s of [-1,1]){
  const x=s*.453,y=-.464;
  oval(x,y,.368,.368,'#8aa4ac');oval(x,y,.346,.346,'#0b1723');
  for(let j=0;j<23;j++){
   const b=Math.PI*(.74+j*.068);line(j>19?'#eb5a4b':'#d3eaf1',.011,x+cos(b)*.255,y+sin(b)*.255,x+cos(b)*.315,y+sin(b)*.315)
  }
  const angle=Math.PI*(.74+Math.min(1.46,speed*(s===1?.0175:.018)));
  line('#f87a4f',.017,x,y,x+.28*cos(angle),y+.28*sin(angle));oval(x,y,.042,.042,'#a6bac7')
 }
 C.rotate(angle);
 for(const [c,w] of [['#0a101a',.182],['#445463',.116],['#172432',.095]]){
  C.strokeStyle=c;C.lineWidth=w;C.beginPath();C.arc(0,0,1,0,TAU);C.stroke()
 }
 poly('#131e2a',-.96,-.24,-.44,-.16,.46,-.16,.96,-.24,.89,.11,.3,.33,.112,.92,-.112,.92,-.3,.33,-.91,.11);
 box(-.425,-.26,.85,.614,.2,'#1b2936','#6f808a',.025);oval(0,0,.146,.126,'#738799');oval(0,0,.12,.1,'#16293b');
 C.restore();
}
return {draw,makeArt,cameraImage,roadDetail,postcard,prepare,carView,highwayView};
})();
