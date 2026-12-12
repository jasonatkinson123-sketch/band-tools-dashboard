window.cityStart=async function(unpack,atlas,paint){
'use strict';
const $=id=>document.getElementById(id), pi=Math.PI, {sin,cos,abs,sqrt,hypot,floor,round,min,max}=Math, clamp=(n,a,b)=>max(a,min(b,n)), mix=(a,b,t)=>a+(b-a)*t;
let seed=57;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const pick=a=>a[floor(rnd()*a.length)], TAU=pi*2;
const ctx=$('world').getContext('2d',{alpha:false}),fx=$('fx').getContext('2d');
let W,H,F,px,img,depth,camX,camY,camZ,sy,cy,sp,cp,sky,fog,water,view=175,time=0,mode='title',s=0,quality=.66;
function resize(){
 let scale=min(1.25,1460/innerWidth,1024/innerHeight,Math.sqrt(1170000/(innerWidth*innerHeight)))*quality;
 W=$('world').width=round(innerWidth*scale);H=$('world').height=round(innerHeight*scale);
 $('fx').width=innerWidth;$('fx').height=innerHeight; F=min(W*1.18,H*.77);img=ctx.createImageData(W,H);px=new Uint32Array(img.data.buffer);depth=new Float32Array(W*H);
}
resize();addEventListener('resize',resize);
function rgb(hex){let c=parseInt(hex.replace('#',''),16);return (0xff000000|(c&255)<<16|c&65280|c>>16)>>>0}
function blend(a,b,t){let u=256-(t=clamp(t*256,0,256)|0);return (0xff000000|(((a&16711935)*u+(b&16711935)*t)>>>8)&16711935|((a&65280)*u+(b&65280)*t)>>8&65280)>>>0}
function texture(w,h,draw){
 let c=document.createElement('canvas');c.width=w;c.height=h;let a=c.getContext('2d');draw(a,w,h);return {w,h,d:new Uint32Array(a.getImageData(0,0,w,h).data.buffer)}
}
function camera(x,y,z,yaw,pitch){camX=x;camY=y;camZ=z;sy=sin(yaw);cy=cos(yaw);sp=sin(pitch);cp=cos(pitch)}
function transform(x,y,z,u=0,v=0){
 let a=x-camX,b=y-camY,c=z-camZ,k=a*sy-c*cy;return [a*cy+c*sy,k*sp-b*cp,k*cp+b*sp,u,v]
}
function project(a){let iz=1/a[2];a[0]=W*.5+F*a[0]*iz;a[1]=H*.465+F*a[1]*iz;a[2]=iz;a[3]*=iz;a[4]*=iz;return a}
// Depth-buffered triangles with perspective-correct, repeating textures.
function tri(a,b,c,col,tex,fade){
 if(a[1]>b[1]){let t=b;b=a;a=t}if(b[1]>c[1]){let t=c;c=b;b=t}if(a[1]>b[1]){let t=b;b=a;a=t}
 let y0=max(0,Math.ceil(a[1])),y2=min(H,Math.ceil(c[1])); if(y0>=y2)return;
 let x1=b[0]-a[0],x2=c[0]-a[0],y1=b[1]-a[1],dy=c[1]-a[1],det=x1*dy-x2*y1;if(abs(det)<.015)return;
 let dz=((b[2]-a[2])*dy-(c[2]-a[2])*y1)/det,du=0,dv=0;
 if(tex){du=((b[3]-a[3])*dy-(c[3]-a[3])*y1)/det;dv=((b[4]-a[4])*dy-(c[4]-a[4])*y1)/det}
 let sx=x2/dy,sz=(c[2]-a[2])/dy,su=(c[3]-a[3])/dy,sv=(c[4]-a[4])/dy;
 for(let y=y0;y<y2;y++){
  let dd=y-a[1],lx=a[0]+dd*sx,rx=y<b[1]?a[0]+dd*x1/y1:b[0]+(y-b[1])*(c[0]-b[0])/(c[1]-b[1]);
  let left=max(0,Math.ceil(min(lx,rx))),right=min(W,Math.ceil(max(lx,rx)));if(right<=left)continue;
  let start=y*W+left,end=y*W+right,z=a[2]+dd*sz+(left-lx)*dz;
  if(!tex){for(let i=start;i<end;i++,z+=dz)if(z>depth[i]){depth[i]=z;px[i]=col}}
  else{
   let u=a[3]+dd*su+(left-lx)*du,v=a[4]+dd*sv+(left-lx)*dv;
   for(let i=start;i<end;i++,z+=dz,u+=du,v+=dv)if(z>depth[i]){
    depth[i]=z;let f=1/z;let tile=tex.d[((floor(v*f)&(tex.h-1))*tex.w)+(floor(u*f)&(tex.w-1))];px[i]=fade>.025?blend(tile,fog,fade):tile;
   }
  }
 }
}
let list=[],staticWorld=[],seasonWorld=[],dynamic=[],blocks=[];
function face(pts,color,tu=1,tv=1){
 let tex=typeof color==='object'?color:null,col=tex?0:typeof color==='string'?rgb(color):color;
 let x=0,z=0;for(let i of pts){x+=i[0];z+=i[2]}x/=pts.length;z/=pts.length;
 let pad=list===dynamic?3:Math.max(1,...pts.map(p=>hypot(p[0]-x,p[2]-z)+.5));list.push({pad,pts:pts.map(([x,y,z],i)=>[x,y,z,tex&&(i===1||i===2)?tex.w*tu-.001:0,tex&&i>=2?tex.h*tv-.001:0]),col,tex,x,z});
}
const scratchPoints=[], pool=Array.from({length:96},()=>[0,0,0,0,0]);function drawFace(q){
 let d=(q.x-camX)*sy-(q.z-camZ)*cy;
 if(d< -q.pad||d>view+q.pad||abs((q.x-camX)*cy+(q.z-camZ)*sy)>max(0,d)*W/(2*F)+q.pad*2+8*abs(sp))return;
 let ps=scratchPoints;ps.length=0;let near=0,left=0,right=0,top=0,bottom=0,n=q.pts.length;
 for(let i=0;i<n;i++){
  let t=q.pts[i],p=pool[i]||[];let a=t[0]-camX,b=t[1]-camY,c=t[2]-camZ,k=a*sy-c*cy;p[0]=a*cy+c*sy;p[1]=k*sp-b*cp;p[2]=k*cp+b*sp;p[3]=t[3];p[4]=t[4];ps.push(p);
  if(p[2]<.18)near++;
  if(p[0]*F< -W*.5*p[2])left++;if(p[0]*F>W*.5*p[2])right++;
  if(p[1]*F< -H*.465*p[2])top++;if(p[1]*F>H*.535*p[2])bottom++;
 }
 if(max(near,left,right,top,bottom)===n)return;
 if(near){let out=[],p=ps[n-1];for(let b of ps){
 if((b[2]<.18)!==(p[2]<.18)){let a=(.18-p[2])/(b[2]-p[2]);out.push(p.map((v,i)=>mix(v,b[i],a)))}
 if(b[2]>=.18)out.push(b);p=b}ps=out}
 let fade=clamp((d-5)/view,0,1);fade*=.22+fade*.51;let col=blend(q.col,fog,fade);
 let tex=q.tex;
 if(tex&&tex.levels){let m=clamp(floor(Math.log2(max(1,d*tex.scale/F))),0,tex.levels.length-1);if(m>0){tex=tex.levels[m];for(let p of ps){p[3]*=1/(1<<m);p[4]*=1/(1<<m)}}}
 let a=project(ps[0]),b=project(ps[1]);for(let i=2;i<ps.length;i++){let c=project(ps[i]);tri(a,b,c,col,tex,fade);b=c}
}
function box(x,y,z,w,h,l,color,rot=0){
 let ux=cos(rot)*w/2,uz=sin(rot)*w/2,vx=-sin(rot)*l/2,vz=cos(rot)*l/2;
 let p=[[x-ux-vx,y,z-uz-vz],[x+ux-vx,y,z+uz-vz],[x+ux+vx,y,z+uz+vz],[x-ux+vx,y,z-uz+vz]],t=p.map(i=>[i[0],i[1]+h,i[2]]),c=typeof color==='string'?rgb(color):color;
 for(let i=0;i<4;i++){let j=(i+1)%4;face([t[i],t[j],p[j],p[i]],blend(c,0xff5a2c05,[.28,.24,0,.13][i]))}
 face(t,blend(c,0xffeeffff,.10));if(y>1)face(p,blend(c,0xff221522,.36))
}
function cone(x,y,z,r,r2,h,color,n=8,ell=1){
 let a=[],b=[],c=typeof color==='string'?rgb(color):color;
 for(let i=0;i<n;i++){let t=TAU*i/n;a.push([x+r*cos(t),y,z+r*sin(t)*ell]);b.push([x+r2*cos(t),y+h,z+r2*sin(t)*ell])}
 for(let i=0;i<n;i++){let j=(i+1)%n;face([a[i],a[j],b[j],b[i]],blend(c,0xff4c2809,.155+.145*cos(TAU*i/n+.98)))}if(r2>0)face(b,c)
}
function oval(x,y,z,r,h,c,n=7,e=1){cone(x,y,z,r*.54,r,h*.4,c,n,e);cone(x,y+h*.4,z,r,r*.72,h*.42,c,n,e);cone(x,y+h*.82,z,r*.72,.01,h*.18,c,n,e)}
function floorTile(x,z,w,d,y,tile,u=1,v=1){face([[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]],tile,u,v)}


const bone='#ffe6b5',pale='#ffefce',sand='#e0b080',red='#d84225',warm='#ffbc47',black='#092e39',teal='#0e6671',copper='#51998e',rose='#ac4734',shade='#663f36';
const mats=[],walls=[],lamps=[],pots=[],bunting=[],paths=[],piers=[],quays=[],doves=[],solid=[],frames=[],sites=[];
let pano,road,slab,stone,tiles,clock,camYaw,scene=0,ink=rgb(black),reflection,postcard=false;
function material(size,draw,scale){
 const tile=texture(size,size,draw);tile.scale=scale;tile.levels=[tile];
 for(let k=size/2;k>=32;k/=2){
 let data=new Uint32Array(k*k),src=tile.levels.at(-1).d;
 for(let i=0;i<k*k;i++){let j=floor(i/k)*4*k+(i%k)*2;data[i]=blend(blend(src[j],src[j+1],.5),blend(src[j+2*k],src[j+2*k+1],.5),.5)}
 tile.levels.push({w:k,h:k,d:data})
 }return tile
}
function loadImage(source){return new Promise((resolve,reject)=>{let el=new Image();el.onload=()=>resolve(el);el.onerror=reject;el.src=source})}
async function images(){
 let [pic,far]=await Promise.all([loadImage(window.wallsSource),loadImage(window.skySource)]);
 pano=texture(2048,768,c=>c.drawImage(far,0,0,2048,768));
 for(let i=0;i<4;i++)for(let j=0;j<2;j++)walls.push(material(512,(c,w,h)=>{
 c.imageSmoothingQuality='high';c.drawImage(pic,(i%2)*pic.width/2+2,floor(i/2)*pic.height/2+1,pic.width/2-4,pic.height/2-3,0,0,w,h);
 if(j){c.globalCompositeOperation='multiply';c.fillStyle='#92b6c5';c.fillRect(0,0,w,h);c.globalCompositeOperation='source-over';c.fillStyle='#06334e25';c.fillRect(0,0,w,h)}
 },52));
 function paving(n,color,scale,contrast){
 return material(512,(c,w,h)=>{
 c.fillStyle=contrast;c.fillRect(0,0,w,h);let l=w/n;
 for(let j=0;j<n;j++){let left=-l*1.28*rnd();while(left<w){
 let wide=l*(1+rnd()*1.72);c.fillStyle=pick(color);c.fillRect(left,j*l,wide-1.6,l-1.6);c.fillStyle='#ffeed477';c.fillRect(left+1,j*l,wide-3,2.6);c.fillStyle='#46122a12';c.fillRect(left+1,j*l+l-6,wide-1,4);
 for(let m=0;m<22;m++){c.fillStyle=pick(['#712e2611','#fffffe25','#6751420c']);c.fillRect(left+rnd()*wide,j*l+rnd()*l,1+rnd()*10,1+rnd()*3)}
 left+=wide
 }}
 for(let i=0;i<18500;i++){c.fillStyle=i%2?'#74361a12':'#ffffdc1f';c.fillRect(floor(rnd()*w),floor(rnd()*h),1.4,1.3)}
 },scale)
 }
 road=paving(10,['#e5b784','#eebe8f','#efc99f','#dda579','#e5b587','#e6c09c','#edcbaa'],110,'#a2755c');
 stone=paving(14,['#c16c4a','#e19265','#c86547','#ba674c','#d88655'],93,'#efe2ba');
 slab=paving(8,['#fff0c2','#fbe0ae','#ffe3ae','#ffdfa4'],100,'#d3a27b');
 tiles=paving(25,['#e47645','#b54328','#ef7842','#d5582d','#b84428'],90,'#803520');
 clock=texture(256,256,c=>{c.translate(128,128);c.fillStyle=bone;c.fillRect(-128,-128,256,256);
 for(let [r,v] of [[124,black],[117,warm],[112,teal],[80,bone],[74,black],[38,copper]]){c.fillStyle=v;c.beginPath();c.arc(0,0,r,0,TAU);c.fill()}
 c.font='bold 18px Georgia';c.textAlign='center';c.fillStyle=bone;for(let i=0;i<12;i++){c.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i],0,-89);c.fillRect(-1,-72,2,7);c.rotate(pi/6)}
 c.fillStyle=warm;c.rotate(.83);c.fillRect(-3,-89,6,100);c.rotate(-1.85);c.fillRect(-5,-64,10,75)});
 let paper=document.createElement('canvas');paper.width=paper.height=192;let a=paper.getContext('2d');for(let j=0;j<14000;j++){a.fillStyle='rgba(12,24,22,'+rnd()+')';a.fillRect(floor(rnd()*192),floor(rnd()*192),1.4,1.2)}$('paper').style.backgroundImage='url('+paper.toDataURL()+')'
}
function wall(x,z,X,Z,low,high,c,u=1,v=1){
 face([[x,high,z],[X,high,Z],[X,low,Z],[x,low,z]],c,u,v)
}
function bar(a,b,r,c,n=5,t=r){
 let [x,y,z]=a,[X,Y,Z]=b,dx=X-x,dy=Y-y,dz=Z-z,len=hypot(dx,dy,dz),lz=hypot(dx,dz);
 if(len<.0001)return;
 let ax=lz?dz/lz:1,az=lz?-dx/lz:0,bx=az*dy/len,by=lz/len,bz=-ax*dy/len;
 let A=[],B=[],color=typeof c==='string'?rgb(c):c;
 for(let j=0;j<n;j++){let h=cos(j*TAU/n),k=sin(j*TAU/n),u=ax*h+bx*k,v=k*by,w=az*h+bz*k;A.push([x+u*r,y+v*r,z+w*r]);B.push([X+u*t,Y+v*t,Z+w*t])}
 for(let j=0;j<n;j++){let l=(j+1)%n;face([A[j],A[l],B[l],B[j]],blend(color,ink,.18+.16*cos(j*TAU/n)))}
 face(B,color);face(A,color)
}
function ring(a,b,c,r,n,hue,f=1){
 face(Array.from({length:n},(_,i)=>[a+r*cos(TAU*i/n),b,c+r*sin(TAU*i/n)*f]),hue)
}
function obstacle(x,z,w,d){solid.push([x,z,w*.5,d*.5])}

function lantern(x,z,scale=1){
 cone(x,.03,z,.27,.17,.48,black,6);cone(x,.5,z,.113,.066,2.43*scale,black,6);
 let y=.48+2.43*scale;
 cone(x,y,z,.29,.44,.78,'#ffd068',6);cone(x,y-.12,z,.11,.34,.16,black,6);
 for(let i of [-1,1])for(let j of [-1,1])bar([x+.18*i,y,z+.18*j],[x+.285*i,y+.78,z+.285*j],.031,black,4);
 cone(x,y+.76,z,.55,.07,.36,black,6);cone(x,y+1.12,z,.1,0,.26,warm,5);
 lamps.push([x,y+.46,z]);obstacle(x,z,.32,.32)
}
function moor(a,b){
 let n=22;
 for(let i=0;i<n;i++){let p=(u,v)=>[a+.146*cos(u),v,b+.146*sin(u)],u=i*.79,v=-.78+i*.155;
 for(let j=0;j<4;j++){let t=u+j*pi/2;face([p(t,v),p(t+pi/2,v),p(t+pi/2+.79,v+.155),p(t+.79,v+.155)],j%2?red:bone)}
 }cone(a,2.6,b,.195,.195,.12,black);cone(a,2.72,b,.21,0,.38,warm)
}
function dome(a,b,h,r){
 cone(a,h,b,r*.87,r*.85,r*.51,bone,16);cone(a,h+.49*r,b,r*.92,r*.92,.27,sand,16);
 for(let i=0;i<14;i++){let t=i*TAU/14;
 box(a+r*.86*cos(t),h+.05*r,b+r*.86*sin(t),r*.13,r*.34,.075,black,t+pi/2)}
 let base=h+.5*r+.26;
 for(let i=0;i<7;i++){let t=i*pi/14,t2=t+pi/14;cone(a,base+r*sin(t),b,r*cos(t),r*cos(t2),r*(sin(t2)-sin(t)),i>4?'#87c5ba':'#489d9e',20)}
 for(let i=0;i<10;i++){let p=j=>[a+1.01*r*cos(j*pi/10)*cos(i*TAU/10),base+r*sin(j*pi/10),b+1.01*r*cos(j*pi/10)*sin(i*TAU/10)];for(let j=0;j<5;j++)bar(p(j),p(j+1),.055,bone,4)}
 cone(a,base+r,b,.5,.45,1.12,bone,8);cone(a,base+r+1.12,b,.64,.1,.86,teal,8);box(a,base+r+1.85,b,.09,1.19,.09,warm);box(a,base+r+2.61,b,.62,.09,.09,warm)
}
function bellTower(a,b){
 let n=4.9,h=17.2;obstacle(a,b,n,n);
 for(let i of [-1,1]){
 wall(a-2.45,b+i*2.45,a+2.45,b+i*2.45,0,h,stone,1.34,4);
 wall(a+i*2.45,b-2.45,a+i*2.45,b+2.45,0,h,stone,1.35,4);
 for(let j of [-1,1])box(a+i*2.31,0,b+j*2.31,.43,h,.43,bone)
 }
 box(a,.01,b,5.3,.65,5.3,sand);box(a,h,b,5.8,.62,5.8,bone);
 for(let j of [-1,1]){wall(a-j*1.94,b+j*2.49,a+j*1.94,b+j*2.49,9.85,13.73,clock);
 wall(a+j*2.49,b+j*1.94,a+j*2.49,b-j*1.94,9.85,13.73,clock)}
 box(a,h+.5,b,4.99,3.6,4.99,black);
 for(let j of [-1,1])for(let i of [-2.25,-.75,.75,2.25]){
 cone(a+i,h+.56,b+2.54*j,.28,.24,3.49,bone,8);cone(a+2.54*j,h+.56,b+i,.28,.24,3.49,bone,8)}
 box(a,h+3.92,b,5.83,.61,5.83,ivory());box(a,h+4.53,b,5,1.39,5,red);
 box(a,h+5.92,b,5.55,.26,5.55,bone);
 for(let j=0;j<4;j++){let p=k=>[a+2.86*(k%4<2?1:-1),h+6.2,b+2.86*((k+1)%4<2?1:-1)];face([p(j),p(j+1),[a,h+14.3,b]],['#529982','#76ac83','#154d55','#35706a'][j])}
 cone(a,h+14.3,b,.35,.02,1.65,warm)
}
function ivory(){return '#ffebc2'}

let day=0,still=false,mirrors=true,rx,rz,stats=false,elapsed=0,fadeSun=0;
const colors=['#ffdfaa','#dbeaf0','#a57988','#80929e'],sea=['#087e86','#428b96','#13485a','#215663'];
function stage(){
 let maxV=708,center=H*.465+F*sp/cp,density=F*.95,offset=camYaw*2048/3.14159+735;
 let col=scene===3?rgb('#394a60'):scene===1?rgb('#cdebf8'):rgb('#503e79'),tone=scene===3?.86:scene===1?.39:scene===2?.61:0;
 let lookup=new Int32Array(W);for(let i=0;i<W;i++)lookup[i]=(floor(offset+Math.atan2(i-W*.5,density)*651.9)+20480)&2047;
 for(let j=0;j<H;j++){
 let row=clamp(floor(maxV+(j-center)*774/F+camY*7),0,767)*2048;
 if(j>center+12){px.fill(water,j*W,(j+1)*W);continue}
 for(let i=0;i<W;i++){let c=pano.d[row+lookup[i]];px[j*W+i]=tone?blend(c,col,tone):c}
 }
}
function draw(layer){
 for(let q of layer){
 let v=q.x-camX,u=q.z-camZ,p=v*sy-u*cy;if(p< -q.pad||p>view+q.pad||abs(v*cy+u*sy)>max(0,p)*(W*.5/F)+q.pad*2+abs(sp)*13)continue;
 drawFace(q)
 }
}
function reflect(){
 let w=W,h=H,f=F,b=px,z=depth,v=sp,a=camY;
 W=round(w*.34);H=round(h*.34);F=f*.34;
 if(!rx||rx.length!==W*H){rx=new Uint32Array(W*H);rz=new Float32Array(W*H)}
 px=rx;depth=rz;depth.fill(0);sp=-v;camY=-1.6-a;
 px.fill(fog);draw(reflectWorld);draw(dynamic);
 sp=v;camY=a;W=w;H=h;F=f;px=b;depth=z
}
function lagoon(){
 let mid=H*.465+F*sp/cp,drawn=false,rw=round(W*.34),rh=round(H*.34);
 let lite=scene===2?rgb('#ee9160'):rgb('#ffdf87'),foam=rgb('#8dd6c9');
 let qualityMirror=quality>=.64&&mirrors;
 for(let j=max(0,Math.ceil(mid));j<H;j++){
 let inv=(j-mid)*cp/((camY+.8)*F),far=1/inv;if(far>166)continue;
 let phase=sin(j*8.14+time*1.4),amp=1+min(7,(j-mid)*.017),row=clamp(floor((H*.93-j+phase*amp)*.34),0,rh-1)*rw;
 let tint=blend(water,fog,clamp((far-16)/140,0,.9));
 for(let i=0;i<W;i++){
 let k=j*W+i;if(depth[k]>inv)continue;
 if(!drawn&&qualityMirror){reflect();drawn=true}
 let wave=sin(i*.031+phase*7+time*1.5+j*.262)+sin(i*.011-time*.9+j*1.24)*.4;
 let ix=clamp(floor(.34*(i+amp*(wave+phase))),0,rw-1);
 let col=drawn?rx[row+ix]:px[clamp(floor(2*mid-j+phase*7),0,H-1)*W+i];
 let c=blend(tint,col,.36+.16*wave);
 if(wave>.84&&phase>.51)c=blend(c,phase>.91?lite:foam,.64);
 px[k]=c
 }
 }
}
function point(a,b,c,h=.02){
 let p=transform(a,b,c);if(p[2]<.38)return null;
 let [u,v,k]=project(p);
 if(u<0||v<0||u>=W||v>=H||depth[floor(v)*W+floor(u)]>k+h)return null;
 return [u*innerWidth/W,v*innerHeight/H,k*F*innerWidth/W]
}
function glow(u,v,r,color){
 let gr=fx.createRadialGradient(u,v,0,u,v,r);gr.addColorStop(0,color+'d9');gr.addColorStop(.22,color+'4f');gr.addColorStop(1,color+'00');fx.fillStyle=gr;fx.fillRect(u-r,v-r,r*2,r*2)
}
function effect(){
 let w=innerWidth,h=innerHeight;
 fx.clearRect(0,0,w,h);fx.save();
 if(scene){fx.fillStyle=scene===3?'#0b2b49a1':scene===2?'#18174373':'#b4d7fc22';fx.fillRect(0,0,w,h)}
 let light=point(camX+28,camY+21,camZ-67,.001);
 if(light&&scene!==3){let [a,b]=light;glow(a,b,h*.37,scene===1?'#e2fbff':'#ffb940');fx.fillStyle=scene===1?'#fffef2':'#ffeda8';fx.beginPath();fx.arc(a,b,h*.064,0,TAU);fx.fill()}
 if(scene===2){
 fx.fillStyle='#fff7d5';for(let j=0;j<115;j++){
 let a=j*2.4,p=point(camX+cos(a)*68,camY+13+(j*73)%51,camZ+sin(a)*68,.001);
 if(p){fx.globalAlpha=.37+.27*sin(j+time);fx.fillRect(p[0],p[1],2,2)}
 }fx.globalAlpha=1
 }
 for(let [a,b,c] of lamps){
 let p=point(a,b,c);if(p){let [u,v,k]=p;glow(u,v,min(k*(scene===2?1.95:.65),164),'#ffbf4e')}
 }
 for(let i=0;i<6;i++){let t=time*.066+i*.217,a=camX+sin(t)*31,c=camZ-cos(t)*31,p=point(a,camY+8+sin(time*.6+i)*2,c,.001);
 if(!p)continue;let [u,v,k]=p;fx.fillStyle=black;fx.beginPath();fx.moveTo(u-k*.47,v-k*.15*cos(time*4+i));fx.quadraticCurveTo(u-k*.16,v-k*.14,u,v);fx.quadraticCurveTo(u+k*.16,v-k*.14,u+k*.47,v-k*.15*cos(time*4+i));fx.lineTo(u,v+k*.085);fx.fill()}
 if(scene===3){
 fx.strokeStyle='#d7f7ff80';fx.lineWidth=1.1;fx.beginPath();
 for(let i=0;i<390;i++){
 let speed=460+i%7*62,u=((i*317.29-time*speed*.32-camYaw*255)%w+w)%w,v=(i*79.16+time*speed)%h;
 fx.moveTo(u,v);fx.lineTo(u-3-i%4,v+9+i%12)
 }
 fx.stroke()
 }
 if(scene===1){fx.fillStyle='#f9ffffd9';for(let i=0;i<200;i++){let u=((i*331.1+sin(time+i)*26-time*11-camYaw*185)%w+w)%w,v=(i*111.42+(23+i%49)*time)%h;fx.beginPath();fx.arc(u,v,.7+i%3,0,TAU);fx.fill()}}
 let g=fx.createRadialGradient(w*.48,h*.39,min(h,w)*.23,w*.48,h*.43,h*.6+w*.315);g.addColorStop(0,'#44201200');g.addColorStop(1,'#05263872');fx.fillStyle=g;fx.fillRect(0,0,w,h);fx.restore()
}
let reflectWorld=[],cacheKey='',cacheZ,cacheColor;
function render(){
 fog=rgb(colors[scene]);water=rgb(sea[scene]);
 let key=[W,H,camX,camY,camZ,sy,cy,sp,scene].join('/');
 if(cacheKey===key){depth.set(cacheZ);px.set(cacheColor)}
 else{
 depth.fill(0);stage();draw(staticWorld);
 if(!cacheZ||cacheZ.length!==depth.length){cacheZ=new Float32Array(W*H);cacheColor=new Uint32Array(W*H)}
 cacheZ.set(depth);cacheColor.set(px);cacheKey=key
 }
 alive();draw(dynamic);lagoon();ctx.putImageData(img,0,0);effect()
}


const UNIT=.41904,city=await unpack(window.blocks),mini=$('mini').getContext('2d');
await images();
let chunks=new Map(),centerX=-9999,centerZ=-9999,trail=[],mileage=[],runLength,position,progress=0,lookYaw=0,angle=0,tilt=0,turn=null,last=0,auto=true,boost=1,playing=false,playingSound=false,frameId,mark,countedFrames,previousMini=-1,arrive='',manual=0;
function bin(type,f,id){
 let a=1e8,b=1e8,c=-1,d=-1;
 for(let i=0;i<f.length;i+=2){let x=f[i]*UNIT,z=f[i+1]*UNIT;a=min(a,x);b=min(b,z);c=max(c,x);d=max(d,z)}
 let item={type,f,id,a,b,c,d};
 for(let i=floor(a/70);i<=floor(c/70);i++)for(let j=floor(b/70);j<=floor(d/70);j++){
 let k=i*1000+j;if(!chunks.has(k))chunks.set(k,[]);chunks.get(k).push(item)
 }
}
city.floor.forEach((p,i)=>bin(0,p,i));
city.walls.forEach((p,i)=>bin(1,p,i));
atlas.isles.forEach((isle,i)=>{for(let ring of isle)for(let j=0;j<ring.length;j+=2)bin(2,[ring[j],ring[j+1],ring[(j+2)%ring.length],ring[(j+3)%ring.length]],i)});
function lay(f){
 let pts=[[f[0]*UNIT,0,f[1]*UNIT],[f[2]*UNIT,0,f[3]*UNIT],[f[4]*UNIT,0,f[5]*UNIT]];
 face(pts,road);let q=list.at(-1);
 for(let p of q.pts){p[3]=p[0]*65;p[4]=p[2]*65}
}
function house(f,id,x,z){
 let h=8.9+(id*79%105)*.076;
 
 for(let j=0;j<f.length;j+=2){
 let k=(j+2)%f.length,a=f[j]*UNIT,b=f[j+1]*UNIT,c=f[k]*UNIT,d=f[k+1]*UNIT;
 if(min(a,c)>x+174||max(a,c)<x-174||min(b,d)>z+174||max(b,d)<z-174)continue;
 let l=hypot(a-c,b-d);if(l<.01)continue;
 let variant=((id*37+floor(j/8))%4)*2+((a-c)*.52+(d-b)>0?1:0);
 h=8.9+(id*79%105)*.076;if(hypot(a-10645*UNIT,b-6798*UNIT)<46){variant=4;h=17.4}
 if(hypot(a-10501*UNIT,b-6932*UNIT)<8){h=7;variant=0}
 if(hypot(a-10354*UNIT,b-6838*UNIT)<72&&b<6880*UNIT)variant=4;let mat=walls[variant];
 if(l<2.65)mat=stone;
 wall(a,b,c,d,-.95,h,mat,l<2.65?l/6:max(1,round(l/13)),l<2.65?2.6:1);
 if(l>=2.65&&l<7.6){let q=list.at(-1);for(let p of q.pts)p[3]*=l/9}
 wall(a,b,c,d,h,h+.44,bone);wall(a,b,c,d,h+.44,h+.86,rose);
 if(l>5&&hypot(a-x,b-z)<95){
 let dx=(c-a)/l,dz=(d-b)/l;
 for(let s of [-.12,.12]){
 wall(a+dz*s,b-dx*s,c+dz*s,d-dx*s,0,.28,sand);
 wall(a+dz*s,b-dx*s,c+dz*s,d-dx*s,h-.3,h+.1,pale)
 }
 }
 }
}
function landmark(x,z){
 if(hypot(x-10501*UNIT,z-6932*UNIT)<212){
 let j=list.length;bellTower(0,0);for(let q of list.slice(j)){
 for(let p of q.pts){p[0]=p[0]*2.4+10501*UNIT;p[1]*=2.7;p[2]=p[2]*2.4+6932*UNIT}
 q.x=q.x*2.4+10501*UNIT;q.z=q.z*2.4+6932*UNIT;q.pad*=2.4
 }
 }
 for(let [u,v,h,r] of [[10645,6798,17,10],[10603,6812,17,7.3],[10626,6752,17,7.5],[10661,6831,17,6.8],[9697,7854,14,15],[11290,8168,14,10],[9261,9340,14,12],[11089,5548,14,10],[14373,6799,13,9]])if(hypot(x-u*UNIT,z-v*UNIT)<185)dome(u*UNIT,v*UNIT,h,r);
 for(let [u,v] of [[10577,7077],[10662,7116]]){
 if(hypot(x-u*UNIT,z-v*UNIT)>140)continue;
 cone(u*UNIT,0,v*UNIT,1.35,1.35,1,sand);cone(u*UNIT,1,v*UNIT,.79,.6,10.2,bone);
 box(u*UNIT,11.2,v*UNIT,2,.64,2,sand);cone(u*UNIT,11.8,v*UNIT,.56,.2,1.8,teal)
 }
 for(let i=0;i<19;i++){let u=(10685+49*i)*UNIT,v=(7141-i*9.6)*UNIT;if(hypot(x-u,z-v)<70)lantern(u,v,1.35)}
}
function local(x,z){
 if(hypot(x-centerX,z-centerZ)<22)return;
 centerX=x;centerZ=z;list=staticWorld=[];lamps.length=0;solid.length=0;
 let seen=new Set();
 for(let i=floor((x-190)/70);i<=floor((x+190)/70);i++)for(let j=floor((z-190)/70);j<=floor((z+190)/70);j++){
 for(let obj of chunks.get(i*1000+j)||[]){
 if(seen.has(obj)||obj.a>x+190||obj.c<x-190||obj.b>z+190||obj.d<z-190)continue;
 seen.add(obj);let {type,f,id}=obj;
 if(type===0)lay(f);
 else if(type===1)house(f,id,x,z);
 else wall(f[0]*UNIT,f[1]*UNIT,f[2]*UNIT,f[3]*UNIT,-1.2,.009,'#ad6e53')
 }}
 // A narrow paving deck closes gaps left by omitted footbridge outlines.
 for(let i=1;i<trail.length;i++){
 let [u,v]=trail[i-1],[a,b]=trail[i];if(hypot(u-x,v-z)>156)continue;
 let d=hypot(a-u,b-v),X=(b-v)/d*1.04,Z=(u-a)/d*1.04;
 face([[u-X,-.028,v-Z],[u+X,-.028,v+Z],[a+X,-.028,b+Z],[a-X,-.028,b-Z]],slab,1,d/3);
 }
 landmark(x,z);reflectWorld=staticWorld.filter(q=>q.pad>3);cacheKey=''
}
function at(v){
 let n=1;v=clamp(v,0,runLength);while(n<mileage.length-1&&mileage[n]<v)n++;
 let f=(v-mileage[n-1])/(mileage[n]-mileage[n-1]);
 let a=trail[n-1],b=trail[n];return [mix(a[0],b[0],f),mix(a[1],b[1],f)]
}
function alive(){
 list=dynamic=[];
 for(let j=1;j<=10;j++){
 let v=progress+1.6*j;if(v>=runLength)break;
 let [a,b]=at(v);ring(a,.031,b,.09,7,j%2?red:warm)
 }
 let [a,b]=trail.at(-1);
 if(hypot(a-camX,b-camZ)<80){
 for(let i=0;i<8;i++){let u=i*TAU/8+time;
 cone(a+.45*cos(u),.04,b+.45*sin(u),.05,.05,.13,warm,5)}
 let h=1.5+.13*sin(time*3);cone(a,h,b,.03,.22,.37,warm);cone(a,h+.37,b,.22,.01,.37,bone)
 }
}
function direction(){
 let a=at(progress-1.7),b=at(progress+4.3);return Math.atan2(b[0]-a[0],a[1]-b[1])
}
function miniMap(){
 let [a,b]=position;
 paint(mini,a/UNIT,b/UNIT,.56,260,260,true);mini.save();mini.translate(130,130);mini.rotate(camYaw);
 mini.beginPath();mini.moveTo(0,-20);mini.lineTo(-13,13);mini.lineTo(0,8);mini.lineTo(13,13);mini.closePath();mini.fillStyle='#07303b';mini.fill();mini.strokeStyle=bone;mini.lineWidth=3;mini.stroke();mini.restore()
}
function pause(p){
 auto=!p;$('pause').textContent=progress>=runLength?'Replay':auto?'Pause':'Go'
}
function move(d){
 progress=clamp(progress+d,0,runLength);
 if(progress>=runLength-.01){progress=runLength;pause(true);$('note').hidden=false;$('note').textContent='◆  '+arrive}
 else{$('note').hidden=true;$('pause').textContent=auto?'Pause':'Go'}
}
function run(now){
 if(!playing)return;
 frameId=requestAnimationFrame(run);
 let dt=(now-last)*.001;if(dt<.017)return;last=now;dt=min(dt,.12);
 time+=dt;
 if(manual)move(dt*manual*6);else if(auto)move(dt*boost*3.8);
 position=at(progress);
 let [x,z]=position;local(x,z);
 let delta=direction()-angle;angle+=Math.atan2(sin(delta),cos(delta))*min(1,dt*6);
 if(auto&&!turn){lookYaw*=Math.exp(-dt*1.9);tilt*=Math.exp(-dt*1.65)}
 camYaw=angle+lookYaw;
 camera(x,1.79+.018*sin(progress*3.2),z,camYaw,tilt+.017);
 render();
 if(now-previousMini>175){miniMap();previousMini=now;$('left').textContent=round(runLength-progress)+' m';$('seek').value=round(progress*1000/runLength)}
 countedFrames++;
 if(now-mark>1300){let rate=countedFrames*1000/(now-mark);mark=now;countedFrames=0;
 if($('quality').textContent==='Auto'){
 let next=rate<21?max(.38,quality*.8):rate>41?min(.86,quality+.035):quality;
 if(next!==quality){quality=next;resize()}
 }}
}
const audio=new Audio();audio.loop=true;audio.volume=.33;
function song(){
 let tracks=['spring-1-allegro','winter-2-largo','autumn-2-adagio-molto','summer-3-presto'];
 $('season').textContent=['Spring','Winter','Autumn','Summer'][scene];
 $('sound').textContent=playingSound?'Mute':'Sound off';
 if(!playingSound){audio.pause();return}
 if(!audio.src.endsWith(tracks[scene]+'.mp3'))audio.src='https://jasonatkinson123-sketch.github.io/vivaldi-find-the-music/assets/audio/four-seasons/'+tracks[scene]+'.mp3';
 audio.play().catch(e=>{if(e.name!=='AbortError'){$('sound').textContent='Retry sound';playingSound=false}})
}
$('season').onclick=()=>{scene=(scene+1)%4;song()};
$('sound').onclick=()=>{playingSound=!playingSound;song()};
$('back').onclick=()=>{cancelAnimationFrame(frameId);playing=false;audio.pause();document.body.classList.remove('playing');$('journey').hidden=true;$('walk').focus()};
$('pause').onclick=()=>{if(progress>=runLength){progress=0;angle=direction();pause(false)}else pause(auto)};
$('pace').onclick=()=>{boost=boost===1?2:boost===2?5:1;$('pace').textContent=boost+'×'};
$('quality').onclick=()=>{let q=$('quality');q.textContent=q.textContent==='Auto'?'Eco':q.textContent==='Eco'?'High':'Auto';quality=q.textContent==='High'?.95:q.textContent==='Eco'?.41:.63;mirrors=q.textContent!=='Eco';resize()};
$('seek').oninput=()=>{move(runLength*$('seek').value/1000-progress);angle=direction()};
let world=$('world');world.onpointerdown=e=>{world.setPointerCapture(e.pointerId);turn=[e.clientX,e.clientY]};
world.onpointermove=e=>{if(turn){lookYaw+=(e.clientX-turn[0])*.006;tilt=clamp(tilt-(e.clientY-turn[1])*.005,-.77,.97);turn=[e.clientX,e.clientY]}};
world.onlostpointercapture=()=>turn=null;
addEventListener('keydown',e=>{if(!playing)return;
 if(e.key==='Escape')$('back').click();
 if(e.key===' '){e.preventDefault();if(!e.repeat)$('pause').click()}
 if(['ArrowUp','ArrowDown','w','s','W','S'].includes(e.key)){e.preventDefault();pause(true);manual=['ArrowUp','w','W'].includes(e.key)?1:-1}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();pause(true);lookYaw+=e.key==='ArrowLeft'?-.14:.14}
});
addEventListener('keyup',()=>manual=0);addEventListener('blur',()=>manual=0);
document.addEventListener('visibilitychange',()=>{if(playing){if(document.hidden)audio.pause();else{last=performance.now();song()}}});
return function(path,from,to){
 trail=path.map(([a,b])=>[a*UNIT,b*UNIT]);runLength=0;mileage=[0];
 for(let i=1;i<trail.length;i++){runLength+=hypot(trail[i][0]-trail[i-1][0],trail[i][1]-trail[i-1][1]);mileage.push(runLength)}
 arrive=to;centerX=-9999;manual=progress=tilt=lookYaw=0;turn=null;playing=true;pause(false);angle=direction();$('journey').hidden=false;document.body.classList.add('playing');
 $('destination').textContent=from+'  →  '+to;$('note').hidden=true;$('back').focus();
 last=mark=performance.now();countedFrames=0;previousMini=-1000;song();frameId=requestAnimationFrame(run)
}


}