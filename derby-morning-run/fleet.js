'use strict';
// Actual Derby general education bus numbers. The colored paths and named stops
// are designed for this game. These points are illustration coordinates only.
const fleet=(()=>{
 const school=[323,259],join=[347,365],bend=[387,316],green=[401,425],main=[411,534],fork=[621,506],bridge=[485,523],park=[285,318];
 const final=[join,bend,[372,273],school],central=[green, ...final],east=[fork,bridge,main,...central];
 const buses=[
  {num:51,name:'Hawkins Street',pin:[193,408],places:['Hawkins Street','North Avenue','Olivia Street','Chatfield St'],terrain:['row','row','park','hill'],
   path:[[217,432],[305,458],[366,447],green,...final],marks:[.18,.36,.54,.715]},
  {num:52,name:'Downtown Derby',pin:[441,597],places:['Main Street','Elizabeth Street','Derby Green','Elizabeth St'],terrain:['shops','shops','green','row'],
   path:[[456,544],main,[325,546],[305,458],[366,447],green,...final],marks:[.185,.36,.62,.815]},
  {num:53,name:'Marshall Lane',pin:[864,358],places:['Marshall Lane','New Haven Ave','Bradley Hill','Sports Complex'],terrain:['hill','row','park','river'],
   path:[[875,405],[810,433],[777,393],[699,420],[666,479],...east],marks:[.106,.251,.37,.495]},
  {num:54,name:'New Haven Avenue',pin:[800,628],places:['Market Corner','New Haven Ave','Main Street','Greenway'],terrain:['row','river','shops','green'],
   path:[[819,636],[745,590],[688,563],...east],marks:[.165,.30,.59,.78]},
  {num:55,name:'Coon Hollow',pin:[435,109],places:['Division Street','Hawthorne Ave','Coon Hollow','Chatfield St'],terrain:['shops','row','woods','park'],
   path:[[450,99],[472,190],[441,242],[385,224],[320,156],[279,196],school],marks:[.185,.36,.575,.779]},
  {num:56,name:'Sentinel Hill',pin:[749,180],places:['Sentinel Hill','Academy Hill','Derby Avenue','Firehouse'],terrain:['hill','woods','row','river'],
   path:[[754,169],[723,248],[655,286],[626,351],[659,397],[621,452],...east],marks:[.10,.24,.37,.521]},
  {num:57,name:'Derby Neck',pin:[163,134],places:['Hawthorne Ave','Derby Neck','Roosevelt Drive','Osbornedale'],terrain:['woods','hill','river','park'],
   path:[[169,127],[126,205],[155,281],[184,348],[242,329],park,school],marks:[.185,.364,.54,.728]}
 ];
 // These five gates are artwork coordinates for the game's routes. Little
 // Raiders and DHS share the campus on Chatfield Street.
 const schools=[
  {id:'dms',name:'Derby Middle School',label:'Derby Middle',small:'DMS',gate:school,tag:[309,291],street:'Chatfield Street',tone:'#8d2836'},
  {id:'dhs',name:'Derby High School',label:'Derby High',small:'DHS',gate:[289,243],tag:[244,215],street:'Chatfield Street',tone:'#a52b30'},
  {id:'lru',name:'Little Raiders University',label:'Little Raiders',small:'LRU',gate:[359,248],tag:[329,162],street:'Chatfield Street',tone:'#196b8d'},
  {id:'irving',name:'Irving School',label:'Irving',small:'Irving',gate:[264,390],tag:[310,393],street:'Garden Place',tone:'#7b382c'},
  {id:'bradley',name:'Bradley School',label:'Bradley',small:'Bradley',gate:[699,420],tag:[724,443],street:'David Humphreys Road',tone:'#27564b'}
 ];
 const across=[bridge,fork,[666,479]],st=[305,458],north=[385,224];
 const paths={
  irving:{
   51:[[217,432],st,[366,447],green,join],
   52:[[456,544],main,[325,546],st,[366,447],green,join],
   53:[...buses[2].path.slice(0,9),join],
   54:[...buses[3].path.slice(0,7),join],
   55:[...buses[4].path.slice(0,6),[251,286],park],
   56:[...buses[5].path.slice(0,10),join],
   57:[...buses[6].path.slice(0,6),join]
  },
  bradley:{
   51:[[217,432],st,[366,447],green,main,...across],
   52:[[456,544],main,[325,546],st,[366,447],green,[485,405],bridge,fork,[666,479]],
   53:[[875,405],[810,433],[777,393],[728,331],[626,351],[659,397]],
   54:[[819,636],[745,590],[688,563],fork,[621,452],[659,397]],
   55:[...buses[4].path.slice(0,3),north,[372,273],bend,join,green,main,...across],
   56:[...buses[5].path.slice(0,4),[659,397],[621,452],[666,479]],
   57:[...buses[6].path.slice(0,6),join,green,main,...across]
  }
 };
 // The four featured blocks stay with their bus. Each destination still
 // has its own map path, approach and final school stop.
 for(const b of buses)b.campus=schools[0];
 buses.schools=schools;
 buses.route=(base,key)=>{
  const bus=buses.find(b=>b.num===base.num),c=schools.find(s=>s.id===key)||schools[0],n=bus.num;
  if(c.id==='dms')return bus;
  const custom=paths[c.id]?.[n],p=custom||bus.path.slice(0,-1);
  const path=[...p,c.gate],terrain=bus.terrain.slice(),places=bus.places.slice();
  let marks=bus.marks.slice();
  if(c.id==='bradley'){
   marks=[.14,.342,.552,.784];
   if([53,54,56].includes(n)){terrain[3]='hill';terrain[2]='row'}
   else {terrain[2]='green';terrain[3]='river'}
  }
  if(c.id==='irving'&&n===57)marks=[.164,.335,.505,.724];
  return {...bus,path,campus:c,places,terrain,marks}
 };
 return buses;
})();
if(typeof module!=='undefined')module.exports=fleet;
