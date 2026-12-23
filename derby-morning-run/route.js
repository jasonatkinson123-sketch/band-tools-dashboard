'use strict';
// Coordinates are metres on a fictional practice route with variable lane layouts.
const fleetData=typeof module!=='undefined'?require('./fleet.js'):fleet;
const stops=[65,191,317,443,527].map((z,i)=>({z,kids:i===4?0:2}));
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=t=>clamp(t)**2*(3-2*clamp(t));
const palette=['#277fd1','#d64832','#558079','#e3e8e6','#913934','#11918e','#ee9f2a','#5465ae'];
const BUS_LENGTH=10.6;
// The same clock controls feet, door steps, scoring and the all-clear.
const boardingTime=i=>({start:.35+.82*i,duration:2.77+.44*i});
const boardedAt=i=>{const b=boardingTime(i);return b.start+b.duration};
const WALK_TIME=6.65;
const PASS_LENGTH=BUS_LENGTH+4.24;
// One entry per campaign level, independent of a returning player's first bus.
// Grip, decision windows, scene density and braking distances are game tuning.
const driveDays=[
 {name:['Clear morning','Mañana tranquila'],sky:'clear',grip:1,   rush:0,flow:0,walk:0,warn:5,shots:2,pace:1,   roll:5.75,brake:3.8,limit:1.25},
 {name:['Downtown rush','Hora punta'],sky:'rush',grip:1,        rush:1,flow:3,walk:2,warn:6,shots:2,pace:.94, roll:6.25,brake:3.65,limit:1.25},
 {name:['Light rain','Lluvia ligera'],sky:'rain',grip:.88,             rush:2,flow:3,walk:2,warn:6,shots:2,pace:.88, roll:6.1,brake:3.9,limit:1.6},
 {name:['Downpour','Aguacero'],sky:'storm',grip:.79,             rush:2,flow:4,walk:3,warn:7,shots:3,pace:.82, roll:5.95,brake:4.05,limit:1.85},
 {name:['First snow','Primera nevada'],sky:'snow',grip:.69,     rush:2,flow:4,walk:3,warn:7,shots:3,pace:.78, roll:5.8,brake:4.2,limit:2.05},
 {name:['Icy streets','Calles heladas'],sky:'ice',grip:.58,      rush:3,flow:4,walk:3,warn:8,shots:3,pace:.73, roll:5.55,brake:4.38,limit:2.26},
 {name:['Snow squall','Ventisca'],sky:'squall',grip:.52,         rush:3,flow:5,walk:4,warn:8,shots:4,pace:.68, roll:5.45,brake:4.5,limit:2.48}
].map((d,i)=>Object.freeze({...d,level:i+1,hazards:4+i,max:500+d.warn*100,wet:i>=2&&i<=3,winter:i>=4,icy:i>=5}));
// A pickup and its car test always share a cross section. Only a
// physical divider with the school bus on the far side allows a pass.
const drivePlans=[
 ['follow','-','opposite','island'],
 ['distance','paint','barrier','distance'],
 ['opposite','island','hatched','same'],
 ['hatched','same','island','paint'],
 ['barrier','nearIsland','hatched','island'],
 ['hatched','island','same','follow'],
 ['hatched','barrier','nearIsland','final']
];
const challenges={
 follow:{amber:true}, distance:{measure:true}, opposite:{front:true},
 paint:{front:true,wide:true}, hatched:{front:true,wide:true,striped:true},
 barrier:{front:true,wide:true,median:'wall'}, same:{wide:true,median:'wall'},
 island:{front:true,wide:true,median:'island'},
 nearIsland:{wide:true,median:'island'},
 turn:{turn:true},final:{amber:true,measure:true,wide:true}
};
function blockOrder(level,rng){
 const blocks=drivePlans[level-1].slice();
 // Mix the divided and painted sections on later runs. No shuffle on a retry.
 if(level>=3){
  const n=level>5?3:4;
  for(let i=n-1;i>0;i--){
   const j=Math.floor(rng()*(i+1));
   [blocks[i],blocks[j]]=[blocks[j],blocks[i]]
  }
 }
 return blocks
}
function roadPlan(level,rng,junctions){
 // Each stretch has a marked start and a safe run-out before the next
 // stop line. Paired obstacles are separate decisions with distinct cues.
 const plan=[],first=rng()<.5?-1:1;
 let previous=-first;
 function place(idx,from,start,at,type,before=false){
  const fixed=['pothole','cones','branch','snowbank'].includes(type);
  const side=fixed?-previous:rng()<.5?1:-1;
  if(fixed)previous=side;
  plan.push({idx,before,type,side,fixed,start:from+start,z:from+at,
   cleared:false,earned:false,assist:false,steer:0,slow:false,settle:0})
 }
 const pair=rng()<.5?['ducks','ball']:['ball','ducks'];
 const kinds=['pothole',pair[0],pair[1],'cones'];
 if(rng()<.5)[kinds[2],kinds[3]]=[kinds[3],kinds[2]];
 if(level>1)place(0,0,8,35,'pothole');
 const extra=[
  level>=3?'pothole':null,
  level>=4?'branch':null,
  level>=5?'snowbank':null,
  level>=6?'ice':null
 ];
 for(let i=0;i<4;i++){
  const from=i===3?stops[3].z:junctions[i].z;
  if(i===2&&level===7)place(3,stops[2].z,4,21,'ice',true);
  if(!extra[i])place(i+1,from,(i===3?10:14)+.65*(level-1),i===3?41:43,kinds[i]);
  else{
   const compact=level>=6;
   place(i+1,from,compact?9:7,33,kinds[i]);
   place(i+1,from,34.25,56.5,extra[i])
  }
 }
 return plan
}
class Route {
 constructor(rng=Math.random,bus=fleetData[0],level=1){
  this.day=driveDays[level-1]||driveDays[0];this.level=this.day.level;
  this.oncoming=[];this.sent=-1;this.lineHold=null;this.cursor=0;
  this.rng=rng;this.bus=bus;this.layout=blockOrder(this.level,rng);
  this.stops=stops.map((s,i)=>({...s,name:bus.places[i]||bus.campus.name}));
  this.clock=0;this.elapsed=0;this.idx=0;this.z=0;this.v=0;this.points=0;this.boarded=0;
  this.missed=0;this.saved=0;this.unneeded=0;this.smooth=0;this.cars=[];this.message=null;
  this.buzz=0;this.fx=[];this.seen=0;this.graceUntil=0;
  this.cash=0;this.photos=[];this.badShots=0;this.photoDelay=0;this.film=null;
  this.clearMoves=0;this.earlyMoves=0;this.checks=0;this.assists=0;this.lightSeen=false;
  this.colorOffset=Math.floor(rng()*8);
  // A driver who ignores the warning is determined at the start of the game.
  // Nothing the player does can create extra passing or photo opportunities.
  this.violations=[0,rng()<.5?2:3];
  const other=this.violations[1]===2?3:2;
  this.plan=[1,1,1,1];
  this.plan[rng()<.5?1:other]=2;
  // More drivers can fail to slow down, but only one at a time.
  const startAt=Math.floor(rng()*4);
  for(let k=0;k<4&&this.plan.reduce((a,b)=>a+b,0)<this.day.warn;k++)
   this.plan[(startAt+k)%4]=2;
  for(const n of [1,other])if(this.violations.length<this.day.shots)this.violations.push(n);
  const types=['sign','signal','walk'],shift=(bus.num-51)%3;
  this.junctions=stops.slice(0,3).map((s,i)=>{
   const type=types[(i+shift)%3],flip=rng()>.5;
   const greenAt=type==='signal'?2.3+rng()*1.0:0;
   const walkers=type==='walk'?(this.day.walk||(rng()>.48?2:1)):0;
   const second=type==='sign'?rng()>.38:type==='signal';
   const flow=walkers?0:this.day.flow||(second?2:1);
   const interval=this.level===1?1.3:1.04-(this.level-2)*.067;
   const stride=.78*this.day.pace;
   const until=walkers?WALK_TIME+(walkers-1)*stride:1.96+(flow-1)*interval;
   return {z:s.z+46,type,flip,greenAt:type==='signal'?Math.max(greenAt,until):0,until:Math.max(until,greenAt)+.23,passed:false,walkers,second:flow>1,flow,interval,stride}
  });
  this.stars=0;this.hazards=roadPlan(this.level,rng,this.junctions);
  this.accel=0;this.phase('drive');
  this.gas=false;this.foot=false;this.push=0;this.power=false;
  this.wheel=0;this.turnInput=0;this.lateral=0;this.signs=0;
 }
 get divided(){return !!challenges[this.layout[this.idx]]?.median}
 get hazard(){
  const h=this.hazards[this.cursor];
  return h&&h.idx===this.idx&&h.before===!!this.junction?h:null
 }
 get sliding(){return this.state==='glide'&&!this.hazard.set}
 // Move opposing traffic along the road even if the driver lets off the
 // accelerator. Spawn only after the prior junction has fully cleared.
 traffic(dt){
  if(!this.day.rush)return;
  if(this.free&&!this.junction&&this.sent!==this.idx&&this.v>.2){
   this.sent=this.idx;
   const count=!this.idx?Math.min(2,this.day.rush):this.day.rush+
    (this.level===5&&this.idx%2===0?1:0);
   for(let n=0;n<count;n++){
    const last=this.oncoming.at(-1);
    const z=Math.max(this.z+36+n*17+this.rng()*3.2,last?last.z+15:0);
    this.oncoming.push({z,born:this.clock,speed:9.2+this.level*.35,model:(n+this.idx)%3,
     body:palette[(n+this.idx*3+this.colorOffset)%8]})
   }
  }
  let lead=null;
  for(const c of this.oncoming){
   const gap=lead?c.z-lead.z:Infinity;
   const target=Math.min(c.speed,Math.max(0,(gap-7.2)/1.12));
   c.v=Math.max(0,(c.v??c.speed)+clamp(target-(c.v??c.speed),-5*dt,2.4*dt));
   c.z=Math.max(c.z-dt*c.v,lead?lead.z+9:-Infinity);lead=c
  }
  while(this.oncoming.length&&this.oncoming[0].z<this.z-29)this.oncoming.shift()
 }
 get hazardActive(){return ['avoid','caution','halting','watch','glide'].includes(this.state)}
 get steerNow(){return this.state==='avoid'&&!this.hazard.steer}
 get roadClear(){return this.state==='watch'&&this.t>=(this.hazard.type==='ball'?2.85:4.35)}
 get offset(){return this.lateral}
 get free(){return this.state==='drive'||this.state==='avoid'||this.state==='caution'||this.state==='glide'}
 get armSwing(){return !this.red?0:this.state==='scan'?ease(this.t/.53):this.state==='close'?1-ease((this.t-.2)/.56):1}
 // The accelerator needs a fresh press after a stop. A held key cannot
 // launch the bus through a crossing or past students still at the curb.
 pedal(which,down){
  if(which==='brake'){
   this.foot=down;
   if(down){
    this.push=0;
    if(this.zone||this.state==='caution')this.action()
   }
   return
  }
  if(which!=='gas'||this.gas===down)return;
  this.gas=down;
  if(!down){this.power=false;return}
  if(this.foot)return;
  if(this.state==='crossing'||this.state==='watch')this.action();
  if(!this.free)return;
  this.power=true;
  // A quick tap gives a gentle push. Holding maintains acceleration.
  this.push=this.v<1?.83:.23
 }
 resetInput(){
  this.gas=this.power=this.foot=false;
  this.push=this.turnInput=0
 }
 turn(value){
  this.turnInput=clamp(value,-1,1);
  if(this.steerNow&&Math.abs(this.turnInput)>=.34&&this.turnInput*this.hazard.side<0)
   this.steer(-this.hazard.side)
 }
 updateWheel(dt){
  const easing=(value,goal,speed)=>value+(goal-value)*(1-Math.exp(-speed*dt));
  this.wheel=easing(this.wheel,this.turnInput,this.turnInput===0?8:18);
  if(Math.abs(this.wheel)<.001)this.wheel=0;
  if(this.steerNow&&this.turnInput*this.hazard.side<=-.34)this.steer(-this.hazard.side);
  // Within the lane, the bus responds continuously to the wheel. Hold
  // the chosen line past a fixed hazard until the rear wheels have cleared.
  if(this.queuedHold&&this.z>=this.lineHold.z+11.9){
   this.lineHold=this.queuedHold;this.queuedHold=null
  }
  const h=this.lineHold,through=h&&this.z<h.z+11.9;
  const target=through?h.steer*.51:this.free?this.wheel*.51:0;
  this.lateral=easing(this.lateral,target,through?3.1:2.24*this.day.grip);
  if(Math.abs(this.lateral)<.0001)this.lateral=0;
 }
 deploy(){
  if(this.state!=='arm'||this.v)return;
  this.redSince=this.clock;this.signs++;this.fx.push('arm');this.setupCars()
 }
 get dest(){return this.stops[this.idx]}
 get junction(){const j=this.junctions[this.idx-1];return j&&!j.passed?j:null}
 get gap(){return (this.junction||this.dest).z-this.z}
 get brakeRange(){return clamp(this.v*this.day.brake,.53,35+(1-this.day.grip)*14)}
 get brakeLimit(){return clamp(this.v*this.day.limit,.3,24)}
 get zone(){return this.state==='drive'&&!this.hazard&&this.v>.14&&this.gap<=this.brakeRange}
 get red(){return ['scan','clear','board','sweep','close'].includes(this.state)}
 get amber(){return this.idx<4&&!this.junction&&!this.hazard&&['drive','braking','arm'].includes(this.state)&&this.gap<=62}
 get green(){return this.junction?.type!=='signal'||this.state==='crossing'&&this.t>=this.junction.greenAt}
 get canGo(){return this.state==='crossing'&&this.green&&this.t>=this.junction.until}
 get danger(){return this.cars.find(c=>c.mode==='danger')}
 get liveCam(){return this.cars.find(c=>c.mode==='committed'||c.mode==='passing')}
 get photoTarget(){const c=this.liveCam;return this.red&&!this.v&&c?.mode==='passing'&&!c.shot?c:null}
 get open(){return ['board','sweep'].includes(this.state)}
 get safe(){return this.cars.length===2&&this.cars.every(c=>c.mode==='still'||c.mode==='gone')}
 phase(p){this.state=p;this.t=0}
 say(id,kind='',secs=1.5){this.message={id,kind,left:secs}}
 add(n){this.points+=n}
 steer(side){
  if(!this.steerNow||![-1,1,0].includes(side))return;
  const h=this.hazard;
  h.assist=side!==-h.side;
  // Safety assist will never steer into a hazard or oncoming traffic.
  if(this.lineHold&&this.z<this.lineHold.z+11.9)this.queuedHold=h;
  else this.lineHold=h;
  h.turnAt=this.z;h.steer=-h.side;
  if(h.assist){h.slow=true;this.say(side?'wrongSide':'steerHelp','bad',2);this.fx.push('oops')}
  else {this.say(side<0?'leftGood':'rightGood','good',1.6);this.fx.push('ping')}
 }
 stopHazard(manual){
  const h=this.hazard;h.assist=!manual;
  // Under a light throttle we can safely stop farther back.
  const distance=Math.min(h.z-11-this.z,3.2*this.v);
  h.stopAt=this.z+distance;
  h.approach=clamp((this.z-h.start)/(h.z-11-h.start));
  this.setStop(distance);
  this.phase('halting');
  this.say(manual?'goodBrake':'assist',manual?'good':'',1.4);
  this.fx.push(manual?'ping':'oops')
 }
 finishHazard(){
  const h=this.hazard;
  if(h.cleared)return;
  h.cleared=true;h.earned=!h.assist;this.cursor++;
  if(h.earned){this.stars++;this.fx.push('good');this.say('starWon','good',1.13)}
  else this.say('clearAhead','',.95);
  this.phase('drive');this.seen=0
 }
 action(){
  if(this.state==='caution'){this.stopHazard(true);return}
  if(this.state==='watch'){
   if(this.roadClear)this.finishHazard();
   else{this.hazard.assist=true;this.say('hazWait','bad',.85);this.fx.push('oops')}
   return
  }
  if(this.zone){this.brake(true);return}
  if(this.state==='crossing'){
   let j=this.junction;
   if(!this.canGo){
    this.earlyMoves++;j.early=true;this.say(!this.green?'stillRed':j.walkers?'pedHold':'crossHold','bad',.96);
    this.fx.push('oops');return
   }
   if(!j.early){this.clearMoves++;this.add(100);this.say('junctionGood','good',1.55);this.fx.push('good')}
   else this.say('junctionClear','',1.45);
   j.passed=true;this.phase('drive');this.seen=0;return
  }
 }
 // Integrate a smooth velocity curve to the target. Acceleration tapers
 // at both ends, and the last frame always lands on the exact stop line.
 setStop(dist){
  this.power=false;this.push=0;this.accel=0;this.brakeStart=this.z;this.brakeDist=dist;this.entry=this.v;
  this.ramp=this.level===1?2:this.level<4?3:4;
  this.stopTime=Math.max(.06,(1+2/this.ramp)*dist/Math.max(this.v,.01))
 }
 coast(dt){
  const u=Math.min(1,this.t/this.stopTime),before=this.z;
  const n=this.ramp,p=u**n;
  this.v=this.entry*Math.max(0,1-(n+1)*p+n*u*p);
  this.z=this.brakeStart+this.brakeDist*((1+2/n)*u*(1-p)+u*u*p);
  this.departingCars(this.z-before,dt);
  return u>=1
 }
 cruise(dt,limit){
  const before=this.v,throttle=(this.power||this.push>0)&&!this.foot;
  this.push=Math.max(0,this.push-dt);
  // Release to coast (there is time to move a thumb to the rim).
  // Braking overrides both the throttle and the coasting resistance.
  const desired=this.foot?-4.8*this.day.grip:before>limit+.02?-3.1*this.day.grip:
   throttle?clamp((limit-before)*2.8,0,3.2*(.5+.5*this.day.grip)):
   (this.state==='avoid'||this.state==='glide'?-.32:-.53-before*.048)*this.day.grip;
  const slew=this.foot?19:throttle?10:14;
  this.accel+=clamp(desired-this.accel,-slew*dt,slew*dt);
  this.v=Math.max(0,before+this.accel*dt);
  if(before<=limit&&this.v>=limit){this.v=limit;this.accel=0}
  if(!this.v)this.accel=0;
  const moved=(before+this.v)*dt*.5;
  this.z+=moved;this.departingCars(moved,dt)
 }
 brake(manual){
  this.setStop(this.gap);this.phase('braking');
  if(manual){this.add(25);this.smooth++;this.say('smooth','good',1.75);this.fx.push('good')}
  else{this.assists++;this.say('assist','',1.72)}
 }
 horn(){
  if(this.buzz>0||this.state==='done'||this.state==='arrival'||this.state==='avoid')return;
  if(!this.danger&&this.clock<this.graceUntil)return;
  this.fx.push('horn');this.buzz=.5;
  const c=this.danger;
  if(c){
   this.add(100);this.saved++;this.fx.push('good');
   if(c.runner)this.ignore(c,true);
   else{this.say(c.rear?'rearSave':'frontSave','good',1.42);this.slow(c,'warned')}
  }else if(this.liveCam){this.say('stillComing','',.76)}
  else{this.unneeded++;this.add(-25);this.say('false','bad',1.08)}
 }
 snap(){
  if(this.photoDelay>0||this.state==='done'||this.state==='arrival'||this.state==='avoid')return false;
  const c=this.photoTarget;
  if(!c){
   if(this.liveCam?.shot||this.film)return false;
   this.badShots++;this.photoDelay=.26;
   if(!this.danger)this.say(this.v?'noMoving':'noViolation','',.95);
   return false
  }
  c.shot=true;this.cash+=250;this.fx.push('shutter');
  const photo={num:this.idx+1,place:this.dest.name,plate:c.plate,side:c.rear?'behind':'ahead',img:null};
  this.photos.push(photo);this.film={photo,left:1.8};
  this.say('captured','good',1.55);this.photoDelay=.4;return true
 }
 // A stop sign, a light and a marked crossing lie between the four pickups.
 setup(){
  this.z+=this.gap;this.v=0;this.lateral=0;this.cars=[];this.fx.push('park');this.message=null;
  if(this.junction){this.phase('crossing');this.lightSeen=false;return}
  if(this.idx===4){this.phase('arrival');return}
  this.phase('arm')
 }
 setupCars(){
  this.phase('scan');
  const i=this.idx,run=this.violations.includes(i);
  const order=run?i!==0:this.rng()<.5,firstRisk=run||this.rng()<.57;
  // In a split section both potential violations come from behind, one
  // per lane. Legal through traffic across the median is scenery only.
  this.cars=[order,!order].map((rear,j)=>{
   if(this.divided)rear=true;
   const risk=this.plan[i]===2||this.plan[i]===1&&firstRisk===(j===0);
   const delay=j===0?.18:Math.max(1.36,(1.77+this.rng()*.6)*this.day.pace);
   const window=Math.max(1.82,[3.65,3.25,2.85,2.55][i]*this.day.pace),speed=30/window;
   return {mode:'waiting',rear,inner:this.divided&&j===0,risk,runner:run&&j===0,shot:false,d:46+speed*1.06*this.day.pace,speed,window,age:0,delay,
    plate:'DR-'+this.bus.num+String.fromCharCode(65+i)+Math.floor(10+this.rng()*90),
    body:palette[(this.colorOffset+i*2+j)%palette.length],model:(this.bus.num+i*2+j)%3}
  })
 }
 ignore(c,warned){
  c.mode='committed';c.age=0;c.start=c.d;c.lead=clamp(c.d/15*this.day.pace,1.18,2.5*this.day.pace);c.warned=warned;
  this.say(warned?'ignored':'stillComing','',c.lead);this.fx.push('arm')
 }
 slow(c,why){
  c.mode='slowing';c.reason=why;c.start=c.d;c.age=0;c.end=why==='backup'?4.7:why==='warned'?8.8:7.4;
  c.time=clamp(2*(c.start-c.end)/c.speed,1.22,2.75*this.day.pace);
 }
 updateCar(c,dt){
  if(c.mode==='still'||c.mode==='gone')return;
  if(c.mode==='waiting'){
   if(this.t<c.delay||this.danger||this.liveCam||this.cars.some(a=>a.mode==='leaving'))return;
   c.mode='coming';c.age=0;
  }
  c.age+=dt;
  if(c.mode==='coming'){
   c.d=46+(1.06*this.day.pace-c.age)*c.speed;
   if(c.age>=1.06*this.day.pace){
    if(c.risk){c.mode='danger';c.age=0;c.d=46;this.message=null;this.fx.push('warn')}
    else this.slow(c,'safe')
   }
  }else if(c.mode==='danger'){
   c.d=46-c.speed*c.age;
   if(c.age>=c.window){
    this.missed++;this.graceUntil=this.clock+1.25;this.fx.push('backup');
    if(c.runner)this.ignore(c,false);
    else{this.slow(c,'backup');this.say('missed','bad',1.27)}
   }
  }else if(c.mode==='committed'){
   const u=clamp(c.age/c.lead),v0=Math.min(1.4,c.speed*c.lead/c.start);
   const endSpeed=PASS_LENGTH/Math.max(1.9,(this.idx===0?3.1:2.65)*this.day.pace);
   c.d=c.start*(1-ease(u)-v0*u*(1-u)**2)+endSpeed*c.lead*u*u*(1-u);
   if(c.age>=c.lead){c.d=0;c.age=0;c.mode='passing';c.duration=Math.max(1.9,(this.idx===0?3.1:2.65)*this.day.pace);this.message=null;this.fx.push('lock')}
  }else if(c.mode==='passing'){
   // Slow motion covers only the interval with the passing car alongside the bus.
   c.d=-PASS_LENGTH*clamp(c.age/c.duration);
   if(c.age>=c.duration){
    c.mode='leaving';c.age=0;if(!c.shot)this.say('photoMiss','bad',1.6)
   }
  }else if(c.mode==='leaving'){
   const v0=PASS_LENGTH/c.duration;
   c.d=-PASS_LENGTH-v0*c.age-(17-v0)*c.age*c.age/(2.4*this.day.pace);
   if(c.age>1.2*this.day.pace)c.mode='gone'
  }else if(c.mode==='slowing'){
   const q=clamp(c.age/c.time),slope=c.speed*c.time/(c.start-c.end);
   c.d=c.start+(c.end-c.start)*(ease(q)+slope*q*(1-q)**2);
   if(q===1){c.mode='still';c.d=c.end}
  }
 }
 departingCars(moved,dt){
  if(!this.cars.length)return;
  for(const c of this.cars){
   c.travelTime=(c.travelTime||0)+dt;
   c.d+=c.rear?moved:-moved-Math.min(10,c.travelTime*2.8)*dt;
  }
  this.cars=this.cars.filter(c=>c.mode!=='gone'&&c.d>-17&&c.d<72);
 }
 tick(dt){
  if(this.state==='done')return;
  this.elapsed+=dt;
  this.clock+=dt;
  // Shorten noninteractive transitions as the route gets busier. Students,
  // doors and the arm follow the same clock. Controls use real seconds.
  const waiting=this.state==='clear'||this.state==='board'||this.state==='sweep'||this.state==='close';
  this.t+=waiting?dt/(.26+.74*this.day.pace):dt;
  this.buzz=Math.max(0,this.buzz-dt);
  this.photoDelay=Math.max(0,this.photoDelay-dt);
  if(this.film&&(this.film.left-=dt)<=0)this.film=null;
  if(this.message&&(this.message.left-=dt)<=0)this.message=null;
  this.updateWheel(dt);this.traffic(dt);
  switch(this.state){
   case 'drive':
    const h=this.hazard,warning=!!h;
    // Keep a steady approach on the short run-out after a double hazard.
    const approach=this.level>=2&&this.gap<=31&&this.cursor&&this.hazards[this.cursor-1].idx===this.idx;
    const limit=warning||approach?this.day.roll:(this.idx?9.6:8.7)*(.68+.32*this.day.grip);
    if(this.zone&&this.level>1){
     this.accel=Math.min(0,this.accel);
     this.cruise(dt,Math.min(limit,this.v))
    }else this.cruise(dt,limit);
    if(warning&&this.z>=h.start){
     this.message=null;this.phase(h.fixed?'avoid':h.type==='ice'?'glide':'caution');this.fx.push('warn');break
    }
    if(this.zone&&this.foot)this.brake(true);
    else if(this.gap<=this.brakeLimit)this.brake(false);
    else if(this.zone&&!this.seen){this.seen=1;this.message=null;this.fx.push('ping')}
    break;
   case 'avoid':{
    const a=this.hazard,limit=a.slow?3.25:this.day.roll;
    this.cruise(dt,limit);
    if(!a.steer&&this.z>=a.z-11.5)this.steer(0);
    if(this.z>=a.z+1)this.finishHazard();
    break
   }
   case 'glide':{
    const a=this.hazard;
    // Release the accelerator before the patch. Once settled, the game
    // holds a gentle line over the ice. Assistance still lets a child finish.
    if(!a.set){
     if(!this.power&&!this.push&&!this.foot)a.settle+=dt;
     else a.settle=0;
     if(a.settle>=.28||this.z>=a.z-6){
      a.set=true;a.assist=a.settle<.28;
      this.say(a.assist?'iceHelp':'iceGood',a.assist?'bad':'good',1.2);
      this.fx.push(a.assist?'oops':'ping')
     }
    }
    this.cruise(dt,a.set?3.9:this.day.roll);
    if(this.z>=a.z+2.3)this.finishHazard();
    break
   }
   case 'caution':{
    this.cruise(dt,this.day.roll);
    if(this.foot)this.stopHazard(true);
    else if(this.z>=this.hazard.z-15.8)this.stopHazard(false);
    break
   }
   case 'halting':{
    if(this.coast(dt)){
     this.z=this.hazard.stopAt;this.v=0;this.phase('watch');this.message=null;this.fx.push('park')
    }
    break
   }
   case 'watch':
    if(this.roadClear&&!this.hazard.ping){this.hazard.ping=true;this.message=null;this.fx.push('ping')}
    break;
   case 'braking':
    if(this.coast(dt))this.setup();
    break;
   case 'crossing':
    if(this.canGo&&!this.lightSeen){this.lightSeen=true;this.message=null;this.fx.push('ping')}
    break;
   case 'scan':
    for(const car of this.cars)this.updateCar(car,dt);
    if(this.safe){this.phase('clear');this.message=null}
    break;
   case 'clear':
    if(this.t>.5&&this.safe){this.phase('board');this.fx.push('door')}
    break;
   case 'board':
    if(this.t>boardedAt(0)&&this.boarded===this.idx*2){this.boarded++;this.fx.push('step')}
    if(this.t>boardedAt(1)&&this.boarded===this.idx*2+1){this.boarded++;this.fx.push('step')}
    if(this.t>boardedAt(1)+.36&&this.safe&&this.boarded===(this.idx+1)*2){this.checks++;this.phase('sweep')}
    break;
   case 'sweep':
    if(this.t>1.22*this.day.pace){this.phase('close');this.fx.push('door')}
    break;
   case 'close':
    if(this.t>.85){this.idx++;this.seen=0;this.phase('drive');this.message=null;this.fx.push('ping')}
    break;
   case 'arrival':if(this.t>1.6){this.phase('done');this.fx.push('win')}break;
  }
 }
}
if(typeof module!=='undefined')module.exports={Route,stops,driveDays,drivePlans,challenges};
