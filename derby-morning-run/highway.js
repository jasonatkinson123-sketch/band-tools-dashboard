'use strict';
// Distances in metres, speeds in m/s. The short approach and 25 mph
// town gate are game challenges, not a map of posted limits.
// One steering rack travels all the way from Route 8 into town. The
// roadway guides the car round long curves, leaving room to steer within
// a lane. A deliberate turn also asks for a lane change on the highway.
class CarWheel{
 constructor(){this.input=this.angle=this.offset=this.hold=this.kick=0;this.want=null}
 turn(value,freeway=false){
  const next=Math.max(-1,Math.min(1,value));
  if(freeway&&Math.abs(next)>=.46&&(Math.abs(this.input)<.46||this.input*next<0))this.want=next<0;
  // Give a quick tap enough travel for a visible, useful steering input.
  if(next){this.kick=next;this.hold=.19}
  this.input=next
 }
 release(){this.input=0;this.want=null;this.hold=0}
 tick(dt,v,day=1){
  this.hold=Math.max(0,this.hold-dt);
  const amount=this.input||(this.hold?this.kick:0);
  this.angle+=(amount-this.angle)*(1-Math.exp(-dt*(amount?15:9)));
  if(Math.abs(this.angle)<.0002&&!amount)this.angle=0;
  if(v<=0)return;
  const grip=day>=6?.72:day>=3?.87:1;
  const rate=Math.min(1,v/3.2)*grip*(amount?7.2:3.2);
  this.offset+=(this.angle*.81-this.offset)*(1-Math.exp(-dt*rate))
 }
}
class RouteEight{
 constructor(level=1){
  this.level=level;this.ceiling=(level>=5?43:level>=3?50:55)*.44704;
  this.fork=445;this.gate=572;this.clock=0;this.attempts=0;this.fx=[];
  this.reset(false)
 }
 reset(short=true){
  this.rack=new CarWheel();this.z=short?this.fork-174:0;this.v=short?this.ceiling*.8:0;
  this.left=short&&this.issue==='exit';this.side=this.left?1:0;
  this.change=null;this.turn=0;this.van=short?this.fork+100:this.level>3?37:49;
  this.vanVelocity=this.ceiling*.63;this.trafficStart=this.z;this.trafficTime=0;this.issue='';this.done=false;this.gapWait=0;
  this.entered=false;this.elapsed=0;this.checked=false;
  this.passed=false;this.briefed=short;this.stopPedals()
 }
 stopPedals(){this.rack.release();this.gas=this.brake=false;this.push=0;this.tap=0}
 pedal(p,v){
  if(this.done||this.issue||this.entered||!['gas','brake'].includes(p))return;
  this[p]=!!v;
  if(v&&p==='gas')this.push=this.v<2?.72:.12;
  if(v&&p==='brake'){this.tap=.27;this.push=0}
 }
 turnWheel(value){this.rack.turn(value,true)}
 // Cars keep a consistent headway within each lane. Retry positions
 // are relative to the ramp checkpoint, never back at mile zero.
 fleetPositions(){
  const left=this.trafficStart+87+this.trafficTime*(this.ceiling+.32);
  const right=Math.max(this.van+44,this.trafficStart+126+this.trafficTime*(this.ceiling+1.05));
  return [0,1,2,3].map(id=>({id,lane:id%2?0:-3.6,z:(id%2?right:left)+(id>1?78:0)}))
 }
 get gap(){return this.van-this.z}
 get mph(){return Math.ceil(this.v/.44704-1e-5)||0}
 get ramp(){return this.z>=this.fork}
 get nearExit(){return this.z>=this.fork-172}
 get inRange(){return this.v<=25*.44704}
 get distance(){return Math.max(0,(this.ramp?this.gate:this.fork)-this.z)}
 get space(){return this.gap>21||this.gap< -21}
 steer(left){
  if(this.done||this.issue||this.entered||this.change||this.ramp||this.left===left)return false;
  if(left&&this.nearExit||this.v<1.5)return false;
  if(!left&&!this.space){this.gapWait=1.45;return false}
  this.left=left;this.change={from:this.side,to:+left,t:0};
  this.fx.push('ping');return true
 }
 fail(reason){
  this.issue=reason;this.attempts++;this.stopPedals();this.fx.push('oops')
 }
 tick(dt){
  if(this.done||this.issue)return;
  this.clock+=dt;this.elapsed+=dt;this.gapWait=Math.max(0,this.gapWait-dt);
  this.push=Math.max(0,this.push-dt);this.tap=Math.max(0,this.tap-dt);
  this.rack.tick(dt,this.v,this.level);
  if(this.rack.want!==null&&!this.change){
   const left=this.rack.want;
   if(this.steer(left)||left===this.left||this.ramp||!this.rack.input)this.rack.want=null
  }
  if(this.change){
   const c=this.change,q=Math.min(1,(c.t+=dt)/1.16);
   this.side=c.from+(c.to-c.from)*q*q*(3-2*q);
   this.turn=(c.from-c.to)*.63*Math.sin(2*Math.PI*q);
   if(q===1){this.change=null;this.turn=0}
  }
  const before=this.v,brake=this.brake||this.tap>0;
  const vanSpeed=this.ceiling*.63;
  if(this.z>0||this.gas||this.push){
   // A van behind a merging player must also brake when the player stops.
   const following=(!this.left||this.side<.65)&&this.gap<0&&!this.ramp;
   const target=following?Math.min(vanSpeed,Math.max(0,this.v+(-this.gap-20)*.65)):vanSpeed;
   this.vanVelocity+=Math.min(2.8*dt,Math.max(-5*dt,target-this.vanVelocity));
   this.trafficTime+=dt;this.van+=this.vanVelocity*dt;
   if(following)this.van=Math.min(this.van,this.z-10)
  }
  // A following gap is preserved whichever lane the player chooses.
  let max=this.ceiling;
  if((!this.left||this.side<.65)&&!this.ramp&&this.gap>0){
   max=Math.min(max,vanSpeed+Math.max(0,this.gap-27)*.56)
  }
  const decel=this.level>=5?3.25:4.65;
  const drive=this.gas||this.push>0;
  let a=brake?-decel:this.v>max+.03?-3.9:drive?4.7-this.v*.064:0;
  if(!brake&&!drive&&a===0)a=this.v<.1?0:this.ramp&&this.inRange&&this.v>4?0:-.84;
  this.v=Math.max(0,before+a*dt);
  if(a>0)this.v=Math.min(this.v,max);
  if(this.v<.11&&!drive)this.v=0;
  this.z+=(before+this.v)*dt*.5;
  if(this.left&&this.gap< -21&&!this.passed){this.passed=true;this.fx.push('good')}
  if(!this.briefed&&this.nearExit){this.briefed=true;this.fx.push('ping')}
  if(this.ramp&&!this.checked){
   if(this.left||this.side>.54){this.fail('exit');return}
   this.checked=true;this.fx.push(this.inRange?'ping':'warn')
  }
  if(this.z>=this.gate){
   if(!this.inRange){this.fail('speed');return}
   // The next physics step runs on a Derby street with the same
   // velocity, pedals and wheel. The player stays in control at the sign.
   this.entered=true;this.done=true;this.fx.push('good')
  }
 }
 get cue(){
  if(this.issue)return this.issue==='exit'?'exitMiss':'tooQuick';
  if(this.entered)return 'welcomeCity';
  if(this.v<1.35&&!this.gas)return this.brake?'liftBrake':'holdGas';
  if(this.ramp){
   if(!this.inRange)return 'slowForTown';
   if(this.brake)return 'liftBrake';
   if(this.v<4.1)return 'softGas';
   return this.gas?'easeUp':'gateGood'
  }
  if(this.change)return 'settleLane';
  if(this.left&&!this.space&&(this.gapWait||this.nearExit||this.gap<8))return 'leaveSpace';
  if(this.nearExit)return this.left?'mergeExit':'rampSoon';
  if(this.left)return this.passed?'mergeExit':this.gas?'passSmooth':'holdGas';
  if(!this.passed&&this.gap<53&&this.v>12)return 'passOption';
  if(!this.gas&&this.v<this.ceiling*.82)return 'holdGas';
  return 'bridgeRun'
 }
}
if(typeof module!=='undefined')module.exports={RouteEight,CarWheel};
