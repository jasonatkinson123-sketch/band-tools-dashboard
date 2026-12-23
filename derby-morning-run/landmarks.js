'use strict';
// Illustrated route collections. Keys persist independently of the school,
// so a student can switch destinations without losing a place they visited.
// References for place names and visual details (not fetched by the game):
// derbyct.gov/fire-department, /sterling-house-opera and /maps, derbypride.org district athletics,
// derbypubliclibrary.org, derbynecklibrary.org, ctparks.com, ctvisit.com,
// woodbridgelandtrust.org/town-line-farm and the businesses' own directories.
const DerbyPlaces=(()=>{
 const rows=[
  ['club','Lafayette Athletic Club','Hawkins Street','Find the letters AC on this neighborhood clubhouse.','Busca las letras AC en este club del barrio.'],
  ['wings','Dew Drop Inn','North Avenue','A local spot for wings. Look for the sign over the brick storefront.','Un lugar de alitas. Busca el letrero sobre la fachada de ladrillo.'],
  ['storm','Storm Engine Co. 2','Olivia Street','Can you see the fire engine behind the open bay door?','¿Ves el camión de bomberos en la cochera abierta?'],
  ['field','DeFilippo Field','Chatfield Street','Derby High plays football here. Look for the yellow goalposts.','Aquí juega al fútbol americano Derby High. Busca los postes amarillos.'],

  ['bank','Twisted Vine','Main Street','This restaurant was once the Birmingham National Bank. Look for its stone arches.','Este restaurante antes era el Birmingham National Bank. Busca los arcos de piedra.'],
  ['opera','Sterling Opera House','Elizabeth Street','Bandleader John Philip Sousa played here. Can you spot the little tower?','El director de banda John Philip Sousa actuó aquí. ¿Ves la torrecita?'],
  ['green','Derby Green','Fifth Street & Minerva Street','Look for the gazebo among the trees in the center of town.','Busca el quiosco entre los árboles de la plaza del centro.'],
  ['library','Derby Public Library','Elizabeth Street','Also called the Harcourt Wood Memorial Library. Can you see the white columns?','También se llama Harcourt Wood Memorial Library. ¿Ves las columnas blancas?'],

  ['farm','Townline Farm','Baldwin Road · Woodbridge','The farm at the edge of Derby is protected so the land can stay farmland.','Esta granja cerca del límite de Derby está protegida para conservar las tierras de cultivo.'],
  ['diner','Valley Diner','New Haven Avenue','A diner here has served the Valley since 1978. Look for its big roadside sign.','Este restaurante sirve al valle desde 1978. Busca el letrero junto a la calle.'],
  ['hose','Hotchkiss Hose Co. 1','David Humphreys Road','Look for the number 1 at this fire station near Bradley School.','Busca el número 1 en esta estación de bomberos cerca de Bradley School.'],
  ['amendola','Amendola Sports Complex','David Humphreys Road','These fields host softball, baseball and soccer. Can you find the net?','Aquí se juega sóftbol, béisbol y fútbol. ¿Encuentras la portería?'],

  ['bigy','Big Y','New Haven Avenue','Watch for the row of shopping carts near the supermarket doors.','Busca los carritos de compras junto a la entrada del supermercado.'],
  ['exxon','Exxon','New Haven Avenue','Look for the red stripe on the canopy above the gas pumps.','Busca la franja roja del techo sobre los surtidores de gasolina.'],
  ['pizza','Bartone’s Apizza','Main Street','Can you find the pizza in the shop window?','¿Encuentras la pizza en la ventana?'],
  ['trail','Derby Greenway','Downtown Derby','Look for the trail and the bike near the rivers.','Busca el sendero y la bicicleta cerca de los ríos.'],

  ['hospital','Griffin Hospital','Division Street','Can you spot the glass entrance and the ambulance?','¿Ves la entrada de vidrio y la ambulancia?'],
  ['osborne','Osborne Homestead Museum','Hawthorne Avenue','Frances Osborne Kellogg lived here. Look for her garden.','Aquí vivió Frances Osborne Kellogg. Busca su jardín.'],
  ['grove','Coon Hollow Picnic Grove','Nutmeg Avenue','Count the tables under the picnic pavilion in this picture.','Cuenta las mesas bajo el techo del pabellón en esta imagen.'],
  ['payden','Payden Park','Chatfield Street','Look for the red infield at Derby’s baseball park.','Busca el cuadro rojo en el campo de béisbol de Derby.'],

  ['witek','Witek Memorial Park','Sentinel Hill Road','The park used to supply water to Derby. Today it has two ponds.','El parque antes abastecía de agua a Derby. Hoy tiene dos estanques.'],
  ['commons','Founders Commons','Academy Hill Road & Clark Avenue','This little green marks one of the earliest settlements in Derby.','Esta plaza recuerda uno de los primeros asentamientos de Derby.'],
  ['church','St. Michael’s Church','Derby Avenue','Look for the tall brick church on the east side of the river.','Busca la alta iglesia de ladrillo al este del río.'],
  ['hook','Paugassett Hook & Ladder Co. 4','Derby Avenue','Look for the ladder on the fire truck. What number is on the building?','Busca la escalera del camión. ¿Qué número tiene la estación?'],

  ['neck','Derby Neck Library','Hawthorne Avenue','This is one of two libraries in the game. Bus 52 passes the other one.','Es una de las dos bibliotecas del juego. El bus 52 pasa por la otra.'],
  ['rose','Roseland Apizza','Hawthorne Avenue','Roseland has made pizza since 1935. Look for its green sign.','Roseland prepara pizza desde 1935. Busca su letrero verde.'],
  ['mobil','Mobil','Roosevelt Drive','Can you spot the blue canopy by the river?','¿Ves el techo azul junto al río?'],
  ['pond','Osbornedale State Park','Pickett’s Pond','People come here to fish. Look for the fishing pole by the pond.','Aquí se viene a pescar. Busca la caña de pescar junto al estanque.']
 ];
 const all=rows.map(([id,name,street,en,es],i)=>({id,name,street,tip:[en,es],bus:51+Math.floor(i/4),idx:i%4}));
 // Short names that can be read at a glance on the map's route list.
 const short={club:'Lafayette AC',storm:'Storm Engine 2',opera:'Opera House',library:'Public Library',hose:'Hotchkiss Hose',amendola:'Amendola',trail:'Greenway',hospital:'Griffin Hospital',osborne:'Osborne House',grove:'Picnic Grove',witek:'Witek Park',commons:'Founders',church:'St. Michael’s',hook:'Paugassett 4',neck:'Derby Neck',rose:'Roseland',pond:'Osbornedale'};
 for(const p of all)p.label=short[p.id]||p.name;
 const byBus=Object.fromEntries(Array.from({length:7},(_,i)=>[51+i,all.slice(i*4,i*4+4)]));
 const of=n=>byBus[n];
 const visited=new Set();
 const stampKey=id=>'landmark.'+id;
 function init(){for(const p of all)if(read(stampKey(p.id),0))visited.add(p.id)}
 const visit=p=>{if(visited.has(p.id))return;visited.add(p.id);write(stampKey(p.id),1)};
 const count=n=>of(n).filter(p=>visited.has(p.id)).length;
 const cache=new Map();
 const outdoor=new Set(['field','green','farm','grove','commons','pond','witek','trail','payden','amendola']);
 function art(p){
  if(!cache.has(p.id)){
   const cv=document.createElement('canvas');cv.width=960;cv.height=540;
   const c=cv.getContext('2d');c.scale(1.5,1.5);paint(c,p);
   if(cache.size>=9)cache.delete(cache.keys().next().value);
   cache.set(p.id,cv)
  }
  return cache.get(p.id)
 }
 function paint(c,p){
  const id=p.id,cream='#fff3d4',shade='#263843',roof='#303c44',glass='#214455',gold='#ffca56',red='#ad342c',stone='#d6b18b';
  c.lineJoin='round';c.lineCap='round';
  let seed=p.bus*330+p.idx;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function r(x,y,w,h,color,q=0){c.fillStyle=color;if(q){c.beginPath();c.roundRect(x,y,w,h,q);c.fill()}else c.fillRect(x,y,w,h)}
  function e(x,y,w,h,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()}
  function path(v){c.beginPath();c.moveTo(v[0],v[1]);for(let n=2;n<v.length;n+=2)c.lineTo(v[n],v[n+1])}
  function f(color,...v){path(v);c.fillStyle=color;c.fill()}
  function l(color,w,...v){path(v);c.lineWidth=w;c.strokeStyle=color;c.stroke()}
  function ring(x,y,q,color,w){c.beginPath();c.arc(x,y,q,0,Math.PI*2);c.lineWidth=w;c.strokeStyle=color;c.stroke()}
  function text(t,x,y,size,max,col=cream,font='Oswald'){
   c.font='700 '+size+'px '+font+',sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(t,x,y,max)
  }
  function at(x,y,s,fn){c.save();c.translate(x,y);c.scale(s,s);fn();c.restore()}
  function band(x,y,w,h,base,edge=cream){r(x+3,y+5,w,h,'#101e2c46',3);r(x,y,w,h,base,3);r(x+2,y+1,w-4,2,edge)}
  function sign(t,x,y,w,h,color,ink=cream,size=.68){band(x,y,w,h,color,ink);text(t,x+w/2,y+h*.5,h*size,w-15,ink)}
  function brick(x,y,w,h,color='#b25840'){
   r(x,y,w,h,color);
   for(let j=y+4;j<y+h-1;j+=7){
    r(x,j,w,1,'#ffdfa82b');
    for(let i=x+3+((j-y)%2)*8;i<x+w-14;i+=16){
     r(i,j-4,1,4,'#632e2530');
     if(rand()<.24)r(i+1,j-5,12,4,'#51292020')
    }
   }
   r(x,y,w,7,'#241b2840');r(x+w-6,y,6,h,'#131c2233')
  }
  function siding(x,y,w,h,tone){r(x,y,w,h,tone);for(let i=y;i<y+h-1;i+=6)r(x,i,w,1.2,'#243a4838');r(x,y,w,6,'#17263940')}
  function pane(x,y,w,h,frame=cream,mull=true){
   r(x-3,y-3,w+6,h+6,frame);r(x,y,w,h,glass);r(x+2,y+3,w-4,h*.57,'#587786');
   f('#e8fbff47',x+2,y+h*.74,x+2,y+h*.47,x+w*.43,y+3,x+w*.8,y+3);
   if(mull){r(x+w/2-1,y,2,h,frame);r(x,y+h*.42,w,2,frame)}
   r(x-5,y+h+1,w+10,4,frame);r(x-5,y+h+5,w+10,3,'#0b1b293d')
  }
  function arch(x,y,w,h,col=cream){
   const a=w/2; e(x+a,y+a,a+5,a+5,col);r(x-5,y+a,w+10,h-a,col);
   e(x+a,y+a,a,a,glass);r(x,y+a,w,h-a,glass);
   for(let i=1;i<6;i++)l(col,2,x+a,y+a,x+a+a*Math.cos(Math.PI*i/6),y+a-a*Math.sin(Math.PI*i/6));
   r(x,y+a-1,w,3,col);r(x+a-2,y+a,4,h-a,col);r(x-8,y+h,w+16,5,col)
  }
  function door(x,y,w,h,tone=cream){
   r(x-w/2-4,y-4,w+8,h+4,tone);r(x-w/2,y,w,h,shade);
   for(let j=0;j<2;j++){
    const u=x-w/2+j*w/2;r(u+3,y+4,w/2-6,h*.62,'#497384');r(u+3,y+h*.73,w/2-6,h*.21,'#314250');
    r(x+(-1+j*2)*4-1,y+h*.47,2.5,h*.19,gold)
   }
   r(x-1.4,y,2.8,h,tone);r(x-w*.66,y+h-1,w*1.32,5,stone)
  }
  function hip(x,y,w,h,col=roof){f(col,x-8,y,x+w*.2,y-h,x+w*.78,y-h,x+w+8,y);r(x-8,y,w+16,5,cream);r(x,y+5,w,5,'#0d263843')}
  function pediment(x,y,w,h,col=cream){
   f(roof,x-w/2-5,y+1,x,y-h-7,x+w/2+5,y+1);
   f(col,x-w/2,y,x,y-h,x+w/2,y);f('#8a6857',x-w*.33,y-6,x,y-h*.74,x+w*.33,y-6);r(x-w*.51,y,w*1.02,6,col)
  }
  function shrub(x,y,s,bloom=false){
   e(x,y,s*1.1,s*.21,'#1825346b');e(x,y-s*.44,s,s*.56,'#1f493b');e(x-s*.14,y-s*.7,s*.77,s*.48,'#567631');
   e(x-s*.34,y-s*.86,s*.51,s*.27,'#82963a');
   if(bloom)for(let i=0;i<18;i++)e(x+(rand()-.5)*1.55*s,y-s*(.37+rand()*.58),2.5,2.5,i%2?'#ff8d4f':'#fee385')
  }
  function flag(x,y,ht=204){
   r(x,y-ht,4,ht,cream);e(x+2,y-ht,4,4,gold);
   for(let i=0;i<13;i++)r(x+3,y-ht+4+3*i,68,3,i%2?'#fcf3da':'#b43e3a');
   r(x+3,y-ht+4,29,21,'#263f69');
   for(let i=0;i<4;i++)for(let j=0;j<3;j++)e(x+8+i*6,y-ht+8+j*6,1,1,cream)
  }
  function billboard(t,w=300,col='#174e46'){
   const x=320-w/2;r(x+16,264,12,74,'#593a30');r(x+w-26,264,12,74,'#593a30');
   sign(t,x,255,w,53,col);r(x+2,304,w-4,2,'#ffd18b')
  }
  function bench(x,y,s){at(x,y,s,()=>{
   for(let a of [0,68])r(a,0,6,41,'#28363a');
   for(let i=0;i<3;i++)r(-7,i*8,89,6,'#9a5033');r(-10,24,96,6,'#67372a')
  })}
  function tree(x,y,s,mode=0){
   at(x,y,s,()=>{
    r(-5,-98,10,98,'#54392d');l('#54392d',5,0,-19,-19,-56,0,-39,17,-67);
    const palette=[['#913d27','#d65329','#f2902f','#fec049'],['#914330','#b96a21','#e39f27','#ffdb60'],['#355644','#4a703e','#7d973d','#b3ae48']][mode];
    for(let i=0;i<35;i++){
     let a=i*2.39,b=rand()**.5,dx=Math.cos(a)*35*b,dy=Math.sin(a)*49*b;
     e(dx,-95+dy,16+rand()*9,19+rand()*9,palette[Math.max(0,Math.min(3,Math.floor(1.8-dy*.03-dx*.02+rand()-.5)))])
    }
   })
  }
  // The shadow and surface detail belong to the illustration, while the lot
  // and adjoining walls are projected independently by the road renderer.
  e(318,323,302,20,'#10202947');
  if(!outdoor.has(id))f('#776857',22,322,62,308,560,308,623,328,561,336,83,336);
  function firehouse(num,name){
   const old=num===2,hook=num===4;
   brick(70,old?72:129,500,247-(old?0:57),hook?'#9b4738':'#b05b42');
   if(old){
    for(let i=0;i<7;i++)pane(97+68*i,89,39,51);
    r(60,54,520,9,'#62392c');r(66,63,508,11,stone);
    for(let i=0;i<26;i++)r(76+i*19,72,9,6,cream)
   }else{
    hip(68,129,504,52,hook?'#30525b':'#6b3432');
    if(hook)pediment(320,127,224,74)
   }
   sign(name,90,152,460,48,old?'#4c3030':'#782527',cream,.66);
   for(let b=0;b<3;b++){
    const x=90+156*b;r(x-4,207,142,112,cream);r(x,211,134,108,'#202b34');
    if(b===1){
     r(x+12,239,110,77,'#bd2d21',6);r(x+17,228,100,17,'#ffefd1',4);r(x+19,244,96,29,glass);r(x+65,244,4,29,cream);
     for(let j of [0,1]){r(x+17+73*j,223,22,7,'#eb3421');r(x+18+76*j,286,14,11,'#fff1a5')}
     r(x+38,279,58,23,'#d8d6c6');for(let i=0;i<4;i++)r(x+42,282+i*5,50,2,'#2f414d');
     r(x+7,304,120,11,'#d5d5bd');r(x+49,307,34,6,shade);
     if(hook){r(x+37,214,61,13,stone);for(let i=0;i<5;i++)r(x+42+i*10,216,7,8,shade)}
    }else{
     r(x+1,211,132,107,hook?'#e6d8be':'#9f2d25');
     for(let n=0;n<7;n++)r(x+1,212+15*n,132,2,'#3b2e3447');
     for(let n=0;n<4;n++)r(x+6+n*31,250,27,18,'#254354',3)
    }
   }
   e(320,103,34,34,cream);e(320,103,30,30,red);text(String(num),320,102,45,40)
  }
  function fuel(mobil){
   const trim=mobil?'#1652ac':'#d03029',name=mobil?'Mobil':'Exxon';
   r(135,181,417,132,'#c49667');r(128,163,431,24,cream);
   for(let i=0;i<6;i++)pane(150+i*63,204,53,82,'#e9d8bb',false);
   door(340,211,59,102);
   for(let x of [178,467])r(x,117,20,205,'#d8dae0');
   for(let x of [128,392]){
    r(x,297,144,26,'#aaa99e',7);
    r(x+35,193,74,111,'#f2ead6',6);r(x+36,200,72,54,trim);
    r(x+44,207,56,36,'#252d3b');r(x+51,214,42,13,'#bddaca');r(x+47,262,51,30,trim);
    for(let s of [-1,1]){
     const tx=x+72+s*38;l('#142a3b',6,tx,211,tx+s*10,212,tx+s*21,278,tx+s*11,289,tx+s*6,240);
     r(tx-4,211,7,27,shade)
    }
   }
   f('#323c51',49,140,134,180,546,180,602,140);
   band(45,68,554,78,'#fcf7e8');r(45,130,554,17,trim);
   text(name,321,100,56,227,trim,'DM');
   r(47,220,13,101,shade);sign('FUEL',4,181,106,51,trim)
  }
  function sports(type){
   const soccer=type==='amendola',ball=type==='payden';
   f('#426e4a',0,316,65,201,580,201,636,322);
   for(let i=0;i<6;i++)f(i%2?'#6c9c50':'#498452',45+i*91,205,135+i*91,205,98+i*109,313,-10+i*109,313);
   for(let x of [63,562]){
    r(x,70,6,161,shade);r(x-33,48,73,32,'#263245');
    for(let i=0;i<5;i++)for(let j=0;j<2;j++)e(x-26+i*14,57+14*j,5.7,5.7,'#ffe5a4')
   }
   if(ball){
    f('#bd503a',71,265,310,212,566,265,317,319);f('#44714e',168,265,310,232,468,265,314,297);
    l(cream,3,14,237,317,313,608,237);e(317,261,26,8,'#bd503a');
    for(let x of [160,465])r(x,267,14,6,cream);
    r(42,178,170,36,shade);r(33,166,191,14,'#bd4632')
   }else if(soccer){
    e(323,262,59,19,cream);e(323,262,55,17,'#56904f');
    for(let i=0;i<16;i++)r(216+i*14,140,1.4,93,'#f7f5d4ad');
    for(let i=0;i<8;i++)r(216,143+i*12,212,1.4,'#f7f5d4ad');
    l('#fff7da',7,213,236,213,137,431,137,431,235)
   }else{
    for(let i=0;i<12;i++)r(42+47*i,204,2,107,cream);
    for(let x of [151,459])l('#ffca26',7,x-39,107,x-39,178,x+39,178,x+39,107,x+39,178,x,178,x,233);
    text('D',320,265,66,93,'#be3229')
   }
   const col=soccer?'#1c514c':'#8d2424';
   r(261,104,13,100,shade);r(380,104,13,100,shade);
   sign(ball?'PAYDEN PARK':soccer?'AMENDOLA SPORTS COMPLEX':'DEFILIPPO FIELD',117,45,404,60,col);
   if(!soccer){r(245,103,150,66,'#162c31');text('DERBY    GUEST',320,118,15,131);text('07       00',320,145,30,132,gold)}
   for(let x=22;x<626;x+=19)r(x,290,1,32,'#29393799');
   r(15,288,610,4,shade);r(15,318,610,3,shade)
  }
  function downtown(){
   if(id==='opera'){
    // Brick wings, projecting central pediment, arched windows and roof lantern.
    brick(102,122,436,199);hip(102,122,436,49);
    r(154,44,25,58,'#914a39');r(149,40,35,7,'#522e28');
    r(445,44,25,58,'#914a39');r(440,40,35,7,'#522e28');
    for(let x of [119,174,430,487])for(let y of [144,231])arch(x,y,35,64,'#e5b87c');
    for(let y of [129,217,303])r(95,y,450,6,stone);
    brick(220,117,200,207,'#bd6043');
    r(288,47,64,56,cream);for(let n=0;n<4;n++)r(295+n*14,50,9,23,'#46515b');
    r(279,40,82,8,stone);f('#354d50',274,40,298,21,319,11,343,20,366,40);
    e(319,10,5,6,gold);pediment(320,114,222,51,'#e5c494');
    for(let n=0;n<3;n++){arch(243+n*57,137,39,64,'#ffe4ab');door(263+n*57,252,43,69,stone)}
    sign('STERLING OPERA HOUSE',199,207,242,40,'#f1d9ae','#633729',.67);
    for(let x of [226,289,345,402]){r(x,247,12,74,'#f6dcb0');r(x-3,249,18,7,cream)}
    for(let j=0;j<3;j++)r(207-5*j,320+j*5,226+10*j,5,j%2?'#766255':'#ceb594');
    for(let x of [90,546])shrub(x,324,35,true)
   }else if(id==='bank'){
    brick(91,78,458,243,'#964931');band(80,58,480,23,'#623b2a');r(80,76,480,5,stone);
    for(let i=0;i<16;i++)r(100+i*28,80,9,10,'#e3ac73');
    for(let x of [115,183,370,438,492])arch(x,106,42,72,'#dea070');
    for(let x of [114,384,456])arch(x,219,59,94,stone);
    brick(242,73,124,249,'#ad6243');pediment(304,76,145,44,stone);arch(259,88,90,91,stone);
    r(85,188,470,15,'#72432e');r(84,185,472,5,stone);
    door(303,231,73,91,'#e4ba87');
    for(let x of [236,355]){r(x,217,18,105,stone);r(x-3,211,24,10,cream);r(x-4,306,27,14,cream)}
    sign('TWISTED VINE',167,182,270,45,'#2a2c32','#ffdc95',.67);
    shrub(197,325,31);shrub(413,325,26)
   }else if(id==='church'){
    brick(134,157,361,166,'#a5553b');f(roof,125,159,321,52,503,159);f('#ab513b',150,156,321,66,478,156);
    brick(209,104,92,218,'#a14e38');
    for(let x of [211,296])r(x,104,7,215,'#d3996b');
    f('#384747',198,105,255,28,312,105);l('#d9c28a',4,255,11,255,39,255,22,244,22,267,22);
    for(let x of [224,261])arch(x,121,26,54,'#ebc49d');
    e(393,163,34,34,stone);e(393,163,26,26,glass);
    for(let n=0;n<4;n++){const a=n*Math.PI/4;l(cream,2,393-25*Math.sin(a),163-25*Math.cos(a),393+25*Math.sin(a),163+25*Math.cos(a))}
    for(let x of [155,326,420])arch(x,207,40,78,stone);
    arch(224,199,62,111,stone);door(255,237,56,81,'#845232');
    for(let j=0;j<4;j++)r(199-6*j,313+5*j,112+12*j,5,j%2?'#aa9685':'#d6c0a4');
    sign('ST. MICHAEL’S',334,263,196,43,'#3c4b5c');
    shrub(129,318,39,true);shrub(507,325,26,true)
   }else{
    const main=id==='library',os=id==='osborne';
    if(os){
     siding(82,132,476,188,'#fdf2d9');hip(82,132,476,52);
     for(let x of [131,480]){brick(x,56,23,52);r(x-3,51,29,6,'#643b2a')}
     for(let x of [106,187,298,409,486])for(let y of [155,242]){
      if(x===298&&y===242)continue;
      pane(x,y,38,55);for(let a of [-15,42])r(x+a,y,12,56,'#265848')
     }
     pediment(317,238,117,26);door(317,249,56,69);
     for(let x of [269,355])r(x,241,9,78,cream);
     for(let x=86;x<575;x+=32)if(Math.abs(x-317)>51)shrub(x,324+rand()*12,19+rand()*9,true);
     for(let x of [57,574])shrub(x,315,29);
     sign('OSBORNE HOMESTEAD',337,284,251,39,'#214d43')
    }else{
     if(main)brick(72,118,496,204,'#908372');else siding(60,157,520,163,'#ecdcab');
     hip(main?72:60,main?118:157,main?496:520,main?49:69,main?'#334858':'#50604a');
     for(let x of [95,444]){
      if(main)arch(x,156,100,127);
      else {pane(x-12,191,127,96);for(let i=1;i<6;i++)r(x-12+21*i,190,3,96,cream)}
     }
     r(225,131,190,188,main?'#59584e':'#dfcca4');door(320,216,67,101);
     if(main){
      for(let x of [226,263,364,401]){
       r(x,151,13,163,cream);r(x+10,152,4,163,'#d5c5a6');r(x-5,152,23,11,cream);r(x-5,302,23,12,cream)
      }
      arch(293,162,56,46,cream);pediment(320,121,251,70);sign('DERBY PUBLIC LIBRARY',159,116,322,41,'#efe6d2','#273e48',.63)
     }else{
      pediment(320,162,196,59);r(219,168,12,152,cream);r(406,168,12,152,cream);
      sign('DERBY NECK LIBRARY',161,161,318,47,'#3d614f')
     }
     for(let i=0;i<4;i++)r(213-6*i,315+4*i,214+12*i,4,i%2?'#796b59':'#e2cdb4');
     for(let x of [72,139,504,561])shrub(x,324,36,main);flag(37,327,230)
    }
   }
  }
  function stores(){
   if(id==='rose'){
    siding(135,93,370,231,'#e5e4d8');hip(135,93,370,54,roof);
    for(let x of [169,294,418])pane(x,113,47,51);
    for(let x of [164,389])pane(x,238,86,58);
    door(320,234,57,90);
    band(139,172,362,60,'#0c543c');text('ROSELAND APIZZA',320,209,34,337,'#e7ffa0');
    text('R E S T A U R A N T    •    S I N C E   1 9 3 5',320,183,12,300,cream,'DM');
    for(let x of [111,192,435,503])shrub(x,325,31,true)
   }else if(id==='diner'){
    brick(107,180,466,140,'#b77753');hip(107,174,466,72,'#4a4a47');
    r(96,159,489,18,cream);r(96,172,489,7,'#d84531');
    for(let x of [127,386]){pane(x,203,153,74);for(let i=1;i<5;i++)r(x+31*i,202,3,74,cream)}
    door(335,212,78,108);pediment(335,194,147,60);
    sign('VALLEY DINER',192,121,319,56,'#fff4d5','#bd3226',.78);
    r(94,120,14,201,shade);
    band(15,41,182,99,cream,'#e84530');text('Valley',106,69,43,164,red,'DM');text('D I N E R',106,111,30,165,shade);
    shrub(116,316,32);shrub(561,321,38,true)
   }else if(id==='bigy'){
    brick(40,138,562,185,'#bc7e57');r(32,129,578,15,cream);r(31,120,578,11,'#7b252b');
    for(let x of [59,451])pane(x,196,131,92,cream);
    brick(203,79,234,245,'#d2b58c');pediment(320,81,258,42,'#e6ceaa');
    e(320,130,100,53,cream);e(320,130,92,46,'#b32831');text('Big Y',319,126,57,145,cream,'DM');
    door(320,201,174,120);band(203,177,235,29,'#952937');
    for(let i=0;i<6;i++){
     const x=432+14*i;l(shade,4,x-10,271,x,272,x+12,314,x+54,314);
     l('#dbcab1',3,x+7,279,x+58,279,x+51,299,x+14,299);
     for(let u of [15,51])e(x+u,319,5,5,shade)
    }
   }else{
    const inn=id==='wings',club=id==='club',tone=inn?'#344e64':club?'#e6e3d6':'#ad573e';
    brick(97,93,448,231,'#aa5437');
    if(!inn&&!club){
     brick(97,56,448,130,tone);
     for(let i=0;i<6;i++)pane(111+73*i,68,44,44,stone)
    }else siding(97,95,448,97,tone);
    r(85,inn||club?82:44,472,14,shade);
    for(let n=0;n<5;n++)pane(123+n*85,inn||club?112:131,51,inn||club?60:46,cream);
    const ac=club?'#2a544c':inn?'#202731':'#802929';
    sign(club?'LAFAYETTE  AC':inn?'Dew Drop Inn':'BARTONE’S APIZZA',99,184,444,54,ac,inn?'#ffd6ad':cream,.76);
    for(let x of [119,382])pane(x,245,136,64,stone);
    door(321,245,70,77);
    for(let j=0;j<24;j++)r(95+j*18.7,239,18.8,13,j%2?ac:inn?'#89342b':cream,2);
    if(!inn&&!club){
     e(187,280,27,27,'#ec963a');e(187,280,22,22,'#ffcf58');
     for(let i=0;i<5;i++)e(187+14*Math.cos(i*1.26),280+14*Math.sin(i*1.26),4,4,'#bb3422')
    }
    shrub(97,322,25);shrub(545,322,30)
   }
  }
  function outdoors(){
   const grass='#8a9e48';
   e(320,288,301,46,grass);
   for(let j=0;j<8;j++){
    const x=67+j*72+(rand()-.5)*36;
    tree(x,257+rand()*12,.63+rand()*.65,(j+p.idx)%3)
   }
   if(id==='pond'||id==='witek'||id==='trail'){
    const trail=id==='trail';
    e(320,262,293,41,'#d5c280');e(320,260,282,36,'#30899e');e(319,252,264,25,'#4ba9b7');
    for(let j=0;j<65;j++)r(93+rand()*428,242+rand()*34,7+rand()*34,1.6,j%3?'#e2ebd17a':'#28546155');
    if(trail){
     f('#c6a275',0,323,186,260,452,260,640,323);
     for(let x of [22,373]){l('#f8e8c6',11,x,289,x+224,289);for(let i=0;i<5;i++)r(x+51*i,206,9,88,shade);r(x,211,218,9,shade)}
     for(let x of [179,457]){r(x,139,13,155,'#464132');r(x-7,136,27,11,stone)}
     sign('DERBY GREENWAY',153,92,335,56,'#296255');
     e(312,318,111,6,'#54442c61');
     for(let x of [248,377]){
      for(let i=0;i<8;i++){
       const dx=Math.cos(i*Math.PI/8)*33,dy=Math.sin(i*Math.PI/8)*33;
       l('#758493',1.5,x-dx,282-dy,x+dx,282+dy)
      }
      ring(x,282,35,'#1c3341',6);ring(x,282,31,'#f5edda',2)
     }
     l(shade,5,294,239,284,214);r(266,208,34,9,shade,4);
     l(shade,5,349,231,342,205,366,204);
     l('#cb3f28',7,248,282,291,229,312,282,248,282);
     l('#cb3f28',7,291,229,351,227,312,282);l('#cb3f28',7,349,222,377,282);
     e(312,282,10,10,shade);l(shade,4,312,282,321,296,329,296)
    }else if(id==='witek'){
     for(let x of [75,510])tree(x,315,1.58,2);
     bench(407,255,1.25);shrub(100,319,42);billboard('WITEK MEMORIAL PARK',359)
    }else{
     r(352,282,233,12,'#87583b');for(let i=0;i<5;i++)r(374+i*48,285,10,27,'#633d2a');
     l('#42362e',5,411,283,322,134);l(cream,1.5,322,134,246,256);e(246,255,5,5,red);
     tree(84,317,1.62,0);sign('OSBORNEDALE',76,223,274,49,'#244b3a');sign('PICKETT’S POND',111,271,201,34,'#452c2a')
    }
   }else if(id==='grove'||id==='green'){
    const square=id==='green',w=square?271:451,x=320-w/2,post=square?cream:'#7f442e',h=square?142:173;
    f('#d8c49b',255,296,369,296,446,331,181,331);
    for(let x of [67,557])tree(x,321,1.54,x===67?1:0);
    r(x,297,w,13,'#664333');r(x+7,h,w-14,138,'#282f2c68');
    for(let i=0;i<4;i++){
     const X=x+(w-13)*i/3;r(X,h,13,297-h,post);
     l(post,7,X+6,h+50,X+(i===3?-28:35),h+7)
    }
    if(square){
     f('#30585a',x-25,h,320,61,x+w+25,h);f('#49756d',x-25,h,320,61,269,h);
     r(295,42,50,46,cream);for(let i=0;i<4;i++)r(301+10*i,52,6,25,shade);
     f('#35474d',282,44,320,19,359,44);l('#835033',3,320,25,320,7);
     for(let i=0;i<22;i++)if(i<8||i>13)r(x+10+i*12,253,5,43,cream);
     for(let a of [x,x+w-93])r(a,249,94,7,cream);
     bench(57,281,1.14);bench(487,281,1.14);billboard('DERBY GREEN',215)
    }else{
     hip(x-10,h,w+20,90,'#8a4235');
     for(let j=0;j<3;j++){
      const a=x+23+j*147;
      r(a,238,116,10,'#dfae72');r(a-4,262,123,8,'#bc874d');
      l('#74432e',7,a+18,296,a+49,248,a+80,296)
     }
     sign('COON HOLLOW',190,131,260,52,'#354f3b')
    }
   }else if(id==='commons'){
    e(321,296,221,31,'#c9b27b');e(321,289,188,25,'#729041');flag(357,293,255);bench(418,244,1.36);
    r(202,145,16,175,'#4b342b');band(104,122,213,146,'#243d53','#d9b67b');
    f('#2a4353',92,126,210,79,329,126);text('DERBY',210,127,28,141,'#ffd485');text('FOUNDERS COMMONS',210,168,22,193);
    for(let n=0;n<6;n++)r(129,195+n*9,n%2?147:163,3,'#c3b994');
    for(let x of [100,293,423,533])shrub(x,319,36,true)
   }else{
    f('#e6b551',40,298,153,251,507,250,617,306);r(380,110,88,167,'#cdc4a6');e(424,110,44,29,shade);
    for(let j=0;j<8;j++)r(380,121+j*19,88,2,'#8b907e');
    siding(102,166,279,122,'#a73d2a');f('#8f3424',101,167,135,101,244,62,350,102,381,167);
    l(roof,13,94,169,131,97,244,55,353,97,390,169);
    pane(221,105,43,39);
    r(173,177,134,111,cream);r(179,182,122,106,'#8f3c30');
    l(cream,5,180,182,300,288,300,182,180,288);r(237,182,5,102,cream);
    for(let x=19;x<615;x+=54)r(x,257,8,61,cream);r(21,272,597,6,cream);r(21,294,597,6,cream);
    sign('TOWNLINE FARM',359,211,254,52,'#38604b')
   }
  }
  function hospital(){
   brick(68,76,504,228,'#ba7458');r(61,63,518,15,cream);
   for(let y of [98,164,234])for(let x of [89,410])pane(x,y,144,39,'#ddd8cc');
   for(let x of [87,408])for(let i=0;i<5;i++)r(x+i*35,93,4,185,stone);
   r(249,54,142,265,'#39647c');
   for(let x=249;x<396;x+=23)r(x,51,4,259,'#bcd4dc');
   for(let y=51;y<302;y+=28)r(249,y,141,4,'#cedbdc');
   sign('GRIFFIN HOSPITAL',124,168,392,53,'#244655');
   r(134,222,373,14,cream);r(162,235,10,87,stone);r(481,235,10,87,stone);
   door(321,246,83,76);
   r(42,232,111,88,'#f1f0e3',4);f(cream,152,257,198,257,220,290,220,320,150,320);
   f(glass,158,262,191,262,207,288,158,288);
   r(42,291,178,8,'#c9322e');for(let x of [77,182]){e(x,317,15,15,shade);e(x,317,7,7,stone)}
   text('✚',93,264,39,47,red,'sans-serif');r(59,224,70,9,red);
   shrub(554,319,37)
  }
  if(['field','amendola','payden'].includes(id))sports(id);
  else if(outdoor.has(id))outdoors();
  else if(id==='exxon'||id==='mobil')fuel(id==='mobil');
  else if(id==='storm')firehouse(2,'STORM ENGINE CO. 2');
  else if(id==='hose')firehouse(1,'HOTCHKISS HOSE CO. 1');
  else if(id==='hook')firehouse(4,'PAUGASSETT HOOK & LADDER');
  else if(id==='hospital')hospital();
  else if(['library','neck','osborne','bank','opera','church'].includes(id))downtown();
  else stores()
 }
 return {all,of,init,visit,count,visited,art,isPark:p=>outdoor.has(p.id),clearArt:()=>cache.clear()}
})();
if(typeof module!=='undefined')module.exports=DerbyPlaces;
