// Run node check.cjs with Node 20+ to simulate the adventure. Browser rendering and audio require separate checks.
const fs=require('fs'),vm=require('vm')
const dummy=()=>{},ctx=new Proxy({createLinearGradient:()=>({addColorStop:dummy}),createRadialGradient:()=>({addColorStop:dummy}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),getImageData:()=>({data:new Uint8ClampedArray(256)})},{get:(t,p)=>t[p]||dummy})
let buttons=[],elements={};
function el(){return {style:{},classList:{add:dummy,remove:dummy},firstChild:{style:{}},getContext:()=>ctx,append(b){if(b.onclick)buttons.push(b)},set innerHTML(t){buttons=[]}}}
const env={innerWidth:1024,innerHeight:640,document:{getElementById:id=>elements[id]??=el(),createElement:el,querySelectorAll:()=>[],addEventListener:dummy},addEventListener:dummy,localStorage:{setItem(k,v){this[k]=v},getItem(k){return this[k]||null}},Audio:class{play(){return Promise.resolve()}pause(){}},requestAnimationFrame:dummy,performance,console,atob,btoa,location:{origin:'test'},setTimeout:f=>f(),window:{},btn:t=>{let b=buttons.find(b=>b.textContent===t);if(!b)throw Error(t+' missing '+buttons.map(b=>b.textContent));b.onclick()}};
vm.createContext(env);vm.runInContext(fs.readFileSync(require('path').join(__dirname,'lagoon.js'),'utf8'),env);
vm.runInContext(`
function assert(v,m){if(!v)throw Error(m)}
function tick(n=1){for(let i=0;i<n;i++){time+=.04;update(.04)}}
function check(a,b){assert(g.act===a&&g.step===b,'expected '+a+' '+b+' got '+g.act+' '+g.step)}
function follow(){
 auto=true;navKey='';for(let i=0;i<1700&&auto;i++)tick();
 console.log('walk',g.act,g.step,round(x),round(z),g.found.length,active?.[0],goal(),auto);
 assert(!auto,'route stuck '+JSON.stringify(route.slice(0,6)));
}
function filmEnd(){assert(mode==='film','expected cinema');while(mode==='film'){shot();render();nextShot()}}
function roomsTest(){
 assert(hall,'Not inside');console.log('Inside',hall.id);shot();render()
 for(let j=0;j<3;j++){guideHall();tick(150);console.log('stand',x,z,active?.[0]);assert(active&&active[0]!=='Guide me','stuck inside');use()}
}
function solve(){if(hall)roomsTest();let a=g.act;for(let n of echoes[a])btn((n+1)+'  ·  '+['Low','Mid','High'][n])}
slots();btn('1 · New adventure');btn('Lucia');filmEnd();btn('Enter Venice');
follow();assert(g.found.length>=6,'coins missing');follow();use();btn('Trade 6 zecchini');check(0,1);follow();use();solve();filmEnd();check(1,0);
for(let i=0;i<4;i++){follow();use();btn('Continue')}
follow();use();solve();filmEnd();check(2,0);follow();use();btn('Set sail');assert(run?.story,'no rescue');
map();btn('Guide boat');tick(1500);
check(2,1);follow();use();btn('Continue');follow();use();solve();filmEnd();check(3,0);
for(let i=0;i<3;i++){follow();use();btn('Continue')}
follow();use();roomsTest();filmEnd();solve();check(3,4);follow();use();filmEnd();check(4,0);btn('Festival Venice');btn('Festival');tick();assert(read(0).act===4,'lost save');
for(let p of [...cats,...treasure,roof,home,dock,shop,...coins])assert(routeTo(p,false).length||dist(p)<1,'unreachable '+p);
console.log('completed',g.coins,coins.length);
for(let n of ['Market','Home','Rooftops','Dock']){map();btn(n);tick(900);console.log(n,x,z,active?.[0],auto,route.slice(0,5),guidePath(target));assert(!!active,n+' missing')}
use();btn('Start race');map();btn('Guide boat');tick(1700);assert(g.best,'no regatta');
for(let i=0;i<4;i++){spawn(...treasure[i]);tick();use();btn(['Shivering in the cold','Birds returning','A summer storm','A harvest dance'][i])}
for(let q of cats){spawn(...q);tick();use()}
assert(g.cats.length===3&&g.treasure.length===4,'lost optional progress');festival();btn('Secret letter');btn('Return');spawn(...roof);tick();use();btn('Climb up');keys.add('w');for(let i=0;i<110&&vista;i++){if([-38,-45,-52].some(k=>z<k&&z>k-1))jump();tick()}assert(!vista,'roof stuck');console.log('Optional objectives passed');
let code=encodeSave(g),dec=decodeSave(code);assert(dec&&dec.found.length===g.found.length&&dec.act===4&&dec.cats.length===3,'transfer');assert(!decodeSave(code.slice(0,-3)),'bad save');
for(let i of [0,1,2]){spawn(...where(i));delivery(i);btn('Accept favor');tick(900);console.log('favor',i,active?.[0]);use();btn('Continue')}
assert(g.mail.length===3,'favors');
for(let i of [4,5,6,7]){enterHall(i);shot();render();if(i===4){room();btn('Arrange');leaveHall()}else if(i===5){guideHall();tick(170);use();for(let k of ['G','D','A','E'])btn(k);btn('Return to Venice')}else if(i===7){guideHall();tick(170);use();btn('Return to Venice')}else{roomsTest();btn('Return to Venice')}}
console.log('All done',g.seen,g.mail,g.coins);assert(g.seen.length===8,'all rooms')


seed=57;g=fresh();g.act=4;g.assist=true;g.found=coins.map((q,i)=>i);g.week=week;
let goals=[shop,home,roof,dock,...cats,...treasure,...rooms.map(r=>r[1]),...locals.map(r=>r[2]),...path.flat()],fail=[],tries=0;
for(let i=0;i<135;i++){
 let a=pick(coins),b=pick(goals);spawn(a[0],a[1]);manual=[b[0],b[1],'Test'];resume();auto=true;
 for(let step=0;step<620&&auto;step++)update(.077);
 if(auto||dist(b)>2.4)fail.push([a,b,x,z,route.slice(0,3)]);tries++
}
console.log('routes',tries,fail.length,fail.slice(0,5));
for(let n=0;n<700;n++){let d=fresh();d.act=n%5;d.step=d.act===4?0:n%path[d.act].length;d.owns=[1,2,7,9,11];d.found=coins.map((a,i)=>i).filter(()=>rnd()>.5);d.coins=n;d.pet=1;d.seen=[0,4,5,6];d.errand=n%3-1;
 let code=encodeSave(d);assert(encodeSave(decodeSave(code))===code,'transfer');assert(!decodeSave(code.slice(0,24)+(code[24]==='Y'?'N':'Y')+code.slice(25)),'broken transfer')}
console.log('700 roundtrips passed')

assert(!fail.length,'blocked routes');
save();let old=localStorage[key+slot];
for(let q of lessons){
 title();lessonPage(q);btn('Start activity');if(q[0]==='race'){tick(3);use();tick(950)}else if(q[0]==='listening'){
 for(let b of ['Shivering in the cold','Birds returning','A summer storm','A harvest dance'])btn(b)
 }else if(q[0]==='strings'){
 guideHall();tick(180);use();for(let k of ['G','D','A','E'])btn(k)
 }else roomsTest();
 btn('Play again');title();assert(old===localStorage[key+slot],'overwrote real save');console.log(q[0],'ok')
}

`,env);
