'use strict';
// Physical Car Test. The route planner supplies the same streets, junctions,
// divider types and saved school as the bus run. This controller alone
// advances the car. The optional short lessons still use DriverTrial.
const courseAPI=typeof module!=='undefined'?require('./course.js'):{IronRun,challenges};
const carParts=typeof module!=='undefined'?require('./highway.js'):{CarWheel};
const FOOT=.3048,MPH=.44704;
class CarTest extends courseAPI.IronRun{
 constructor(level,bus,save={},free=false){
  // Older quizzes can resume at their last block after taking the ramp.
  const entered=!!(save.driveVersion===1&&save.entered);
  super(level,bus,{...save,entered});
  this.manual=true;this.practice=free;this.rack=new carParts.CarWheel();
  this.v=0;this.gas=this.brake=this.rearm=false;this.push=this.tap=0;
  this.sinceEntry=99;this.flashTime=0;this.world.manual=true;
  this.world.offset=0;this.world.hazard=null;
  this.world.oncoming=[];
  this.avoided=save.avoided||0;this.bumps=save.bumps||0;
  this.tryNumber=0;this.fx.length=0;this.lastMark=0;
  if(entered)this.restartBlock()
 }
 get ceiling(){return 25*MPH}
 get mph(){return Math.max(0,Math.ceil(this.v/MPH-1e-5))}
 get gapM(){return this.event.z-this.world.z}
 get onPedal(){return this.gas||this.push>0}
 get slowing(){return this.brake||this.tap>0}
 get blocked(){return ['wait','release','crossing','depart'].includes(this.phase)}
 get rolling(){return ['roll','amber','red','junction','parking'].includes(this.phase)}
 get brakePower(){return this.level>=6?4.35:this.level>=3?5.2:6.1}
 get stopLine(){return this.activeStop&&!this.road.turn?10*FOOT:0}
 get steerZone(){const h=this.world.hazard;return h&&h.z-this.world.z<=23&&h.z-this.world.z>=-1.2}
 get toCorner(){return this.ordinary||this.road.turn}
 get lights(){
  if(!this.activeStop)return 'off';
  if(this.focus==='amber')return 'amber';
  return ['red','wait','release'].includes(this.focus)?'red':'off'
 }
 get arm(){
  if(this.lights!=='red')return 0;
  if(this.focus==='release')return 1-this.smooth((this.t-1.34)/.79);
  return this.phase==='red'?this.smooth(this.t/.44):1
 }
 get choices(){return []}
 get inputs(){return []}
 act(){return false}
 stopPedals(){this.gas=this.brake=this.rearm=false;this.tap=this.push=0;this.rack.release()}
 turnWheel(value){this.rack.turn(value)}
 pedal(name,down){
  if(!['gas','brake'].includes(name)||['intro','won','wrong'].includes(this.phase))return;
  if(name==='gas'&&!down)this.rearm=false;
  if(down&&name==='gas'&&!this.gas){
   if(this.blocked&&!this.brake){this.mistake(this.lights==='red'?'waitRule':this.road.turn?'pathRule':this.lessonKey,this.lights==='red');return}
   if(this.blocked&&this.brake)this.rearm=true;
   if(!this.brake)this.push=this.v<1?.63:.14
  }
  this[name]=!!down;
  if(name==='brake'&&down){this.tap=.23;this.push=0}
 }
 finishEntry(run){
  if(!super.finishEntry(run))return false;
  this.clock=run.clock;this.rack=run.rack;this.rack.want=null;
  this.gas=run.gas;this.brake=run.brake;this.push=run.push;this.tap=run.tap;
  this.v=run.v;this.sinceEntry=0;
  this.world.z=this.part?this.blockOrigin():0;
  this.startBlock();return true
 }
 blockOrigin(){
  if(!this.part)return 0;
  const prev=this.plan[this.part-1];
  return Math.max(prev.z+(prev.j?18:6),this.event.z-68)
 }
 restartBlock(){
  this.stopPedals();this.rack=new carParts.CarWheel();
  this.v=0;this.tail=null;this.sinceEntry=99;
  this.world.z=this.blockOrigin();this.flashTime=0;
  this.world.oncoming.length=0;this.tryNumber++;
  this.startBlock()
 }
 startBlock(){
  const w=this.world;
  this.event=this.plan[this.part];this.kind=this.event.kind;
  this.road=courseAPI.challenges[this.kind]||{};
  this.origin=this.gapM/FOOT;this.busTravel=0;this.cited=false;this.fail='';this.failedAt='';
  this.dwell=1.12+((this.part*3+this.level+this.bus.num)%5)*.29;
  w.junctions.forEach(j=>{j.passed=j.z<this.event.z});
  w.junction=this.event.j||null;w.green=false;w.state='drive';w.t=0;
  this.brakeSignal=false;this.pastStop=false;
  this.show('roll');this.placeHazard();this.updateWorld()
 }
 placeHazard(){
  // Keep the steering exercise between signals, outside the braking area.
  const w=this.world,prev=this.plan[this.part-1];
  w.hazard=null;
  if(!prev||(!prev.j&&!this.campus))return;
  const i=this.event.i;
  const kind=this.campus?'pothole':i===1?'pothole':i===2?'cones':this.level>=5?'snowbank':'pothole';
  const z=prev.z+(prev.j?38:34);
  if(this.event.z-z<37||z-w.z<12)return;
  const side=(i+this.bus.num+this.level)%2?-1:1;
  w.hazard={fixed:true,z,start:z-24,type:kind,side,steer:0}
 }
 updateWorld(){
  const w=this.world;
  this.distance=this.gapM/FOOT;this.travel=this.origin-this.distance;
  this.speed=this.v/FOOT;w.v=this.v;w.clock=this.clock;w.offset=this.rack.offset;
  if(this.phase==='crossing'){
   w.state='crossing';w.t=this.t;w.green=this.t>=w.junction.greenAt
  }
 }
 mistake(reason,camera=false){
  if(this.phase==='wrong')return;
  this.failedAt=this.phase;this.errors++;this.fail=reason;this.cited=camera;
  if(camera)this.fines++;
  this.show('wrong');this.stopPedals();this.fx.push(camera?'shutter':'oops')
 }
 flash(key,duration=1.3){this.flashKey=key;this.flashTime=duration}
 nextBlock(){
  const w=this.world;
  if(this.activeStop){
   this.tail={kind:this.kind,z:this.event.z,front:this.road.front,turn:this.road.turn,
    median:!!this.oppositeMedian,wide:this.road.wide,feet:this.busTravel,age:0};
   if(this.oppositeMedian)this.flash('acrossSafe',1.65)
  }
  if(this.event.j)this.event.j.passed=true;
  this.part++;this.startBlock();this.fx.push('good');
  this.lastMark++
 }
 checkHazard(){
  const w=this.world,h=w.hazard;
  if(!h||w.z<h.z+.65)return;
  if(-h.side*w.offset>.27||this.v<=5*MPH){
   this.avoided++;this.flash(this.v<=5*MPH?'slowPass':'niceSteer');this.fx.push('ping')
  }else{
   this.bumps++;this.errors++;this.flash('carBump',1.38);this.fx.push('oops')
  }
  w.hazard=null
 }
 promptStop(){
  // Ramp up the warning with speed, with more reaction time for ice.
  const reaction=this.level<=2?1.06:.94;
  return (this.v*this.v)/(2*this.brakePower)+this.v*reaction+2.4
 }
 get atLine(){return this.gapM<=15}
 get needBrake(){
  if(!['red','junction','parking'].includes(this.phase)||this.oppositeMedian)return false;
  return this.gapM-this.stopLine<=Math.max(this.promptStop(),this.toCorner||this.campus?12:24)
 }
 stopped(){
  this.v=0;this.push=0;this.rearm=this.gas;this.fx.push('park');
  if(this.campus){this.show('atGate');return}
  if(this.activeStop){this.show('wait');return}
  this.show('crossing')
 }
 checkStop(){
  const d=this.gapM,j=this.event.j;
  if(this.phase==='roll'){
   const trigger=this.campus?36:j?(this.road.turn?31:35):this.road.amber?43:33;
   if(d<=trigger){
    this.show(this.campus?'parking':this.ordinary?'junction':this.road.amber?'amber':'red');
    this.fx.push('ping')
   }
  }
  if(this.phase==='amber'&&(this.t>=1.76||d<=29)){
   this.show('red');this.fx.push('ping')
  }
  if(this.phase==='roll'||this.phase==='amber')return;
  if(this.oppositeMedian){
   if(d<=0)this.nextBlock();
   return
  }
  if(this.v<1&&!this.atLine&&(this.toCorner||this.campus))this.brakeSignal=false;
  if(this.needBrake&&!this.brakeSignal){this.brakeSignal=true;this.fx.push('warn')}
  if(d<this.stopLine-.00001){
   if(this.activeStop){
    // A late brake still needs practice. Running the red lights or
    // setting off before they stop is the camera-ticket scenario.
    const cite=!this.slowing&&this.v>1;
    this.mistake(cite||this.road.turn?this.lessonKey:'gapRule',cite)
   }else this.mistake(this.campus?'parkRule':this.lessonKey);
   return
  }
  if(this.v===0&&(this.activeStop&&!this.road.turn||this.atLine)){
   this.stopped()
  }
 }
 tick(dt){
  if(!this.entered||['intro','won','wrong'].includes(this.phase))return;
  this.clock+=dt;this.sinceEntry+=dt;this.t+=dt;this.flashTime-=dt;
  this.tap=Math.max(0,this.tap-dt);this.push=Math.max(0,this.push-dt);
  this.rack.tick(dt,this.v,this.level);
  const w=this.world,a=this.tail;
  if(a){
   a.age+=dt;
   if(!a.median)a.feet+=dt*(a.turn?24:18+Math.min(3,a.age)*9);
   if(a.z-w.z< -6||a.age>4.4)this.tail=null
  }
  if(this.rolling){
   const slow=this.slowing;
   const accel=slow?-this.brakePower:this.onPedal?3.62-this.v*.104:-1.14;
   const before=this.v;
   this.v=Math.max(0,Math.min(this.ceiling,this.v+accel*dt));
   w.z+=(before+this.v)*.5*dt;
   this.checkHazard();this.checkStop()
  }else if(this.phase==='wait'){
   if(this.t>=this.dwell)this.show('release')
  }else if(this.phase==='release'){
   if(this.t>=2.38){
    this.show(this.road.turn?'depart':'clear');
    if(!this.road.turn)this.fx.push('ping')
   }
  }else if(this.phase==='depart'){
   this.busTravel=2.8*this.t*this.t;
   if(this.t>=4.85){
    this.show('clear');this.fx.push('ping')
   }
  }else if(this.phase==='crossing'){
   if(this.t>=this.event.j.until){
    this.event.j.passed=true;w.green=true;w.state='drive';this.show('clear');this.fx.push('ping')
   }
  }else if(this.phase==='clear'){
   this.busTravel=Math.min(this.road.turn?100:69,this.busTravel+dt*(this.road.turn?22:12));
   // A fresh press is required after a stop. Two feet on the pedals
   // or a gas key left held down must never pull into a crossing.
   if(!this.rearm&&this.onPedal&&!this.slowing)this.nextBlock()
  }else if(this.phase==='atGate'&&this.t>=1.07){
   this.show('won');this.fx.push('win')
  }
  this.updateWorld()
 }
}
if(typeof module!=='undefined')module.exports={CarTest};
