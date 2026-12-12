'use strict';
const $=id=>document.getElementById(id), pi=Math.PI, {sin,cos,abs,sqrt,hypot,floor,round,min,max}=Math, clamp=(n,a,b)=>max(a,min(b,n)), mix=(a,b,t)=>a+(b-a)*t;
let seed=57;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const pick=a=>a[floor(rnd()*a.length)], TAU=pi*2;
const ctx=$('world').getContext('2d',{alpha:false}),fx=$('fx').getContext('2d');
let W,H,F,px,img,depth,camX,camY,camZ,sy,cy,sp,cp,sky,fog,water,view=86,time=0,mode='title',s=0,quality=.87;
function resize(){
 let scale=min(quality,1050/innerWidth,825/innerHeight,Math.sqrt(650000/(innerWidth*innerHeight)));
 W=$('world').width=round(innerWidth*scale);H=$('world').height=round(innerHeight*scale);
 $('fx').width=innerWidth;$('fx').height=innerHeight; F=min(W*1.04,H*.94);img=ctx.createImageData(W,H);px=new Uint32Array(img.data.buffer);depth=new Float32Array(W*H);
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
function project(a){let iz=1/a[2];return [W*.5+F*a[0]*iz,H*.49+F*a[1]*iz,iz,a[3]*iz,a[4]*iz]}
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
 let pad=list===dynamic?12:Math.max(1,...pts.map(p=>hypot(p[0]-x,p[2]-z)+.5));list.push({pad,pts:pts.map(([x,y,z],i)=>[x,y,z,tex&&(i===1||i===2)?tex.w*tu-.001:0,tex&&i>=2?tex.h*tv-.001:0]),col,tex,x,z});
}
function drawFace(q){
 let d=(q.x-camX)*sy-(q.z-camZ)*cy;
 if(d< -12||d>view+12||abs((q.x-camX)*cy+(q.z-camZ)*sy)>(d+16)*W/(2*F)+17)return;
 let ps=[],near=0,left=0,right=0,top=0,bottom=0,n=q.pts.length;
 for(let i=0;i<n;i++){
  let t=q.pts[i],p=transform(t[0],t[1],t[2],t[3],t[4]);ps.push(p);
  if(p[2]<.18)near++;
  if(p[0]*F< -W*.5*p[2])left++;if(p[0]*F>W*.5*p[2])right++;
  if(p[1]*F< -H*.49*p[2])top++;if(p[1]*F>H*.51*p[2])bottom++;
 }
 if(max(near,left,right,top,bottom)===n)return;
 if(near){let out=[],p=ps[n-1];for(let b of ps){
 if((b[2]<.18)!==(p[2]<.18)){let a=(.18-p[2])/(b[2]-p[2]);out.push(p.map((v,i)=>mix(v,b[i],a)))}
 if(b[2]>=.18)out.push(b);p=b}ps=out}
 let fade=clamp((d-4)/view,0,1);fade*=fade*.94;let col=blend(q.col,fog,fade);
 let a=project(ps[0]),b=project(ps[1]);for(let i=2;i<ps.length;i++){let c=project(ps[i]);tri(a,b,c,col,q.tex,fade);b=c}
}
function box(x,y,z,w,h,l,color,rot=0){
 let ux=cos(rot)*w/2,uz=sin(rot)*w/2,vx=-sin(rot)*l/2,vz=cos(rot)*l/2;
 let p=[[x-ux-vx,y,z-uz-vz],[x+ux-vx,y,z+uz-vz],[x+ux+vx,y,z+uz+vz],[x-ux+vx,y,z-uz+vz]],t=p.map(i=>[i[0],i[1]+h,i[2]]),c=typeof color==='string'?rgb(color):color;
 for(let i=0;i<4;i++){let j=(i+1)%4;face([t[i],t[j],p[j],p[i]],blend(c,0xff461a20,[.28,.24,0,.13][i]))}
 face(t,blend(c,0xffeeffff,.10));if(y>1)face(p,blend(c,0xff221522,.36))
}
function cone(x,y,z,r,r2,h,color,n=8,ell=1){
 let a=[],b=[],c=typeof color==='string'?rgb(color):color;
 for(let i=0;i<n;i++){let t=TAU*i/n;a.push([x+r*cos(t),y,z+r*sin(t)*ell]);b.push([x+r2*cos(t),y+h,z+r2*sin(t)*ell])}
 for(let i=0;i<n;i++){let j=(i+1)%n;face([a[i],a[j],b[j],b[i]],blend(c,0xff431b24,.155+.145*cos(TAU*i/n+.98)))}if(r2>0)face(b,c)
}
function oval(x,y,z,r,h,c,n=7,e=1){cone(x,y,z,r*.54,r,h*.4,c,n,e);cone(x,y+h*.4,z,r,r*.72,h*.42,c,n,e);cone(x,y+h*.82,z,r*.72,.01,h*.18,c,n,e)}
function floorTile(x,z,w,d,y,tile,u=1,v=1){face([[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]],tile,u,v)}
function elevation(x,z){
 let a=abs(x),b=abs(z),dx=abs(a-22),dz=abs(b-22);
 return (min(dx,dz)<8&&nearLine(dx<dz?z:x)<2.55)?bridgeY(min(dx,dz)):0
}
function nearLine(x){return abs(x-round(x/44)*44)}
function bridgeY(t){return max(0,2.15*(1-t*t/64))}
function ground(x,z){
 if(max(abs(x),abs(z))>60.65)return false;
 let a=abs(abs(x)-22)<5.24,b=abs(abs(z)-22)<5.24;
 return (!a||nearLine(z)<2.05)&&(!b||nearLine(x)<2.05)
}
function solid(x,z,r=.35){return blocks.some(b=>abs(x-b[0])<b[2]+r&&abs(z-b[1])<b[3]+r)}
function walk(x,z){return ground(x,z)&&!solid(x,z)}
function wet(x,z){return max(abs(x),abs(z))<69&&(abs(abs(x)-22)<4.25||abs(abs(z)-22)<4.25||max(abs(x),abs(z))>61.75)}

const ivory='#ffe6ba',gold='#ffc658',ink='#182539',brick='#b8543b',pine='#165353',stone='#ddd4b9';
function plaster(wall,shutters,shade){
 return texture(512,512,(a,w,h)=>{
 let rect=(x,y,w,h,c)=>{a.fillStyle=c;a.fillRect(x,y,w,h)},arch=(x,y,r,base,c)=>{a.fillStyle=c;a.beginPath();a.arc(x,y,r,pi,TAU);a.lineTo(x+r,base);a.lineTo(x-r,base);a.fill()};
 rect(0,0,w,h,wall);
 for(let i=0;i<1200;i++)rect(rnd()*w,rnd()*h,1+rnd()*12,1+rnd()*4,pick(['#ffeac62c','#61263212']));
 for(let y of [0,152,306,482]){rect(0,y,w,13,'#582f3444');rect(0,y,w,7,ivory);rect(0,y,w,2,'#fff9df')}
 for(let n=0;n<3;n++){
 for(let j=0;j<4;j++){
 let x=64+j*128,y=61+n*155,r=n===2?37:26,b=y+(n===2?110:69);
 arch(x+5,y+5,r+8,b+8,'#60332f66');arch(x,y,r+7,b,ivory);arch(x,y,r,b,ink);
 if(n===2){rect(x-r+4,y,r*2-8,b-y,'#562e28');for(let k=-1;k<=1;k+=2){rect(x+3*k-24+(k>0?24:0),y+9,24,80,'#834035');rect(x+k*7,y+53,5,5,gold)}}
 else{
 let lit=rnd()<.37;rect(x-r+4,y,r*2-8,b-y-5,lit?'#ffd275':'#375365');rect(x-2,y-r,4,b-y,ivory);rect(x-r,y+24,2*r,4,ivory);
 for(let k of [-1,1]){let l=x+(k<0?-55:33);rect(l,y,22,70,shutters);for(let m=0;m<8;m++)rect(l+3,y+5+m*8,16,3,'#0003')}
 rect(x-38,b,76,7,ivory);
 if(n===1||rnd()<.4){rect(x-50,b+4,100,10,'#683c3966');rect(x-51,b,102,6,ivory);rect(x-48,b-25,96,4,ink);for(let k=-45;k<=45;k+=9)rect(x+k,b-25,3,25,ink);
 if(rnd()<.5){rect(x-26,b-11,52,10,'#a9472b');for(let k=0;k<28;k++)rect(x-27+rnd()*52,b-14-rnd()*10,7,7,pick([pine,'#72a457','#ea594e','#fc9782']))}}
 }
 }
 }
 for(let i=0;i<16;i++){rect(0,i*32,11,29,'#ffe7beaa');rect(501,i*32,11,29,'#ffe7beaa')}
 rect(0,0,w,22,'#50253933');rect(0,0,w,h,shade?'#19233b42':'#ffdb8e0d')
 })
}
const walls=['#df8060','#efb06d','#cd6150','#e2c092','#f3c983','#d18a76','#ed9a66','#97bcad'].map((c,i)=>[0,1].map(v=>plaster(c,[pine,'#344960','#853e35'][i%3],v)));
function paving(winter){return texture(256,256,(a,w,h)=>{a.fillStyle=winter?'#b4bdcc':'#98857a';a.fillRect(0,0,w,h);for(let i=0;i<8;i++)for(let j=-1;j<5;j++){
 a.fillStyle=pick(winter?['#d3dce4','#dfe4e7','#cbd5dd','#ebeae8']:['#cebda7','#dbc6ac','#bfae9e','#ddcdb5']);a.fillRect(j*64+(i%2)*32,i*32,63,31)}
 for(let i=0;i<700;i++){a.fillStyle='#fff2';a.fillRect(rnd()*256,rnd()*256,3,1)}
})}
let pav=[paving(true),paving(false)];
const clockTex=texture(256,256,a=>{a.fillStyle='#f8db9b';a.fillRect(0,0,256,256);a.translate(128,128);a.fillStyle=ink;a.beginPath();a.arc(0,0,120,0,TAU);a.fill();a.fillStyle=gold;for(let i=0;i<12;i++){a.fillRect(-4,-111,8,22);a.rotate(pi/6)}a.fillRect(-4,-82,8,86);a.rotate(2.25);a.fillRect(-5,-61,10,65);a.beginPath();a.arc(0,0,14,0,TAU);a.fill()});
const centers=[-44,0,44],districts=['Winter Palace','Cannaregio','Clockworks','Rialto','San Marco','La Pietà','Garden Isle','Dorsoduro','The Lagoon'];
function district(x,z){return clamp(round(z/44)+1,0,2)*3+clamp(round(x/44)+1,0,2)}
let roofs=[],trees=[];
function building(x,z,w,d,h,style){
 let l=x-w/2,r=x+w/2,b=z-d/2,f=z+d/2,tex=walls[style];
 blocks.push([x,z,w/2,d/2]);
 let a=[[l,b],[r,b],[r,f],[l,f]];
 for(let i=0;i<4;i++){
  let [X,Z]=a[i],[u,v]=a[(i+1)%4];
  face([[X,h,Z],[u,h,v],[u,0,v],[X,0,Z]],tex[+(i<2)],1,h>11?2:1);
 }
 box(x,h,z,w+.45,.3,d+.45,'#e6d0a9');box(x,h-.3,z,w+.25,.3,d+.25,'#734232');
 roofs.push([x,z,w,d,h+.3]);
 box(x-1.4,h+1,z-.5,.68,2.3,.68,'#a9553e');box(x-1.4,h+3.2,z-.5,.94,.33,.94,ivory)
}
function tower(x,z,h,clock=false){
 blocks.push([x,z,2.75,2.75]);box(x,0,z,5,h,5,'#be5d42');
 for(let i of [-2.34,2.34])for(let j of [-2.34,2.34])box(x+i,0,z+j,.43,h,.43,'#e89a6c');
 for(let y of [1,h-1,h+3])box(x,y,z,5.65,.52,5.65,ivory);
 box(x,h-.5,z,4.8,3.5,4.8,ivory);
 for(let i of [-1.45,0,1.45])for(let j of [-2.42,2.42]){box(x+i,h,z+j,1,2.5,.1,ink);box(x+j,h,z+i,.1,2.5,1,ink)}
 if(clock)face([[x-2,h-2,z+2.55],[x+2,h-2,z+2.55],[x+2,h-6,z+2.55],[x-2,h-6,z+2.55]],clockTex);
 cone(x,h+3.5,z,3.65,.13,7,'#41837c',4);cone(x,h+10.5,z,.35,.01,1.75,gold)
}
function dome(x,z,h,r){
 cone(x,h,z,r,r,1.3,ivory,12);oval(x,h+1.25,z,r*1.1,r*1.34,'#65a8a4',12);
 cone(x,h+r*1.34+1.2,z,.38,.38,.95,ivory);cone(x,h+r*1.34+2.1,z,.52,.01,1.25,gold)
}
function bridge(x,z,turn){
 function v(t,y,k){return turn?[x+k,y,z+t]:[x+t,y,z+k]}
 for(let i=-8;i<8;i+=1){
 let y=bridgeY(abs(i)),e=bridgeY(abs(i+1));
 face([v(i,y,-2.42),v(i+1,e,-2.42),v(i+1,e,2.42),v(i,y,2.42)],i%2?'#e2cfae':'#eedbbf');
 for(let k of [-2.4,2.4]){
 face([v(i,y+.65,k),v(i+1,e+.65,k),v(i+1,e-.57,k),v(i,y-.57,k)],i%2?'#c68566':'#da9878');
 face([v(i,y+.75,k-.16),v(i+1,e+.75,k-.16),v(i+1,e+.75,k+.16),v(i,y+.75,k+.16)],ivory);
 if(i%2===0){let p=v(i,y,k);box(...p,.46,1,.46,ivory)}
 }
 }
}
function lamp(x,z){
 box(x,0,z,.42,.45,.42,ink);cone(x,.4,z,.115,.075,2.35,ink,5);cone(x,2.72,z,.23,.38,.68,'#ffdb80',5);cone(x,3.4,z,.48,0,.4,ink,5)
}
function pole(x,z){for(let i=0;i<7;i++)cone(x,-1+i*.5,z,.18,.18,.51,i%2?'#c33733':ivory,6);cone(x,2.5,z,.25,.04,.46,gold,6)}
function canopy(x,z,color){
 for(let i of [-2,2])box(x+i,0,z,.14,2.6,.14,ink);
 box(x,0,z,4,.93,1.1,'#94503b');
 for(let i=0;i<9;i++){let k=x-2.25+i*.5;face([[k,2.9,z-.85],[k+.5,2.9,z-.85],[k+.5,2.37,z+.85],[k,2.37,z+.85]],i%2?ivory:color);box(k+.25,2.14,z+.85,.49,.25,.08,i%2?ivory:color);box(k+.25,.93,z,.44,.24,.7,pick(['#e04137','#fb9d31','#74a950']))}
 blocks.push([x,z,2,.55])
}
function city(){
 list=staticWorld;
 for(let z of centers)for(let x of centers){
 let id=district(x,z);
 box(x,-1.7,z,34,1.68,34,'#936b60');
 for(let i of [-1,1]){
 for(let j of [-1,1]){
 let a=x+i*8.75,b=z+j*8.75;
 if(id===4&&j<0)continue;
 if((id===6||id===8)&&j===1||id===1&&i===1&&j===1){trees.push([a,b,1.5],[a+2.5,b-2,1]);continue}
 if(id===2&&i===1&&j<0){tower(a,b,14,true);continue}
 let ht=6+floor(rnd()*5)+(j===-1?2:0);
 building(a,b,9.3,9.3,ht,id===0?3:floor(rnd()*8));
 if(id===5&&j===-1||id===0&&i===-1&&j===-1)dome(a,b,ht+2,2.9);
 if((id+i+j)%3===0)trees.push([a-i*5.48,b,1])
 }
 lamp(x+3*i,z+13.25);lamp(x-13.25,z+i*3);
 pole(x+17.36*i,z+5);pole(x+17.36*i,z+8);
 for(let j of [-1,1]){let a=x+16.74*i,b=z+16.74*j;box(a,-.05,z, .47,.16,33.8,ivory);box(x,-.05,b,33.8,.16,.47,ivory)}
 }
 if(x<44)bridge(x+22,z,false);if(z<44)bridge(x,z+22,true);
 if(id===4){
 tower(x-10,z-8,18,true);
 building(4,-9,16,7.5,8,3);dome(4,-9,8.9,3.7);dome(-1.6,-9,8.4,1.97);dome(9.6,-9,8.4,1.97);
 for(let j=-3;j<=11;j+=2)box(j,0,-5.15,.38,7.7,.45,ivory);
 }
 if(id===3||id===7||id===1){canopy(x-3,z-3,'#c34439');canopy(x+4,z+3,pine)}
 if(id!==4){
 for(let j=0;j<9;j++){
 let X=x-4+j,yy=5.4+.05*(j-4)**2;
 face([[X,yy,z-8],[X+.98,yy+.1*(j-4),z-8],[X+.98,yy+.1*(j-4)-.06,z-8],[X,yy-.06,z-8]],ink);
 if(j%2)face([[X,yy,z-8],[X+.88,yy,z-8],[X+.44,yy-1.15,z-8]],pick([gold,ivory,brick,pine]))
 }}
 }
}
const palettes=[['#6592b7','#ffe8d0','#469697','#c8ecee'],['#4099cd','#ffedc9','#12898e','#86dacc'],['#43587d','#d9bfd2','#29657c','#74a7b6'],['#df8374','#ffe29b','#377983','#94b59d'],['#152747','#db7677','#1d4462','#60768b']];
function season(n){
 s=n;sky=palettes[n].map(rgb);fog=sky[1];water=sky[2];list=seasonWorld=[];
 for(let z of centers)for(let x of centers){
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)floorTile(x+i*11.33,z+j*11.33,11.34,11.34,0,pav[+!!s],3,3);
 if(s===4||s===3)for(let i=-4;i<5;i++)oval(x+i,5+abs(i)*.26,z+7,.22,.53,i%2?gold:'#ff7250',5)
 }
 for(let [x,z,w,d,h]of roofs){
 let c=s===0?'#eff5fa':s===4?'#693d51':'#b44c35',a=w/2+.24,b=d/2+.24;
 for(let i of [-1,1]){
 face([[x-a,h,z+i*b],[x+a,h,z+i*b],[x+a*.45,h+2,z],[x-a*.45,h+2,z]],i>0?c:blend(rgb(c),rgb('#30243f'),.2));
 face([[x+i*a,h,z+b],[x+i*a,h,z-b],[x+i*a*.45,h+2,z]],blend(rgb(c),rgb('#49294f'),.21))
 }
 }
 for(let [x,z,k]of trees){
 cone(x,0,z,.24,.16,2.2,ink,5);
 let c=['#466d71','#5c984c','#347451','#d35329','#214152'][s];
 oval(x,1.3,z,k,4.1*k,c,7);oval(x,3.6*k,z,k*.7,2.55*k,['#e3ecee','#9ec55e','#5c985a','#ffa735','#356255'][s])
 }
 if(s===4){for(let j=0;j<26;j++)person(-6+(j%9)*1.42,0,5.8+floor(j/9)*1.3,pick([brick,pine,ink,'#944f68']),0,.87);box(1,.02,-2,10,.45,3,'#8d4034');person(1,.49,-1.5,ink,pi,1.2,true)}
}
city();season(0);

const fresh=()=>({mask:0,pet:-1,mail:[],errand:-1,seen:[],week:-1,elapsed:0,layout:[1,0,2,1],light:0,reduced:false,ambience:true,act:0,step:0,found:[],cats:[],treasure:[],coins:1,owns:[],coat:0,name:'Lucia',best:0,quiet:false,assist:false,spawn:[0,14,0],sky:4});
let g=fresh(),storage=true,key='derby.venezia.1',slot=0;
function read(i){try{let d=JSON.parse(localStorage.getItem(key+i));return d&&d.act>=0&&d.act<=4?{...fresh(),...d}:null}catch{storage=false;return null}}
let x=0,z=14,yaw=0,y=0,vy=0,boat=false,run=null,heading=0,stepTime=0,tilt=-.24,active=null,target=null,manual=null,toastUntil=0,safe=0;
function save(){if(practice)return;if(!hall&&!vista&&!boat&&walk(x,z))g.spawn=[x,z,yaw];try{localStorage.setItem(key+slot,JSON.stringify(g))}catch{storage=false}}
let names=['Winter','Spring','Summer','Autumn','Festival'],chapters=['The silent palace','The violinist’s trail','The tempest','The last hour','Festival Venice'];
const coats=['#cb3033','#1b6379','#694095','#f6b62a'],avatars=['Lucia','Matteo','Sofia','Luca','Aria','Marco'];
const coins=[],cats=[[-58,13],[-36,54],[58,-55]],treasure=[[-58,-58],[58,58],[14,-58],[-58,58]];
for(let a of centers)for(let b of centers)for(let [u,v] of [[0,10],[0,5],[0,0],[0,-9],[7,0],[-8,0],[-15,7],[15,-10],[-15,-14],[13,15],[1.6,14],[-2,10],[12,-15]]){
 if(walk(a+u,b+v)&&elevation(a+u,b+v)<.2)coins.push([a+u,b+v])
}
const dock=[6,16],home=[-3,46],shop=[-44,0],roof=[40,-43],race=[[22,22],[22,2],[22,-22],[3,-22],[-22,-22],[-22,1],[-22,22],[0,22]],storm=[[22,22],[22,42],[22,63],[42,65],[65,65],[65,45],[65,22],[44,22],[27,22]];
const path=[
 [[-44,0,'Buy the frost key at Rialto','Key maker'],[-44,-44,'Open the Winter Palace','Ice lock']],
 [[44,0,'Meet Viola at La Pietà','Speak to Viola'],[44,-30,'Find the first songbird','Bluebird'],[0,-44,'Follow the song to Cannaregio','Finch'],[-44,44,'Find the last bird on Garden Isle','Nightingale'],[0,44,'Play the birds’ tune in Dorsoduro','The garden score']],
 [[6,16,'Board the rescue gondola','Sail into the storm'],[44,44,'Free Vivaldi on the Lagoon','Break the seal'],[44,0,'Escort Vivaldi to La Pietà','The summer score']],
 [[-44,0,'Question the masked merchant','The merchant'],[0,44,'Find the masked dancer','The dancer'],[0,-44,'Find the masked bell ringer','Bell ringer'],[44,-44,'Confront the clockmaker','Climb the tower'],[0,0,'Return to San Marco','Conduct the finale']]
];
function dist(p){return hypot(x-p[0],z-p[1])}
function closest(items){let v=Infinity,out;for(let p of items){let d=dist(p);if(d<v){out=p;v=d}}return out}
function quest(){return path[g.act]?.[g.step]}
function goal(){
 if(run)return run.gates[run.i];
 if(hall)return null;
 if(visit>=0&&!manual&&dist(rooms[visit][1])<3)return null;
 if(manual&&dist(manual)<1.5){auto=false;manual=null}
 if(boat&&!run)return null;
 if(manual)return manual;
 if(g.act===0&&!g.step&&g.found.length<6)return closest(coins.filter((_,i)=>!g.found.includes(i)));
 return quest()
}
function headline(){
 if(hall)return rooms[hall.id][4]+(hall.id<4?' · '+hall.count+' / 3':'');
 if(run)return (run.story?'Rescue':'Regatta')+'  ·  Gate '+(run.i+1)+' / '+run.gates.length+'  ·  '+run.elapsed.toFixed(1)+' s';
 if(visit>=0&&dist(rooms[visit][1])<2.8)return 'Enter '+rooms[visit][0];
 if(manual)return 'Waypoint  ·  '+manual[2];
 if(boat)return 'Explore the canals. Sail close to a quay to land.';
 if(!g.act&&!g.step&&g.found.length<6)return 'Collect 6 zecchini  ·  '+g.found.length+' / 6';
 return quest()?.[2]||'Explore freely  ·  '+g.found.length+' / '+coins.length+' coins'
}
function person(x,y,z,c,r,k=1,hair=false,stride=0,mask=false){
 const part=(a,b,d,w,h,l,col)=>box(x+(a*cos(r)-d*sin(r))*k,y+b*k,z+(a*sin(r)+d*cos(r))*k,w*k,h*k,l*k,col,r);
 for(let i of [-1,1]){part(.145*i,.04,.19*i*stride,.21,.51,.28,'#392635');part(.35*i,.61,-.15*i*stride,.17,.54,.23,c)}
 cone(x,y+.42*k,z,.43*k,.29*k,.75*k,c,8,.79);part(0,1.14,0,.71,.14,.5,ivory);part(0,1.27,0,.5,.43,.47,'#ebaa76');
 part(0,1.52,.055,.61,.23,.55,hair?'#e0713d':'#482535');part(0,1.3,.225,.59,.38,.18,hair?'#e0713d':'#512e29');
 if(mask)part(0,1.32,-.25,.54,.3,.06,gold);
 for(let i of [-1,1])part(i*.12,1.44,-.27,.052,.065,.04,ink);
 if(!hair){cone(x,y+1.67*k,z,.52*k,.47*k,.08*k,ink,7);cone(x,y+1.74*k,z,.35*k,.24*k,.21*k,ink,7);part(.25,1.77,.12,.09,.35,.08,gold)}
 if(stride||k===1.04){part(0,.74,.32,.44,.38,.17,'#884427');part(0,.94,.42,.44,.08,.04,gold);part(-.22,.74,.45,.105,.47,.052,'#ffbb53')}
}
function gondola(x,z,a,c){
 const p=(u,v,w)=>[x+u*cos(a)-w*sin(a),v,z+u*sin(a)+w*cos(a)];
 for(let i=-3;i<3;i++){
 let d=i/3,e=(i+1)/3,A=.87*(1-d*d),B=.87*(1-e*e),h=-.49+d*d*.68,k=-.49+e*e*.68;
 for(let j of [-1,1]){
 face([p(A*j,h,i),p(B*j,k,i+1),p(B*j*.78,-1.24,i+1),p(A*j*.78,-1.24,i)],c);
 face([p(A*j,h,i),p(B*j,k,i+1),p(B*j,k-.1,i+1),p(A*j,h-.1,i)],gold)}
 face([p(A,h,i),p(B,k,i+1),p(-B,k,i+1),p(-A,h,i)],ink)
 }
 box(...p(0,-.47,.42),1.3,.28,.6,brick,a);box(...p(0,.15,-3),.12,.65,.16,ivory,a)
}
function bird(a,b,c){
 oval(a,b,c,.29,.42,'#1877b0',7);oval(a+.19,b+.26,c,.2,.35,'#4166a6',7);
 cone(a+.4,b+.34,c,.1,.02,.1,gold,4);
 for(let k of [-1,1])face([[a-.22,b+.19,c],[a+.1,b+.28,c],[a-.28,b+.35+sin(time*10)*.31,c+k*.58]],'#40b7d3')
}
function cat(a,b,col){
 box(a,.12,b,.38,.35,.64,col);box(a,.42,b-.24,.47,.37,.4,col);
 for(let i of [-1,1]){cone(a+i*.15,.77,b-.24,.11,0,.18,col,4);box(a+i*.12,.57,b-.46,.07,.09,.03,ink)}
 box(a,.25,b+.32,.09,.52,.11,col)
}
let enemies=[{x:-30,z:0},{x:44,z:-5},{x:1,z:32},{x:-44,z:-29}],followers=[0,0];

function actors(){
 list=dynamic=[];streets();
 if(vista){for(let [a,b]of spans){box(35,15.62,(a+b)/2,3.4,.38,b-a,'#b4563a');for(let j of [a,b])box(35,16,j,3.4,.04,.16,gold)}cone(35,16,-58,.33,.07,2.3,gold)}
 for(let [a,b] of [[6,20],[-22,10],[22,-11],[-17,-22],[-35,22],[64,6]])if(!boat||a!==6)gondola(a,b,abs(b)===22?pi/2:0,ink);
 if((mode==='play'||mode==='pause')&&song){
 if(boat)gondola(x,z,yaw,g.owns.includes(4)?'#c18c30':ink);
 playerModel();
 if(g.act===1&&g.step>=1&&g.step<=3){let [A,B]=quest();bird(A,1.7+sin(time*3)*.16,B)}
 if(g.act===2&&g.step===2&&!boat)person(x+cos(yaw),y,z+sin(yaw),ink,heading,1,true)
 if(g.cats.length&&!boat)cat(followers[0],followers[1],['#ea8e47','#f0ded0','#525369'][g.pet<0?g.cats[0]:g.pet])
 }
 for(let i=0;i<cats.length;i++)if(!g.cats.includes(i))cat(...cats[i],['#ea8e47','#f0ded0','#525369'][i]);
 for(let i=0;i<treasure.length;i++)if(!g.treasure.includes(i)){let [a,b]=treasure[i];box(a,0,b,1,.66,.7,'#86412d');box(a,.4,b,1.04,.14,.74,gold)}

 if(g.act<4&&!g.assist)for(let m of enemies.slice(0,g.act+1))person(m.x,elevation(m.x,m.z),m.z,'#32203d',m.face,1.08,false,sin(time*6),true);
 person(-44,0,-1.63,pine,pi,1,false,0,s===3);person(45.35,0,0,'#932953',-pi/2,.94,true);
 if(g.act===2&&g.step<2)person(44,0,43,ink,pi,1,true);
 if(g.act===3){
 person(44,0,-45,ink,pi,1.18,false,0,true);
 person(0,0,42.7,'#ad2a69',time,1,false,0,true);
 person(0,0,-45.4,'#246466',pi,1.12,false,0,true)
 }
 if(mode==='film'&&film.key==='intro'&&film.index===0){person(45,0,4,ink,pi,1.2,true);person(42.6,0,4,'#b34758',pi,1.04)}
 if(mode==='film'&&film.key==='intro'&&film.index===1)person(-1+film.elapsed,0,-1,ink,pi,1.1,false,0,true)
 if(mode==='film'&&film.key==='tower'&&film.index===1)person(44,0,-45,ink,pi,1.16,false,0,true)
 if(s===4){for(let i of [-3,-1,3,5]){person(i,.49,-2.4,i>0?pine:brick,pi,1,false,0);box(i,.92,-2,.72,.15,.3,'#b86729',.45)}}
 if(target&&!run&&g.found.length>=6){let [a,b]=target;cone(a,2.35+.18*sin(time*2),b,.01,.53,.72,gold,6);cone(a,3.07+.18*sin(time*2),b,.53,.01,.56,ivory,6)}
 if(run){let [a,b]=target;for(let i of [-1,1]){let horiz=abs(x-a)>abs(z-b);cone(a+(horiz?0:2.5*i),-1,b+(horiz?2.5*i:0),.17,.12,3.85,gold,6)}}
}
function background(){
 depth.fill(0);let mid=H*.49+F*sp/cp;let wt=sin(time*2)*.05;
 for(let j=0;j<H;j++){
 let t=clamp(1-(mid-j)/(.79*H),0,1),c=blend(sky[0],fog,t*t);
 px.fill(c,j*W,(j+1)*W)
 }
 cloudLayer();let p=transform(camX+42,camY+22,camZ-64);
 if(p[2]>4){let [ax,ay]=project(p),r=F*.056;
 for(let j=max(0,floor(ay-4*r));j<min(H,ay+4*r);j++)for(let i=max(0,floor(ax-4*r));i<min(W,ax+4*r);i++){let a=hypot(i-ax,j-ay)/r;if(a<4)px[j*W+i]=blend(px[j*W+i],rgbSun,a<1?1:(4-a)*.12)}
 }
}
let rgbSun=rgb('#fffbcd');
function reflections(){
 let center=H*.49+F*sp/cp;
 for(let j=max(0,Math.ceil(center));j<H;j++){
 let dist=(camY+1)*F/(cp*(j-center)),zinv=1/dist;if(dist>115)continue;
 let phase=sin(j*10.28+time*1.86),offset=round((j-center)*.05*phase),r=clamp(floor(center-(j-center)*.78+offset),0,H-1)*W,base=blend(water,fog,clamp((dist-13)/90,0,.96));
 let c=blend(base,sky[3],.14+.1*phase);
 for(let i=0;i<W;i++){
 let ix=j*W+i;if(depth[ix]>zinv)continue;
 let ripple=sin(i*.088+j*.26+phase*6+time);
 px[ix]=blend(c,px[r+clamp(i+offset+(ripple*3|0),0,W-1)],ripple>.9?.49:.24);
 if(phase>.51&&ripple>.95)px[ix]=blend(px[ix],sky[3],.67)
 }
 }
}
function screenPoint(a,b,c){
 let p=transform(a,b,c);if(p[2]<=.5||p[2]>view)return;
 let [u,v,iz]=project(p);if(u<0||v<0||u>=W||v>=H||depth[floor(v)*W+floor(u)]>iz+.003)return;
 return [u*innerWidth/W,v*innerHeight/H,iz*F*innerWidth/W]
}
function overlay(){
 let w=innerWidth,h=innerHeight;fx.clearRect(0,0,w,h);
 atmosphere();if(hall){hallOverlay();return}
 if(s===2){fx.fillStyle='#222b5b36';fx.fillRect(0,0,w,h)}
 if((mode==='play'||mode==='pause')&&song){
 for(let i=0;i<coins.length;i++){
 let [a,b]=coins[i];if(g.found.includes(i)||dist([a,b])>31)continue;
 let p=screenPoint(a,elevation(a,b)+1.13+sin(time*2.5+i)*.16,b);if(!p)continue;
 let [u,v,k]=p,r=k*.31;fx.save();fx.translate(u,v);fx.fillStyle='#ffd64838';fx.beginPath();fx.arc(0,0,r*1.68,0,TAU);fx.fill();fx.scale(.32+.68*abs(sin(time*2+i)),1);fx.beginPath();fx.arc(0,0,r,0,TAU);fx.fillStyle='#ffb317';fx.fill();fx.lineWidth=r*.16;fx.strokeStyle='#fff4a3';fx.stroke();fx.font='bold '+r*1.35+'px Georgia';fx.textAlign='center';fx.fillStyle='#a95a12';fx.fillText('Z',0,r*.48);fx.restore()
 }
 for(let [a,b,t]of [[...shop,'Rialto'],[...dock,'Gondola'],[...home,'Home'],[...roof,'Rooftops'],...locals.map((q,i)=>[...where(i),dist(where(i))<11?q[0]:'']),...cats.map((q,i)=>[...q,g.cats.includes(i)?'':'Cat']),...(target?[[target[0],target[1],run?'◆ '+(run.i+1):'◆']]:[])]){
 if(!t||dist([a,b])>39)continue;let p=screenPoint(a,run?2.35:3.87,b);if(!p)continue;
 fx.font='bold 15px system-ui';fx.textAlign='center';fx.fillStyle='#102237d9';let l=fx.measureText(t).width;fx.fillRect(p[0]-l/2-8,p[1]-16,l+16,24);fx.fillStyle='#ffe197';fx.fillText(t,p[0],p[1]+1)
 }
 }
 let t=time;
 if(g.reduced)return;
 if(s!==4)for(let i=0;i<(s===2?130+pulse*125:s===0?90+pulse*100:35+pulse*27);i++){
 let X=((i*731.43+w*10+sin(i+t*.72)*24+t*(s===2?-89:9))%w+w)%w,Y=(i*132.8+t*(s===2?690:27+i%42))%h;
 fx.fillStyle=['#ffffffbd','#ffd4e0bd','#b5daff88','#e3833bbb'][s];
 if(s===2)fx.fillRect(X,Y,1,11);else{fx.beginPath();fx.ellipse(X,Y,1+i%3,1+i%2,i+t,0,TAU);fx.fill()}
 }
 if(s===4&&(!film||film.key!=='end'||film.index>=6))for(let j=0;j<4;j++){let a=(t*.64+j*.25)%1,n=floor(t*.64+j*.25);fx.fillStyle=['#ffe9a7','#ffd7c6','#b4fbff','#ffaf87'][j];fx.globalAlpha=1-a*a;
 for(let i=0;i<42;i++){let k=h*(.195+pulse*.09)*sqrt(a)*(i%3===1?.71:1);fx.fillRect(w*(.5+.4*sin(n*99+j*73))+k*sin(i*2.4),h*(.24+.11*cos(n+j))+k*cos(i*2.4)+h*.14*a*a,3,3)}}fx.globalAlpha=1
}
function render(){
 setLight();background();if(hall){hallActors();for(let layer of [decor,dynamic])for(let q of layer)drawFace(q)}else{actors();drawLayer(staticWorld);drawLayer(seasonWorld);drawLayer(dynamic);reflections()}ctx.putImageData(img,0,0);overlay()
}

const tracks=[['winter-1-allegro-non-molto','winter-2-largo','winter-3-allegro'],['spring-1-allegro','spring-2-largo','spring-3-allegro'],['summer-1-allegro-non-molto','summer-2-adagio','summer-3-presto'],['autumn-1-allegro','autumn-2-adagio-molto','autumn-3-allegro']];
const titles=[['Allegro non molto','Largo','Allegro'],['Allegro','Largo','Allegro'],['Allegro non molto','Adagio','Presto'],['Allegro','Adagio molto','Allegro']];
let music=new Audio(),audio,muted=false,song='',playing=0,movement=0,musicError=false;
function unlock(){try{if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();wire();if(audio.state==='suspended')audio.resume()}catch{}}
function note(f,delay=0,duration=.7,vol=.12){
 if(!audio||muted)return;
 let at=audio.currentTime+delay,o=audio.createOscillator(),a=audio.createGain();o.type='triangle';o.frequency.value=f;
 a.gain.setValueAtTime(0,at);a.gain.linearRampToValueAtTime(vol,at+.018);a.gain.exponentialRampToValueAtTime(.0001,at+duration);
 o.connect(a);a.connect(audio.destination);o.start(at);o.stop(at+duration+.02)
}
function chord(freq,delay=.11){freq.forEach((n,i)=>note(n,i*delay))}
function songLabel(){return muted?'Sound off':musicError?'Recording unavailable · visual clues on':'♫  '+names[playing]+'  ·  '+['I','II','III'][movement]+'  '+titles[playing][movement]}
function play(n,m=0){
 n=n%4;let id=tracks[n][m];playing=n;movement=m;
 if(song!==id||musicError){song=id;musicError=false;music.src='https://jasonatkinson123-sketch.github.io/vivaldi-find-the-music/assets/audio/four-seasons/'+id+'.mp3'}
 music.volume=.37;music.muted=muted;
 if(!muted)music.play().catch(e=>{if(e.name!=='AbortError')musicError=true})
}
music.onerror=()=>musicError=true;music.onended=()=>play(playing,(movement+1)%3);
function toggleSound(){muted=!muted;music.muted=muted;$('sound').textContent=muted?'Off':'♫';if(!muted){unlock();play(playing,movement)}}
function toast(t,l=3){$('toast').textContent=t;$('toast').hidden=false;toastUntil=time+l}
const keys=new Set();let stick=[0,0],auto=false,locked=false,film=null;
function state(m){
 mode=m;keys.clear();stick=[0,0];$('joy').firstChild.style.transform='';$('hud').hidden=m!=='play';$('modal').hidden=m!=='pause'&&m!=='title';$('film').hidden=m!=='film';$('modal').className='screen '+(m==='title'?'title':'');
 if(m!=='play')auto=false;
}
function buttons(items){let row=document.createElement('div');row.className='row';for(let [name,fn,kind=''] of items){
 let b=document.createElement('button');b.type='button';b.textContent=name;b.className=kind;b.disabled=!fn;b.onclick=()=>{unlock();fn?.()};row.append(b)
}$('dialog').append(row)}
function modal(tag,title,body,items,block=false){
 state('pause');locked=block;$('dialog').innerHTML='<div class="small">'+tag+'</div><h2>'+title+'</h2>'+body;buttons(items);$('modal').scrollTop=0;
}
function resume(){state('play');locked=false;music.volume=.37;safe=max(safe,time+1.5);target=goal();if(!muted&&music.paused&&song)play(playing,movement)}
function title(){practice=null;hall=null;resetMasks();visit=-1;active=null;
 state('title');season(0);music.pause();song='';g=fresh();target=null;manual=null;run=null;boat=false;x=0;z=14;
 $('dialog').innerHTML='<div class="small">Venice &nbsp; ✦ &nbsp; 1725</div><h1>Venezia</h1><h3>The Lost Seasons</h3><div class="rule"></div><p>Four stolen scores. A city frozen in time.<br>Follow the music and bring Venice back to life.</p>';
 buttons([[read(0)||read(1)||read(2)?'Continue':'Begin adventure',slots,'gold'],['How to play',help],['Bring a save',importSave],['Teacher view',classroomLinks]])
}
function slots(){
 let rows=[0,1,2].map(i=>{let d=read(i);return [(i+1)+' · '+(d?d.name+' / '+names[d.act]:'New adventure'),()=>{slot=i;if(d){g=d;season(g.act===4?g.sky:g.act);walkableSpawn(...g.spawn);play(s===4?1:s);resume();if(g.act===2&&g.step===0)toast('Board at the San Marco dock to start the rescue.')}else choose()},i===0?'gold':'']});
 modal('Your journey','Choose a save', '<p>Use the same slot and browser each time.</p><small>'+(storage?'Progress stays on this device. Clearing site data removes it.':'This browser is blocking saves. Progress lasts for this visit only.')+'</small>',rows.concat([['Back',title]]),true)
}
function choose(){
 modal('Slot '+(slot+1),'Choose a traveler','<p>Your traveler’s name will appear in the final concert.</p>',avatars.map(n=>[n,()=>{g=fresh();g.name=n;spawn(0,14,0);save();cinema('intro')}]).concat([['Back',slots]]),true)
}
function spawn(a,b,r=0){hall=null;visit=-1;active=null;resetMasks();vista=null;x=a;z=b;yaw=heading=r;tilt=-.23;vy=0;boat=false;run=null;manual=null;y=elevation(x,z);safe=time+5;followers=[x,z];navKey='';auto=false}
function help(){
 let back=mode==='title'?title:menu;
 modal('Field guide','Finding your way','<p>Walk over gold coins. Follow the compass to the next clue. Press E or tap the gold button to interact.</p><p>Move with WASD or ↑ ↓. Turn with ← → or drag the view. Shift runs, Space jumps and M opens the map.</p><p>On touchscreens, use the left stick and swipe to look. Open Map for guided walking. Find rooms and neighbors in Menu → Travel journal. Break a mask’s line of sight by turning a corner.</p><small>In the story, Vivaldi disappears. The mystery is fiction. The four concertos are his.</small>',[['Back',back,'gold']],true)
}
function menu(){if(practice&&!hall){
 modal('Class visit',practice[1],'<p>'+practice[2]+'</p>',[['Resume',resume],['Guide boat',()=>{resume();auto=true}],['Main game',title]],true);return
 }if(hall){hallMenu();return}
 modal('Save '+(slot+1)+' · '+g.name+' · '+names[g.act],chapters[g.act],'<p>'+headline()+'</p><small>'+g.found.length+' / '+coins.length+' zecchini found &nbsp; · &nbsp; '+g.cats.length+' / 3 cats &nbsp; · &nbsp; '+g.treasure.length+' / 4 chests<br>'+(storage?'Autosaved on this browser':'Saving unavailable')+'</small>',[
 ['Resume',resume,'gold'],['City map',map],['Travel journal',!boat?journal:null],['Options',settings],['Guide',help],['Music room',jukebox],['Masks '+(g.assist?'off':'on'),()=>{g.assist=!g.assist;save();menu()}],['Return to square',()=>{spawn(0,12);save();resume()}],['Save & leave',()=>{save();title()}],['Reset slot',()=>modal('Slot '+(slot+1),'Start over?','<p>This will erase only this traveler on this device.</p>',[['Cancel',menu,'gold'],['Erase this save',()=>{try{localStorage.removeItem(key+slot)}catch{}title()}]],true)]].concat(g.act===4?[['Festival rewards',festival]]:[]))
}
function jukebox(){
 modal('Antonio Vivaldi · The Four Seasons','Music room','<p id="track">'+songLabel()+'</p><small>Choose a movement. Listen for the shivering strings of Winter, the birds of Spring, the summer storm and the dancing feet of Autumn. · Modena Chamber Orchestra</small>',tracks.flatMap((t,i)=>t.map((_,j)=>[names[i]+' '+['I','II','III'][j],()=>{if(muted)toggleSound();play(i,j);$('track').textContent=songLabel()}])).concat([['Back to Venice',resume,'gold']]))
}
let navKey='',route=[];
function routeTo(p,waterway=boat){
 if(!p)return [];
 const test=waterway?wet:walk,K=143,encode=(a,b)=>(a+71)*K+b+71,X=k=>floor(k/K)-71,Z=k=>k%K-71;
 let a=round(x),b=round(z),dest=encode(round(p[0]),round(p[1])),first=encode(a,b),prev=new Int32Array(K*K),q=[first];prev[first]=-1;
 for(let i=0;i<q.length;i++){
  let k=q[i];if(k===dest||hypot(X(k)-p[0],Z(k)-p[1])<.78){let way=[];while(k!==first){way.push([X(k),Z(k)]);k=prev[k]}return way.reverse()}
  for(let j of [k+1,k-1,k+K,k-K])if(!prev[j]&&navGrids[+waterway][j]){q.push(j);prev[j]=k}
 }return []
}
function guidePath(p){
 let id=[boat,p?.[0],p?.[1]].join();
 if(id!==navKey||route.length&&dist(route[0])>7.9||!route.length&&p&&dist(p)>2){navKey=id;route=routeTo(p)}
 while(route.length&&dist(route[0])<.69)route.shift();
 if(!route.length)return p;
 for(let i=min(6,route.length-1);i>=0;i--){
  let q=route[i],clear=true,count=Math.ceil(dist(q)*9);
  for(let j=1;j<=count;j++)if(!(boat?wet:walk)(mix(x,q[0],j/count),mix(z,q[1],j/count))){clear=false;break}
  if(clear){if(i>0)route.splice(0,i);return q}
 }
 navKey='';return route[0]
}
function map(){if(practice&&boat){menu();return}if(hall){hallMenu();return}visit=-1;
 let q=goal(),options=[['Resume',resume,'gold']];
 if(!boat){
 options.push(['Journal',journal]);if(q)options.push(['Walk to marker',()=>{resume();auto=true;navKey='' }]);
 options.push(...[['Mission',null],['Market',shop],['Dock',dock],['Home',home],['Rooftops',roof]].map(([t,p])=>[t,()=>{manual=p?[...p,t]:null;resume();if(p)auto=true}]))
 }else {if(run)options.push(['Guide boat',()=>{resume();auto=true;navKey=''},'gold']);options.push(['Back to dock',()=>{spawn(...dock);save();resume()}])};
 modal('Venezia · '+districts[district(x,z)],'City map','<canvas class="chart" id="map" width="720" height="670"></canvas><small>Red is you · Gold is your goal · Dots are coins<br>'+headline()+'</small>',options);
 let c=$('map').getContext('2d'),u=n=>360+n*5,v=n=>335+n*5;
 function dot(a,b,r,col){c.fillStyle=col;c.beginPath();c.arc(u(a),v(b),r,0,TAU);c.fill()}
 c.fillStyle='#377f8b';c.fillRect(0,0,720,670);c.font='bold 20px Georgia';c.textAlign='center';
 for(let a of centers)for(let b of centers){c.fillStyle='#ecd7ae';c.fillRect(u(a)-85,v(b)-85,170,170);if(a<44)c.fillRect(u(a)+84,v(b)-9,52,18);if(b<44)c.fillRect(u(a)-9,v(b)+84,18,52)}
 for(let [a,b,w,l]of blocks){c.fillStyle='#c09979';c.fillRect(u(a-w),v(b-l),w*10,l*10)}
 coins.forEach(([a,b],i)=>{if(!g.found.includes(i))dot(a,b,4,'#b06a12')});
 for(let a of centers)for(let b of centers){c.fillStyle='#203248';c.fillText(districts[district(a,b)],u(a),v(b)-9)}
 if(q){c.beginPath();c.moveTo(u(x),v(z));for(let [a,b]of routeTo(q))c.lineTo(u(a),v(b));c.strokeStyle='#008889';c.lineWidth=5;c.stroke();dot(...q.slice(0,2),15,ink);dot(...q.slice(0,2),11,gold)}
 if(g.mask===2)treasure.forEach(([a,b],i)=>{if(!g.treasure.includes(i))dot(a,b,9,'#773788')});
 dot(x,z,11,'white');dot(x,z,8,'#c61d22')
}
function buy(i,price,fn){
 if(!g.owns.includes(i)){if(g.coins<price)return;g.coins-=price;g.owns.push(i)}if(i<4)g.coat=i;chord([660,880]);if(hall)prepareHall();save();fn()
}
function market(){
 let items=[['Crimson',0],['Lagoon',5],['Violet',8],['Gold',14],['Gilded gondola',18],['Swift boots',12],['Coin magnet',10]];
 let options=items.map(([name,p],i)=>{let owned=i===0||g.owns.includes(i),ok=owned||g.coins>=p;return [name+(owned?(i===g.coat?' ✓':' · owned'):' · '+p),ok?()=>buy(i,p,market):null]});
 modal('Rialto · '+g.coins+' zecchini','The outfitter','<p>Choose a coat, upgrade your gondola, run faster or collect coins from farther away.</p>',options.concat([['Leave',resume,'gold']]))
}
function listeningChest(i){
 let t=playing,m=movement,choices=[['Shivering in the cold','A sleepy shepherd'],['A thunderstorm','Birds returning'],['A gentle lullaby','A summer storm'],['A harvest dance','Ice cracking']],answer=[0,1,1,0][i];
 let clues=['Trembling repeated notes paint a frosty morning.','The violin chirps and trills like a bird.','Rapid runs and low strings sound like thunder.','Listen for a steady, bouncing dance beat.'];
 let j=i===2?2:0;
 function again(){play(i,j);try{music.currentTime=0}catch{}}
 function check(b){
 if(b!==answer){$('clue').textContent=clues[i]+' Try again.';note(208);return}
 g.treasure.push(i);g.coins+=10;if(practice){if(i<3)listeningChest(i+1);else lessonComplete();return}save();play(t,m);resume();toast('Hidden cache · 10 zecchini',4);chord([330,440,660])
 }
 modal('The listening chest · '+(i+1),'What do you hear?','<p id="clue">Vivaldi painted a scene with instruments. Choose the picture that matches the music.</p>',choices[i].map((name,k)=>[name,()=>check(k),'gold']).concat([['Replay',again],['Show clue',()=>{$('clue').textContent=clues[i]}],['Leave',()=>{if(practice)title();else{play(t,m);resume()}}]]),true);again()
}
function room(){
 let opts=['Persian rug','Violin','Window garden','Chandelier'].map((name,i)=>{let p=3+i*2,has=g.owns.includes(i+6);return [name+(has?' ✓':' · '+p),!has&&g.coins>=p?()=>buy(i+6,p,room):null]});
 modal('Dorsoduro · '+g.coins+' zecchini',g.act===4?'Your palazzo':'Your room','<canvas class="chart" id="room" width="540" height="276"></canvas><small>Bring home furnishings, cats and lost scores.</small>',opts.concat([['Arrange',arrange],['Walk inside',()=>hall?resume():enterHall(4),'gold'],['Leave',resume]]));
 let c=$('room').getContext('2d'),rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)};
 rect(0,0,540,276,'#965840');rect(0,0,540,193,g.act===4?'#a25440':'#4d797b');rect(0,185,540,9,ivory);
 for(let a of [32,355]){rect(a,19,140,135,ivory);rect(a+6,25,128,120,'#90cadd');rect(a+6,112,128,33,'#388d99');rect(a+66,20,6,130,ivory);rect(a,80,134,5,ivory);if(g.owns.includes(8)){rect(a,143,140,18,brick);for(let i=0;i<6;i++)rect(a+i*22,130,15,14,i%2?gold:pine)}}
 if(g.owns.includes(6)){rect(90,209,360,50,'#9a242d');rect(105,216,330,35,gold);rect(113,220,314,27,'#8d2222')}
 c.font='46px serif';c.textAlign='center';c.fillStyle=gold;if(g.owns.includes(9)){rect(267,0,4,20,gold);c.fillText('✧✦✧',270,52)}
 if(g.owns.includes(7))c.fillText('🎻',270,126);
 for(let i=0;i<g.act;i++)c.fillText('♪',217+35*i,178);for(let i=0;i<g.cats.length;i++)c.fillText('🐈',150+110*i,238)
}

const echoes=[[0,0,1,2],[2,0,2,1,0],[0,2,1,0,2,2],[2,1,0,2,1,2,0]];
function echo(){
 let seq=echoes[g.act],notes=[392,494,587],n=0,busy=false,token=0,visible=g.assist,attempts=0;
 music.volume=.055;
 function pulse(i){let b=$('key'+i);if(!b)return;note(notes[i]);b.classList.add('lit');setTimeout(()=>b.classList.remove('lit'),300)}
 function draw(){if($('readout'))$('readout').textContent=seq.map((v,i)=>i<n?'✓':visible?v+1:'·').join('  ')}
 function replay(){
 if(busy)return;busy=true;n=0;draw();let id=++token,tag=$('readout');
 seq.forEach((v,i)=>setTimeout(()=>{if(id===token&&tag===$('readout'))pulse(v)},200+500*i));setTimeout(()=>busy=false,500*seq.length+120)
 }
 function hit(i){
 if(busy)return;pulse(i);
 if(seq[n]!==i){n=0;attempts++;$('hint').textContent='Try again from the first note.';if(attempts>=2)visible=true;draw();return}
 n++;draw();if(n===seq.length){busy=true;setTimeout(()=>{if(mode==='pause'&&$('readout'))advance()},370)}
 }
 modal('Manuscript '+(g.act+1)+' / 4',['The ice lock','The bird calls','The storm signal','The clock chimes'][g.act],'<p id="hint">Listen or watch, then play the same pattern.</p><div class="pips" id="readout"></div>',notes.map((_,i)=>[(i+1)+'  ·  '+['Low','Mid','High'][i],()=>hit(i),'key']));
 document.querySelectorAll('.key').forEach((b,i)=>b.id='key'+i);
 buttons([['Replay',replay],['Show pattern',()=>{visible=true;draw()}],['Leave',resume]]);replay()
}
const scenes={
 intro:[
 [0,44,2,9,0,-.05,'Venice · 1725','At the Pietà, Antonio Vivaldi raised his bow.'],
 [0,1,2,6,0,-.06,'The last concert','A golden mask slipped past the candles. The music broke off.'],
 [0,-16,4,22,1.2,-.1,'The next morning','Four scores were gone. The clocks had stopped. So had the seasons.']],
 1:[[1,-11,6,22,1.15,-.18,'I · Winter restored','The first page thawed. Somewhere across the water a bird answered.'],[1,43,4,12,.08,-.08,'II · Spring','“Find me at La Pietà.”  — Viola, violinist']],
 2:[[2,1,5,17,.18,-.12,'III · Summer','Storm clouds gathered. Viola saw a red-haired prisoner on the lagoon.'],[2,1,3,22,1.57,-.06,'A rescue at sea','“Take my boat. Follow the gold markers to Vivaldi.”']],
 3:[[3,42,3,11,.08,-.05,'IV · Autumn','“You saved my life. But my last concerto is still missing.”'],[3,-46,3,12,.1,-.05,'Festival of masks','Three masked witnesses know who stopped the clock. Begin at Rialto.']],
 tower:[[3,44,27,-44,-2.32,-.41,'The clockmaker','“Every year I saw my daughter grow older.”'],[3,44,2,-40,0,-.11,'The golden mask','“I wanted to keep one perfect evening forever. I never thought the next note would need tomorrow.”'],[3,44,3,-29,.34,.24,'The final lock','“Play the chimes. Let time begin again.”']],
 end:[
 [4,1,3.15,4.55,0,-.16,'Piazza San Marco','Vivaldi turns to you. “Without you, Venice would have fallen silent.”'],
 [0,-45,4,-28,.04,0,'I · Winter','The palace remembers your first footsteps in the snow.'],
 [1,-45,4,55,.13,-.06,'II · Spring','In the gardens, Viola answers the songbirds.'],
 [2,22,2,20,1.57,-.09,'III · Summer','Across the lagoon the last storm rolls away.'],
 [3,44,5,-25,.42,.16,'IV · Autumn','The clockmaker takes off his mask. The bells ring out.'],
 [4,1,2.22,3.32,0,-.065,'The final cadence','The orchestra reaches the very note where time stood still…'],
 [4,-3,7,16,.18,.02,'Venezia','And this time, the music goes on.']]
};
function cinema(key){
 state('film');film={key,index:-1,elapsed:0,cued:false};nextShot()
}
function nextShot(){
 let f=film;if(!f)return;
 f.index++;f.elapsed=0;$('baton').hidden=true;let shot=scenes[f.key][f.index];
 if(!shot){finishFilm();return}
 let [n,a,b,c,r,p,tag,line]=shot;if(s!==n)season(n);$('sub').innerHTML='<div class="small">'+tag+'</div>'+line;
 if(f.key==='end'){if(n<4)play(n,n===2?2:0);if(f.index===5){music.pause();chord([659,831,988,988,880,831,740],.33)}if(f.index===6){note(659,0,1.7);chord([330,494,659,831,988,1318],.09);play(1)}}
 else if(f.key==='intro'){if(!f.index){play(1);chord([659,831,988,988,880,831,740],.33)}if(f.index===1){music.pause();note(110,0,3)}if(f.index===2)play(0)}
 else if(!f.index)play(n)
}
function finishFilm(){
 let k=film.key;film=null;$('baton').hidden=true;
 if(k==='intro'){season(0);play(0);modal('A letter from Vivaldi','The first key','<p>“Find six gold zecchini. Take them across the western bridge to the key maker at Rialto. Trust the music.”</p><small>Walk through coins to take them. The map can guide you. Use E or tap the gold button to talk.</small>',[['Enter Venice',resume,'gold'],['Play without chases',()=>{g.assist=true;save();resume()}]],true)}
 else if(k==='tower')echo();
 else if(k==='end'){season(4);play(1);spawn(0,10);save();modal('The Four Seasons · Antonio Vivaldi','Time moves again','<p>Featuring <b>'+g.name+'</b>, keeper of the seasons<br>With Viola and the musicians of La Pietà</p><div class="pips">✦ ✦ ✦ ✦</div><p>Four scores restored. A palazzo, golden gondola and festival mask are yours.</p><small>Music performed by the Modena Chamber Orchestra<br>Original classroom adventure · Derby General Music<br>Find every cat and hidden chest for a final letter.</small>',[['Festival Venice',festival,'gold']],true)}
 else{season(g.act);play(g.act);resume();toast(names[g.act]+' · '+chapters[g.act])}
}
$('skip').onclick=finishFilm;
function cue(){if(film?.key==='end'&&film.index===5&&!$('baton').hidden){unlock();nextShot()}}
$('baton').onclick=cue;
function festival(){
 modal('Encore · free exploration','Festival Venice','<p>Stay for the fireworks or revisit a season. The masks will leave you in peace.</p><small>'+g.cats.length+' / 3 cats · '+g.treasure.length+' / 4 chests</small>',names.map((n,i)=>[n,()=>{g.sky=i;season(i);play(i===4?1:i);save();resume()}]).concat([['Replay finale',()=>cinema('end')],['Visit palazzo',room]],g.cats.length===3&&g.treasure.length===4?[['Secret letter',()=>modal('An envelope in your violin case','To '+g.name,'<p>“We listened to the bells together today, my daughter and I. I had forgotten how beautiful an hour can be when you let it pass.”</p><p>— The clockmaker</p>',[['Return',resume]])]]:[]))
}
function advance(){if(hall)leaveHall(false);
 g.step++;manual=null;navKey='';chord([523,659,784,1047]);resume();
 if(g.step===path[g.act].length){
 g.act++;g.step=0;g.coins+=8;if(g.act===4){g.owns=[...new Set([...g.owns,3,4,6,7,8,9])];g.coat=3;g.mask=4}
 save();cinema(g.act===4?'end':g.act)
 }else{play(g.act,min(2,g.step));save();toast(quest()[2],4)}
}
function story(){
 if(!g.act&&!g.step){
 if(g.found.length<6){toast('Find six gold coins first.');return}
 modal('Rialto · the key maker','A key made of frost','<p>“The palace sits to the northwest. Behind its doors the violins tremble like teeth in the cold.”</p>',[['Trade 6 zecchini',()=>{g.coins-=6;advance()},'gold'],['Leave',resume]]);return
 }
 if(g.act===2&&g.step===0){
 modal('Summer · III · Presto','Across the lagoon','<p>Follow nine golden gates through the storm. Use ↑ to move and ← → to turn, or use the left stick. There’s no time limit.</p><small>Open Map and choose Guide boat for steering help.</small>',[['Set sail',()=>board(true),'gold'],['Stay ashore',resume]]);return
 }
 if(g.act===3&&g.step===3){enterHall(3,true);return}
 if(g.act===3&&g.step===4){advance();return}
 if(g.step===path[g.act].length-1){enterHall(g.act,true);return}
 let words=g.act===1?[
 ['Viola','“I hid three notes in the birdsong. Find the bluebird by the canal first. Listen for the high call.”'],
 ['The bluebird','A high note! A finch takes flight toward Cannaregio.'],
 ['The finch','A low reply. Follow the nightingale to Garden Isle.'],
 ['The nightingale','High again. Now take the melody to Dorsoduro.']
 ][g.step]:g.act===2?['Antonio Vivaldi','“The storm! I could hear its thunder in the racing strings. Bring me home to La Pietà and the Summer score is yours.”']:[
 ['The merchant','“He bought every gear in my shop. The dancer saw where he went.”'],
 ['The dancer','“A gold mask, a velvet coat, a key on a chain. I heard him arguing with the bell ringer.”'],
 ['The bell ringer','“He begged me never to ring again. Find the clockmaker in the northeast tower.”']
 ][g.step];
 if(g.act===1&&g.step)note([0,587,392,587][g.step]);
 modal(names[g.act]+' · '+districts[district(x,z)],words[0],'<p>'+words[1]+'</p>',[['Continue',advance,'gold']],true)
}
function board(story=false,free=false){
 spawn(6,22,pi/2);boat=true;y=-.31;
 run=free?null:{story,gates:story?storm:race,i:0,elapsed:0};play(story?2:1,story?2:0);resume();
 toast(free?'Sail near a quay to land.':'Steer through the gold markers. No time limit.',4)
}
function marina(){
 modal('San Marco · boat house','The regatta','<p>Take the helm and follow eight canal gates. Earn five coins for finishing and five more for a personal best.</p><small>'+(g.best?'Best time '+g.best.toFixed(1)+' seconds':'No time recorded')+' · Use arrows or the touch stick to steer.</small>',[['Start race',()=>board(false),'gold'],['Free sail',()=>board(false,true)],['Leave',resume]])
}
function land(){
 let options=[];for(let a=-6;a<=6;a++)for(let b=-6;b<=6;b++)if(walk(round(x)+a,round(z)+b))options.push([round(x)+a,round(z)+b]);return closest(options)
}
function finishRun(){
 if(run.story){spawn(44,30,pi);advance()}
 else{let t=run.elapsed,faster=!g.best||t<g.best;if(faster)g.best=t;if(practice){run=null;lessonComplete();return}g.coins+=faster?10:5;spawn(...dock);save();toast('Regatta · '+t.toFixed(1)+' s  ·  '+(faster?'New best! +10':'+5 coins'),5);chord([392,494,587,784])}
}
let vista=null;
function interact(){
 if(mode!=='play')return;
 if(boat){
 if(practice&&run)return ['Guide boat',()=>{auto=true}];
 if(run)return [run.story?'Leave rescue':'Leave race',()=>{spawn(...dock);save();resume()}];
 let p=land();if(p&&dist(p)<5.5)return ['Step ashore',()=>{spawn(...p,yaw);save()}];return
 }
 if(visit>=0&&dist(rooms[visit][1])<2.8)return cityVisits();
 if(quest()&&dist(quest())<2.85)return [quest()[3],story];
 for(let i=0;i<cats.length;i++)if(!g.cats.includes(i)&&dist(cats[i])<2.65)return ['Befriend cat',()=>{g.cats.push(i);g.pet=i;followers=[x,z];save();toast(['Pepper','Bianca','Ombra'][i]+' joined your family!');chord([780,990])}];
 for(let i=0;i<treasure.length;i++)if(!g.treasure.includes(i)&&dist(treasure[i])<2.65)return ['Open chest',()=>listeningChest(i)];
 if(dist(dock)<2.7)return ['Gondola',marina];if(dist(shop)<3)return ['Shop',market];if(dist(home)<2.6)return ['Visit home',()=>enterHall(4)];
 if(dist(roof)<2.55)return ['Rooftop walk',roofStart];return cityVisits();
 
}
function roofStart(){
 modal('Clockworks · high above Venice','The chimney run','<p>Cross three rooftop spans. Run straight and jump the gaps. Fall and you’ll be back on the first roof.</p>',[['Climb up',()=>{resume();vista={start:[x,z]};x=35;z=-34;y=16;yaw=heading=0;tilt=-.36;vy=0},'gold'],['Stay here',resume]])
}
function roofExit(win){
 vista=null;spawn(40,-43);if(win){g.coins+=7;chord([523,659,784]);toast('Skyline run complete · +7 zecchini')}save()
}

const spans=[[-39,-32],[-46,-41],[-53,-48],[-60,-55]];
let lastSave=0;
function update(dt){
 if(mode==='film'){
 film.elapsed+=dt;
 if(film.key==='end'&&film.index===5&&film.elapsed>2.65){$('baton').hidden=false;if(film.elapsed>11)nextShot()}
 else if(film.elapsed>(film.key==='end'&&film.index===6?7:4.8))nextShot();
 return
 }
 if(mode!=='play')return;
 g.elapsed+=dt;
 if(!hall&&!boat&&!vista&&g.week!==week&&dist(weekly[week%weekly.length])<2.5){g.week=week;g.coins+=5;save();toast('Weekly walk · +5 zecchini')}
 let fwd=+(keys.has('w')||keys.has('arrowup'))-+(keys.has('s')||keys.has('arrowdown'))-stick[1],side=+keys.has('d')- +keys.has('a')+stick[0];
 let turn=+keys.has('arrowright')- +keys.has('arrowleft');
 if(boat){turn+=side*.81;side=0}
 if(abs(fwd)+abs(side)+abs(turn)>.08)auto=false;
 yaw+=turn*dt*2.13;
 target=vista||hall?null:goal();let nav=target&&(!boat||run)?guidePath(target):null;
 if(hall&&auto&&hall.route){
 while(hall.route.length&&dist(hall.route[0])<.21)hall.route.shift();
 target=nav=hall.route[0]||null
 }
 let angle=nav?Math.atan2(nav[0]-x,z-nav[1]):yaw;
 let diff=Math.atan2(sin(angle-yaw),cos(angle-yaw));
 let vx=fwd*sin(yaw)+side*cos(yaw),vz=-fwd*cos(yaw)+side*sin(yaw);
 if(auto){
 if(!nav||!hall&&dist(target)<1.24){auto=false}
 else{yaw+=diff*min(1,dt*7);vx=sin(angle);vz=-cos(angle)}
 }
 let len=hypot(vx,vz),speed=(boat?10:vista?6.8:g.owns.includes(5)?7.8:5.35)*(keys.has('shift')&&!boat?1.53:1);
 if(hall&&auto&&nav)speed=min(speed,dist(nav)/dt);
 if(len>.06){
 heading=Math.atan2(vx,-vz);stepTime+=dt*speed*2;let count=Math.ceil(dt*speed/.18);
 for(let i=0;i<count;i++){
 let a=x+vx*speed*dt/max(1,len)/count,b=z+vz*speed*dt/max(1,len)/count,ok=hall?inBounds:boat?wet:walk;
 if(vista||ok(a,z))x=a;if(vista||ok(x,b))z=b
 }
 }else stepTime=0;
 let bottom=hall?0:boat?-.31:vista?(abs(x-35)<1.65&&spans.some(([a,b])=>z>=a&&z<=b)?16:0):elevation(x,z);
 vy-=17*dt;y+=vy*dt;if(y<=bottom){vy=0;y=bottom}
 if(hall){threat=null}else if(vista){
 if(y<14){x=35;z=-34;y=16;yaw=heading=0;vy=0;toast('Try jumping near the edge.')}
 if(z< -57&&y>=16&&abs(x-35)<1.7)roofExit(true)
 }else if(!boat){
 for(let i=0;i<coins.length;i++)if(!g.found.includes(i)&&dist(coins[i])<(g.owns.includes(6)?2.9:1.48)){
 g.found.push(i);g.coins++;chord([784,1175],.07);save();
 if(g.found.length===6&&!g.act&&!manual){toast('Six coins! Cross the west bridge to Rialto.',4);auto=false}
 }
 patrol(dt);
 let d=hypot(x-followers[0],z-followers[1]);if(d>1.63)followers=followers.map((a,i)=>mix(a,i?z:x,min(1,dt*4)));
 if(time-lastSave>3){save();lastSave=time}
 }else if(run){
 run.elapsed+=dt;
 if(dist(target)<3.95){run.i++;chord([523,784]);navKey='';if(run.i===run.gates.length)finishRun()}
 }
 if(mode!=='play')return;
 $('controls').textContent=boat?'↑ ↓  Move   ·   ← →  Steer   ·   M  Map & help   ·   E  Exit':'W A S D  Move   ·   ← →  Turn   ·   Shift  Run   ·   Space  Jump   ·   E  Use   ·   M  Map';
 $('jump').hidden=boat;
 active=hall?roomAction():vista?['Climb down',()=>roofExit(false)]:interact();
 $('act').hidden=!active;if(active)$('act').textContent=active[0]+'  ·  E';
 $('region').textContent=hall?rooms[hall.id][0]:names[g.act]+' · '+districts[district(x,z)]+(threat&&!boat&&!vista?(threat.state==='chase'?' · CHASE':' · SEARCHING'):'');
 $('task').style.borderColor=threat&&!hall&&!boat&&!vista?'#ff795b':'';
 $('atlas').textContent=hall?'Exit':'Map';$('jump').hidden=boat||!!hall;
 $('target').textContent=vista?'Jump the three rooftop gaps.':headline();
 $('wallet').textContent='◉ '+g.coins;$('toast').hidden=time>toastUntil;$('tune').textContent=songLabel();
 $('guide').hidden=!nav||vista||!target||dist(target)<2;
 if(nav){$('arrow').style.transform='rotate('+diff+'rad)';$('meters').textContent=Math.ceil(dist(target))+' m'}
}
function shot(){firstPerson=false;
 if(mode==='title'||(mode==='pause'&&song===''))camera(-16,4,22,1.21+.045*sin(time*.23),-.105);
 else if(mode==='film'){
 let [,a,b,c,r,p]=scenes[film.key][film.index];let t=min(1,film.elapsed/4.8),k=g.reduced?0:t*t*(3-2*t);camera(a+k*.93*sin(r),b+.32*k,c-k*.93*cos(r),r+.09*(k-.5),p-.035*k)
 }else{
 let back=hall?4.62:boat?5.45:5.05;
 if(!vista&&!boat)for(let i=.3;i<back;i+=.22)if(hall?(abs(x-i*sin(yaw))>9.6||abs(z+i*cos(yaw))>11.6):solid(x-i*sin(yaw),z+i*cos(yaw),.2)){back=max(.55,i-.28);break}
 if(!boat&&back<2.79){firstPerson=true;camera(x,y+1.69,z,yaw,tilt*.63);return}
 let h=y+1.3-back*Math.tan(tilt)+.53;
 camera(x-back*sin(yaw),h,z+back*cos(yaw),yaw,tilt-.105);
 if(boat){
 let under=(a,b)=>(abs(abs(a)-22)<5&&nearLine(b)<2.8)||(abs(abs(b)-22)<5&&nearLine(a)<2.8);
 if(under(x,z)||under(camX,camZ)||!wet(camX,camZ)){firstPerson=true;camera(x,.64,z,yaw,-.02)}
 }
 }
}
function jump(){if(!hall&&!boat&&mode==='play'&&vy===0){vy=5.75;note(311,0,.16,.06)}}
function use(){if(active&&mode==='play'){auto=false;let a=active;active=null;a[1]()}}
$('act').onclick=use;$('atlas').onclick=()=>hall?leaveHall():vista?toast('Climb down first.'):map();$('menu').onclick=()=>{if(vista)roofExit(false);menu()};$('jump').onclick=jump;$('sound').onclick=toggleSound;
addEventListener('keydown',e=>{
 let k=e.key.toLowerCase();if(mode==='film'&&k===' '){e.preventDefault();cue();return}
 if(mode==='pause'&&$('readout')&&['1','2','3'].includes(k)&&!e.repeat){$('key'+k.replace(/./,v=>+v-1)).click();return}
 if(k==='escape'&&!e.repeat){if(mode==='play')$('menu').click();else if(mode==='pause'&&!locked)resume();return}
 if(mode!=='play')return;
 if([' ','arrowdown','arrowup','arrowleft','arrowright'].includes(k))e.preventDefault();
 keys.add(k);if(e.repeat)return;
 if(k===' ')jump();if(k==='e')use();if(k==='m')$('atlas').click()
});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
let drag=null;const world=$('world'),pad=$('joy');
world.onpointerdown=e=>{if(mode!=='play')return;world.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];auto=false};
world.onpointermove=e=>{if(drag){yaw+=(e.clientX-drag[0])*.006;tilt=clamp(tilt-(e.clientY-drag[1])*.005,-.69,.07);drag=[e.clientX,e.clientY]}};
world.onlostpointercapture=()=>drag=null;
function joystick(e){
 let r=pad.getBoundingClientRect(),a=(e.clientX-r.left-r.width/2)/(r.width*.33),b=(e.clientY-r.top-r.height/2)/(r.height*.33),k=max(1,hypot(a,b));stick=[a/k,b/k];pad.firstChild.style.transform='translate('+stick[0]*r.width*.32+'px,'+stick[1]*r.height*.32+'px)'
}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);joystick(e)};pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))joystick(e)};
pad.onlostpointercapture=()=>{stick=[0,0];pad.firstChild.style.transform=''};
addEventListener('blur',()=>{keys.clear();stick=[0,0];drag=null});
document.addEventListener('visibilitychange',()=>{if(document.hidden){music.pause();if(mode==='play'){if(vista)roofExit(false);save();menu()}}else if(mode==='film'&&!muted)play(playing,movement)});
let prev=performance.now(),slow=0;
function frame(now){
 let dt=clamp((now-prev)/1000,0,.092);
 if(dt<(mode==='play'?.012:.032)){requestAnimationFrame(frame);return}
 prev=now;time+=dt;
 soundscape(dt);update(dt);shot();render();
 if(mode==='play'&&dt>.044&&quality>.55&&++slow>=15){quality-=.1;slow=0;resize()}
 requestAnimationFrame(frame)
}

// Light, weather, street life and positional sound
let hall=null, night=0, pulse=0, downbeat=0, lane=0, firstPerson=false;
const lamps=[],banners=[],visitors=[],trails=[],glass=[];
let analysis=null, spectrum=null, output=null, echoBus=null, nextFoot=0, nextBell=0, nextCall=0, lastLevel=0, burstAt=-4;
function wire(){
 if(!audio||output||!audio.createStereoPanner)return;
 try{
 output=audio.createGain();output.connect(audio.destination);
 let delay=audio.createDelay(.8);delay.delayTime.value=.17;echoBus=audio.createGain();echoBus.gain.value=.18;delay.connect(echoBus);echoBus.connect(output);echoBus.connect(delay);
 let ana=audio.createAnalyser();ana.fftSize=512;ana.smoothingTimeConstant=.45;
 // Only connect the music to the analyser when its origin is safe for Web Audio.
 if(location.origin==='https://jasonatkinson123-sketch.github.io'){
 let player=audio.createMediaElementSource(music);player.connect(ana);ana.connect(audio.destination);analysis=ana;spectrum=new Uint8Array(ana.frequencyBinCount)
 }
 }catch{}
}
function spatial(a,b,pitch,duration=.45,weight=.085,type='sine',lag=0){
 if(!output||muted||!g.ambience)return;
 let d=hypot(a-x,b-z);if(d>28)return;
 let start=audio.currentTime+lag,pan=audio.createStereoPanner(),v=audio.createGain(),o=audio.createOscillator();
 pan.pan.value=clamp(((a-x)*cos(yaw)+(b-z)*sin(yaw))/max(1,d),-1,1);
 o.type=type;o.frequency.value=pitch;v.gain.setValueAtTime(.0001,start);v.gain.exponentialRampToValueAtTime(max(.0002,weight/(1+d*.32)),start+.012);v.gain.exponentialRampToValueAtTime(.0001,start+duration);
 o.connect(v);v.connect(pan);pan.connect(output);if(hall&&echoBus)pan.connect(echoBus);
 o.start(start);o.stop(start+duration+.02)
}
function chime(a,b,f,d=0){for(let [k,gain] of [[1,.21],[2.01,.085],[3.07,.04]])spatial(a,b,f*k,1.7,gain,'sine',d)}
function soundscape(dt){
 let level=0;downbeat=max(0,downbeat-dt*2.25);
 if(analysis&&!music.paused&&!muted&&!musicError){analysis.getByteFrequencyData(spectrum);for(let i=1;i<45;i++)level+=spectrum[i]/(44*192)}
 else if(!muted&&!music.paused&&!musicError)level=.3+.14*sin((music.currentTime||time)*5.7);
 if(level-lastLevel>.053&&level>.15&&time-burstAt>.29){downbeat=1;burstAt=time}
 lastLevel+=min(1,dt*6)*(level-lastLevel);pulse+=min(1,dt*11)*(level-pulse);
 if(output)output.gain.value=muted||!g.ambience?0:1;
 if(mode!=='play'||muted||!g.ambience)return;
 if(time>nextFoot&&stepTime&&abs(vy)<.5){nextFoot=time+(boat?.48:keys.has('shift')?.23:.34);
 spatial(x,z,boat?194:hall?161:118,boat?.25:.105,.038,'triangle');if(boat)spatial(x+cos(yaw),z+sin(yaw),292,.29,.022,'sine',.09)}
 if(time>nextBell&&!hall){nextBell=time+28;
 for(let a of [[-10,-8],[53,-52]]){chime(...a,330);chime(...a,247,.78)}}
 if(time<nextCall)return;
 nextCall=time+1.6;
 if(hall){roomSound();return}
 if(s===1||g.act===1){let p=g.act===1&&g.step>0&&g.step<4?quest():[-38,53];[1175,1568,1319].forEach((n,i)=>spatial(p[0],p[1],n,.22,.15,'sine',i*.12))}
 if(s===2&&pulse>.14){spatial(x+8,z-4,53,1.35,.24,'triangle');spatial(x+9,z-3,69,1.25,.16,'sine',.12)}
 for(let j of [0,1,2])spatial(44,0,[659,784,988,831,659,494][(floor(time/2)+j)%6],.65,.19,'triangle',j*.36);
 if(threat)spatial(threat.x,threat.z,86,.66,.31,'triangle');
}
function setLight(){
 night=hall?0:(mode==='title'||!song)?.14:s===4?.93:g.light===1?0:g.light===2?.88:mode==='film'?.06:clamp((.22-.92*cos(g.elapsed/48)),0,.85);
 let dusk=sin(night*pi),base=palettes[s].map(rgb);
 sky=[blend(blend(base[0],0xff906cbd,dusk*.46),0xff452819,night),blend(blend(base[1],0xff92bafa,dusk*.73),0xff9a6863,night),blend(base[2],0xff593111,night*.78),base[3]];
 water=sky[2];fog=hall?rgb('#65536a'):sky[1]
}
function cloudLayer(){
 if(hall)return;
 for(let i=0;i<18;i++){
 let ang=i*2.4+time*.005;let p=transform(camX+cos(ang)*61,camY+8+(i*23)%24,camZ+sin(ang)*61);
 if(p[2]<18)continue;let [u,v,k]=project(p);
 if(u< -F||u>W+F)continue;
 let c=blend(sky[1],rgb('#fff8e5'),.48*(1-night));
 for(let j=-3;j<=3;j++){
 let radius=F*k*(1.2+(3-abs(j))*.35+sin(i+j)*.63),yy=v+F*k*abs(j)*.3;
 for(let row=max(0,floor(yy-radius));row<min(H,yy+radius);row++){
 let width=2.68*sqrt(max(0,radius**2-(row-yy)**2)),xx=u+F*k*j*2.64;
 let l=clamp(floor(xx-width),0,W),r=clamp(floor(xx+width),0,W);
 if(r>l)px.fill(blend(c,sky[1],clamp((row-yy+radius)/radius*.4,0,1)),row*W+l,row*W+r)
 }
 }
 }
 if(night>.35)for(let i=0;i<240;i++){let q=transform(camX+sin(i*43)*55,camY+6+(i*71)%65,camZ+cos(i*43)*55);if(q[2]<1)continue;let [u,v]=project(q);if(u>0&&v>0&&u<W&&v<H)px[floor(v)*W+floor(u)]=blend(sky[0],0xffffffff,.64+.3*sin(time+i))}
}
function setupCity(){
 list=staticWorld;
 for(let [a,b,w,d,h] of roofs){
 let right=a+w/2,left=a-w/2,front=b+d/2,back=b-d/2;
 // Angled building shadows, carved stone footings and leaded glass
 face([[left,.021,front],[right,.021,front],[right-2.8,.021,front+1.96],[left-2.8,.021,front+1.96]],'#aa9fa0');
 face([[left,.022,back],[left,.022,front],[left-2.8,.022,front+1.96],[left-2.8,.022,back+1.96]],'#9d9696');
 box(a,.06,b,w+.17,.29,d+.17,'#89776b');
 for(let j=0;j<4;j++)glass.push([left+(j+.5)*w/4,h*.53,front+.05]);
 if(a%3<0){let c=pick([pine,'#a3463c','#334b6d']);
 for(let j=0;j<8;j++){let l=a-2+j*.5;face([[l,2.45,front],[l+.51,2.45,front],[l+.51,2.01,front+1.45],[l,2.01,front+1.45]],j%2?c:ivory)}
 }
 }
 for(let z0 of centers)for(let x0 of centers){
 for(let i of [-1,1]){
 lamps.push([x0+3*i,3.07,z0+13.25],[x0-13.25,3.07,z0+3*i]);
 let a=x0+i*14.2,b=z0-3;
 box(a,0,b,.13,6.2,.13,ink);cone(a,6.2,b,.21,0,.45,gold,5);
 banners.push([a,b,i]);
 }
 for(let j=0;j<6;j++){
 let a=x0-3.8+j*1.5,b=z0+8.5,y0=5.5+.077*(j-2.5)**2;
 face([[a,y0,b],[a+1.52,5.5+.077*(j-1.5)**2,b],[a+1.52,5.48+.077*(j-1.5)**2,b],[a,y0-.03,b]],ink);
 if(j%2===1)face([[a,y0,b],[a+.73,y0+.04*(j-2),b],[a+.73,y0-.68,b],[a+.13,y0-.77,b]],pick([ivory,'#c37166','#53928b']))
 }
 }
 // Waterfront loggia at the Pietà
 for(let i of [-1,1])for(let j of [-1,0,1]){let a=44+i*3.58,b=-9+j*2.68;
 cone(a,0,b,.34,.29,4.35,ivory,7);box(a,4.32,b,.84,.42,.84,stone)}
 box(44,4.74,-9,8.4,.45,7.1,stone);dome(44,-9,5.18,3.2);
 // A stepped, octagonal well and carved paving medallion in the central square
 for(let j=0;j<5;j++)cone(-4.1,.025+j*.2,2,1.25-j*.065,1.24-j*.065,.21,j===4?ivory:'#a68977',8);
 cone(-4.1,1.04,2,.85,.85,.03,'#346774',8);
 for(let j=0;j<16;j++){let p=j*pi/8;face([[0,.03,0],[3.54*cos(p-.075),.03,3.54*sin(p-.075)],[4.3*cos(p),.03,4.3*sin(p)],[3.54*cos(p+.075),.03,3.54*sin(p+.075)]],j%2?'#b4997e':'#928175')}
}
function shadow(a,b,r=.5,h=.035){
 face(Array.from({length:8},(_,i)=>[a+r*1.35*sin(i*pi/4),h,b+r*.7*cos(i*pi/4)]),'#8b8090')
}
function streets(){
 for(let [a,b,i] of banners)if(hypot(camX-a,camZ-b)<42){
 let v=(d,k)=>[a+i*d,5.97-k+.12*sin(time*3+d),b+.16*sin(d*5-time*2)*d];
 for(let j=0;j<4;j++){let d=j*.39;face([v(d,0),v(d+.4,0),v(d+.4,1.84),v(d,1.84)],j===0?gold:'#ad3032');
 face([v(d,1.84),v(d+.4,1.84),v(d+.18,2.32)],gold)}
 }
 if(mode==='title'||!song){gondola(-7+sin(time*.24)*2,22.2,1.44,ink);person(-8+sin(time*.24)*2,-.42,22.1,'#143e57',1.57,.91)}
 for(let i=0;i<7;i++){
 let a=sin(time*.15+i*3.12)*57,b=i%2?22:-22;
 if(i%3===0)[a,b]=[b,a];
 if(hypot(a-camX,b-camZ)>44||boat&&dist([a,b])<9||nearLine(i%3===0?b:a)<4)continue;
 let r=(i%3===0?pi:pi/2)+(cos(time*.15+i*3.12)<0?pi:0);
 gondola(a,b,r,ink);person(a-sin(r),-.39,b+cos(r),i%2?brick:pine,r,.8);
 }
 if(mode==='play'&&!boat&&!vista)shadow(x,z,.46,elevation(x,z)+.05);
 if(!g.assist&&g.act<4&&!boat)for(let m of enemies.slice(0,g.act+1)){
 if(dist([m.x,m.z])>18)continue;
 let r=m.face||0,h=elevation(m.x,m.z)+.075;
 if(h<.2)face([[m.x,h,m.z],[m.x+2.7*sin(r-.52),h,m.z-2.7*cos(r-.52)],[m.x+2.7*sin(r+.52),h,m.z-2.7*cos(r+.52)]],m.state==='chase'?'#c06152':'#c9ae89')
 }
 for(let i=0;i<18;i++){
 let a=(i%3-1)*44,b=(floor(i/3)%3-1)*44,t=time*.15+i*72;
 if(dist([a,b])>45&&mode!=='title')continue;
 let u=a+sin(t)*12,v=b+(i<9?-1.5:1.6),r=cos(t)>0?pi/2:-pi/2;
 if(i%2){[u,v]=[a+1.32,b+sin(t)*11];r+=pi/2}
 if(!walk(u,v)||dist([u,v])<1.65||s===0&&i%2||night>.57&&i%3)continue;
 shadow(u,v,.36);person(u,.02,v,coats[(i+1)%4],r,.74+i%4*.06,i%4===1,sin(time*5),s>=3)
 }
 for(let i=0;i<3;i++){
 let a=-2+i*1.15,b=6+sin(i+time*.7),lift=clamp((3.7-dist([a,b]))*.72,0,2);
 if(hypot(a-camX,b-camZ)<24)bird(a,.08+lift,b)
 }
 for(let i=0;i<locals.length;i++){
 let [a,b]=where(i);if(dist([a,b])<32){person(a,0,b,locals[i][3],Math.atan2(x-a,b-z),.96,i===1);shadow(a,b)}
 }
 if(s===4&&mode==='film'&&film?.key==='end'){
 for(let i=0;i<g.cats.length;i++)cat(-1+i*1.04,2.18,['#ea8e47','#f0ded0','#525369'][g.cats[i]]);
 person(-1,0,1.49,coats[g.coat],0,1.04,false,0,g.mask>0);
 person(3,0,1.7,'#932953',0,.97,true)
 }
 if(s===4||mode==='film'&&film?.key==='intro'&&!film.index){
 let center=s===4?1:44,back=s===4?-2.43:3.68;
 for(let j of [-2,-1,1,2]){
 let a=center+2*j,b=back+.24,base=s===4?.49:0;
 if(s!==4)person(a,base,b-.23,j>0?pine:brick,pi,1,false,0);
 violin(a,base+1.16,b+.16,.58);
 let stroke=sin(time*(5+3*pulse)+j*.24)*.18;
 box(a+stroke,base+1.31,b+.23,.046,.046,1.13,ivory,.9);
 }
 let h=s===4?1.91:1.61;
 let hand=center-.41+sin(time*4)*.13;
 box(hand,h,back+1,.07,.48+sin(time*5)*.23,.07,ivory)
 }
}
function glow(a,b,c,size,col){
 let pos=screenPoint(a,b,c);if(!pos)return;
 let [u,v,k]=pos,r=min(size*k,135);
 if(r<2)return;
 let grad=fx.createRadialGradient(u,v,0,u,v,r);
 grad.addColorStop(0,col+'e0');grad.addColorStop(.21,col+'60');grad.addColorStop(1,col+'00');fx.fillStyle=grad;fx.fillRect(u-r,v-r,r*2,r*2)
}
function atmosphere(){
 let w=innerWidth,h=innerHeight;
 fx.save();
 if(!hall){
 fx.fillStyle='rgba(12,22,68,'+night*.51+')';fx.fillRect(0,0,w,h);
 if(s===2&&!g.reduced){let gl=fx.createLinearGradient(0,0,0,h*.57);gl.addColorStop(0,'rgba(200,218,252,'+(.22*pulse)+')');gl.addColorStop(1,'#e4e7ff00');fx.fillStyle=gl;fx.fillRect(0,0,w,h*.6)}
 fx.globalAlpha=.42+.58*night;
 for(let q of lamps)glow(...q,1.45,'#ffb23e');
 if(night>.23){fx.globalAlpha=night;for(let q of glass)if(hypot(q[0]-camX,q[2]-camZ)<28)glow(...q,.96,'#ffd476')}
 }else for(let q of interiorLights)glow(...q,1.36,'#ffb840');
 fx.globalAlpha=1;
 let grad=fx.createRadialGradient(w*.5,h*.43,h*.16,w*.5,h*.44,h*.91+w*.17);grad.addColorStop(0,'#0e173000');grad.addColorStop(1,'#0c173669');fx.fillStyle=grad;fx.fillRect(0,0,w,h);fx.restore()
}


// Patrol, break sight, investigate the last sighting, return to a beat
let threat=null;
function resetMasks(){
 threat=null;enemies=[[-30,0],[44,-5],[1,32],[-44,-29]].map(([a,b],i)=>({x:a,z:b,base:[a,b],axis:i===0?0:1,dir:1,face:0,state:'watch',alarm:0}))
}
function lineFree(a,b,u,v){
 let count=Math.ceil(hypot(a-u,b-v)*2.6);
 for(let j=1;j<count;j++)if(solid(mix(a,u,j/count),mix(b,v,j/count),.02))return false;return true
}
function patrol(dt){
 threat=null;
 if(g.act>=4||g.assist||boat||run||hall||!quest())return;
 for(let m of enemies.slice(0,g.act+1)){
 let u=x-m.x,v=z-m.z,d=hypot(u,v),nearSafe=dist(quest())<2.85||time<safe,visible=!nearSafe&&d<(g.mask===1?6:13)&&lineFree(m.x,m.z,x,z);
 if(visible&&(d<2.8||sin(m.face)*u-cos(m.face)*v>.43*d||m.state==='chase'||keys.has('shift')&&d<8)){
 if(m.state!=='chase'){toast('Spotted! Turn a corner to hide.',2);spatial(m.x,m.z,180,.6,.3)}
 m.state='chase';m.goal=[x,z];m.alarm=3.4;
 }else if(m.state!=='watch'){
 m.alarm-=dt;m.state=m.alarm>0?'search':'watch'
 }
 if(nearSafe&&d<5){m.state='watch';m.dir=-1}
 if(m.state==='watch'){
 m.goal=[...m.base];m.goal[m.axis]+=m.dir*7;
 if(hypot(m.goal[0]-m.x,m.goal[1]-m.z)<.55)m.dir*=-1
 }else if(!threat||m.state==='chase')threat=m;
 if(d<.93&&m.state==='chase'){
 safe=time+12;m.state='watch';let paid=g.coins>(g.step||g.act?0:6);
 if(paid)g.coins--;toast(paid?'A mask took one coin. Run!':'You slipped away!');chord([220,165],.14);save();break
 }
 let [a,b]=m.goal,dd=hypot(a-m.x,b-m.z);
 if(dd<.28){m.face+=dt*2;continue}
 m.face=Math.atan2(a-m.x,m.z-b);
 let k=min(.95,dt*(m.state==='chase'?3.22+g.act*.33:m.state==='search'?2.3:1.34)/dd);
 let X=mix(m.x,a,k),Z=mix(m.z,b,k),ok=false;
 if(walk(X,m.z)&&abs(X-m.x)>.0001){m.x=X;ok=true}
 if(walk(m.x,Z)&&abs(Z-m.z)>.0001){m.z=Z;ok=true}
 if(!ok)m.dir*=-1
 }
}
const locals=[
 ['Fiore','baker',[-45,10],brick,'The ovens are cold. Take a loaf across the city to the violin maker.'],
 ['Isabella','violin maker',[45,9],'#73406e','I need a tuning fork. The bell ringer by the clockworks has one.'],
 ['Nico','bell ringer',[43,-36],pine,'The bakery bell cracked. Carry this little bronze one to Fiore.']
];
function where(i){let [u,v]=locals[i][2];return [u+(night>.48?1:0),v+(night>.48?-3:0)]}
function delivery(i){
 let person=locals[i],needed=g.errand>=0?(g.errand+1)%3:-1;
 if(i===needed){
 let j=g.errand;g.errand=-1;g.mail.push(j);g.coins+=7;save();chord([523,659,784]);modal(person[1],person[0],'<p>“You made it! Take these seven zecchini.”</p><small>'+g.mail.length+' of 3 neighborhood favors complete.'+(g.mail.length===3?' The velvet carnival mask is yours.':'')+'</small>',[['Continue',resume,'gold']]);return
 }
 let ready=!g.mail.includes(i)&&g.errand<0;
 let msg=ready?person[4]:needed>=0?'You’re looking for '+locals[needed][0]+'. Open your journal for directions.':'It’s good to see you again. Listen for the bells at San Marco.';
 modal(person[1],person[0],'<p>“'+msg+'”</p>',(ready?[['Accept favor',()=>{g.errand=i;save();trackFavor()},'gold']]:[]).concat([['Leave',resume]]))
}
function trackFavor(){visit=-1;let i=(g.errand+1)%3;manual=[...where(i),locals[i][0]];resume();navKey='';auto=true}
function wardrobe(){
 let opts=[['No mask',0,0],['Silver disguise',1,11],['Owl mask',2,15],['Velvet mask',3,0],['Golden mask',4,0]];
 let rows=opts.map(([t,i,c])=>{let owned=!i||i===4&&g.act===4||i===3&&g.mail.length===3||g.owns.includes(10+i);
 return [t+(g.mask===i?' ✓':owned?'':i===3?' · 3 favors':i===4?' · finish story':' · '+c),owned||c&&g.coins>=c?()=>{if(!owned){g.coins-=c;g.owns.push(10+i)}g.mask=i;save();wardrobe()}:null]});
 for(let i of g.cats)rows.push([['Pepper','Bianca','Ombra'][i]+(g.pet===i?' ✓':''),()=>{g.pet=i;save();wardrobe()}]);
 modal(g.coins+' zecchini','Masks & companions','<p>Silver halves detection range. The owl shows hidden chests on the map. Complete three favors to earn velvet.</p>',rows.concat([['Back',menu],['Wear in Venice',resume,'gold']]))
}
function playerModel(){
 if(firstPerson)return;
 person(x,y,z,coats[g.coat],heading,1.04,false,sin(stepTime),false);
 let r=heading,part=(a,b,d,w,h,l,c)=>box(x+a*cos(r)-d*sin(r),y+b,z+a*sin(r)+d*cos(r),w,h,l,c,r);
 if(g.mask){let color=[ivory,'#d5dfe8','#ed8243','#b22f63',gold][g.mask];part(0,1.42,-.304,.63,.25,.09,color);for(let j of [-1,1]){part(j*.13,1.51,-.36,.11,.064,.045,ink);part(j*.27,1.95,0,.065,.26,.095,color)}}
 part(0,1.17,.265,.68,.085,.085,gold);
 for(let i=0;i<4;i++)part(.27+i*.055,1.16-i*.063,.28+i*.061,.17,.12,.105,coats[(g.coat+1)%4])
}



// Local interior coordinates keep the city and its save positions stable.
const rooms=[
 ['Frost gallery',[-44,-44],'#455d80','#80e6ff','Find the singing crystal. Look for a golden halo.'],
 ['Garden of glass',[0,44],'#246054','#bcea79','Answer the birds from low to high.'],
 ['Chapel of the Pietà',[44,0],'#724356','#ff995a','Ring the bells in the order of the storm.'],
 ['The clockworks',[44,-44],'#5d4050','#ffcd69','Restart the gears from slowest to fastest.'],
 ['Your rooms',[-3,46],'#944548','#ffd07a','Move your furniture or visit the furnishings shop.'],
 ['The violin workshop',[44,9],'#8a4b36','#f79554','Play the four open strings of a violin.'],
 ['The hidden archive',[0,-44],'#204c5a','#f3c281','Search the shelves for the composer’s notebook.'],
 ['Palazzo delle Maschere',[-44,44],'#623263','#ed89a9','Find the dancer in the golden mask.']
];
const stands=[[-5.6,-4.5],[0,-7.5],[5.6,-4.5]],sequences=[[2,0,1],[0,1,2],[1,2,0],[2,1,0],[0,1,2],[0,1,2],[1,0,2],[2,1,0]];
let decor=[],interiorLights=[],textures={},roomObstacles=[],nextHint=0;
function violin(a,b,c,k){
 oval(a,b,c,k*.285,k*.48,'#a94b24',7,.41);oval(a,b+.36*k,c,k*.214,k*.4,'#d37a38',7,.5);
 box(a-.052*k,b+.3*k,c+.045*k,.104*k,.97*k,.092*k,ink);box(a,b+.16*k,c+.114*k,.023*k,k*.96,.017*k,ivory);
 oval(a,b+k*1.23,c,k*.09,k*.15,'#883b26',5)
}
function wallArt(id){
 if(textures[id])return textures[id];
 return textures[id]=texture(512,512,(c,w,h)=>{
 let col=rooms[id][2],light=rooms[id][3],rect=(a,b,d,e,f)=>{c.fillStyle=f;c.fillRect(a,b,d,e)};
 rect(0,0,w,h,col);
 for(let j=0;j<512;j+=14){rect(0,j,w,2,'#25193327');rect(j,0,1,512,'#ffcd7936')}
 for(let j of [0,10,42,56,399,432,498])rect(0,j,w,j===42?7:3,'#eec894');
 for(let i=0;i<4;i++){
 let a=64+i*128;
 for(let j=0;j<6;j++){rect(a-63+j*20,443,17,42,'#39213555');rect(a-63+j*20,443,17,2,gold)}
 function arch(r,t){c.beginPath();c.arc(a,136,r,pi,TAU);c.lineTo(a+r,372);c.lineTo(a-r,372);c.fillStyle=t;c.fill()}
 arch(58,'#372137');arch(53,'#efc781');arch(49,ink);
 if(id===6||id===5&&i%2){
 for(let row=0;row<6;row++){for(let u=-44;u<42;u+=8){let high=19+floor(rnd()*16);rect(a+u,361-row*39-high,7,high,pick([brick,pine,'#814536','#966d45','#425470']));rect(a+u,356-row*39,7,2,gold)}rect(a-45,361-row*39,90,4,'#c7966b')}
 }else{
 let grad=c.createLinearGradient(0,91,0,360);grad.addColorStop(0,'#477cb0');grad.addColorStop(.7,light);grad.addColorStop(1,'#ffe4b7');arch(44,grad);
 for(let j=0;j<17;j++){for(let m=-2;m<=2;m++)if(j>1||abs(m)<2){let xx=a+m*16,yy=122+j*14;c.fillStyle=(j+m)%3?'#fff4b638':'#8a3a5045';c.beginPath();c.moveTo(xx,yy-7);c.lineTo(xx+8,yy);c.lineTo(xx,yy+7);c.lineTo(xx-8,yy);c.fill()}}
 for(let m of [-23,0,23])rect(a+m-2,118,4,256,'#553c3d');for(let m of [150,234,318])rect(a-44,m,88,4,'#553c3d');
 }
 }
 })
}
function prepareHall(){
 let n=hall.id,col=rooms[n][2],light=rooms[n][3];list=decor=[];interiorLights=[];roomObstacles=[];
 floorTile(0,0,20,24,0,pav[1],6,8);
 let corners=[[-10,-12],[10,-12],[10,12],[-10,12]];
 for(let i=0;i<4;i++){let [a,b]=corners[i],[c,d]=corners[(i+1)%4];face([[a,10,b],[c,10,d],[c,0,d],[a,0,b]],wallArt(n))}
 floorTile(0,0,20,24,10,'#362037');
 for(let i of [-1,1])for(let j=-9;j<=9;j+=6){
 let a=8.7*i;cone(a,0,j,.66,.53,9.5,ivory,8);cone(a,0,j,.95,.77,.6,gold,8);
 cone(a,8,j,.65,1.12,1,stone,8);
 box(a*.9,2.38,j,.33,.48,.33,ink);oval(a*.9,2.86,j,.2,.51,gold,6);interiorLights.push([a*.9,3.13,j]);
 if(n===1){oval(a*.84,0,j-1.42,1,4,pine);oval(a*.84,3,j-1.42,1.24,1.68,'#ed91a0')}
 }
 for(let j=-9;j<=9;j+=6){box(0,9,j,20,.7,.46,'#793c29');box(0,8.87,j,20,.13,.5,gold);
 if(n!==4){cone(0,7.64,j,.08,.08,1.37,gold);cone(0,7.49,j,1.1,.7,.18,ivory);interiorLights.push([0,7.37,j])}}
 if(n!==4||g.owns.includes(6)){
 let offset=n===4?[-4,0,4][g.layout[0]]:0;
 floorTile(offset,0,5.89,20,.017,gold);floorTile(offset,0,5.64,19.6,.019,col);for(let j=-8;j<=8;j+=2)face([[offset-1,.023,j],[offset,.023,j-.87],[offset+1,.023,j],[offset,.023,j+.87]],light)
 }
 if(n===4){
 for(let i of [-1,1]){
 box(i*7.1,0,6,2.68,.66,4.9,'#632638');box(i*7.1,.66,6,2.68,.2,4.9,ivory);
 box(i*7.1,.86,6.6,2.7,.07,3.7,pine);box(i*7.1,.89,4.2,2.15,.26,.8,'#fff5c1');roomObstacles.push([i*7.1,6,1.65,2.68])
 }
 for(let j=1;j<=3;j++)if(g.owns.includes(6+j)){
 let a=(g.layout[j]-1)*5.7,b=-10+j*3.1;
 if(j===1){box(a,0,b,2,1,1,ink);violin(a,1,b,1.54);roomObstacles.push([a,b,1.24,.82])}
 if(j===2){cone(a,0,b,.5,.84,1,brick);oval(a,1,b,.8,1.7,pine);oval(a,2.11,b,.8,.9,'#f3838e');roomObstacles.push([a,b,1,1])}
 if(j===3){cone(a,5.1,b,.038,.038,4.9,gold);cone(a,4.81,b,1.41,.42,.38,gold);for(let i=0;i<8;i++){let X=a+cos(i*pi/4),Z=b+sin(i*pi/4);box(X,4.92,Z,.13,.46,.13,ivory);interiorLights.push([X,5.42,Z])}}
 }
 }else{
 for(let [a,b]of stands){
 cone(a,0,b,1,.89,.29,ink);cone(a,.29,b,.79,.54,1,ivory);cone(a,1.29,b,.89,.9,.16,gold);roomObstacles.push([a,b,.98,.98])
 }
 }
 box(0,0,11.8,3.8,5,.3,'#693326');box(0,.085,11.55,.11,4.85,.11,gold);for(let i of [-1,1])box(i*.37,1.6,11.36,.18,.18,.18,gold);
 if(n===3)face([[-2,8,-11.9],[2,8,-11.9],[2,4,-11.9],[-2,4,-11.9]],clockTex);
 if(n===2)for(let j of [0,3.3,6.6])for(let a of [-5.45,5.45]){box(a,.1,j,4.2,.71,.89,'#723726');box(a,.7,j+.37,4.2,.8,.2,'#6c3426');roomObstacles.push([a,j,2.35,.67])}
 for(let i=0;i<g.cats.length&&n===4;i++)cat(-3+i*3,1,['#ea8e47','#f0ded0','#525369'][g.cats[i]])
}
function inBounds(a,b){return abs(a)<9.26&&abs(b)<11.22&&!roomObstacles.some(([u,v,w,h])=>abs(a-u)<w&&abs(b-v)<h)}
function gear(a,b,r,alpha){
 for(let i=0;i<16;i++){let t=i*pi/8+alpha;
 function vertex(d,k){return [a+d*r*cos(t+k),2.76+d*r*sin(t+k),b]}
 face([vertex(.42,0),vertex(1,0),vertex(1,.39),vertex(.42,.39)],i%2?'#c98a41':gold);
 face([vertex(.91,0),vertex(1.19,0),vertex(1.19,.19),vertex(.91,.19)],gold)
 }
}
function hallActors(){
 list=dynamic=[];if(!firstPerson){shadow(x,z);playerModel()}
 if(hall.id===4)return;
 for(let [j,[a,b]]of stands.entries()){
 let done=hall.count>sequences[hall.id].indexOf(j),t=time*3+j;
 if(hall.id===0){let h=1.63+sin(t)*.13;cone(a,h,b,0,.64,.76,done?gold:'#6adaa9',6);cone(a,h+.76,b,.64,0,.93,done?gold:'#9fdaff',6)}
 if(hall.id===1){bird(a,1.59+j*.47,b);cone(a,1.48,b,.1,.1,.12+j*.47,ink)}
 if(hall.id===2){cone(a,1.88,b,.91,.43,1.15,done?ivory:gold);oval(a,1.59,b,.16,.44,ink)}
 if(hall.id===3)gear(a,b,.98,done?0:time*[1.06,.51,.18][j]);
 if(hall.id===5)violin(a,1.51,b,1.7);
 if(hall.id===6){box(a,1.48,b,1.38,.24,.97,brick);box(a,1.56,b,1.4,.095,.99,ivory)}
 if(hall.id===7)person(a,1.48,b,[brick,pine,ink][j],pi+sin(t)*.8,1,false,sin(t),j===2);
 }
}
function hallOverlay(){
 let n=hall.id;
 if(n===4)return;
 for(let [i,[a,b]] of stands.entries()){
 let match=i===sequences[n][hall.count],ready=hall.count>=3,glint=match&&(n===0||g.assist||hall.hint||n===2||n===6);
 if(glint)glow(a,2.57,b+.4,1.51+.35*sin(time*3),'#ffda4e');
 let p=screenPoint(a,4.37,b);if(!p)continue;
 let text=ready&&i===1?'◆ Score':hall.count>sequences[n].indexOf(i)?'✓':glint?'✦':String(i+1);
 fx.font='bold 22px Georgia';fx.textAlign='center';fx.fillStyle='#16223bdd';fx.fillRect(p[0]-48,p[1]-24,96,35);fx.fillStyle=glint?gold:ivory;fx.fillText(text,p[0],p[1])
 }
}
function roomSound(){
 if(!hall||hall.id===4)return;
 let n=hall.id,i=sequences[n][hall.count];if(i==null)return;
 let [a,b]=stands[i];if(n===2||n===3)chime(a,b,[440,554,660][i]);else spatial(a,b,[392,493.88,587.33][i],1.3,.29,'triangle')
}
function enterHall(id,storyMode=false){
 if(hall||boat||vista)return;
 if(id===4&&!g.seen.includes(4)){g.seen.push(4);save()}
 let origin=[x,z,yaw],prior=[playing,movement];
 save();hall={id,origin,storyMode,prior,count:0,hint:false,wrong:0};
 prepareHall();x=0;z=6.91;y=vy=0;tilt=-.16;yaw=heading=0;nextCall=0;manual=null;target=null;active=null;navKey='';
 play([0,1,2,3,0,1,3,3][id],id===7?0:1);
 resume();toast(rooms[id][0],2)
}
function leaveHall(restore=true){if(practice){title();return}
 let r=hall;if(!r)return;hall=null;decor=[];spawn(...r.origin);
 if(restore)play(...r.prior);resume();save()
}
function hallStep(i){
 let n=hall.id;
 if(n===5){violinLab();return}
 if(hall.count>=3){finishRoom();return}
 let expect=sequences[n][hall.count];chime(...stands[i],[392,494,587][i]);
 if(i!==expect){hall.wrong++;hall.hint=hall.wrong>=2;toast(hall.hint?'Follow the gold star.':'Listen again. Try another stand.');nextCall=time+.52;return}
 hall.count++;hall.hint=false;hall.wrong=0;nextCall=time+.9;auto=false;
 if(n===7)hall.count=3;
 if(hall.count===3){finishRoom();return}
 toast(['One voice found.','Two voices found.'][hall.count-1]);active=null
}
function finishRoom(){
 let n=hall.id;
 if(!g.seen.includes(n)){g.seen.push(n);g.coins+=5;save()}
 if(practice){lessonComplete();return}
 if(hall.storyMode){if(n===3){leaveHall(false);cinema('tower')}else echo();return}
 let msg=['The crystal choir is singing again.','The garden fills with birdsong.','The chapel bells answer one another.','The hands of the clock are moving.','Welcome home.','Every string is tuned.','“A concerto gives a soloist a conversation with an orchestra. Listen for who answers.”','The dancer bows. The room joins the dance.'][n];
 modal('Discovery · '+rooms[n][0],'A page for your journal','<p>'+msg+'</p><small>Each new room discovery earns five zecchini.</small>',[['Return to Venice',()=>leaveHall(),'gold']],true)
}
function violinLab(){
 let hits=[],tunes=[196,293.66,440,659.26];
 modal('At the workbench','Tune the violin','<p>Play the strings from lowest to highest. Each string is a fifth above the last.</p><div class="pips" id="strings">G D A E</div>',[2,0,3,1].map(i=>[['G','D','A','E'][i],()=>{
 note(tunes[i],0,1.2);if(i!==hits.length)hits=[];else hits.push(i);
 $('strings').textContent=['G','D','A','E'].map((t,k)=>k<hits.length?'✓':t).join(' ');
 if(hits.length===4){if(!g.owns.includes(7))g.owns.push(7);finishRoom()}
 },'key']).concat([['Back',resume]]))
}
function roomAction(){
 if(hall.count>=3)return ['Unlock score',finishRoom];
 if(z>9.2&&abs(x)<3)return ['Exit',()=>leaveHall()];
 if(hall.id===4)return ['Furnish',room];
 for(let i=0;i<3;i++)if(dist(stands[i])<2.95&&(hall.id===5||sequences[hall.id].indexOf(i)>=hall.count))return [['Touch crystal','Call bird','Ring bell','Turn gear','','Tune violin','Read book','Meet dancer'][hall.id],()=>hallStep(i)];
 return ['Guide me',guideHall]
}
function guideHall(){
 let i=sequences[hall.id][hall.count]??1;hall.hint=true;
 if(hall.id===4){room();return}
 hall.route=roomRoute(stands[i]);resume();auto=true
}
function hallMenu(){
 let n=hall.id;
 modal('Indoor map · '+rooms[n][0],n===4?'Home on the canal':'Listen and explore','<p>'+rooms[n][4]+'</p><small>Use the exit button to step back outside.</small>',[['Resume',resume],n===4?['Furnish',room]:['Guide me',guideHall,'gold'],['Exit',()=>leaveHall()]])
}



// The travel journal and a portable, validated save. No names or account identifiers.
const week=floor((Date.now()+3*86400000)/604800000);
const weekly=[[6,16,'Visit the San Marco dock'],[-44,-44,'Visit the Winter Palace'],[44,0,'Reach the Pietà'],[-44,44,'Visit the masquerade'],[40,-43,'Find the rooftop trail'],[0,-44,'Visit the hidden archive'],[-3,46,'Visit your home']];
function outing(p){visit=-1;manual=p;resume();navKey='';auto=true}
function journal(){
 let tasks=[['Back',resume,'gold'],['Transfer save',passport],['Masks & pets',wardrobe]];
 let q=weekly[week%weekly.length];
 if(g.week!==week)tasks.push(['Weekly walk',()=>outing(q)]);
 if(g.errand>=0)tasks.push(['Deliver to '+locals[(g.errand+1)%3][0],trackFavor]);
 else for(let i of [0,1,2])if(!g.mail.includes(i))tasks.push(['Find '+locals[i][0],()=>outing([...where(i),locals[i][0]])]);
 tasks.push(['Indoor visits',visits]);
 let badges=[[g.act>=1,'Winter keeper'],[g.found.length>=50,'Collector'],[g.cats.length===3,'Cat whisperer'],[g.best>0,'Gondolier'],[g.mail.length===3,'Friend of Venice'],[g.seen.length===8,'Explorer'],[g.act===4,'Maestro'],[g.week===week,'Weekly walk']];
 modal(g.name+' · '+g.coins+' zecchini','Travel journal','<p>'+g.act+' / 4 scores &nbsp; · &nbsp; '+g.seen.length+' / 8 rooms &nbsp; · &nbsp; '+g.mail.length+' / 3 favors</p><small>'+badges.filter(b=>b[0]).map(b=>'✦ '+b[1]).join(' &nbsp; ')+'</small><p>'+ (g.week===week?'Weekly walk complete':q[2]+' for five bonus coins this week.')+'</p><small>Find a neighbor to accept a favor, or choose a room to explore.</small>',tasks)
}
function visits(){
 modal('Field guide','Indoor visits','<p>Choose a destination for guided walking. At the marker, use the gold button to enter.</p>',rooms.map(([title,p],i)=>[(g.seen.includes(i)?'✓ ':'')+title,()=>{manual=[...p,title];visit=i;resume();navKey='';auto=true}]).concat([['Back',journal]]))
}
let visit=-1;
function cityVisits(){
 if(visit>=0&&dist(rooms[visit][1])<2.8){let i=visit;return ['Enter '+rooms[i][0],()=>{visit=-1;enterHall(i,i===g.act&&g.step===(g.act===3?3:path[g.act]?.length-1))}]}
 for(let i=0;i<locals.length;i++)if(dist(where(i))<2.5)return ['Talk to '+locals[i][0],()=>delivery(i)];
 for(let i of [0,1,2,3,5,6,7])if(dist(rooms[i][1])<2.6)return ['Enter '+rooms[i][0],()=>enterHall(i)]
}
function encodeSave(d){
 let arr=[2,avatars.indexOf(d.name),d.act,d.step,d.coat,d.mask,d.pet+1,+d.assist,d.errand+1,d.sky,...d.layout,d.light,+d.ambience,+d.reduced];
 for(let num of [d.coins,round(d.best*10),d.week+1]){num=clamp(num,0,65535);arr.push(num&255,num>>8)}
 for(let [list,size]of [[d.found,coins.length],[d.cats,3],[d.treasure,4],[d.owns,16],[d.mail,3],[d.seen,8]]){
 for(let i=0;i<size;i+=8){let b=0;for(let j=0;j<8;j++)if(list.includes(i+j))b+=1<<j;arr.push(b)}
 }
 let check=arr.reduce((a,b)=>(a*31+b)%65521,17);arr.push(check&255,check>>8);
 return 'VZ2-'+btoa(String.fromCharCode(...arr)).replaceAll('/','_').replaceAll('+','-').replaceAll('=','')
}
function decodeSave(txt){
 if(!/^VZ2-[A-Za-z0-9_-]{48,80}$/.test(txt))return;
 try{
 let b=Array.from(atob(txt.slice(4).replaceAll('_','/').replaceAll('-','+')),c=>c.charCodeAt(0));
 if(b.length!==46||b[0]!==2||b.slice(0,-2).reduce((v,i)=>(v*31+i)%65521,17)!==b.at(-2)+b.at(-1)*256)return;
 let d=fresh(),i=17,u16=()=>b[i++]+b[i++]*256;
 Object.assign(d,{name:avatars[b[1]],act:b[2],step:b[3],coat:b[4],mask:b[5],pet:b[6]-1,assist:!!b[7],errand:b[8]-1,sky:b[9],layout:b.slice(10,14),light:b[14],ambience:!!b[15],reduced:!!b[16],coins:u16(),best:u16()/10,week:u16()-1});
 for(let [list,size]of [[d.found,coins.length],[d.cats,3],[d.treasure,4],[d.owns,16],[d.mail,3],[d.seen,8]]){
 for(let k=0;k<size;k+=8){let n=b[i++];for(let j=0;j<8&&j+k<size;j++)if(n&(1<<j))list.push(j+k)}
 }
 if(!d.name||d.act>4||d.step>=(path[d.act]?.length||1)||d.coat>3||d.mask>4||d.pet>2||d.errand>2||d.sky>4||d.layout.some(k=>k>2)||d.light>2)return;
 return d
 }catch{return}
}
function passport(){
 save();let code=encodeSave(g);
 modal('Travel between devices','Take your save','<p>Copy this code privately. On another device choose “Bring a save” on the title screen. You’ll resume in San Marco with your story and collection.</p><textarea class="code" aria-label="Save code" id="export" readonly>'+code+'</textarea><small id="copied">Anyone with the code can load a copy. Keep your latest version.</small>',[['Copy code',async()=>{try{await navigator.clipboard.writeText(code);$('copied').textContent='Code copied.'}catch{let el=$('export');if(el){el.focus();el.select()}}},'gold'],['Resume',resume]])
}
function importSave(){
 modal('A new device','Bring a save','<textarea id="import" class="code" aria-label="Paste save code" placeholder="VZ2-…"></textarea><small id="err">Use your code from Menu → Travel journal → Transfer save.</small>',[['Read code',()=>{
 let d=decodeSave($('import').value.trim());if(!d){$('err').textContent='Check that you copied the whole code.';return}
 modal(d.name+' · '+names[d.act],'Choose an empty slot','<p>'+d.found.length+' coins found · '+d.act+' scores</p><small>To free a slot, back up that traveler and reset their slot from the game menu.</small>',[0,1,2].map(i=>read(i)?['Slot '+(i+1)+' full',null]:['Use slot '+(i+1),()=>{slot=i;g=d;spawn(...g.spawn);season(g.act===4?g.sky:g.act);play(s===4?1:s);save();resume()}]).concat([['Cancel',title]]),true)
 },'gold'],['Back',title]],true)
}
function overview(){
 modal('For teachers · local review','Class progress','<p>Paste voluntarily shared save codes, one per line. Leave names out. This view stays on this device and clears when you leave.</p><textarea class="code" id="batch" aria-label="Class codes" placeholder="VZ2-…"></textarea><div id="results"></div><small>Self-reported progress for discussion. Times include guided races.</small>',[['Review',()=>{
 let values=$('batch').value.trim().split(/\s+/).filter(Boolean).slice(0,80),rows=values.map(decodeSave),valid=rows.filter(Boolean);
 let list=rows.map((d,i)=>'<tr><td>'+(i+1)+'</td>'+(d?'<td>'+d.name+'</td><td>'+d.act+'/4</td><td>'+d.seen.length+'</td><td>'+d.found.length+'</td><td>'+(d.best?d.best.toFixed(1)+'s':'—')+'</td>':'<td colspan="5">Check code</td>')+'</tr>').join('');
 $('results').innerHTML='<p>'+valid.length+' valid · '+valid.filter(d=>d.act===4).length+' completed</p><table><tr><th>#</th><th>Avatar</th><th>Scores</th><th>Rooms</th><th>Coins</th><th>Race</th></tr>'+list+'</table>'
 },'gold'],['Clear & exit',title]],true)
}
function settings(){
 modal('Comfort & controls','Options','<p>Changes apply to this traveler. Visual hints are always available in the puzzle rooms.</p>',[
 ['Daylight · '+['Auto','Day','Night'][g.light],()=>{g.light=(g.light+1)%3;save();settings()}],
 ['Ambience · '+(g.ambience?'on':'off'),()=>{g.ambience=!g.ambience;save();settings()}],
 ['Reduce effects · '+(g.reduced?'on':'off'),()=>{g.reduced=!g.reduced;save();settings()}],
 ['Chases · '+(g.assist?'off':'on'),()=>{g.assist=!g.assist;save();settings()}],
 ['Back',menu],['Resume',resume,'gold']])
}
function arrange(){
 let items=['Rug','Violin','Plants','Chandelier'];
 modal('Dorsoduro · interior design','Arrange your room','<p>Tap a furnishing to move it left, center or right. Step inside to see your changes.</p>',items.map((v,j)=>[v+' · '+(g.owns.includes(6+j)?['Left','Center','Right'][g.layout[j]]:'Locked'),g.owns.includes(6+j)?()=>{g.layout[j]=(g.layout[j]+1)%3;save();if(hall)prepareHall();arrange()}:null]).concat([['Furnishings',room],['Walk inside',()=>hall?resume():enterHall(4),'gold']]))
}



// Classroom shortcuts are independent practice sessions. They never write a story slot.
const lessons=[
 ['strings','Tune a violin','Play four open strings in order from low to high. Name the interval you hear between neighboring strings.'],
 ['bells','Chapel bells','Find each ringing bell by ear or by following the gold star. Which bell has the highest pitch?'],
 ['listening','Four listening chests','Match each of Vivaldi’s seasons to the scene suggested by the orchestra. Describe a sound that helped you.'],
 ['race','Canal regatta','Steer through eight gates. Listen to Spring along the way. When do you hear the opening musical idea return?']
];
let practice=null;
function lessonFromURL(){
 try{return lessons.find(q=>q[0]===new URL(location.href).searchParams.get('visit'))}catch{}
}
function lessonPage(q){
 state('title');$('dialog').innerHTML='<div class="small">Venezia &nbsp; ✦ &nbsp; Class visit</div><h3>'+q[1]+'</h3><p>'+q[2]+'</p><small>Practice mode · Your adventure saves stay untouched.</small>';
 buttons([['Start activity',()=>startLesson(q),'gold'],['Main game',title]])
}
function startLesson(q){
 practice=q;g=fresh();g.assist=true;g.week=week;spawn(0,0);season(1);play(1);resume();
 if(q[0]==='race'){board();return}
 if(q[0]==='listening'){listeningChest(0);return}
 enterHall(q[0]==='strings'?5:2)
}
function lessonComplete(){
 let q=practice;
 modal('Class visit complete',q[1],'<div class="pips">✦ ✦ ✦</div><p>'+(q[0]==='race'?'Your time was '+g.best.toFixed(1)+' seconds. ':'')+q[2]+'</p>',[['Play again',()=>startLesson(q),'gold'],['Return to title',title]],true)
}
function classroomLinks(){
 let links=lessons.map((q,j)=>[q[1],()=>{
 let link=new URL(location.href);link.search='?visit='+q[0];link.hash='';
 modal('Class visit',q[1],'<p>'+q[2]+'</p><textarea readonly class="code" id="share" aria-label="Classroom link"></textarea><small id="linkInfo">Students open this link to play without changing a saved story.</small>',[['Copy link',async()=>{let el=$('share');try{await navigator.clipboard.writeText(link.href);$('linkInfo').textContent='Link copied.'}catch{el.focus();el.select()}},'gold'],['Try it',()=>lessonPage(q)],['Back',classroomLinks]],true);
 $('share').value=link.href
 }]);
 modal('Teacher view','Choose a class visit','<p>Copy a direct link or try an activity. No account or saved game required.</p>',links.concat([['Review progress',overview],['Main game',title]]),true)
}
function roomRoute(q){
 let width=81,X=k=>k%width/3-13,Z=k=>floor(k/width)/3-13,index=(a,b)=>round((b+13)*3)*width+round((a+13)*3);
 let first=index(x,z),todo=[first],prev=new Int32Array(width*width);prev[first]=-1;
 for(let k=0;k<todo.length;k++){
 let t=todo[k];if(hypot(X(t)-q[0],Z(t)-q[1])<1.97){
 let path=[];while(t!==first){path.unshift([X(t),Z(t)]);t=prev[t]}
 return path.filter((p,i)=>i===path.length-1||i>0&&(path[i-1][0]!==path[i+1][0]&&path[i-1][1]!==path[i+1][1]))
 }
 for(let b of [t-1,t+1,t-width,t+width])if(!prev[b]&&inBounds(X(b),Z(b))){todo.push(b);prev[b]=t}
 }return []
}
function grids(){
 let dry=new Uint8Array(143**2),sea=new Uint8Array(143**2);
 for(let i=0;i<dry.length;i++){let a=floor(i/143)-71,b=i%143-71;dry[i]=+walk(a,b);sea[i]=+wet(a,b)}
 return [dry,sea]
}
function walkableSpawn(a,b,r){
 if(!walk(a,b)){for(let i=1;i<6;i++)for(let [u,v]of [[a+i,b],[a-i,b],[a,b+i],[a,b-i]])if(walk(u,v))return spawn(u,v,r);return spawn(0,12)}
 spawn(a,b,r)
}
function drawLayer(layer){
 for(let q of layer){
 let dx=q.x-camX,dz=q.z-camZ,d=dx*sy-dz*cy;
 if(d< -q.pad||d>view+q.pad||abs(dx*cy+dz*sy)>max(0,d)*W/(2*F*cp)+q.pad*2+abs(sp)*16)continue;
 drawFace(q)
 }
}


setupCity();
blocks.push([-4.1,2,1.12,1.12]);
for(let side of [-1,1])for(let row of [-1,0,1])blocks.push([44+side*3.58,-9+row*2.68,.37,.37]);
const navGrids=grids();
title();if(lessonFromURL())lessonPage(lessonFromURL());else if(typeof location!=='undefined'&&location.search==='?teacher=1')classroomLinks();requestAnimationFrame(frame);

