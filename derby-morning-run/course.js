'use strict';
// Connecticut CGS 14-279(a), 14-279c(b), OLR 2024-R-0205.
// https://www.cga.ct.gov/2024/rpt/pdf/2024-R-0205.pdf
// https://www.nhtsa.gov/road-safety/school-buses
// New games have one starting bus. Keep the order of an existing run so
// that its saved car scenes and earned shields still match the right level.
const roadDefs=typeof module!=='undefined'?require('./route.js'):{drivePlans,challenges};
const courseBuses=typeof module!=='undefined'?require('./fleet.js'):fleet;
const lessons=[
 {name:['Follow the bus','Detrás del bus'],parts:['follow']},
 {name:['Leave room','Deja espacio'],parts:['distance']},
 {name:['Oncoming traffic','Tráfico de frente'],parts:['opposite','island']},
 {name:['Paint or barrier?','¿Pintura o barrera?'],parts:['paint','hatched','island']},
 {name:['Across the divider','Al otro lado de la barrera'],parts:['barrier','same','nearIsland']},
 {name:['A turn at the corner','Giro en la esquina'],parts:['turn','opposite']},
 {name:['The Derby Car Test','La prueba en auto de Derby'],parts:['hatched','barrier','nearIsland','final']}
];
class Course{
 constructor(get,put){
  this.get=get;this.put=put;
  const prior=Number(get('course.first',0));
  this.first=courseBuses.some(b=>b.num===prior)?prior:courseBuses[0].num;
  this.cache=new Map();
 }
 number(level){return 51+(this.first-51+level-1)%7}
 level(num){return 1+(num-this.first+7)%7}
 id(num,school){return 'course.'+num+'.'+school}
 record(num,school){
  const id=this.id(num,school);
  if(!this.cache.has(id)){
   let data=null;
   try{data=JSON.parse(this.get(id,'null'))}catch{}
   // Ignore malformed per-route checkpoints without changing other routes.
   if(!data||typeof data!=='object'||Array.isArray(data))data={};
   for(const key of ['pending','bestRun','paired']){
    const r=data[key];if(!r)continue;
    if(typeof r!=='object'||Array.isArray(r)){delete data[key];continue}
    if(!Array.isArray(r.photos))r.photos=[];
    if(r.layout&&!Array.isArray(r.layout))delete r.layout;
    if(!Number.isInteger(r.part)||r.part<0||r.part>7)r.part=0;
    if(!Number.isInteger(r.goal)||r.goal<0||r.goal>3)r.goal=0;
    for(const id of ['errors','fines','avoided','bumps'])if(!Number.isSafeInteger(r[id])||r[id]<0)r[id]=0
   }
   this.cache.set(id,data)
  }
  return this.cache.get(id)
 }
 unlockCar(bus){
  const row=this.record(bus.num,bus.campus.id);
  return this.unlocked(bus.num)&&!!(row.passed&&row.bestRun||row.pending)
 }
 best(bus){return this.record(bus.num,bus.campus.id).bestRun||null}
 medal(bus){return !!this.record(bus.num,bus.campus.id).iron}
 replay(bus){
  const n=bus.num,id=bus.campus.id,row=this.record(n,id);
  if(!this.unlocked(n)||!row.passed||!row.bestRun||row.pending)return false;
  this.save(n,id,{...row,pending:{...row.bestRun,part:0,errors:0,fines:0,goal:0,chosen:false,entered:false}});
  return true
 }
 save(num,school,data){
  const id=this.id(num,school);
  this.cache.set(id,data);this.put(id,JSON.stringify(data))
 }
 passed(num,school){return !!this.record(num,school).passed}
 pending(num,school){return this.record(num,school).pending||null}
 cleared(num){return this.get('course.won.'+num,'0')==='1'||this.cache.get('won'+num)===true}
 get count(){
  let k=0;
  while(k<7&&this.cleared(this.number(k+1)))k++;
  return k
 }
 // Legacy victories also have a passed school and a saved bus run.
 campaign(){
  const rows=[];
  for(let i=1;i<=this.count;i++){
   const num=this.number(i),first=this.get('firstFinish.'+num,'');
   const wins=courseBuses.schools.filter(c=>this.passed(num,c.id)&&this.record(num,c.id).bestRun);
   if(!wins.length)break;
   const school=wins.find(c=>c.id===first)||wins[0],r=this.record(num,school.id);
   rows.push({num,school,run:r.paired||r.bestRun,shield:wins.some(c=>this.record(num,c.id).iron)})
  }
  return rows
 }
 get graduated(){return this.count===7&&this.campaign().length===7}
 get next(){return Math.min(7,this.count+1)}
 get current(){return this.number(this.next)}
 unlocked(num){return Number.isInteger(num)&&num>=51&&num<=57&&this.level(num)<=this.next}
 canPractice(level){return Number.isInteger(level)&&level>=1&&level<=this.count}
 pendingSchool(num,preferred){
  if(!this.unlocked(num))return null;
  if(preferred&&this.pending(num,preferred))return preferred;
  return courseBuses.schools.find(s=>this.pending(num,s.id))?.id||null
 }
 arrive(bus,stats){
  if(!this.unlocked(bus.num))return false;
  this.put('course.first',String(this.first));
  const id=bus.campus.id,prior=this.record(bus.num,id);
  const bestRun=(prior.bestRun?.points??-1)>stats.points?prior.bestRun:stats;
  this.save(bus.num,id,{...prior,bestRun,pending:{...stats,part:0,errors:0,fines:0,goal:0}});
  return true
 }
 checkpoint(bus,part,errors,fines=0,goal=0,chosen=false,entered=true){
  const row=this.record(bus.num,bus.campus.id);
  if(!row.pending||!Number.isInteger(part)||part<0||part>=8)return;
  this.save(bus.num,bus.campus.id,{...row,pending:{...row.pending,part,errors,fines,goal,chosen,entered}})
 }
 finish(bus,trial){
  const n=bus.num,s=bus.campus.id,row=this.record(n,s);
  if(!row.pending||trial.practice||trial.phase!=='won'||trial.level!==this.level(n)||!this.unlocked(n))return false;
  const fresh=!this.cleared(n);
  if(!trial.iron||!trial.entered||trial.bus.num!==n||trial.bus.campus.id!==s||trial.part!==trial.plan.length-1)return false;
  this.save(n,s,{passed:true,
   paired:row.paired||{points:row.pending.points,stars:row.pending.stars,checks:row.pending.checks,
    saved:row.pending.saved,smooth:row.pending.smooth,level:trial.level,school:s},
   bestRun:row.bestRun||row.pending,iron:!!row.iron||trial.errors===0,
   errors:Math.min(row.errors??Infinity,trial.errors),lastFines:trial.fines});
  if(fresh)this.put('firstFinish.'+n,s);
  this.cache.set('won'+n,true);this.put('course.won.'+n,'1');
  return fresh
 }
}
// Distances are feet measured from the front bumper to the near end of
// the bus. In the intersection scene the readout measures to the stop line.
// Decision windows slow and then hold the action so all readers have time.
class DriverTrial{
 constructor(level=1,practice=false,part=0,errors=0,run=null){
  this.level=level;this.practice=practice;this.lesson=lessons[level-1];
  this.fines=run?.fines||0;this.goal=run?.goal||0;this.cited=false;
  this.iron=!!run;
  this.part=part;this.errors=errors;this.clock=0;this.fx=[];this.fail='';if(!run)this.startPart();
 }
 startPart(){
  this.kind=this.lesson.parts[this.part];this.road=roadDefs.challenges[this.kind];
  this.distance=this.road.turn?64:this.road.amber?143:98;
  this.origin=this.distance;this.travel=0;this.busTravel=0;this.speed=0;
  this.failedAt='';this.fail='';this.reason='';this.cited=false;this.show('intro')
 }
 show(k){this.phase=k;this.t=0}
 get focus(){return this.phase==='wrong'?this.failedAt:this.phase}
 get budget(){return 250-250*this.fines}
 get oppositeMedian(){return this.road.median&&this.road.front}
 get lights(){
  const k=this.focus;
  if(this.oppositeMedian)return 'red';
  if(k==='intro'||k==='roll')return this.road.amber?'off':'red';
  if(['amber','slowing'].includes(k))return 'amber';
  if(['depart','clear','leave','passed','won'].includes(k))return 'off';
  return 'red'
 }
 get arm(){
  if(this.lights!=='red')return 0;
  if(this.focus==='release')return 1-this.smooth((this.t-1.3)/.8);
  if(this.road.amber&&this.phase==='red')return this.smooth(this.t/.54);
  return 1
 }
 get choices(){
  switch(this.phase){
   case 'intro':return ['startCar'];
   case 'amber':return ['easeOff','overtake'];
   case 'red':return this.road.turn?['brakeCar','turnNow']:['brakeCar','keepGoing'];
   case 'distance':return ['five','ten','three'];
   case 'wait':return ['goCar','stay'];
   case 'clear':return ['goCar'];
   case 'wrong':return ['retryScene'];
   case 'passed':return ['nextScene'];
   default:return []
  }
 }
 get right(){
  return {intro:'startCar',amber:'easeOff',red:this.oppositeMedian?'keepGoing':'brakeCar',distance:'ten',wait:'stay',clear:'goCar',wrong:'retryScene',passed:'nextScene'}[this.phase]
 }
 get lessonKey(){
  return {follow:'redRule',distance:'gapRule',opposite:'frontRule',paint:'paintRule',hatched:'hatchRule',island:'islandRule',nearIsland:'sameRule',barrier:'barrierRule',same:'sameRule',turn:'turnRule',final:'redRule'}[this.kind]
 }
 smooth(x){x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
 // Slow the action to a freeze-frame. Hold the speedometer at the
 // approach speed so it is the player's brake that brings it to zero.
 rollIn(step,span,seconds){
  const q=Math.min(1,this.t/seconds),prev=this.distance;
  this.distance=step+span*((1-q)**3);
  this.travel+=prev-this.distance
 }
 act(input){
  if(!this.choices.includes(input))return false;
  if(input!==this.right){
   this.errors++;this.failedAt=this.phase;
   // Model the city camera program only for actions that would violate
   // 14-279(a). Knowledge checks and unnecessary caution never get a fine.
   this.cited=this.lights==='red'&&!this.oppositeMedian&&
    ((this.phase==='red'&&['turnNow','keepGoing'].includes(input))||
     (this.phase==='wait'&&input==='goCar'));
   if(this.cited){this.fines++;this.fx.push('shutter')}
   this.fail=({amber:'yellowRule',distance:'gapRule',wait:'waitRule'})[this.phase]||this.lessonKey;
   this.fx.push('oops');this.show('wrong');return true
  }
  switch(this.phase){
   case 'wrong':
    this.startPart();this.show('roll');break;
   case 'intro':this.show('roll');break;
   case 'amber':
    this.initial=this.distance;this.beginSpeed=this.speed;
    this.slowDuration=2*(this.initial-62)/(this.speed+10);this.show('slowing');this.fx.push('ping');break;
   case 'red':
    if(this.oppositeMedian){this.show('leave');this.reason=this.lessonKey;this.beginSpeed=this.speed}
    else{
     this.initial=this.distance;
     this.beginSpeed=this.speed;
     this.halt=this.distance-this.speed*.98;
     this.show('stop')
    }
    this.fx.push('ping');break;
   case 'distance':this.show('wait');this.fx.push('ping');break;
   case 'wait':this.show('release');this.fx.push('good');break;
   case 'clear':
    this.reason=this.lessonKey;this.show('leave');this.beginSpeed=0;this.fx.push('ping');break;
   case 'passed':this.part++;this.startPart();this.show('roll');break
  }
  return true
 }
 tick(dt){
  this.clock+=dt;this.t+=dt;
  if(['intro','wrong','passed','won'].includes(this.phase))return;
  const r=this.road;
  switch(this.phase){
   case 'roll':{
    const end=r.turn?33:r.amber?100:62,sec=r.turn?2.6:2.75;
    const t=Math.min(this.t,sec);
    this.speed=(this.origin-end)/(sec-.425)*Math.min(1,t/.85);
    this.travel=this.speed*(t<.85?t*.5:t-.425);this.distance=this.origin-this.travel;
    if(t===sec){this.fx.push('ping');this.show(r.amber?'amber':'red')}
    break
   }
   case 'amber':this.rollIn(86,14,2.3);break;
   case 'slowing':{
    const q=Math.min(this.t/this.slowDuration,1),d=this.distance;
    this.speed=this.beginSpeed+(10-this.beginSpeed)*q;
    this.distance=this.initial-.5*(this.beginSpeed+this.speed)*q*this.slowDuration;
    this.travel+=d-this.distance;
    if(q===1){this.show('red');this.fx.push('ping')}break
   }
   case 'red':this.rollIn(r.turn?25:39,r.turn?8:23,r.turn?3.05:4.8);break;
   case 'stop':{
    const q=Math.min(1,this.t/1.96),d=this.distance;
    this.distance=this.halt+(this.initial-this.halt)*(1-q)**2;
    this.speed=this.beginSpeed*(1-q);this.travel+=d-this.distance;
    if(q===1){this.fx.push('park');this.show(r.measure?'distance':'wait')}break
   }
   case 'release':
    if(this.t>=2.25)this.show('depart');
    break;
   case 'depart':
    this.busTravel=2.8*this.t*this.t;
    if(this.t>=(r.turn?4.85:1.1)){this.fx.push('ping');this.show('clear')}
    break;
   case 'clear':this.busTravel=Math.min(r.turn?90:22,this.busTravel+(r.turn?22:6)*dt);break;
   case 'leave':{
    const time=this.oppositeMedian?3.8:2.25;
    this.speed=Math.min(22,this.beginSpeed+this.t*6);
    const moved=dt*this.speed;this.travel+=moved;
    if(this.oppositeMedian)this.distance-=moved;
    else{this.busTravel+=dt*(r.turn?22:8+this.t*5);this.distance-=moved}
    if(this.t>=time){const done=this.part===this.lesson.parts.length-1;this.show(done?'won':'passed');this.fx.push(done?'win':'good')}break
   }
  }
 }
}

// Each column is the corresponding pickup location on the original run.
// A dash is a clear block. Three intersections and the school gate are
// always part of the trip, in the same order as on the bus.
// Older checkpoints used a few shorter routes. Preserve their scene indices.
const oldLayouts=[
 ['follow','-','opposite','-'],['distance','-','follow','distance'],
 ['opposite','follow','-','opposite'],['paint','-','opposite','paint'],
 ['barrier','follow','same','barrier'],['opposite','paint','-','follow'],['paint','barrier','same','final']
];
const busRoad=typeof module!=='undefined'?require('./route.js').Route:Route;
class IronRun extends DriverTrial{
 constructor(level,bus,save={}){
  super(level,false,0,save.errors||0,save);
  this.bus=bus;this.chosen=!!save.chosen;
  this.entered=save.entered!==false;
  const fresh=roadDefs.drivePlans[level-1];
  this.layout=Array.isArray(save.layout)&&save.layout.slice().sort().join('|')===fresh.slice().sort().join('|')
   ?save.layout.slice():save.part&&save.crossings&&!save.layout?oldLayouts[level-1]:fresh;

  const base=new busRoad(()=>.39,bus,level);
  // World positions are metres. Car speed and front-bumper gaps are
  // converted to feet only at the interface with the lesson engine.
  this.world={bus,layout:this.layout,day:base.day,stops:base.stops,junctions:base.junctions,cars:[],idx:4,offset:0,v:0,z:0,t:0,
   state:'drive',clock:0,driver:this};
  this.plan=[];
  this.layout.forEach((k,i)=>{
   if(k!=='-')this.plan.push({kind:k,z:base.stops[i].z,i});
   if(i<3){
    const j=base.junctions[i],a=save.crossings?.[i];
    if(a?.type===j.type){
     for(const f of ['flip','second'])if(typeof a[f]==='boolean')j[f]=a[f];
     for(const f of ['walkers','flow'])if(Number.isInteger(a[f])&&a[f]>=0&&a[f]<=6)j[f]=a[f];
     for(const f of ['greenAt','until','interval','stride'])if(Number.isFinite(a[f])&&a[f]>=0&&a[f]<=20)j[f]=a[f]
    }
    if(a&&a.flow==null){j.flow=a.walkers?0:a.second?2:1;j.interval=1.3;j.stride=.78}
    if(j.type==='walk')j.until=Math.max(j.until,4.28+(j.walkers-1)*j.stride);
    if(j.type==='signal'){j.greenAt=Math.max(j.greenAt,1.96+(j.flow-1)*j.interval);j.until=Math.max(j.until,j.greenAt+.23)}
    const turn=level>=6&&j.type==='sign';
    this.plan.push({kind:turn?'turn':j.type,z:j.z,i,j})
   }
  });
  this.plan.push({kind:'campus',z:base.stops[4].z,i:4});
  this.part=Math.min(Math.max(0,save.part||0),this.plan.length-1);
  this.startPart()
 }
 // Go is always visible while stopped. The player chooses the instant
 // to move. Waiting for extra time is safe and never costs points.
 get watching(){return ['wait','release','crossing','depart'].includes(this.phase)}
 get inputs(){return this.watching?['goCar']:this.choices}
 finishEntry(run){
  if(this.entered||!run.done||!run.entered||run.issue||!run.inRange||this.phase!=='intro')return false;
  this.entered=true;this.speed=run.v/.3048;this.errors+=run.attempts;
  return true
 }
 get activeStop(){return !!roadDefs.challenges[this.kind]}
 get ordinary(){return !!this.event.j&&!this.road.turn}
 get campus(){return this.kind==='campus'}
 get streetIndex(){
  const i=this.world.stops.findIndex(s=>s.z+7>this.world.z);
  return i<0?4:i
 }
 get progress(){
  const b=this.bus,w=this.world,st=[0,...w.stops.map(s=>s.z)],marks=[0,...b.marks,1];
  let i=0;while(i<4&&w.z>=st[i+1])i++;
  return marks[i]+(marks[i+1]-marks[i])*Math.max(0,Math.min(1,(w.z-st[i])/(st[i+1]-st[i])))
 }
 get lights(){
  if(!this.activeStop||['intro','roll','out'].includes(this.phase))return 'off';
  return super.lights
 }
 get choices(){
  if(this.phase==='wait')return [];
  if(this.phase==='junction')return ['brakeCar','keepGoing'];
  if(this.phase==='across')return ['goCar'];
  if(this.phase==='parking')return ['brakeCar'];
  return super.choices
 }
 get right(){
  if(['junction','parking'].includes(this.phase))return 'brakeCar';
  if(this.phase==='across')return 'goCar';
  return super.right
 }
 get lessonKey(){
  if(this.campus)return 'gateRule';
  if(this.ordinary)return this.kind+'Rule';
  return super.lessonKey
 }
 startPart(rolling=false,reset=false){
  this.event=this.plan[this.part];
  this.dwell=1.05+((this.part*3+this.level+this.bus.num)%5)*.34;
  this.kind=this.event.kind;this.road=roadDefs.challenges[this.kind]||{};
  const w=this.world;
  if(!rolling){
   const previous=this.plan[this.part-1];
   w.z=this.part?Math.max(previous.z+7,this.event.z-(reset?44:58)):reset?Math.max(0,this.event.z-48):0;
   this.speed=0;this.tail=null
  }
  w.junctions.forEach(j=>{j.passed=j.z<this.event.z});
  w.junction=this.event.j||null;w.green=false;w.state='drive';w.t=0;
  this.distance=(this.event.z-w.z)/.3048;
  this.origin=this.distance;this.travel=0;this.busTravel=0;this.initialSpeed=this.speed;
  this.cited=false;this.failedAt='';this.fail='';this.reason='';
  this.show(rolling||reset?'roll':'intro');this.sync()
 }
 sync(){
  const w=this.world;
  w.z=Math.max(0,this.event.z-this.distance*.3048);w.v=this.speed*.3048;w.clock=this.clock;
  if(this.phase==='crossing'){
   w.t=this.t;w.green=this.t>=w.junction.greenAt
  }
 }
 nextLeg(){
  this.part++;this.startPart(true);this.fx.push('good')
 }
 act(input){
  if(input==='startCar'&&!this.entered)return false;
  if(input==='goCar'&&this.phase==='depart'&&!this.road.turn)this.show('clear');
  if(input==='goCar'&&this.watching){
   this.failedAt=this.phase;this.errors++;
   this.cited=this.lights==='red'&&!this.oppositeMedian;
   if(this.cited){this.fines++;this.fx.push('shutter')}
   this.fail=this.cited?'waitRule':this.ordinary?this.lessonKey:'pathRule';
   this.fx.push('oops');this.show('wrong');return true
  }
  if(!this.choices.includes(input))return false;
  if(this.phase==='wrong'){
   this.startPart(false,true);return true
  }
  if(input!==this.right)return super.act(input);
  if(this.phase==='junction'||this.phase==='parking'){
   this.initial=this.distance;this.beginSpeed=this.speed;
   this.duration=2*this.initial/Math.max(1,this.speed);
   this.show('slowJunction');this.fx.push('ping');return true
  }
  if(this.phase==='across'){
   this.event.j.passed=true;this.nextLeg();return true
  }
  if((this.phase==='red'&&this.oppositeMedian)||this.phase==='clear'){
   // Let the bus go through the scene smoothly as we advance.
   this.tail={kind:this.kind,z:this.event.z,front:this.road.front,turn:this.road.turn,
    median:this.oppositeMedian,wide:this.road.wide,feet:this.busTravel,age:0};
   this.nextLeg();return true
  }
  return super.act(input)
 }
 tick(dt){
  const w=this.world,j=this.event.j;
  if(this.tail&&this.phase!=='intro'){
   const a=this.tail;a.age+=dt;
   if(!a.median)a.feet+=dt*(a.turn?24:13+a.age*7);
   if(a.z-w.z< -6||a.age>4.4)this.tail=null
  }
  if(['wait','roll','junction','parking','slowJunction','crossing','across','atGate'].includes(this.phase)){
   this.clock+=dt;this.t+=dt;
   switch(this.phase){
    case 'wait':if(this.t>=this.dwell)this.show('release');break;
    case 'roll':{
     const target=this.campus?43:this.ordinary?47:this.road.turn?33:this.road.amber?100:62;
     const cruise=this.campus?19:this.road.turn?14:24;
     const step=dt*8*Math.min(1,.28+this.t*2);
     this.speed+=Math.min(step,Math.max(-step,cruise-this.speed));
     this.distance=Math.max(target,this.distance-dt*this.speed);
     if(this.distance<=target){
      this.tail=null;this.fx.push('ping');
      this.show(this.campus?'parking':this.ordinary?'junction':this.road.amber?'amber':'red')
     }
     break
    }
    case 'junction':case 'parking':this.rollIn(24,this.campus?19:23,2.65);break;
    case 'slowJunction':{
     const u=Math.min(1,this.t/this.duration);
     this.speed=this.beginSpeed*(1-u);this.distance=this.initial*(1-u)**2;
     if(u>=1){
      this.fx.push('park');
      if(this.campus)this.show('atGate');
      else{this.show('crossing');w.state='crossing'}
     }
     break
    }
    case 'crossing':if(this.t>=j.until){j.passed=true;w.state='idle';this.show('across');this.fx.push('ping')}break;
    case 'atGate':if(this.t>=1.05){this.show('won');this.fx.push('win')}break
   }
   this.travel=this.origin-this.distance;
  }else super.tick(dt);
  this.sync()
 }
}
if(typeof module!=='undefined')module.exports={lessons,Course,DriverTrial,IronRun,...roadDefs};
