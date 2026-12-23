'use strict';
// Hand-drawn game map. Coordinates in fleet.js refer to the central 1000 × 760.
const Atlas=(()=>{
const shore='M -62 -246 C -6 -42 44 4 48 124 S 48 327 126 420 S 235 585 403 638 Q 473 660 525 674 Q 599 695 662 766 T 1056 1030';
const valley='M 665 -246 Q 565 -113 532 16 C 491 153 583 232 548 333 S 509 448 527 545 Q 543 625 525 676';
const local=[
 [[81,-90],[159,8],[169,127],[232,140],[272,85],[335,70],[375,-75]],
 [[92,65],[169,127],[240,45],[310,16],[320,-60]],[[126,205],[206,227],[279,196],[265,115],[335,70],[427,18],[518,-165]],
 [[155,281],[213,257],[251,286],[285,318],[347,365],[372,273],[385,224],[392,120],[385,58],[427,18],[450,99],[395,119],[320,156],[265,115]],
 [[490,165],[433,158],[385,224]],[[440,87],[471,32]],[[441,242],[465,324],[387,316],[321,262]],
 [[285,318],[305,458],[325,546],[309,555]],[[217,432],[264,390],[347,365],[421,349],[465,324],[485,405],[401,425]],
 [[189,352],[217,432],[282,504],[334,564],[376,570],[451,580],[485,570],[485,523],[473,470],[411,482],[320,500]],
 [[400,425],[409,486],[411,534],[416,574]],[[363,449],[378,570]],[[333,385],[358,396],[401,425],[466,435],[477,462]],
 [[621,506],[612,549],[669,619],[639,659],[610,612],[582,546],[621,452],[669,479],[701,530],[753,493],[810,433],[886,450],[934,411],[989,428],[1087,372]],
 [[621,452],[702,421],[755,493],[813,558],[866,527],[897,470],[951,512],[1089,448]],
 [[745,590],[813,558],[819,636],[879,667],[937,624],[923,580],[1004,520],[1199,620]],
 [[909,695],[868,613],[925,580],[867,526],[886,450]],[[772,606],[743,674],[676,714],[640,659],[687,563],[758,500]],
 [[918,816],[770,748],[697,632],[746,589],[795,694],[907,695],[999,654],[1206,688]],
 [[759,748],[799,704],[896,807],[940,869]],[[826,641],[785,745]],
 [[810,433],[865,358],[777,393],[728,331],[655,286],[597,282],[585,334],[626,351],[728,331],[789,278],[744,209]],
 [[701,420],[658,397],[742,367],[728,331]],[[865,358],[939,313],[1008,345],[1188,296]],
 [[656,286],[644,214],[581,150],[584,67],[508,40],[338,70]],
 [[725,247],[644,214],[690,133],[754,169],[809,107],[774,44],[833,-38]],
 [[625,177],[641,94],[710,66],[690,133],[609,80],[585,-104]],
 [[729,248],[823,225],[880,186],[918,214],[938,314]],[[788,281],[843,318],[893,263],[961,236],[1013,175]],
 [[823,224],[813,108],[884,69],[952,116],[881,188],[994,137],[1099,183]],[[610,-96],[661,2],[772,41],[854,8],[1001,38],[1187,-30]],
 [[-183,336],[-70,392],[2,464],[34,559],[118,629],[196,713],[316,698],[386,755],[480,790],[507,918]],
 [[-22,595],[135,530],[213,635],[129,710],[11,719],[-85,819]],[[1,464],[80,474],[134,531],[117,630],[131,710],[178,835]],
 [[-91,538],[36,559],[95,557],[210,637],[252,665],[301,689],[367,719],[232,808]]
];
const major=[
 [[-35,-175],[70,-26],[92,65],[96,167],[126,205],[155,281],[184,348],[217,432],[282,504],[325,546],[411,534],[485,523],[621,506],[688,563],[745,590],[819,636],[879,666],[925,721],[1120,801]],
 [[-48,916],[11,717],[118,629],[211,634],[325,546]],
 [[452,-152],[424,-20],[450,99],[472,190],[441,242],[467,324],[471,410],[485,523]],
 [[621,506],[621,452],[659,397],[626,351],[655,286],[620,176],[592,63],[640,-70],[784,-196]],
 [[754,169],[864,117],[953,116],[1020,77],[1232,108]],
 [[621,506],[666,479],[699,420],[777,393],[810,433],[875,405],[952,368],[1024,372],[1140,457]]
];
const pts=p=>p.map(q=>q.join(' ')).join(' L ');
const d=p=>'M '+pts(p);
const strokes=[...local,...fleet.flatMap(b=>fleet.schools.map(s=>fleet.route(b,s.id).path))].map(d),avenues=major.map(d);
// Sample each illustrated road segment for the four route dots.
function position(p,f){
 let lengths=p.slice(1).map(([x,y],i)=>Math.hypot(x-p[i][0],y-p[i][1])),m=f*lengths.reduce((a,b)=>a+b);
 for(let i=0;i<lengths.length;i++){
  let l=lengths[i];if(m<=l)return p[i].map((c,j)=>c+(p[i+1][j]-c)*m/l);m-=l
 }
 return p.at(-1);
}
function path(b){
 const copy=d(b.path);
 return '<path class="outline" d="'+copy+'"/><path class="trail" d="'+copy+'"/><path class="motion" d="'+copy+'"/>'+b.marks.map((f,i)=>{
  const [x,y]=position(b.path,f);return '<circle cx="'+x+'" cy="'+y+'" r="10" /><text x="'+x+'" y="'+(y+5)+'">'+(i+1)+'</text>'
 }).join('')+'<circle cx="'+b.campus.gate[0]+'" cy="'+b.campus.gate[1]+'" r="10" class="finish"/>'
}
function paint(cv){
 let seed=375410;
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const pick=a=>a[Math.floor(rand()*a.length)];
 const ratio=Math.min(2,Math.max(1.45,(window.innerWidth*devicePixelRatio/1300)||1.7));
 cv.width=Math.round(1500*ratio);cv.height=Math.round(1220*ratio);
 const c=cv.getContext('2d',{alpha:false});
 c.scale(cv.width/1500,cv.height/1220);c.translate(250,230);c.lineJoin='round';c.lineCap='round';
 function rect(col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function dot(col,x,y,w,h=w){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()}
 function draw(col,s){c.fillStyle=col;c.fill(new Path2D(s))}
 function stroke(col,w,s){c.strokeStyle=col;c.lineWidth=w;c.stroke(new Path2D(s))}
 function at(x,y,size,fn,a=0){c.save();c.translate(x,y);c.rotate(a);c.scale(size,size);fn();c.restore()}
 const land=c.createLinearGradient(-60,0,850,829);land.addColorStop(0,'#a1bd6c');land.addColorStop(.48,'#c5ce7e');land.addColorStop(1,'#8bb977');
 rect(land,-260,-260,1530,1280);
 // Rolling hills and parcels.
 for(let i=0;i<300;i++){
  const x=rand()*1500-225,y=rand()*1250-220;
  dot(pick(['#59934f22','#ffe46127','#fff0ac19','#519b6933']),x,y,rand()*172+43,rand()*103+34);
 }
 draw('#84b967','M58 -24 Q169 86 277 10 L369 85 319 161 277 196 203 226 133 180Z');
 draw('#87b468','M-220 808L118 626 212 637 288 838 302 1012H-222Z');
 draw('#92b967','M786 232 L872 185 994 141 1160 178 1074 309 938 308 861 383 810 315Z');
 for(let i=0;i<23500;i++){
  const x=rand()*1500-250,y=rand()*1220-230;
  rect(i%4?'#43614a16':'#fffaac3d',x,y,rand()*4+.6,rand()*1.8+.4)
 }
 // Turquoise rivers, shoals and whitewater.
 const water=c.createLinearGradient(24,38,760,660);water.addColorStop(0,'#3a97af');water.addColorStop(.36,'#49b2c3');water.addColorStop(1,'#3299ae');
 for(const [color,extra] of [['#416b62a0',14],['#e5d59f',9],['#a0ddcd',5],[water,0]]){
  stroke(color,94+extra,shore);stroke(color,52+extra,valley);
 }
 const ripples=(s,w)=>{
  stroke('#09689720',w*.69,s);stroke('#0b648618',w*.44,s);
  c.setLineDash([4,13,3,21,9,11]);stroke('#e3ffe663',w-3,s);c.setLineDash([]);stroke(water,w-6,s);
  stroke('#08659523',w*.69,s);stroke('#06648a14',w*.36,s)
 };
 ripples(shore,94);ripples(valley,52);
 // A small, offscreen mask keeps houses and trees clear of the roads and rivers.
 const mask=document.createElement('canvas');mask.width=1500;mask.height=1220;
 const m=mask.getContext('2d',{willReadFrequently:true});m.translate(250,230);m.lineJoin=m.lineCap='round';
 const reserve=(s,w)=>{m.lineWidth=w;m.stroke(new Path2D(s))};
 reserve(valley,58);reserve(shore,99);
 let ink=m.getImageData(0,0,1500,1220).data;
 function taken(x,y){return ink[((Math.round(y)+230)*1500+(Math.round(x)+250))*4+3]!==0}
 for(let i=0;i<7000;i++){
  const x=rand()*1490-240,y=rand()*1180-200;
  if(taken(x,y))dot(i%4?'#d9f8dd67':'#14678350',x,y,rand()*6+1,.4+rand()*.6)
 }
 // Side streets and bridges.
 for(const [col,w] of [['#8a8764aa',10],['#faf3d7',7.4]]){
  for(const s of strokes)stroke(col,w,s)
 }
 for(const [col,w] of [['#84765a99',17],['#fff9e2',13],['#f0d79e',8]]){
  for(const s of avenues)stroke(col,w,s)
 }
 for(const s of strokes)reserve(s,12);for(const s of avenues)reserve(s,21);
 function bridge(x,y,len,angle){
  at(x,y,1,()=>{
   let a=-len/2;
   rect('#2b544e77',a+4,-4,len,21);rect('#6f7369',a,-12,len,22);
   rect('#ebedce',a,-11,len,19);rect('#998775',a,-8,len,13);
   for(let i=a+3;i<-a;i+=11)rect('#ffe9ab',i,-2,6,1.6);
   for(let i=a;i<=-a;i+=len/6){
    rect('#495c60',i-2,-14,4,6);rect('#ddd1b3',i-2,-16,4,3);rect('#5c6867',i-2,6,4,6);rect('#fff9d6',i-2,4,4,3)
   }
  },angle)
 }
 bridge(525,518,81,-.122);bridge(263,593,146,-.657);bridge(528,48,78,.235);
 for(const [x,y,w,h] of [[260,359,34,19],[311,217,82,44],[390,405,45,31],[454,177,35,33],[712,377,46,35],[230,144,47,35],[421,509,51,27],[63,308,40,27]]){
  m.fillRect(x-w,y-h,w*2,h*2);
 }
 ink=m.getImageData(0,0,1500,1220).data;
 function free(x,y,w,h=w){
  for(const a of [-1,0,1])for(const b of [-1,0,1])if(taken(x+w*a,y-h*b))return false;
  return true
 }
 function tree(){
  dot('#253c343b',2,1,8,3.6);
  rect('#694d38',-1,-8,2,9);
  const [dark,mid,light]=pick([['#2e6046','#438559','#82ad4e'],['#2b5846','#4a8d4b','#91b946'],['#3a6d45','#78a349','#adc54c'],['#ac5b2c','#ef9134','#ffc354'],['#b67529','#ecb032','#ffdc58'],['#96452d','#cb5831','#f2873b'],['#6c812d','#a6b838','#dcd05c']]);
  if(rand()<.21){
   draw('#245640','M-8 -3L-4 -10H-6L-3 -15H-4L0 -25 5 -14H3L7 -9H5L9 -3Z');
   draw('#468558','M-8 -4L-4 -10H-6L-3 -15H-4L0 -25 1 -5Z');
   draw('#85aa57','M-4 -14L0 -25 0 -13 -7 -6Z');
  }else{
   dot(dark,0,-8,7.4,6);dot(mid,0,-12,7.4,8);dot(mid,-4,-9,4.2,4);dot(light,-2.2,-14,5.4,5.6);
   dot(light,-5.5,-10,2.5,2.3);dot('#fffaa33b',-3.4,-16,2.6,2);
   dot(dark+'50',4,-10.2,3.4,4.9);
  }
 }
 function cottage(){
  const roof=pick(['#ad5040','#725856','#485c6b','#55636c','#99593b','#43818a','#714e40']);
  const wall=pick(['#ffe4b3','#f7ebc7','#ffe1a4','#b7dacc','#e4a77a','#fff7dd']);
  draw('#27323940','M-10 0L8 -10 18 -5 21 0 0 4Z');
  draw('#ad8363','M2 0V-13L12 -16V-4Z');
  draw(wall,'M-10 0V-9L-4 -17 3 -9V0Z');
  draw(roof,'M-5 -17L5 -21 14 -13 2 -8Z');
  draw('#524344','M-12 -8L-5 -18 4 -9 2 -8 -5 -15 -10 -7Z');
  draw('#593e333c','M2 -8L14 -13 13 -11 2 -6Z');
  rect('#fcf5da',-9,-8,10,1);rect('#695047',-6,-6,3,6);
  for(let x of [-9,-1,5,9])rect('#31556a',x,x>3?-8:-5,1.9,2.9);
  rect('#a1553b',6,-22,2.8,5);rect('#ffe6b5',5.5,-22,3.8,1.1)
 }
 function block(){
  const wall=pick(['#b2593f','#bc7654','#be905f','#d29e69']);
  draw('#3b3b3b55','M-15 0L1 -12 25 -10 28 -2 6 4Z');
  draw('#764f45','M8 0V-17L18 -22V-5Z');rect(wall,-12,-17,21,17);
  draw('#e5c49a','M-14 -17L-5 -23 19 -23 10 -17Z');
  draw('#637276','M-10 -18L-4 -22 15 -22 9 -18Z');
  rect('#ffe0ab',-13,-17,23,1.5);
  for(let j=-10;j<8;j+=4)for(let k of [-14,-8])rect('#34505b',j,k,2.3,3.3);
  rect('#f4cc8e',-12,-5,21,1);rect('#4c4747',-5,-4,5,4)
 }
 const objects=[],built=[];
 for(let y=-192;y<997;y+=8.7)for(let x=-219;x<1240;x+=10){
  const u=x+rand()*8,v=y+rand()*7;
  if(!free(u,v,4.6,4.6))continue;
  const city=u>311&&u<490&&v>389&&v<590;
  const forest=(u<255&&v<310)||(u>820&&v<354)||(u>915&&v>545)||u<50||v<60||v>728;
  const open=free(u,v,25),size=.58+rand()*.40;
  if(!forest&&!open&&rand()<(city?.45:.24)&&free(u,v,9,9)&&built.every(o=>Math.abs(o.x-u)>20||Math.abs(o.y-v)>17)){
   built.push({x:u,y:v});objects.push({x:u,y:v,f:city?block:cottage,size:.71+rand()*.27})
  }else if(rand()<(forest?.61:open?.31:city?.10:.21)){
   objects.push({x:u,y:v,f:tree,size:forest?size*1.34:size})
  }
 }
 objects.sort((a,b)=>a.y-b.y);
 for(let o of objects)at(o.x,o.y,o.size,o.f);
 // Lake Housatonic dam, Osbornedale pond and shore.
 at(67,296,1,()=>{
  rect('#516569',-49,-4,99,9);rect('#f9f2d2',-49,-4,99,3);
  for(let x=-47;x<49;x+=9){
   rect('#d6ceab',x,-5,2,10);
   for(let y=5;y<16;y+=2)dot('#caf7efad',x+rand()*6,y,2.6,1.4)
  }
 },-.28);
 at(230,144,1,()=>{
  dot('#89ae60',3,0,40,27);dot('#b2e6b8',1,0,33,19);dot('#4ea6b6',4,0,31,17);
  dot('#4ea6b6',-17,5,17,11);dot('#a7e4dc',8,1,12,1);
  at(30,-8,1,tree);at(-22,-10,.96,tree);at(15,22,1,tree);at(-13,27,.8,tree)
 });
 // Campus, hospital and school buildings.
 function school(){
  draw('#16333e44','M-43 -1L-22 -25 42 -20 59 -5 16 5Z');
  draw('#7a3c31','M32 0V-17L43 -23V-8Z');rect('#b5583b',-34,-18,67,18);
  draw('#465561','M-36 -18L-27 -25H44L34 -18Z');
  rect('#ffdda6',-35,-18,70,2);rect('#ffdda6',-34,-9,68,1.3);
  for(let x=-31;x<33;x+=5)for(let y of [-14,-6]){rect('#f7c695',x-.5,y-.5,3.85,4.9);rect('#285166',x,y,2.9,3.9)}
  rect('#9a4535',-11,-24,22,24);rect('#ffe0a8',-10,-24,20,23);rect('#8e3828',-8,-22,16,21);
  rect('#213e54',-6,-10,12,9.8);rect('#ffe9bd',-.7,-10,1.4,10);
  draw('#36424f','M-14 -23L0 -34 14 -23Z');draw('#ffdeab','M-9 -25L0 -31 9 -25Z');
  dot('#fff8d8',0,-17,4);stroke('#354554',1.3,'M0 -20V-17L3 -16');
  rect('#e9ebd1',-.7,-47,1.4,15);draw('#c02927','M1 -47L16 -44 1 -39Z');
  rect('#fbeba9',-10,0,20,2.1)
 }
 at(279,212,.97,()=>{
  c.beginPath();c.roundRect(-39,-20,78,40,20);c.fillStyle='#bf6946';c.fill();c.lineWidth=2;c.strokeStyle='#fff1b9';c.stroke();
  c.beginPath();c.roundRect(-34,-15,68,30,15);c.fillStyle='#6b9849';c.fill();c.lineWidth=1;c.stroke();
  for(let i=-19;i<=20;i+=7.5)rect('#f1edaf',i,-12,1,24)
 },-.22);
 at(319,240,1.04,school);at(708,406,.85,school);
 at(260,376,.82,school);
 // Two annexes along the high school track and the preschool entrance.
 for(const [x,y,color] of [[284,235,'#ad4230'],[360,237,'#11799a']]){
  rect('#7a4934',x-15,y-16,30,17);rect('#e9bd84',x-13,y-14,27,14);
  rect(color,x-17,y-17,34,4);
  for(let u=-11;u<=11;u+=6)rect('#314b5c',x+u,y-11,4,7);
  rect(color,x-6,y-7,12,7);rect('#343d4b',x-4,y-5,8,5)
 }
 at(450,190,.95,()=>{
  draw('#667d7d','M21 -26L32 -33V-8L21 0Z');rect('#fdf2d5',-26,-27,47,27);
  draw('#849196','M-26 -27L-15 -34 32 -34 21 -27Z');
  for(let i=-23;i<21;i+=6)for(let j=-24;j<-2;j+=7)rect('#4d7b8b',i,j,3.6,4.2);
  rect('#fffceb',-11,-27,17,27);rect('#cc4431',-4.5,-24,4,12);rect('#cc4431',-8.5,-20,12,4);rect('#324756',-8,-9,11,9)
 });
 at(395,411,1,()=>{
  dot('#8db248',0,0,40,22);stroke('#efdda5',4,'M-33 10L34 -10M-32 -13L30 12');
  at(-30,4,1,tree);at(26,3,.89,tree);at(34,12,.79,tree);
  rect('#836452',-13,-3,26,5);rect('#faf1c6',-13,-4,26,2);
  for(let i=-12;i<=12;i+=6)rect('#fffbdc',i,-16,1.8,13);
  draw('#245353','M-17 -15L0 -29 17 -15Z');draw('#4d8174','M-7 -15L0 -29 7 -15Z');rect('#fdf3ce',-2,-31,4,6)
 });
 at(427,513,1.1,()=>{
  rect('#914737',-22,-25,44,25);
  for(let i=-19;i<22;i+=6)for(let j=-20;j<0;j+=10){rect('#f5d097',i,j,3.9,7.4);rect('#274755',i+.4,j+.5,3,6.4)}
  draw('#2a4d5e','M-25 -23L-16 -31H18L26 -23Z');
  rect('#d8814d',-10,-30,20,30);rect('#fae0a3',-10,-19,20,2);rect('#f9d9a1',-10,-10,20,2);
  for(let i=-6;i<=6;i+=6)for(let j=-27;j<0;j+=10){rect('#354753',i-1.6,j,3.5,7);dot('#354753',i,j,1.7)}
  draw('#30414b','M-13 -30L0 -41 13 -30Z');draw('#fde3ad','M-9 -31L0 -38 9 -31Z');
  rect('#ffe3ad',-2,-47,4,8);draw('#284757','M-4 -46L0 -54 4 -46Z')
 });
}
return {paint,position,path};
})();
