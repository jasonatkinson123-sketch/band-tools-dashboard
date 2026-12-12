'use strict';
const $=id=>document.getElementById(id), pi=Math.PI, {sin,cos,abs,sqrt,hypot,floor,round,min,max}=Math, clamp=(n,a,b)=>max(a,min(b,n)), mix=(a,b,t)=>a+(b-a)*t;
let seed=57;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const pick=a=>a[floor(rnd()*a.length)], TAU=pi*2;
const ctx=$('world').getContext('2d',{alpha:false}),fx=$('fx').getContext('2d');
let W,H,F,px,img,depth,camX,camY,camZ,sy,cy,sp,cp,sky,fog,water,view=86,time=0,mode='title',s=0,quality=.68;
function resize(){
 let scale=min(1.25,1460/innerWidth,1024/innerHeight,Math.sqrt(1170000/(innerWidth*innerHeight)))*quality;
 W=$('world').width=round(innerWidth*scale);H=$('world').height=round(innerHeight*scale);
 $('fx').width=innerWidth;$('fx').height=innerHeight; F=min(W*1.18,H*.87);img=ctx.createImageData(W,H);px=new Uint32Array(img.data.buffer);depth=new Float32Array(W*H);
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
function groundY(x,z){
 if(abs(x)>8.7||min(abs(z+12),abs(z-18))>2.58)return 0;
 return rise(x)
}
function rise(a){return max(0,2.3*(1-(a/8.7)**2))}
function open(a,b){
 return abs(a)<37.7&&abs(b)<33.7&&(abs(a)>6.29||min(abs(b+12),abs(b-18))<2.03)&&!solid.some(([u,v,w,d])=>abs(u-a)<w+.26&&abs(v-b)<d+.26)
}
function faceShadow(x,z,w,d,dir){
 let a=x-w/2,b=z+d/2,k=x+w/2;
 let depth=min(33.8-b,2.15);
 if(depth>0)face([[a,.013,b],[k,.013,b],[k-1.3,.013,b+depth],[a-1.3,.013,b+depth]],'#b78e80');
 if(dir<0||a>8)face([[a,.011,b],[a-1.42,.011,b+depth],[a-1.42,.011,b-d],[a,.011,b-d]],'#977c76')
}



function villa(x,z,w,d,h,id){
 obstacle(x,z,w,d);let a=x-w/2,b=x+w/2,c=z-d/2,l=z+d/2;
 faceShadow(x,z,w,d,x);
 wall(a,l,b,l,.05,h,walls[id*2],max(1,round(w/h)));
 wall(b,l,b,c,.05,h,walls[((id+3)%4)*2],max(1,round(d/h)));
 wall(b,c,a,c,.05,h,walls[id*2+1],max(1,round(w/h)));
 wall(a,c,a,l,.05,h,walls[(id%4)*2+1],max(1,round(d/h)));
 box(x,.02,z,w+.18,.19,d+.18,'#cba580');box(x,h,z,w+.62,.24,d+.62,bone);
 box(x,h+.24,z,w+.83,.16,d+.83,rose);
 let y=h+.4,t=h+2.24;
 for(let i of [-1,1]){
 face([[a-.46,y,z+i*(d/2+.44)],[b+.46,y,z+i*(d/2+.44)],[b-w*.21,t,z],[a+w*.21,t,z]],tiles,2,1);
 face([[x+i*(w/2+.46),y,c-.44],[x+i*(w/2+.46),y,l+.44],[x+i*w*.29,t,z]],i<0?'#963a29':'#cc542f');
 if(id!==2){box(x+i*w*.32,h+1.15,z+i*1.43,.57,2.24,.62,rose);box(x+i*w*.32,h+3.24,z+i*1.43,.84,.25,.84,sand)}
 }
 // Awnings and carved ledges project beyond the illustrated plaster.
 if(id===1){let Y=h*.362;for(let j=0;j<11;j++){let X=x+(j-5.5)*w*.052;
 let col=j%2?bone:red;face([[X,Y,l],[X+w*.052,Y,l],[X+w*.052,Y-.64,l+1.34],[X,Y-.64,l+1.34]],col);
 wall(X,l+1.34,X+w*.052,l+1.34,Y-.89,Y-.64,col)}}
 if(id===0||id===3){
 box(x,h*.389,l+.24,w*.58,.14,.56,bone);box(x,h*.389-.14,l+.1,w*.52,.16,.46,'#ad775b');
 for(let j=0;j<=10;j++)box(x+(j-5)*w*.052,h*.389+.09,l+.48,.078,.61,.075,pale);
 box(x,h*.389+.7,l+.48,w*.57,.1,.13,bone)
 }
}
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
function bridge(z){
 for(let i=-16;i<16;i++){
 let a=i*.545,b=a+.545,y=rise(a),t=rise(b),under=v=>abs(v)>=6?-1.38:1.54-2.63*(v/6)**2;
 let u=under(a),v=under(b);
 face([[a,y+.034,z-2.45],[b,t+.034,z-2.45],[b,t+.034,z+2.45],[a,y+.034,z+2.45]],i%2?'#ffda9e':'#f3ca91');
 face([[a,u,z-2.45],[b,v,z-2.45],[b,v,z+2.45],[a,u,z+2.45]],'#734e45');
 for(let j of [-1,1]){let Z=z+2.45*j;
 face([[a,y+.04,Z],[b,t+.04,Z],[b,v,Z],[a,u,Z]],i%2?'#e6ad75':'#ecba8b');
 face([[a,u+.23,Z+.01*j],[b,v+.23,Z+.01*j],[b,v,Z+.01*j],[a,u,Z+.01*j]],bone);
 let beam=(l,r,c)=>bar([a,y+l,Z],[b,t+l,Z],r,c,4);
 beam(.1,.16,bone);beam(1.04,.13,pale);
 if(i%4===0){box(a,y,Z,.37,1.23,.37,bone);box(a,y+1.2,Z,.46,.12,.46,pale)}
 else{cone(a,y+.14,Z,.115,.065,.48,bone,5);cone(a,y+.62,Z,.07,.135,.37,bone,5)}
 }
 }
}
function urn(a,b){
 cone(a,.01,b,.32,.36,.19,'#a04629');cone(a,.2,b,.33,.52,.58,red);cone(a,.78,b,.57,.59,.14,sand);
 for(let i=0;i<12;i++){let v=i*2.4,x=a+.38*sin(v),z=b+.38*cos(v),h=.94+rnd()*.49;
 oval(x,.82,z,.26,h-.55,i%2?'#166753':'#628140',5);oval(x,h+.22,z,.16,.24,pick([red,'#ea581e',bone,'#e92d18']),5)}
 obstacle(a,b,.89,.89);pots.push([a,b])
}
function courtyard(){
 for(let i of [-1,1]){
 let a=i*22;
 box(a,-1.6,0,32,1.54,68,'#955d49');
 for(let j=-4;j<4;j++)for(let n=-2;n<2;n++)floorTile(a+4+n*8,j*8.5+4.25,8.01,8.51,0,road,1.84,1.92);
 for(let j=0;j<34;j++){
 let z=-33+j*2;
 for(let r of [6.15,37.84])box(i*r,.002,z,.37,.085,1.984,bone)
 }
 for(let j of [-1,1])box(a,.002,j*33.82,32,.08,.36,bone);
 for(let z of [-30,-21,0,7,27]){if(!(i===-1&&z===7))lantern(i*6.8,z)}
 for(let z of [-28,-25,-5,1,12,14.5,30])moor(i*5.45,z);
 }
 for(let z of [-12,18])bridge(z);
 // West promenade and narrow cross streets
 for(let spec of [
 [-20,8,11,12,11.6,1],[-19.5,-4.5,11,11,10.5,0],[-20,24,12,11,9,3],[-20,-22.8,11,12,10.4,1],
 [-32,-18,7,16,11,0],[-32,-2,7,12,9.5,1],[-32,17,7,19,12,3],
 [21,-24,16,10,12.3,2],[30,-5,10,14,10.4,1],[30,9,10,13,11.4,0],
 [20,8,9,11,9,3],[20,25,14,10,11,0],[32,25,7,10,9,1]
 ])villa(...spec);
 bellTower(20,-8.5);dome(21,-24,14.2,4.15);dome(-32,-18,12.8,2.52);
 for(let i=0;i<4;i++){let a=i*pi/2;for(let j of [-1,1]){
 let p=[15+5.1*cos(a)+2.72*j*sin(a),-1+5.1*sin(a)-2.72*j*cos(a)];
 if(open(...p))lantern(...p,.87)
 }}
 for(let [a,b] of [[-13.3,4],[-13.4,12],[-13.3,-9],[-13.3,-2],[-13.8,-18],[-26.6,12],[13.1,-18.1],[24.2,-1],[28.2,18.7],[14.6,5],[14.6,11],[17.7,-4.9]])urn(a,b);
 for(let i=0;i<11;i++)face([[14.9,.025,-1],[14.9+3.56*sin(i*TAU/11-.19),.025,-1+3.56*cos(i*TAU/11-.19)],[14.9+4.8*sin(i*TAU/11),.025,-1+4.8*cos(i*TAU/11)],[14.9+3.56*sin(i*TAU/11+.19),.025,-1+3.56*cos(i*TAU/11+.19)]],i%2?bone:'#ab6751');
 for(let j=0;j<3;j++)cone(14.9,.04+j*.17,-1,1.89-j*.25,1.87-j*.25,.17,j===1?bone:sand,12);
 cone(14.9,.56,-1,1.32,1.44,.54,bone,12);ring(14.9,1.11,-1,1.31,12,teal);cone(14.9,1.1,-1,.42,.22,.98,sand,10);cone(14.9,2,-1,.32,.87,.22,bone,12);oval(14.9,2.22,-1,.19,.51,teal);obstacle(14.9,-1,3.4,3.4);
 for(let z of [-14,16])for(let i=0;i<10;i++){
 let a=-27+i*1.28,b=a+1.28,h=u=>5+((u+20.6)**2)*.027;
 bar([a,h(a),z],[b,h(b),z],.023,black,3);
 face([[a,h(a),z],[b,h(b),z],[a+.62,h(a)-1.27,z+.22]],[red,warm,teal,bone][i%4])
 }
 for(let [a,b] of [[-14,7],[-14,-6],[15.4,9],[25.1,5],[25.1,-6],[-14,21],[13.2,22]]){
 let d=a<0?1:-1;bar([a,7,b],[a+d*2.25,7.92,b],.044,black);bunting.push([a+d*1.95,b,d])
 }
}



let x=-9.65,z=8.2,y=0,yaw=.28,heading=.28,pitch=-.17,walkPhase=0,speed=0,first=false,zoom=5.9,hideHero=false,moving=0;
function cloth(a,b,c,r,k,t,pace){
 const P=(u,v,d)=>[a+k*(u*cos(r)-d*sin(r)),b+v*k,c+k*(u*sin(r)+d*cos(r))];
 const shadow=(u,v)=>[u,groundY(u,v)+(b>.001?.051:.026),v];
 for(let i=0;i<16;i++){let edge=j=>shadow(a-.2+.47*cos(j*pi/8),c+.26+.57*sin(j*pi/8)-.23*cos(j*pi/8));face([shadow(a-.2,c+.26),edge(i),edge(i+1)],'#946e62')}
 const bob=.019*cos(2*t)*pace;
 const U=(u,v,d)=>P(u,v+bob,d);
 const limb=(a,b,r1,r2,col)=>bar(a,b,k*r1,col,7,k*r2);
 const ball=(u,v,d,rad,height,col,n=7)=>oval(...U(u,v,d),k*rad,height*k,col,n);
 const part=(u,v,d,w,h,l,col)=>box(...U(u,v,d),w*k,h*k,l*k,col,r);
 for(let j of [-1,1]){
 let q=pace*sin(t)*j,f=pace*max(0,cos(t)*j),hx=j*.113;
 let hip=U(hx,.837,0),knee=P(hx,.48+f*.092,-q*.185-f*.136),foot=P(hx,.125+f*.17,-q*.35+f*.065);
 limb(hip,knee,.136,.082,'#152b37');limb(knee,foot,.082,.045,bone);
 limb(foot,foot.map((a,i)=>mix(a,knee[i],.43)),.069,.093,'#502927');
 let toe=P(hx,.043+f*.17,-q*.35+f*.065-.078);
 box(...toe,.149*k,.11*k,.31*k,'#432628',r);box(toe[0],toe[1]-.016*k,toe[2],.157*k,.035*k,.32*k,black,r);
 let shoulder=U(j*.226,1.298,0),elbow=U(j*.3,1.03,q*.167),hand=U(j*.292,.817+abs(q)*.104,q*.29-.076);
 limb(shoulder,elbow,.112,.091,bone);limb(elbow,hand,.084,.06,'#facf92');
 oval(...hand,.069*k,.14*k,'#c97647',6)
 }
 cone(...U(0,.76,0),.274*k,.194*k,.31*k,'#1d4650',9);cone(...U(0,1.07,0),.183*k,.253*k,.286*k,'#16414b',9);
 cone(...U(0,.935,0),.239*k,.235*k,.09*k,'#59352a',9);
 part(.01,.948,-.233,.13,.068,.05,warm);
 ball(0,1.27,0,.114,.165,'#e49b68');ball(0,1.37,-.02,.202,.389,'#eaa36b',10);
 ball(0,1.555,.015,.229,.259,'#362127',10);
 for(let j of [-1,1]){ball(j*.192,1.456,0,.05,.095,'#d48760');ball(j*.073,1.53,-.197,.016,.035,black);ball(j*.173,1.527,-.087,.064,.11,'#392027')}
 for(let i=-3;i<=3;i++)ball(.192*sin(i*.45),1.416+.046*cos(i*3),.154*cos(i*.45)+.034,.071,.194,i%2?'#512c26':'#382329',6);
 // Folded tricorn, bullion trim and a curved feather
 cone(...U(0,1.728,0),.245*k,.176*k,.186*k,black,11);
 for(let i=0;i<21;i++){
 let H=(j,e,f)=>{let b=j*TAU/21,corner=(.5+.5*cos(b*3))**1.7,d=e*(.319+.116*corner);return U(d*sin(b),1.703+f+e*(.15-.157*corner),-d*cos(b))};
 face([H(i,.38,0),H(i+1,.38,0),H(i+1,1,0),H(i,1,0)],i%7>3?'#0a2532':'#133849');
 face([H(i,1,.003),H(i+1,1,.003),H(i+1,1,.024),H(i,1,.024)],warm)
 }
 for(let i=0;i<9;i++){
 let p=(j,d)=>U(.22+.028*j+.072*sin(j*.36),1.81+.055*j-.0031*j*j+d*sin(j*pi/9),.08+j*.023);
 face([p(i,0),p(i+1,0),p(i+1,.064),p(i,.064)],'#ffd15e');
 face([p(i,0),p(i+1,0),p(i+1,-.043),p(i,-.043)],'#ef8726')
 }
 // Wind and gait both affect the free edge of the cape.
 const cape=(j,l)=>{
 let v=l/8,u=j/10-1,drift=sin(time*3.1-u*2+v*4)*.044*v+sin(t-.94*v)*.061*pace*v;
 return U(u*(.258+v*.216)-(.215+.17*pace)*v*v+drift,1.354-v*(.938-.17*pace)+.057*cos(u*4+time*3)*v*v+.12*u*u*v, .11+.262*sin(v*1.6)+(.08+.45*pace)*v*v+drift-.129*u*u+.025*sin(15*u+time*3))
 };
 for(let j=0;j<20;j++)for(let l=0;l<8;l++){
 let C=['#a61d1c','#c52619','#db3119','#f24a1f','#ed3617','#c72418'][j%6];
 face([cape(j,l),cape(j+1,l),cape(j+1,l+1),cape(j,l+1)],C)
 }
 for(let j=0;j<20;j++)bar(cape(j,8),cape(j+1,8),.009*k,'#feb13b',3);
 cone(...U(0,1.27,0),.328*k,.176*k,.161*k,red,10);
 part(.27,.781,.071,.258,.253,.184,'#753320');part(.27,.888,.176,.271,.121,.051,'#ab572a');
 part(.27,.898,.208,.043,.067,.025,warm);limb(U(-.14,1.325,-.211),U(.317,.975,-.14),.029,.032,'#692a20')
}
function passenger(a,b,c,r,coat,phase=0){
 if(abs(a)>6)face(Array.from({length:9},(_,j)=>[a-.13+.34*cos(j*TAU/9),b+.031,c+.17+.44*sin(j*TAU/9)]),'#986f61');
 let P=(u,y,v)=>[a+u*cos(r)-v*sin(r),b+y,c+u*sin(r)+v*cos(r)];
 for(let j of [-1,1])bar(P(j*.103,.68,0),P(j*.104,.021,.24*j*sin(phase)),.09,black,5,.067);
 cone(a,b+.41,c,.304,.177,.6,coat,7);cone(a,b+1,c,.177,.268,.28,coat,7);
 oval(a,b+1.27,c,.193,.38,'#db9559',7);cone(a,b+1.56,c,.31,.312,.048,black,9);cone(a,b+1.61,c,.204,.15,.17,coat===teal?warm:ink,8)
}
function boat(a,b,r,live){
 let P=(w,y,v)=>[a+w*cos(r)-v*sin(r),y-.804+.04*sin(time*1.5+a),b+w*sin(r)+v*cos(r)];
 for(let i=0;i<16;i++){
 let Q=(j,f,k)=>{let t=j/8-1;return P(.763*f*(1-t*t),.384+.58*t**4+k,t*4.06)};
 for(let j of [-1,1]){
 face([Q(i,j,0),Q(i+1,j,0),Q(i+1,j*.7,-.67),Q(i,j*.7,-.67)],'#091d2a');
 face([Q(i,j,0),Q(i+1,j,0),Q(i+1,j,-.052),Q(i,j,-.052)],warm);
 bar(Q(i,j,0),Q(i+1,j,0),.029,warm,4)
 }
 face([Q(i,1,0),Q(i+1,1,0),Q(i+1,-1,0),Q(i,-1,0)],black)
 }
 for(let k of [-1,1]){box(...P(0,.37,k*.87),1.27,.18,.33,red,r);box(...P(0,.55,k*.87),1.27,.03,.33,warm,r)}
 bar(P(0,.67,-3.94),P(0,1.65,-4.23),.045,pale,5);
 for(let k=0;k<5;k++)bar(P(0,.95+k*.13,-4-k*.04),P(0,.95+k*.13,-4.23-k*.04),.033,bone);
 if(live){passenger(...P(0,.41,2.22),r,teal);bar(P(-.06,1.58,2.28),P(2.13,-.08,2.15+sin(time)*1.05),.041,sand)}
}
function alive(){
 list=dynamic=[];
 if(!hideHero)cloth(x,y,z,heading,1,walkPhase,moving);
 for(let [a,b,d] of bunting){
 for(let i=0;i<5;i++){let p=(u,j)=>[a+sin(i*.73+time*2.7+u)*.119,7.8-i*.55-u*.55,b+j*1.05];for(let j of [0,1])face([p(0,j),p(0,j+1),p(1,j+1),p(1,j)],i===4?warm:red)}
 }
 boat(-4.46,1.82,0,false);boat(4.31,8.5,pi,false);boat(-4.64,-23,pi,false);
 boat(.55,36-((time*1.39+31)%72),0,true);
 for(let i=0;i<6;i++){
 let a=i<2?-11.97:10.3+(i%3)*1.64,b=sin(time*.09+i*4.7)*23.12;
 if(open(a,b)&&hypot(a-x,b-z)>1.3)passenger(a,groundY(a,b),b,cos(time*.09+i*4.7)>0?pi:0,[teal,'#ad5438',black][i%3],time*4+i)
 }
 for(let i=0;i<6;i++){let a=12+.45*i,b=2.4+sin(3*i+time*.43),h=max(0,2.93-hypot(x-a,z-b));
 oval(a,.03+h,b,.13,.19,'#456470',5,.73);oval(a+.086,.16+h,b,.073,.1,black,5);
 if(h)for(let j of [-1,1])face([[a-.1,h+.12,b],[a+.08,h+.166,b],[a-.1,h+.17+.19*sin(time*12),b+j*.33]],'#66869a')}
}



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
 // Fountain streams break into drops as they fall.
 for(let i=0;i<9;i++)for(let j=0;j<12;j++){let t=(j*.0833+time*1.5)%1,p=point(14.9+cos(i*TAU/9)*(.67+t*.53),2.18+.98*t-2*t*t,-1+sin(i*TAU/9)*(.67+t*.53),.004);if(p){fx.fillStyle='#aaf4f1bd';fx.fillRect(p[0],p[1],max(1,p[2]*.019),max(2,p[2]*.052))}}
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



let track=0,muted=false,vol=.34,ac=null,bellAt=9,steps=0,frameCount=0,stamp=0,fps=0,ready=false,cameraMode=0,toastAt=0,lastUpdate=0,startAt=0,adaptive=true;
const songs=[['Spring','I · Allegro','spring-1-allegro'],['Winter','II · Largo','winter-2-largo'],['Autumn','II · Adagio molto','autumn-2-adagio-molto'],['Summer','III · Presto','summer-3-presto']];
let music=new Audio();music.loop=true;
function musicState(){let name=songs[track];$('song').innerHTML='<span>♫</span> Vivaldi &nbsp; · &nbsp; '+name[0]+' '+name[1]+(muted?' &nbsp; / &nbsp; Off':'');$('music').style.opacity=muted?.6:1;$('music').setAttribute('aria-label',muted?'Unmute music':'Mute music')}
function tune(i){
 track=i;let name=songs[i],src='https://jasonatkinson123-sketch.github.io/vivaldi-find-the-music/assets/audio/four-seasons/'+name[2]+'.mp3';
 if(music.src!==src)music.src=src;
 music.volume=vol;music.muted=muted;musicState();
 if(!muted&&mode!=='title')music.play().catch(e=>{if(e.name!=='AbortError'){hint('Music unavailable');muted=true;musicState()}})
}
function chime(freq,duration,gain,delay=0){
 if(!ac||muted)return;
 let t=ac.currentTime+delay,o=ac.createOscillator(),v=ac.createGain();o.type='sine';o.frequency.value=freq;v.gain.value=.0001;
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(gain,t+.013);v.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(v);v.connect(ac.destination);o.start(t);o.stop(t+duration+.02)
}
let keys=new Set(),stick=[0,0],drag=null,route=null,paused=false,changeTime=0;
const views=[['Riva del Sole',-9.65,8.2,.28],['Ponte d’Oro',0,-12,pi],['Piazza',9.25,3.26,.927],['Campanile',13.5,-4.35,1.0],['Ponte dei Fiori',0,18,0],['Lagoon',-11,-30,.15]];
const stroll=[[-9.8,-12],[9.25,-12],[10.34,-3],[10.4,2.8],[12.98,3],[12.98,17.85],[8,18],[-10,18],[-9.65,8.2]];
function hint(msg,l=3){$('notice').textContent=msg;$('notice').style.opacity=1;toastAt=time+l}
function clearInput(){keys.clear();stick=[0,0];drag=null;$('stick').firstChild.style.transform=''}
function dismiss(){paused=false;$('shade').hidden=true;clearInput();$('card').innerHTML='';stamp=lastUpdate=performance.now();frameCount=0}
function modal(title,html,buttons,back='Resume',fn=dismiss){
 paused=true;clearInput();let c=$('card');$('shade').hidden=false;
 c.innerHTML='<div class="label">Venezia &nbsp;·&nbsp; 1725</div><h2>'+title+'</h2>'+html;
 if(buttons.length){let row=document.createElement('div');row.className='list';for(let [label,click,selected] of buttons){
 let b=document.createElement('button');b.textContent=label;b.onclick=click;if(selected)b.className='sel';row.append(b)}c.append(row)}
 let close=document.createElement('button');close.className='ticket primary';close.textContent=back;close.onclick=fn;c.append(close);$('shade').scrollTop=0;close.focus({preventScroll:true})
}
function help(){
 modal('How to walk','<p>Use <b>W A S D</b> to walk. Hold <b>Shift</b> to run. The left and right arrow keys turn the camera. Drag anywhere to look around.</p><p>On a touchscreen, use the left stick and swipe with your right thumb. Tap the location name to travel to another viewpoint.</p><small>G starts or stops the guided walk · P adjusts performance · V changes the camera · M opens the map · H hides the controls · Esc opens the menu</small>',[],mode==='title'?'Back':'Resume')
}
function menu(){
 modal('A walk in Venice','<small>Explore freely or follow a short loop across both bridges. Moving the controls ends the guided walk.</small>',[
 [route!==null?'Stop walk':'Guided walk',guide],['How to walk',help],['Viewpoints',map],['Camera',lenses],['Light & weather',lightMenu],['Soundtrack',tracks],['Performance',performanceMenu],['Title screen',title]])
}
function jumpTo(i){let p=views[i];x=p[1];z=p[2];yaw=heading=p[3];pitch=i===3?.24:-.15;speed=moving=0;y=groundY(x,z);route=null;dismiss();$('flash').style.opacity=.4;requestAnimationFrame(()=>$('flash').style.opacity=0)}
function map(){
 let chart='<svg viewBox="-43 -38 86 76" class="chart" aria-label="Map of two banks connected by two bridges"><rect x="-43" y="-38" width="86" height="76" rx="2" fill="#167484"/><path fill="#f7d797" d="M-38 -34H-6V34H-38Z M6 -34H38V34H6Z M-7 -14H7V-10H-7Z M-7 16H7V20H-7Z"/>';
 for(let [u,v,w,d]of solid)if(w>1)chart+='<rect x="'+(u-w)+'" y="'+(v-d)+'" width="'+(w*2)+'" height="'+(d*2)+'" fill="#bf6b49"/>';
 for(let i=0;i<views.length;i++){let [,a,b]=views[i];chart+='<circle cx="'+a+'" cy="'+b+'" r="3.1" fill="#082e36"/><text text-anchor="middle" x="'+a+'" y="'+(b+1.28)+'" font-size="3.9" fill="#fff3c6">'+(i+1)+'</text>'}
 chart+='<circle cx="'+x+'" cy="'+z+'" r="1.6" stroke="white" stroke-width=".6" fill="#f53524"/></svg><small>Red marks your position. Choose a view to travel there.</small>';
 modal('Viewpoints',chart,views.map(([name],i)=>[(i+1)+' · '+name,()=>jumpTo(i)]))
}
function toggleHud(){postcard=!postcard;$('hud').hidden=postcard;$('return').hidden=!postcard;changeTime=time}
function lenses(){modal('Camera','<p>Switch between the traveler’s view and an unobstructed look at Venice.</p>',[['Follow',()=>{cameraMode=0;dismiss()},cameraMode===0],['First person',()=>{cameraMode=1;dismiss()},cameraMode===1],['Wide view',()=>{cameraMode=2;dismiss()},cameraMode===2],['Hide controls',()=>{dismiss();if(!postcard)toggleHud()}]])}
function tracks(){modal('The Four Seasons','<small>Antonio Vivaldi · Modena Chamber Orchestra</small>',songs.map(([a,b],i)=>[a+' '+b,()=>{muted=false;tune(i);dismiss()},track===i&&!muted]).concat([[muted?'Sound on':'Mute',()=>{$('music').click();dismiss()}],['Change volume',()=>{vol=vol>.3?.14:vol<.2?.24:.36;music.volume=vol;dismiss();hint('Volume · '+round(vol*100)+'%')}]]))}
function lightMenu(){modal('Light & weather','<small>Each scene pairs a different sky with a Vivaldi movement.</small>',['Golden hour','Snowfall','Blue hour','Summer storm'].map((a,i)=>[a,()=>{scene=i;tune(i);dismiss();hint(a)},scene===i]).concat([['Music only',tracks]]))}
function performanceMenu(){
 modal('Performance','<p>'+W+' × '+H+' &nbsp;·&nbsp; '+fps+' fps</p><small>Auto adjusts resolution as you walk. Eco reduces reflections and detail. The walk runs without WebGL.</small>',[['Auto',()=>{quality=.65;adaptive=true;mirrors=true;resize();dismiss()},adaptive],['Eco',()=>{adaptive=false;quality=.435;mirrors=false;resize();dismiss()},!adaptive&&!mirrors],['High',()=>{adaptive=false;quality=1;mirrors=true;resize();dismiss()},!adaptive&&mirrors],[stats?'Hide frame rate':'Show frame rate',()=>{stats=!stats;$('ind').hidden=!stats;dismiss()}]])
}
function guide(){if(route!==null){route=null;dismiss();return}jumpTo(0);route=0;hint('Guided walk · Move to take control',3.7)}
function title(){cancelAnimationFrame(cycle);dismiss();mode='title';postcard=false;$('return').hidden=$('hud').hidden=true;$('cover').hidden=false;music.pause();$('cover').style.opacity=1}
function enter(){
 if(!ready||mode==='walk')return;
 try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}
 mode='walk';jumpTo(0);tune(track);$('cover').style.opacity=0;$('hud').hidden=false;
 setTimeout(()=>{if(mode==='walk')$('cover').hidden=true},650);startAt=time;stamp=performance.now();frameCount=0;lastUpdate=stamp;
 $('guide').textContent=matchMedia('(pointer:coarse)').matches?'Left stick to walk  ·  Swipe to look':'W A S D   Walk    ·    Drag to look    ·    G   Tour    ·    M   Map    ·    Esc   Menu';
 $('guide').style.opacity=1;
 cycle=requestAnimationFrame(run)
}
function update(dt){
 let f=+(keys.has('w')||keys.has('arrowup'))-+(keys.has('s')||keys.has('arrowdown'))-stick[1],side=+keys.has('d')- +keys.has('a')+stick[0],turn=+keys.has('arrowright')- +keys.has('arrowleft');
 if(abs(turn)+abs(f)+abs(side)>.04)route=null;
 yaw+=turn*dt*1.93;let dx=f*sin(yaw)+side*cos(yaw),dz=-f*cos(yaw)+side*sin(yaw);
 if(route!==null){
 let [a,b]=stroll[route],r=Math.atan2(a-x,z-b);yaw+=Math.atan2(sin(r-yaw),cos(r-yaw))*min(1,dt*4.8);dx=sin(r);dz=-cos(r);
 if(hypot(a-x,b-z)<.48){route++;if(route===stroll.length){route=null;hint('Back at Riva del Sole')}}
 }
 let power=hypot(dx,dz),desired=min(1,power)*(route!==null?2.9:keys.has('shift')?6.55:3.89);
 if(power>.04){let a=Math.atan2(dx,-dz);heading+=Math.atan2(sin(a-heading),cos(a-heading))*min(1,dt*15)}
 speed+=min(1,dt*13)*(desired-speed);let da=power>.03?dx/power:sin(heading),db=power>.03?dz/power:-cos(heading);
 let n=max(1,Math.ceil(speed*dt/.12)),p=speed*dt/n,oldX=x,oldZ=z;
 for(let i=0;i<n;i++){if(open(x+da*p,z))x+=da*p;if(open(x,z+db*p))z+=db*p}
 y=groundY(x,z);
 let travel=hypot(x-oldX,z-oldZ);
 moving+=min(1,dt*13)*(min(1,travel/dt*.39)-moving);walkPhase+=travel*3.27;
 if(walkPhase>steps){steps=walkPhase+pi*.93;chime(125,.087,.023)}
 if(time>bellAt){bellAt=time+29;let gain=2/(hypot(x-20,z+8)+12);chime(330,2.72,gain);chime(665,1.85,gain/3);chime(247,2.21,gain,.92)}
}
function look(){
 camYaw=yaw;let back=cameraMode===2?8.1:5.55;
 for(let i=.15;i<back;i+=.2){let a=x-i*sin(yaw),b=z+i*cos(yaw);if(solid.some(([u,v,w,d])=>w>1&&abs(u-a)<w+.16&&abs(v-b)<d+.16)){back=i-.18;break}}
 hideHero=cameraMode===1||back<3.15;
 if(hideHero)camera(x,y+1.67,z,yaw,pitch+.1);
 else{
 let a=x-back*sin(yaw),b=z+back*cos(yaw),h=max(y+1.55-back*Math.tan(pitch),groundY(a,b)+1.26);
 camera(a,h,b,yaw,Math.atan2(y+1.45-h,back)-.013)
 }
}
function hud(){
 let area=abs(x)<7?(z<0?1:4):abs(z)>28?5:x<0?0:z< -5&&x>13?3:2;
 $('place').textContent=views[area][0];$('area').textContent=['Golden hour','Snowfall','Blue hour','Summer storm'][scene];$('dial').style.transform='rotate('+(-yaw)+'rad)';
 if(time>toastAt)$('notice').style.opacity=0;if(time-startAt>7.5)$('guide').style.opacity=0;
 if(postcard)$('return').style.opacity=time-changeTime>2?'0':'.85'
}
let lastRescale=-2,cycle=0;
function run(now){
 if(mode!=='walk')return;
 cycle=requestAnimationFrame(run);if(paused||document.hidden){stamp=lastUpdate=now;frameCount=0;return}
 let diff=now-lastUpdate;if(diff<15.1)return;lastUpdate=now;
 let dt=clamp(diff/1000,.001,.106);time+=dt;
 update(dt);look();render();hud();frameCount++;
 if(now-stamp>=1000){fps=round(frameCount*1000/(now-stamp));stamp=now;frameCount=0;
 if(adaptive&&now>lastRescale+1150){
 let next=fps<24?max(.43,quality*(fps<16?.71:.87)):fps>44&&quality<.96?min(1,quality+.055):quality;
 if(next!==quality){quality=next;resize();lastRescale=now}
 }
 $('ind').textContent=fps+' fps · '+W+' × '+H
 }
}
$('begin').onclick=enter;$('how').onclick=help;$('district').onclick=map;$('options').onclick=menu;$('lens').onclick=lenses;$('song').onclick=tracks;$('light').onclick=lightMenu;$('return').onclick=toggleHud;
$('compass').onclick=()=>{route=null;yaw=0;pitch=-.16;hint('North')};
$('music').onclick=()=>{muted=!muted;music.muted=muted;if(muted)music.pause();else tune(track);musicState()};
$('shade').onclick=e=>{if(e.target===$('shade'))dismiss()};
addEventListener('keydown',e=>{
 let k=e.key.toLowerCase();
 if(k==='escape'){if(paused)dismiss();else if(postcard)toggleHud();else if(mode==='walk')menu();return}
 if(mode!=='walk'||paused)return;
 if(k.startsWith('arrow')||k===' ')e.preventDefault();keys.add(k);
 if(!e.repeat){if(k==='m')map();if(k==='h')toggleHud();if(k==='v')cameraMode=(cameraMode+1)%3;if(k==='p')performanceMenu();if(k==='g')guide()}
});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
let world=$('world'),stickPad=$('stick');
world.onpointerdown=e=>{world.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];route=null;changeTime=time};
world.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-drag[0])*.0052;pitch=clamp(pitch-(e.clientY-drag[1])*.0042,-.78,.46);drag=[e.clientX,e.clientY];changeTime=time};
world.onlostpointercapture=()=>drag=null;
function pad(e){
 let r=stickPad.getBoundingClientRect(),a=(e.clientX-r.left-r.width/2)/(r.width*.34),b=(e.clientY-r.top-r.height/2)/(r.height*.34),d=max(1,hypot(a,b));stick=[a/d,b/d];stickPad.firstChild.style.transform='translate('+stick[0]*r.width*.31+'px,'+stick[1]*r.height*.31+'px)'
}
stickPad.onpointerdown=e=>{stickPad.setPointerCapture(e.pointerId);pad(e)};stickPad.onpointermove=e=>{if(stickPad.hasPointerCapture(e.pointerId))pad(e)};stickPad.onlostpointercapture=()=>{stick=[0,0];stickPad.firstChild.style.transform=''};
addEventListener('blur',clearInput);document.addEventListener('visibilitychange',()=>{clearInput();if(document.hidden)music.pause();else if(mode==='walk'&&!muted)tune(track)});
$('dial').innerHTML='<circle r="33" fill="none" stroke="#f5be59" stroke-width=".9"/><circle r="29" stroke="#ffde86" stroke-dasharray="1 2.8" fill="none" stroke-width="3"/>'+Array.from({length:8},(_,i)=>'<g transform="rotate('+45*i+') scale('+(i%2?.65:1)+')"><path d="M0 -26L5 0H0Z" fill="#efac4a"/><path d="M0 -26L-5 0H0Z" fill="'+(i?'#fff0bc':'#ff4828')+'"/></g>').join('')+'<circle r="4" fill="#e64421" stroke="#ffe4a2"/><rect x="-7" y="-40" width="14" height="13" fill="#082e39"/><text text-anchor="middle" y="-28" font-size="14" fill="#ffeab2">N</text>';
images().then(()=>{list=staticWorld;courtyard();reflectWorld=staticWorld.filter(q=>q.pad>1.22||abs(q.x)<8);ready=true;$('begin').disabled=false;$('loading').textContent='Enter Venice'}).catch(err=>{console.error(err);$('loading').textContent='Reload artwork';$('begin').disabled=false;$('begin').onclick=()=>location.reload()})

