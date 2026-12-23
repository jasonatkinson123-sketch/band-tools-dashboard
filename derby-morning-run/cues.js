'use strict';
// HUD and controls share this decision, including after a pause or a stop.
const driveWords={
 branch:['Fallen branch','Rama caída'],snowbank:['Snowbank','Nieve acumulada'],ice:['Ice patch','Hielo'],
 steerBranch:['Avoid the branch','Esquiva la rama'],steerBank:['Dodge the snowbank','Evita la nieve'],
 iceAhead:['Ice ahead','Hay hielo'],iceGood:['Smooth coast','Avance suave'],iceHelp:['Traction assist','Ayuda de tracción'],
 glideNow:['Gliding over ice','Pasando sobre hielo'],slickSign:['Icy street','Calle helada'],
 coastAction:['Lift off gas','Suelta el pedal'],
 weatherTip:['Watch the road surface','Observa el pavimento'],
 weatherBody:['The later routes have busier crossings and shorter horn and photo windows. Rain and snow bring earlier brake cues. When you see ice, release Gas and let the bus coast. The game helps you through if you miss the cue.','En los últimos niveles hay más tráfico y menos tiempo para la bocina y la foto. Con lluvia o nieve, el aviso de frenar llega antes. Si ves hielo, suelta el acelerador. El bus te ayuda si no llegas a tiempo.'],
 dayHazards:['hazards','obstáculos'],weather:['Road conditions','Condiciones de la vía'],
 gas:['Gas','Acelerar'],wheelLabel:['Steering wheel','Volante'],
 holdGas:['Hold gas','Acelera'],easeUp:['Release gas','Suelta el pedal'],
 liftBrake:['Release brake','Suelta el freno'],
 continueTrip:['Keep rolling','Sigue avanzando'],
 beginTrip:['Ready to roll?','¿Listos para salir?'],
 busSoon:['Bus stop ahead','Parada de bus cerca'],
 gateSoon:['School ahead','Escuela cerca'],
 brakingNow:['Braking…','Frenando…'],
 closeSoon:['Closing the door…','Cerrando la puerta…'],
 waitCars:['Let the cars stop','Deja que paren los autos'],
 childrenIn:['Students boarding','Suben los estudiantes'],
 everyoneIn:['All aboard','Todos a bordo'],
 roadFree:['Road clear','Vía libre'],
 greenBusy:['Traffic is still crossing','Aún pasan autos'],
 crossBusy:['Let everyone cross','Deja que todos crucen'],
 redWait:['The light is red','El semáforo está en rojo'],
 duckWait:['Let the ducks cross','Deja pasar a los patos'],
 ballWait:['Look out for a child','Mira si viene un niño'],
 ducksSeen:['Ducks on the road','Patos en la calle'],
 ballSeen:['Ball on the road','Pelota en la calle'],
 steerClear:['Steer around it','Gira el volante'],
 steerHole:['Dodge the pothole','Esquiva el bache'],
 steerCone:['Avoid the cones','Evita los conos'],
 hornFront:['Car ahead isn’t stopping','El auto de enfrente no para'],
 hornBack:['Car behind isn’t stopping','El auto de atrás no para'],
 cameraSoon:['Wait for the gold frame','Espera el marco dorado'],
 nowPassing:['A car is passing','Un auto está rebasando'],
 tapHorn:['Sound horn','Toca la bocina'],
 tapPhoto:['Take photo','Toma la foto'],
 tapBrake:['Tap brake','Pulsa frenar'],
 pullSign:['Extend stop sign','Extiende la señal de alto'],
 pullHint:['Tap the sign or slide it left','Toca la señal o deslízala a la izquierda'],
 steerKeys:['Steer','Gira'],
 leftKeys:['or Z','o Z'],rightKeys:['or C','o C'],
 keyboard:['Keyboard controls','Controles del teclado'],
 lensFront:['FRONT','DELANTE'],lensRear:['REAR','DETRÁS'],
 photoWait:['WAIT','ESPERA'],pressKey:['Press','Pulsa'],holdKey:['Hold','Mantén'],
 stopSign:['STOP','ALTO'],
 atSchool:['Made it to school!','¡Llegaste a la escuela!'],
 cueTip:['Use the wheel and pedals','Usa el volante y los pedales'],
 cueBody:['Drag the wheel on the left to steer. Hold Gas to speed up, then lift to coast. Brake is right beside Gas. Use ↑ for gas and ↓ for brake. Steer left with ← or Z and right with → or C.','Gira el volante de la izquierda. Mantén Acelerar para ganar velocidad y suelta para avanzar por inercia. El freno está al lado. Usa ↑ para acelerar y ↓ para frenar. Gira a la izquierda con ← o Z y a la derecha con → o C.']
};
const cueDays=typeof module!=='undefined'?require('./route.js').driveDays:driveDays;
cueDays.forEach(d=>{driveWords['day'+d.level]=d.name});
function drivingCue(r){
 const cue=(title,why='',tone='notice',target='',time=0)=>({title,why,tone,target,time});
 const wait=why=>cue('hold',why,'wait');
 const go=why=>r.foot?cue('liftBrake',why,'wait'):r.gas&&!r.power?cue('easeUp',why,'wait'):cue('holdGas',why,'go','gas');
 const brake=(why,time)=>cue('tapBrake',why,'brake','brake',time);
 const note=r.message,risk=r.danger,photo=r.photoTarget,j=r.junction;
 if(risk)return cue('tapHorn',risk.rear?'hornBack':'hornFront','warn','horn',1-risk.age/risk.window);
 if(photo)return cue('tapPhoto','nowPassing','photo','photo',1-photo.age/photo.duration);
 if(r.canGo||r.roadClear)return go('roadFree');
 if(r.state==='arm')return cue('pullSign','pullHint','warn','arm');
 if(r.steerNow)return cue('steerClear',({pothole:'steerHole',cones:'steerCone',branch:'steerBranch',snowbank:'steerBank'})[r.hazard.type],'turn','steer');
 if(r.sliding)return cue(r.foot?'liftBrake':'coastAction','iceAhead','turn');
 if(r.state==='glide'&&!r.power&&!r.push&&r.v<1.65)return go('slickSign');
 if(r.state==='caution'){
  const h=r.hazard;
  return brake(h.type==='ducks'?'ducksSeen':'ballSeen',(h.z-15.8-r.z)/(h.z-15.8-h.start))
 }
 if(r.zone){
  const why=j?({sign:'approachStop',signal:'approachLight',walk:'walk'})[j.type]:r.idx===4?'gateSoon':'busSoon';
  return brake(why,(r.gap-r.brakeLimit)/(r.brakeRange-r.brakeLimit))
 }
 if(r.state==='crossing')return wait(!r.green?'redWait':j.type==='walk'?'crossBusy':'greenBusy');
 if(r.state==='watch')return wait(r.hazard.type==='ducks'?'duckWait':'ballWait');
 if(r.state==='board')return wait('childrenIn');
 if(r.state==='sweep')return cue('everyoneIn','','success');
 if(r.state==='close')return cue('closeSoon');
 if(r.state==='arrival'||r.state==='done')return cue('atSchool','','success');
 if(r.liveCam&&!r.liveCam.shot)return cue('cameraSoon','','prepare');
 if(r.free&&r.state!=='glide'&&!r.power&&!r.push&&r.v<2.55){
  const departed=r.idx&&r.z===r.stops[r.idx-1].z;
  return go(!r.z&&r.day.level>1?'day'+r.day.level:!r.z?'beginTrip':departed?'roadFree':'continueTrip')
 }
 if(note&&!['wait','stillComing','ignored','hazWait'].includes(note.id)){
  return cue(note.id,'',note.kind==='bad'?'error':note.kind==='good'?'success':'notice')
 }
 switch(r.state){
  case 'drive':
   if(j)return cue(j.type==='walk'?'approachWalk':j.type==='sign'?'approachStop':'approachLight');
   return cue(r.amber?'busSoon':r.idx===4?'gateSoon':'');
  case 'avoid':return cue('avoidNow');
  case 'glide':return cue('glideNow');
  case 'halting':case 'braking':return cue('brakingNow');
  case 'scan':return wait('waitCars');
  default:return cue('')
 }
}
if(typeof module!=='undefined')module.exports={drivingCue,driveWords};
