'use strict';
const el=id=>document.getElementById(id),sheet=el('sheet'),pen=sheet.getContext('2d'),unit=.41904;
const unpack=async data=>JSON.parse(await new Response(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
el('brand').style.backgroundImage='linear-gradient(90deg,#042936dc,transparent 92%),url('+window.posterSource+')';
const music=[['Piazza San Marco',10431,6875],['La Pietà',11597,6964],['Teatro La Fenice',9534,7020],['San Vidal',8726,7362],['Ospedaletto',11218,5640],['San Lazzaro dei Mendicanti',11163,5032]];
const places=[['Ponte di Rialto',9906,5885],['Ghetto Novo',8230,3910],['Santa Lucia',7143,5068],['Frari',8251,6170],['Accademia',8550,7534],['La Salute',9697,7854],['Arsenale',12556,6717],['Giardini',14022,8266],['Redentore',9317,9220],['San Giorgio Maggiore',11324,8053],["Sant’Elena",15462,8771]];
const areas=[['Cannaregio',8660,4260],['Santa Croce',7950,5360],['San Polo',8880,6000],['San Marco',9860,6670],['Castello',12440,6060],['Dorsoduro',7790,7140],['Giudecca',8270,9020],['San Michele',12008,3524]];
let atlas,nodes,adj,origin,target,route=[],len=0,side=1,cx,cy,zoom,floorZoom,wide,tall,ratio,show=0,placesIndex=[],pins=[],drawPending=false,base,inkLayers=[];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),norm=s=>s.normalize('NFD').toLowerCase().replace(/[\u0300-\u036f'’]/g,''),distance=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
function near(x,y){
 let best=Infinity,id=0;
 for(let i=0;i<nodes.length;i++){let p=nodes[i],v=(p[0]-x)**2+(p[1]-y)**2+(p[2]>2?300:0);if(v<best){id=i;best=v}}
 return id
}
function solve(a,b){
 if(nodes[a][2]!==nodes[b][2])return [];
 let cost=new Float64Array(nodes.length).fill(Infinity),prev=new Int32Array(nodes.length).fill(-1),q=[a];cost[a]=0;
 let score=u=>cost[u]+distance(nodes[u],nodes[b]),done=new Set();
 while(q.length){
 let j=0,low=Infinity;for(let i=0;i<q.length;i++){let h=score(q[i]);if(h<low){low=h;j=i}}
 let v=q[j];q[j]=q[q.length-1];q.pop();if(done.has(v))continue;done.add(v);
 if(v===b){let out=[];for(let k=b;k!==-1;k=prev[k])out.push(nodes[k]);return out.reverse()}
 for(let w of adj[v]){let d=cost[v]+distance(nodes[w],nodes[v]);if(cost[w]>d){cost[w]=d;prev[w]=v;q.push(w)}}
 }
 return []
}
function makePath(rings,close=true){
 let path=new Path2D(),a=1e6,b=1e6,c=-1,d=-1;
 for(let f of rings){for(let i=0;i<f.length;i+=2){let x=f[i],y=f[i+1];if(i)path.lineTo(x,y);else path.moveTo(x,y);a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}if(close)path.closePath()}
 return [path,a,b,c,d]
}
function layers(){
 const layer=(data,color,line='',stroke=0)=>inkLayers.push([data.map(g=>makePath(g)),color,line,stroke]);
 layer(atlas.isles,'#f9dfae','#ffedb6',3);layer(atlas.green,'#8fa77a');layer(atlas.bridges,'#f4d79f','#be8453',.7);
 let sets=Array.from({length:5},()=>[]);
 for(let b of atlas.buildings)sets[(b[0][0]+b[0][1])%5].push(b);
 sets.forEach((s,i)=>layer(s,['#d48359','#de9165','#c87350','#d9976f','#e4a97d'][i],'#af5238',.68));
 base=document.createElement('canvas');base.width=3490;base.height=2240;let c=base.getContext('2d');c.scale(.25,.25);c.translate(-2350,-1920);
 land(c,9300,6400,.25,3490,2240,0)
}
function land(c,x,y,k,w,h,mode){
 let dx=w*.5/k,dy=h*.5/k;
 for(let i=0;i<inkLayers.length;i++){
 if(mode===2&&i>2)break;
 let [ps,col,line,stroke]=inkLayers[i];c.fillStyle=col;c.lineWidth=stroke;c.strokeStyle=line||col;
 for(let [p,a,b,r,t] of ps){if(a>x+dx||r<x-dx||b>y+dy||t<y-dy)continue;c.fill(p,'evenodd');if(stroke&&(i<3||k>.55))c.stroke(p)}
 }
}
function paint(c,x,y,k,w,h,mini=false){
 c.fillStyle='#136e79';c.fillRect(0,0,w,h);c.save();c.translate(w*.5,h*.5);c.scale(k,k);c.translate(-x,-y);
 if(!mini){c.strokeStyle='#e1fbf025';c.lineWidth=.8/k;c.beginPath();
 for(let i=0;i<2300;i++){let a=1600+i*3503%16021,b=900+i*2767%11107;c.moveTo(a,b);c.lineTo(a+16+i%48,b-1)}c.stroke()}
 if(k<=.28&&show!==2)c.drawImage(base,2350,1920,13960,8960);else land(c,x,y,k,w,h,show);
 if(show===1&&!mini){c.strokeStyle='#005365aa';c.lineWidth=1.25/k;c.beginPath();for(let [a,b] of atlas.edges){let p=nodes[a],q=nodes[b];if(Math.abs(p[0]-x)>w/2/k+40||Math.abs(p[1]-y)>h/2/k+40)continue;c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1])}c.stroke()}
 if(route.length){c.lineCap=c.lineJoin='round';c.beginPath();for(let p of route)c.lineTo(p[0],p[1]);for(let [width,col] of [[8,'#fff1c5'],[4.4,'#c6291d']]){c.lineWidth=width/k;c.strokeStyle=col;c.stroke()}}
 c.restore()
}
const project=([a,b])=>[(a-cx)*zoom+wide/2,(b-cy)*zoom+tall/2];
function refresh(){if(drawPending)return;drawPending=true;requestAnimationFrame(()=>{drawPending=false;draw()})}
function draw(){
 pen.setTransform(ratio,0,0,ratio,0,0);paint(pen,cx,cy,zoom,wide,tall);pins=[];
 let occupied=[],mobile=wide<650;
 function label(txt,x,y,sz,col,bg,priority=false,serif=false){
 pen.font=serif?'italic '+sz+'px Georgia':sz+'px Laguna,system-ui';pen.textBaseline='middle';pen.textAlign='center';
 let w=pen.measureText(txt).width+12,h=sz+9;
 if(x<w/2||y<h/2||x>wide-w/2||y>tall-h/2)return;
 if(!priority&&occupied.some(([u,v,a,b])=>Math.abs(x-u)<(a+w)*.5+4&&Math.abs(y-v)<(h+b)*.5+3))return;
 occupied.push([x,y,w,h]);
 if(bg){pen.fillStyle=bg;pen.beginPath();pen.roundRect(x-w*.5,y-h*.5,w,h,4);pen.fill()}else{pen.lineWidth=3;pen.strokeStyle=serif?'#136e79':'#ffe4ac';pen.strokeText(txt,x,y)}
 pen.fillStyle=col;pen.fillText(txt,x,y+.5)
 }
 for(let [i,o] of [origin,target].entries()){
 let [x,y]=project(nodes[o.id]);if(x< -20||y< -20||x>wide+20||y>tall+20)continue;
 let col=i?'#c53321':'#063e48';pen.fillStyle=col;pen.strokeStyle='#fff4c8';pen.lineWidth=2;pen.beginPath();pen.arc(x,y,9,0,Math.PI*2);pen.fill();pen.stroke();pen.fillStyle='#fff4c8';pen.beginPath();pen.arc(x,y,3,0,Math.PI*2);pen.fill();
 if(zoom>floorZoom*1.7||!mobile){let s=o.name.length>27?o.name.slice(0,25)+'…':o.name;label(s,x,y+(i?27:-27),14,'#fff7d2',col)}
 pins.push([x,y,o])
 }
 if(zoom<.37&&!mobile||zoom<.17&&mobile){
 for(let [name,a,b] of areas){let [x,y]=project([a,b]);label(name.toUpperCase(),x,y,mobile?10:clamp(zoom*150,12,19),'#442f25',null)}
 for(let [name,a,b] of [['Laguna Veneta',13000,4500],['Canale della Giudecca',8090,8160],['Bacino di San Marco',11650,7650]]){let [x,y]=project([a,b]);label(name,x,y,mobile?12:17,'#ffedc0',null,false,true)}
 }
 for(let p of placesIndex.slice(0,music.length+places.length)){
 if(p.name===origin.name||p.name===target.name)continue;let [x,y]=project([p.x,p.y]);if(x<0||y<0||x>wide||y>tall||pins.some(([a,b])=>Math.hypot(a-x,b-y)<22))continue;
 if(occupied.some(([a,b,w,h])=>Math.abs(a-x)<w/2+6&&Math.abs(b-y)<h/2+6))continue;
 let big=zoom>.155;pen.fillStyle=p.type==='Music'?'#b93423':'#063c46';pen.strokeStyle='#fff5cc';pen.lineWidth=1.7;pen.beginPath();pen.arc(x,y,big?10:5.6,0,Math.PI*2);pen.fill();pen.stroke();
 if(big){pen.font='13px Georgia';pen.fillStyle='#fff4cc';pen.textAlign='center';pen.textBaseline='middle';pen.fillText(p.type==='Music'?'♫':'◆',x,y);label(p.name,x,y-25,13,'#083f45','#fff1c9ed')}
 pins.push([x,y,p])
 }
 if(zoom>.32){
 for(let p of placesIndex.slice(music.length+places.length)){if(p.name===origin.name||p.name===target.name)continue;let [x,y]=project([p.x,p.y]);if(x<0||y<0||x>wide||y>tall)continue;if(p.type==='Canal')label(p.name,x,y,13,'#fff8d9',null,false,true);else if(zoom>.72||p.type!=='Street')label(p.name,x,y,12,'#433026',null)}
 }
 let m=[1,2,5,10,20,50,100,200,500,1000].filter(m=>m/unit*zoom<108).pop()||1;
 el('scale').innerHTML=m+' m<i style="width:'+Math.round(m*zoom/unit)+'px"></i>'
}
function frame(){
 let oldFloor=floorZoom;
 wide=sheet.clientWidth;tall=sheet.clientHeight;ratio=Math.min(1.8,devicePixelRatio||1);sheet.width=wide*ratio;sheet.height=tall*ratio;
 floorZoom=Math.min(wide/14150,tall/9640);if(!zoom||Math.abs(zoom-oldFloor)<.000001)allCity();else refresh()
}
function allCity(){cx=9350;cy=6360;zoom=floorZoom;refresh()}
function fit(){
 let ps=route.length?route:[nodes[origin.id],nodes[target.id]],xs=ps.map(v=>v[0]),ys=ps.map(v=>v[1]),a=Math.min(...xs),b=Math.max(...xs),u=Math.min(...ys),v=Math.max(...ys);
 cx=(a+b)/2;cy=(u+v)/2;zoom=clamp(Math.min(wide*.68/(b-a+100),tall*.60/(v-u+100)),floorZoom,2.3);refresh()
}
function scale(f,u=wide/2,v=tall/2){let z=clamp(zoom*f,floorZoom*.86,7);cx+=(u-wide/2)*(1/zoom-1/z);cy+=(v-tall/2)*(1/zoom-1/z);zoom=z;refresh()}
function format(n){return n>=1000?(n/1000).toFixed(2)+' km':Math.round(n)+' m'}
function update(){
 route=solve(origin.id,target.id);len=0;
 for(let i=1;i<route.length;i++)len+=distance(route[i-1],route[i])*unit;
 for(let [k,o] of [['from',origin],['to',target]]){el(k).querySelector('span').textContent=o.name;el(k).title=o.name}
 el('info').hidden=len>0;el('info').textContent=route.length?'Choose two different points.':'No connecting footpath. Try a start on the same island.';
 el('walk').disabled=!len;el('walk').innerHTML='Walk in 3D <span>'+(len?format(len)+'　›':'—')+'</span>';
 focusSide(side);refresh()
}
function focusSide(n){side=n;el('from').classList.toggle('active',!n);el('to').classList.toggle('active',!!n);el('status').innerHTML='<b>◆</b> Choose '+(n?'destination':'start')+' on map'}
function choose(p){if(side)target=p;else origin=p;side=1;el('results').hidden=true;el('search').value='';el('search').blur();update();fit()}
function button(name,fn){let b=document.createElement('button');b.textContent=name;b.onclick=fn;return b}
function find(){
 let q=norm(el('search').value.trim()),r=el('results');r.hidden=!q;r.replaceChildren();if(!q)return;
 let ps=placesIndex.filter(p=>p.q.includes(q)).sort((a,b)=>a.q.indexOf(q)-b.q.indexOf(q)||a.q.length-b.q.length);
 for(let p of ps.slice(0,22)){let b=button(p.name,()=>choose(p));let sub=document.createElement('small');sub.textContent=p.type;b.append(sub);r.append(b)}
 if(!ps.length){let d=document.createElement('div');d.textContent='No matches in this area';r.append(d)}
}
function select(u,v){
 let hit=pins.find(([x,y])=>Math.hypot(x-u,y-v)<15);
 if(hit){choose(hit[2]);return}
 let x=cx+(u-wide/2)/zoom,y=cy+(v-tall/2)/zoom,id=near(x,y),p=nodes[id];
 if(distance([x,y],p)>190){el('status').textContent='Select a point closer to a lane';return}
 let name='Map point',best=70;
 for(let o of placesIndex){let d=distance(p,[o.x,o.y]);if(d<best){best=d;name=o.name}}
 choose({id,name})
}
function events(){
 let pointers=new Map(),start,dist=0;
 sheet.onwheel=e=>{e.preventDefault();scale(Math.exp(-clamp(e.deltaY,-180,180)*.0028),e.offsetX,e.offsetY)};
 sheet.onpointerdown=e=>{sheet.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.offsetX,e.offsetY]);start=pointers.size===1?[e.offsetX,e.offsetY]:null;dist=0};
 sheet.onpointermove=e=>{if(!pointers.has(e.pointerId))return;
 let p=pointers.get(e.pointerId),a=[e.offsetX,e.offsetY];pointers.set(e.pointerId,a);
 if(pointers.size===2){let [v,w]=pointers.values(),d=distance(v,w);if(dist>0)scale(d/dist,(v[0]+w[0])/2,(v[1]+w[1])/2);dist=d;return}
 if(start&&distance(start,a)>5)start=null;
 cx=clamp(cx+(p[0]-a[0])/zoom,2350,16310);cy=clamp(cy+(p[1]-a[1])/zoom,1920,10900);refresh()};
 sheet.onpointerup=e=>{if(start)select(e.offsetX,e.offsetY);start=null;pointers.delete(e.pointerId)};
 sheet.onpointercancel=e=>{start=null;pointers.delete(e.pointerId)};
 el('plus').onclick=()=>scale(1.65);el('minus').onclick=()=>scale(.6);el('home').onclick=el('reset').onclick=allCity;el('focusRoute').onclick=fit;
 el('flip').onclick=()=>{[origin,target]=[target,origin];update()};
 el('from').onclick=()=>focusSide(0);el('to').onclick=()=>focusSide(1);
 el('search').oninput=el('search').onfocus=find;
 el('search').onkeydown=e=>{if(e.key==='Enter')el('results').querySelector('button')?.click();if(e.key==='Escape')el('results').hidden=true};
 document.addEventListener('pointerdown',e=>{if(!el('searchBox').contains(e.target))el('results').hidden=true});
 el('about').onclick=()=>el('dialog').showModal();
 el('layers').onclick=()=>{show=(show+1)%3;el('layers').textContent=['Layers · Buildings','Layers · Paths','Layers · Islands'][show];refresh()};
 el('share').onclick=async()=>{let url=location.href.split('#')[0]+'#'+[origin.id,target.id,encodeURIComponent(origin.name),encodeURIComponent(target.name)].join('/');history.replaceState(null,'',url);
 try{await navigator.clipboard.writeText(url);el('share').textContent='Copied ✓';setTimeout(()=>el('share').textContent='Copy link',2100)}catch{prompt('Copy this walk',url)}};
 addEventListener('resize',frame);el('walk').onclick=launch
}
async function init(){
 atlas=await unpack(window.venice);nodes=atlas.nodes;adj=nodes.map(()=>[]);
 for(let [a,b]of atlas.edges){adj[a].push(b);adj[b].push(a)}
 let known=new Set();
 function index(n,x,y,type){let q=norm(n);if(known.has(q+'|'+type))return;known.add(q+'|'+type);let p={name:n,x,y,q,type};placesIndex.push(p);return p}
 for(let [a,title] of [[music,'Music'],[places,'Landmarks'],[areas,'Districts & islands']]){
 let h=document.createElement('span');h.className='label';h.textContent=title;el('catalog').append(h);
 for(let [n,x,y]of a){let p=index(n,x,y,title);p.id=near(x,y);
 let b=button('',()=>choose(p));b.className='item'+(a===music?' music':'');b.innerHTML='<b>'+(a===music?'♫':'◆')+'</b><span>'+n+'</span>';el('catalog').append(b)}
 }
 for(let [n,t,x,y]of atlas.sites)if(!placesIndex.some(a=>a.name===n))index(n,x,y,'Landmark');
 for(let [a,type]of [[atlas.canals,'Canal'],[atlas.streets,'Street']]){
 for(let [n,f]of a.sort((a,b)=>b[1].length-a[1].length)){let j=2*Math.floor(f.length/4);index(n,f[j],f[j+1],type)}
 }
 for(let p of placesIndex)if(p.id===undefined)Object.defineProperty(p,'id',{get:()=>near(p.x,p.y)});
 origin=placesIndex[0];target=placesIndex[1];let hash=location.hash.slice(1).split('/');
 if(hash.length===4&&hash.slice(0,2).every(v=>/^\d+$/.test(v)&&nodes[+v])){try{[origin,target]=[0,1].map(i=>({id:+hash[i],name:decodeURIComponent(hash[2+i]).slice(0,90)}))}catch{}}
 layers();frame();events();update();if(hash.length===4)fit();document.fonts.ready.then(refresh)
}
init().catch(e=>{console.error(e);el('status').textContent='Reload the map in current Chrome'})
let loaded;
async function launch(){
 let btn=el('walk');if(btn.disabled)return;btn.disabled=true;btn.textContent='Preparing the walk…';
 try{
 if(!loaded)loaded=Promise.all(['../venezia-studio/sky.js','../venezia-studio/walls.js','blocks.js','tour.js'].map(src=>new Promise((ok,err)=>{let s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=err;document.head.append(s)}))).then(()=>window.cityStart(unpack,atlas,paint));
 const showWalk=await loaded;showWalk(route,origin.name,target.name)
 }catch(e){console.error(e);update();el('status').textContent='Walk unavailable · Reload to retry';return}
 update()
}
