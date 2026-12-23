'use strict';
Object.assign(words,{
 levels:['Levels','Niveles'],level:['Level','Nivel'],ofSeven:['of 7','de 7'],locked:['Locked','Bloqueado'],
 carPractice:['Car practice','Practicar en auto'],carMode:['Motorist challenge','Reto en auto'],tryIt:['Practice car lessons from levels you’ve finished.','Practica las lecciones de auto de los niveles que ya completaste.'],
 carTip:['Drive both vehicles','Conduce ambos vehículos'],
 levelOpen:['Finish each route by bus and then by car to unlock the next bus.','Completa cada ruta en bus y luego en auto para desbloquear el siguiente bus.'],
 bothDrives:['Drive the bus, then the car to unlock Bus ','Conduce el bus y luego el auto para desbloquear el bus '],
 carLeft:['Bus complete! Finish in the car to unlock Bus ','¡Bus completado! Termina en auto para desbloquear el bus '],
 lastDrives:['Finish both drives to become a Derby road champion.','Completa los dos viajes para ganar el campeonato de Derby.'],
 lastCar:['Finish in the car to become a Derby road champion.','Termina en auto para ganar el campeonato de Derby.'],
 nextBusWon:['Bus % unlocked!','¡Bus % desbloqueado!'],
 busStep:['Drive bus','Conducir bus'],carStep:['Drive car','En auto'],
 levelDone:['Route mastered','Ruta superada'],champion:['Derby road champion','Campeón vial de Derby'],
 nextLevel:['Next level','Siguiente nivel'],
 resumeCar:['Resume in car','Seguir en auto'],practiceWon:['Practice complete','Práctica completa'],
 chooseLesson:['Choose another lesson','Otra lección'],cardWon:['Level complete','Nivel superado'],
 finishBus:['Drive again','Conducir otra vez'],schoolTrip:['Bus report','Informe del bus'],
 campaignDone:['All seven buses and every car lesson complete! Try the other school destinations for all 35 routes.','¡Completaste los siete buses y las lecciones en auto! Prueba las otras escuelas para completar las 35 rutas.'],
 practiceOnly:['Practice only. Finish a bus run and its car challenge to earn a level.','Solo práctica. Completa la ruta en bus y el reto en auto para ganar un nivel.'],
 visitedLevels:['Buses mastered','Buses superados'],stage:['Scene','Escena'],rightAway:['You’re driving the car','Conduces el auto'],
 nowYou:['All 8 students arrived. Now you’re driving a car.','Llegaron los 8 estudiantes. Ahora conduces un auto.'],
 behindBus:['You’re following a school bus. Watch its lights.','Sigues a un bus escolar. Mira sus luces.'],
 faceBus:['A school bus is coming from the other direction.','Un bus viene en sentido contrario.'],
 dividedRoad:['The bus is across a concrete barrier. Watch both sides.','El bus está al otro lado de una barrera de concreto. Observa ambos lados.'],
 byMedian:['The bus is on your side of the concrete barrier.','El bus está de tu lado de la barrera.'],
 fourLanes:['Four lanes. Only painted lines separate traffic.','Cuatro carriles. Solo hay líneas pintadas entre ambos sentidos.'],
 sideRoad:['You plan to turn right. A bus is loading on that street.','Quieres girar a la derecha. Allí suben niños a un bus.'],
 followRoad:['Two lanes','Dos carriles'],acrossRoad:['Oncoming bus','Bus de frente'],wideRoad:['Painted lines','Líneas pintadas'],
 wallRoad:['Concrete barrier','Barrera de concreto'],sameRoad:['Same side','Mismo lado'],turnRoad:['Right turn','Giro a la derecha'],
 redFlash:['Flashing red','Rojas intermitentes'],yellowFlash:['Flashing yellow','Amarillas intermitentes'],noFlash:['Lights off','Luces apagadas'],
 startCar:['Start driving','Conducir'],easeOff:['Slow down','Bajar la velocidad'],overtake:['Pass the bus','Rebasar'],
 brakeCar:['Brake','Frenar'],keepGoing:['Keep going','Seguir'],stay:['Wait','Esperar'],goCar:['Go','Avanzar'],
 required:['Stop required','Debo parar'],careful:['May proceed','Puedo seguir'],turnNow:['Turn right','Girar ahora'],
 five:['5 ft','5 pies'],ten:['10 ft','10 pies'],three:['3 ft','3 pies'],retryScene:['Try again','Reintentar'],nextScene:['Next scene','Siguiente escena'],
 ft:['ft','pies'],toLine:['to line','a la línea'],toBus:['to bus','al bus'],
 watchBus:['Watch the bus and read the road.','Observa el bus y la carretera.'],
 amberAsk:['The yellow lights are flashing. What do you do?','Parpadean las luces amarillas. ¿Qué haces?'],
 approachRed:['Get ready to stop. Watch for red.','Prepárate para parar. Mira las luces.'],
 redAsk:['The bus is stopped with red lights flashing. Your move?','El bus está parado con luces rojas. ¿Qué haces?'],
 wallAsk:['The bus is across the barrier. Must you stop for it?','El bus está al otro lado de la barrera. ¿Debes parar por él?'],
 turnAsk:['You want to turn toward this loading bus. What do you do?','Quieres girar hacia este bus que recoge niños. ¿Qué haces?'],
 questionGap:['In Connecticut, what is the minimum stopping distance from the bus?','En Connecticut, ¿a cuántos pies del bus debes parar como mínimo?'],
 waitingAsk:['The red lights are still flashing. Is it time to go?','Las luces rojas siguen parpadeando. ¿Puedes avanzar?'],
 riderWait:['Stay stopped. Check for children and watch the bus.','Sigue parado. Mira si hay niños y observa el bus.'],
 safeClear:['Lights off, arm in, bus moving. The road is clear.','Luces apagadas, señal guardada y bus en marcha. La vía está libre.'],
 rollOut:['Safe decision. Keep watching for pedestrians.','Buena decisión. Sigue atento a los peatones.'],
 safeStop:['Braking to a full stop…','Frenando hasta parar…'],
 rightChoice:['Good decision','Buena decisión'],reviewRule:['Let’s try that scene again','Repite la escena'],
 keysHelp:['Tap a choice or use the number keys','Pulsa una opción o usa los números'],
 yellowRule:['Yellow means slow down and prepare to stop. Never race past the bus.','Amarillo indica que debes reducir la velocidad y prepararte para parar. No aceleres para rebasar.'],
 redRule:['Flashing red means stop immediately, at least 10 feet from the bus. Stay stopped while the lights flash.','Con luces rojas intermitentes, detente de inmediato a 10 pies o más del bus. Espera hasta que se apaguen.'],
 gapRule:['Stop at least 10 feet from the front or rear of the bus. More space is fine.','Detente a 10 pies o más del frente o la parte trasera del bus. Puedes dejar más espacio.'],
 frontRule:['Both directions must stop on this road. Stay at least 10 feet from the front of the bus.','En esta calle ambos sentidos deben parar. Deja al menos 10 pies frente al bus.'],
 paintRule:['Painted lines do not divide the road physically. All four lanes must stop for flashing red lights.','Las líneas pintadas no son una barrera. Los cuatro carriles deben parar cuando parpadean las luces rojas.'],
 barrierRule:['On this divided road, the bus is across a physical barrier. You may proceed on your side if it is safe.','En esta vía dividida, el bus está al otro lado de una barrera física. Puedes seguir si es seguro.'],
 sameRule:['The bus is on your side of the barrier. Stop at least 10 feet away and wait for the red lights to go out.','El bus está de tu lado de la barrera. Para al menos a 10 pies y espera a que se apaguen las luces rojas.'],
 turnRule:['Wait at the intersection. Do not turn toward a bus that is loading or unloading children.','Espera en el cruce. No gires hacia un bus mientras suben o bajan niños.'],
 waitRule:['Stay stopped while red lights flash. Wait for the arm to fold in and check for children before moving.','Sigue parado mientras parpadeen las luces rojas. Espera a que se guarde la señal y mira si hay niños antes de avanzar.'],
 goodGap:['Good gap · Red lights','Buena distancia · Luces rojas'],
 carSaved:['Your bus run is saved. You can return to this car challenge from the map.','La ruta se guardó. Puedes volver a este reto desde el mapa.'],
 titleCourse:['Your seven levels','Tus siete niveles'],challengeDone:['Car challenge passed','Reto en auto superado'],
 practicePause:['Practice paused','Pausa de práctica'],busScore:['Bus score','Puntos en bus'],safeBadge:['Safe driver','Conducción segura'],
 schoolAll:['All 35 routes complete!','¡Completaste las 35 rutas!'],
 carPause:['Car challenge paused','Reto en pausa'],readyLevel:['Available','Disponible']
});
const motor=$('#motor'),windshield=$('#windshield'),carPanel=$('#carPanel'),carBtns=$('#carButtons');
let trial=null,carActive=false,carFrame=0,carTime=0,carShown='',carResult=null,carry=null,returnReport=false;
const levelText=n=>t('level')+' '+n+' '+t('ofSeven');
const getBus=n=>fleet.find(b=>b.num===n);
function dayIcon(d){
 const snow='<path d="M13 3v20M4.4 8l17.2 10M4.4 18 21.6 8M10 5l3 3 3-3M10 21l3-3 3 3M5 12l4-1-1-4m13 5-4-1 1-4M5 14l4 1-1 4m13-5-4 1 1 4"/>';
 const sun='<circle cx="13" cy="13" r="5"/><path d="M13 2v3m0 16v3M2 13h3m16 0h3M5 5l2 2m12 12 2 2M5 21l2-2M19 7l2-2"/>';
 const water='<path d="M7 15H6a4.2 4.2 0 0 1 0-8.4A6.4 6.4 0 0 1 18 7a4 4 0 0 1 1 8h-2M9 13l-3 7m8-7-4 10m8-5-2 5"/>';
 return d.sky==='rush'?icon('auto'):'<svg aria-hidden="true" viewBox="0 0 26 26">'+(d.winter?snow:d.wet?water:sun)+'</svg>'
}
function dayTitle(day){return day.name[es]+' · '+day.hazards+' '+t('dayHazards')}
function levelHeader(b){
 const n=course.level(b.num),done=course.count;
 $('#practice').hidden=done===0;
 const pending=course.pending(b.num,b.campus.id);
 put($('#progress'),done+' / 7');
 $('#badges').innerHTML=lessons.map((l,i)=>'<em class="'+(i<done?'earned':i===done?'next':'')+'"></em>').join('');
 $('#levels').setAttribute('aria-label',t('levels')+' · '+done+' / 7');
 $('#practice').setAttribute('aria-label',t('carPractice'));$('#practice').title=t('carPractice');
 put($('#choose'),levelText(n));
 const day=driveDays[n-1],forecast=$('#forecast');
 forecast.dataset.sky=day.sky;
 forecast.innerHTML=dayIcon(day)+'<span>'+dayTitle(day)+'</span>';
 const medal=course.medal(b),passed=course.passed(b.num,b.campus.id)&&course.best(b);
 const activeRoute=n===done+1;
 let plan;
 if(activeRoute&&n<7)plan=t(pending?'carLeft':'bothDrives')+course.number(n+1)+'.';
 else if(activeRoute)plan=t(pending?'lastCar':'lastDrives');
 else plan=t(pending?'carSaved':medal?'shieldWon':passed?'badgeTry':'levelOpenReplay');
 put($('#plan'),plan);
 const btn=$('#start');
 btn.classList.toggle('pending',!!pending);
 btn.disabled=!!pending;
 btn.querySelector('use').setAttribute('href','#i-'+(pending?'check':'bus'));
 put($('#start span'),pending?t('runDone'):t(es?'bus':'busStep')+' '+b.num);
 const drive=$('#iron');
 drive.disabled=!course.unlockCar(b);
 drive.classList.toggle('earned',medal);
 drive.classList.toggle('pending',!!pending);
 drive.title=drive.disabled?t('unlockIron'):medal?t('shieldWon'):t('iron');
 drive.querySelector('.seal').toggleAttribute('hidden',!drive.disabled&&!medal);
 drive.querySelector('.seal use').setAttribute('href',drive.disabled?'#i-lock':'#i-shield');
 put($('#iron span'),pending?.chosen?t('resumeIron'):t('iron'))
}
$('#iron').onclick=()=>{
 if(modal||home.hidden||active||carActive)return;
 const b=town.selected;
 if(!course.unlocked(b.num))return;
 if(!course.pending(b.num,b.campus.id)&&!course.replay(b))return;
 startTrial(course.level(b.num),false,true)
};
$('#levels').onclick=()=>openDialog('journey');
$('#practice').onclick=()=>{if(course.count)openDialog('practice')};
$('#carPause').onclick=()=>pauseCar();
function schoolArrived(){
 const {points,cash,stars,checks,assists,missed,saved,smooth,unneeded,clearMoves}=state;
 const photos=state.photos.map(({num,place,plate,side})=>({num,place,plate,side}));
 const crossings=state.junctions.map(({type,flip,greenAt,until,walkers,second,flow,interval,stride})=>({type,flip,greenAt,until,walkers,second,flow,interval,stride}));
 course.arrive(state.bus,{layout:state.layout.slice(),entered:false,conditions:state.level,crossings,points,cash,stars,checks,assists,missed,saved,smooth,unneeded,clearMoves,photos});
 honors.bus()
}
function stopTrial(){
 hideRoad();
 carActive=false;cancelAnimationFrame(carFrame);motor.hidden=true;trial=null;carShown='';returnReport=false;
}
function startTrial(level,practice=false,reload=false){
 score.stop();
 const selected=town.selected;
 if(practice){
  if(!course.canPractice(level))return
 }else if(!course.unlocked(selected.num)||level!==course.level(selected.num)||!course.pending(selected.num,selected.campus.id))return;
 stopFrame();stopTrial();dismiss();home.hidden=true;play.hidden=true;motor.hidden=false;
 const bus=town.selected;
 carry=practice?null:course.pending(bus.num,bus.campus.id);
 if(!practice&&!carry){back();return}
 if(reload){high=false;state={...carry,bus,state:'done',day:driveDays[carry.conditions-1]||driveDays[0]}}
 if(practice)state=null;
 trial=practice?new DriverTrial(level,true):new CarTest(level,bus,carry);
 if(practice)trial.goal=(level-1)%goals.length;
 $('#savings').dataset.sum='';
 $('#driveBar').hidden=practice;
 if(!practice)$('#driveBar').innerHTML='<i></i>'+bus.marks.map(m=>'<em style="left:'+100*m+'%"></em>').join('');
 carResult=null;
 motor.setAttribute('aria-label',t(practice?'carPractice':'carMode'));
 $('#carPause').setAttribute('aria-label',t('pause'));
 $('#carPause').title=t('pause');
 Visuals.prepare(bus);
 if(practice){resumeCar();return}
 if(!trial.chosen){
  approach=new RouteEight(level);manualLayout(true);drawRoad();beginDrive()
 }else if(!trial.entered)roadStart(false);
 else{manualLayout(false);resumeCar()}
}
function carMotion(){
 const r=trial;
 if(!r)return false;
 if(r.phase==='across'||r.phase==='atGate'||r.phase==='intro'||r.phase==='passed'||r.phase==='wrong'||r.phase==='won')return false;
 if(['parking','junction'].includes(r.phase)&&r.t>2.66)return false;
 if(r.phase==='red'&&r.t>=4.81||r.phase==='amber'&&r.t>=2.31||r.phase==='clear'&&r.busTravel>=(r.road.turn?90:22))return false;
 return !['distance','wait'].includes(r.phase)
}
let lampFrame=-1,weatherFrame=-1,carCadence=1/60;
function carLoop(now){
 if(!carActive||!trial)return;
 const elapsed=(now-carTime)/1000;
 const dt=Math.min(.078,Math.max(0,elapsed));carTime=now;
 if(trial.manual&&dt>0){
  carCadence+=.14*(dt-carCadence);
  adaptDetail(elapsed,carCadence)
 }
 const prior=trial.phase;
 const parts=Math.max(1,Math.ceil(dt*60));
 if(trial.manual){stepRoad(dt,parts);return}
 for(let i=0;i<parts;i++)trial.tick(dt/parts);
 if(prior!==trial.phase||carMotion()||trial.iron&&trial.world.day.level>=3&&Math.floor(trial.clock*24)!==weatherFrame||Math.floor(trial.clock*2.3)!==lampFrame)drawCar();
 while(trial.fx.length)AUDIO.effect(trial.fx.shift());
 AUDIO.motor(Math.min(10,trial.speed/3.28));
 if(trial.phase==='won'){winCar();return}
 carFrame=requestAnimationFrame(carLoop)
}
function resumeCar(){
 score.stop();
 dismiss();if(!trial)return;
 cancelAnimationFrame(carFrame);AUDIO.init();carActive=true;carTime=performance.now();
 drawCar();carFrame=requestAnimationFrame(carLoop)
}
function pauseCar(){
 if(!carActive)return;
 if(approach){roadPanel('pause');return}
 if(trial.manual)release8();
 carActive=false;cancelAnimationFrame(carFrame);AUDIO.hush();openDialog('pit')
}
function carKey(e){
 if(modal){
  if(e.repeat)return;
  if((modal==='pit'||modal==='road8'&&!approach.issue&&!approach.done)&&e.code==='KeyP')resumeCar();
  else if(modal==='goal'&&/^[1-4]$/.test(e.key)){e.preventDefault();pickGoal(+e.key-1)}
  // Enter and Space belong to the focused control, including the map and
  // close buttons. Keep the shortcut when focus is outside a button.
  else if((modal==='retryCar'||modal==='citation'&&trial.manual)&&
     (e.key==='1'||(['Enter','Space'].includes(e.code)&&!document.activeElement?.closest('button')))){
   e.preventDefault();retryBlock()
  }
  else if(modal==='citation'&&e.key==='1'){e.preventDefault();resumeCar();chooseCar('retryScene')}
  return
 }
 if(!carActive||e.repeat)return;
 if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();pauseCar();return}
 if(trial.manual){const kind=driveKeys[e.code];if(kind){e.preventDefault();down8(kind,e.code)}return}
 const options=trial.inputs||trial.choices;
 let action=options[Number(e.key)-1];
 if(e.code==='ArrowDown'&&options.includes('brakeCar'))action='brakeCar';
 if(e.code==='ArrowUp'&&options.includes('goCar'))action='goCar';
 if((e.code==='Enter'||e.code==='Space')&&options.length===1&&document.activeElement?.tagName!=='BUTTON')action=options[0];
 if(action){e.preventDefault();chooseCar(action)}
}
function chooseCar(action){
 if(!carActive||!trial||trial.manual)return;
 if(!trial.act(action))return;
 document.activeElement?.blur();
 if(!trial.practice)course.checkpoint(town.selected,trial.part,trial.errors,trial.fines,trial.goal,trial.chosen,trial.entered);
 drawCar();
 if(trial.phase==='wrong'&&trial.cited){AUDIO.effect('shutter');trial.fx.length=0;showTicket()}
}
carBtns.onclick=e=>{const el=e.target.closest('[data-car]');if(el)chooseCar(el.dataset.car)};
function roadLabel(r){
 if(r.iron&&r.ordinary)return 'intersection';
 if(r.watching||r.phase==='clear'||r.phase==='across')return 'checkWay';
 if(r.iron&&r.activeStop&&!r.road.turn)return 'readRoad';
 if(r.iron&&r.campus)return 'destination';
 return r.road.turn?'turnRoad':r.oppositeMedian?'wallRoad':r.road.median?'sameRoad':r.road.wide?'wideRoad':r.road.front?'acrossRoad':'followRoad'
}
function promptFor(r){
 if(r.iron){
  if(r.phase==='intro')return r.chosen?'backInCar':'withMe';
  if(r.phase==='roll')return r.campus?'parkSoon':r.road.turn?'sideRoad':r.ordinary?'watchBothSides':r.road.wide?'findDivider':'watchRoad';
  if(r.phase==='red'&&!r.road.turn)return 'yourMove';
  if(r.phase==='wait'||r.phase==='release')return 'watchRed';
  if(r.phase==='depart')return r.road.turn?'pathBusy':'safeClear';
  if(r.phase==='junction')return r.kind+'Ask';
  if(r.phase==='parking')return 'stopAtGate';
  if(r.phase==='slowJunction')return 'safeStop';
  if(r.phase==='crossing')return 'watchTraffic';
  if(r.phase==='across')return 'readyCar';
  if(r.phase==='atGate'||r.phase==='won')return 'gateRule'
 }
 switch(r.phase){
  case 'intro':return !r.practice&&r.part===0?'nowYou':r.road.turn?'sideRoad':r.oppositeMedian?'dividedRoad':r.road.median?'byMedian':r.road.wide?'fourLanes':r.road.front?'faceBus':'behindBus';
  case 'roll':return r.road.turn?'sideRoad':r.oppositeMedian?'dividedRoad':r.road.median?'byMedian':r.road.wide?'fourLanes':r.road.front?'faceBus':'watchBus';
  case 'amber':return 'amberAsk';
  case 'slowing':return 'approachRed';
  case 'red':return r.road.turn?'turnAsk':r.oppositeMedian?'wallAsk':'redAsk';
  case 'distance':return 'questionGap';
  case 'stop':return 'safeStop';
  case 'wait':return 'waitingAsk';
  case 'release':case 'depart':return 'riderWait';
  case 'clear':return 'safeClear';
  case 'leave':return 'rollOut';
  case 'wrong':return r.fail;
  default:return r.reason||r.lessonKey
 }
}
function drawCar(){
 const r=trial;
 if(!r)return;
 if(trial.manual){drawRoad();return}
 lampFrame=Math.floor(r.clock*2.3);weatherFrame=Math.floor(r.clock*24);
 Visuals.carView(windshield,r,town.selected,r.iron?Math.max(.64,renderBudget):Math.max(.80,renderBudget));
 budgetMeter(r);
 if(r.iron){
  $('#driveBar i').style.width=100*r.progress+'%';
  const index=r.streetIndex;
  put($('#carLevel strong'),index<4?DerbyPlaces.of(r.bus.num)[index].label:r.bus.campus.name);
  put($('#carLevel small'),t('iron')+' · '+t('bus')+' '+r.bus.num)
 }
 const lamp=$('#carLights');
 lamp.hidden=r.iron&&r.lights==='off';
 lamp.className=r.lights+(lampFrame%2?' alt':'');
 put($('#carLights span'),t(r.lights==='red'?'redFlash':r.lights==='amber'?'yellowFlash':'noFlash'));
 put($('#mph'),Math.round(r.speed/1.46667));
 $('#gapBox').hidden=r.iron&&(r.campus||r.phase==='roll'||r.phase==='intro'||r.phase==='crossing'||r.phase==='across')||r.phase==='depart'||r.phase==='leave'||r.phase==='passed'||r.phase==='clear'||r.phase==='won';
 put($('#gapFt'),Math.max(0,Math.floor(r.distance))+' '+t('ft'));
 put($('#gapLabel'),t(r.road.turn||r.ordinary?'toLine':'toBus'));
 const token=es+'-'+r.phase+'-'+r.part;
 if(carShown===token)return;
 carShown=token;
 if(!r.iron){
 put($('#carLevel small'),(r.practice?t('carPractice'):t('level')+' '+r.level+' · '+t('carMode'))+(r.lesson.parts.length>1?' · '+(r.part+1)+' / '+r.lesson.parts.length:''));
 put($('#carLevel strong'),r.lesson.name[es])
 }
 carPanel.dataset.phase=r.phase;
 put($('#carText small'),r.phase==='wrong'?t(r.cited?'reviewRule':'adviceOnly'):r.phase==='passed'?t('rightChoice'):r.phase==='intro'&&!r.practice?t('bus')+' '+town.selected.num+' · '+(carry?.points||0)+' pts':t(roadLabel(r)));
 put($('#carText strong'),t(promptFor(r)));
 const options=r.inputs||r.choices;
 const textFor=k=>r.phase==='red'&&!r.road.turn?k==='brakeCar'?'required':'careful':k;
 const mask=es+'-'+options.map(textFor).join(',');
 if(carBtns.dataset.mask===mask)return;
 carBtns.dataset.mask=mask;
 carBtns.innerHTML=options.map((s,i)=>'<button data-car="'+s+'" class="'+(options.length===1?'primary':'decision')+'"><kbd>'+(i+1)+'</kbd>'+t(textFor(s))+'</button>').join('');
 carBtns.hidden=!options.length
}
function winCar(){
 if(trial.manual)release8();
 carActive=false;AUDIO.motor(-1);
 carResult={fresh:!trial.practice&&course.finish(town.selected,trial),level:trial.level};
 if(carResult.fresh&&course.count<7)write('bus',course.number(course.next));
 honors.result(true)
}
function showCourseDialog(kind){
 modal=kind;
 const b=town.selected,done=course.count;
 const btn=(id,cmd,main=false)=>'<button data-road="'+cmd+'" class="'+(main?'primary':'subAction')+'">'+t(id)+'</button>';
 const practice=kind==='practice';
 const base=(title,tag)=>'<button class="close" data-cmd="cancel" aria-label="'+t('closeDialog')+'">'+icon('close')+'</button><div class="eyebrow">'+tag+'</div><h2 id="popTitle">'+title+'</h2>';
 let html='';
 if(kind==='journey'||practice){
  html+=base(t(practice?'carPractice':'titleCourse'),practice?'DERBY · CT':done+' / 7 · '+t('visitedLevels'));
  html+='<p class="levelNote">'+t(practice?'tryIt':done===7?'campaignDone':'levelOpen')+'</p><div class="levelList">';
  for(let i=1;i<=7;i++){
   const n=course.number(i),won=i<=done;
   const lock=practice?!course.canPractice(i):!course.unlocked(n);
   const inCar=b.num===n?!!course.pending(n,b.campus.id):!!course.pendingSchool(n,b.campus.id);
   const label=t('bus')+' '+n+' · '+getBus(n).name;
   const status=lock?'locked':won?'complete':inCar?'carStep':'busStep';
   const suffix=practice&&!lock?lessons[i-1].parts.length+' '+(es?'esc.':'sc.'):t(status);
   const detail=practice?lessons[i-1].name[es]:label+'<small>'+dayTitle(driveDays[i-1])+'</small>';
   const mark=lock?'lock':practice?'auto':won?'check':inCar?'auto':'bus';
   html+='<button data-level="'+i+'" class="'+(won&&!practice?'won':!lock&&!practice?'active':'')+'" '+(lock?'disabled':'')+'><b>'+i+'</b><span>'+detail+'</span><small>'+suffix+'</small>'+icon(mark)+'</button>'
  }
  html+='</div>';
  if(!practice&&done===7)html+=town.success();
  html+='<div class="courseActions">'+btn('exit','map')+(!practice&&done?btn('carPractice','practice'):'')+'</div>'
 }else if(kind==='pit'){
  html+=base(t(trial.practice?'practicePause':'carPause'),t('level')+' '+trial.level);
  html+=(trial.iron?ironMap():'')+'<p>'+(trial.manual?t('carStreets'):trial.lesson.name[es])+'</p><p class="levelNote">'+t(trial.practice?'practiceOnly':'carSaved')+'</p>'+btn('resume','resume',true)+'<div class="courseActions">'+btn('exit','map')+btn('retryScene','retry')+'</div>'
 }
 if(kind==='journey'&&course.graduated)html+=honors.reviewButton();
 $('#popBody').innerHTML=html;pop.dataset.panel=kind;pop.setAttribute('aria-labelledby','popTitle');
 if(!pop.open)pop.showModal();pop.scrollTop=0;if(kind==='pit'){showIronMap();honors.addMixer()}
}
function courseClick(button,keyboard){
 const {goal,level,road}=button.dataset;
 if(goal!==undefined){pickGoal(Number(goal));return true}
 if(level){
  const n=Number(level);
  const demo=modal==='practice';
  if(demo)startTrial(n,true);
  else if(n>=1&&n<=course.next){dismiss();town.select(getBus(course.number(n)));town.guideStart(keyboard)}
  return true
 }
 if(!road)return false;
 switch(road){
  case 'map':back();break;
  case 'repeatRide':startRampPractice();break;
  case 'retryRamp':approach.reset(true);resumeCar();break;
  case 'notice':if(trial.manual)retryBlock();else resumeCar();break;
  case 'retryFine':if(trial.manual)retryBlock();else{resumeCar();chooseCar('retryScene')}break;
  case 'ironAgain':{
   const b=town.selected;
   if(course.replay(b))startTrial(course.level(b.num),false,true);
   break
  }
  case 'practice':back();openDialog('practice');break;
  case 'resume':resumeCar();break;
  case 'retry':if(trial.manual)retryBlock();else{trial.startPart();carShown='';resumeCar()}break;
  case 'again':startTrial(trial.level,true);break;
  case 'replay':back();start();break;
  case 'report':returnReport=true;openDialog('end');break;
  case 'next':back();town.select(getBus(course.current));town.guideStart(true);break
 }
 return true
}

// The expressway is a playable lead-in to the car test. Free practice
// shares those controls but never writes a level or a school checkpoint.
let approach=null,quickRide=false,grip8=null,swipe8=null,arrivalFrame=null;
const strip8=$('#road8'),pedals8=new Map(),rim8=$('#carRim'),wheel8=$('#carWheel');
function carLive(){return trial?.manual&&carActive&&!modal}
function driver(){return approach||trial}
function release8(){
 pedals8.clear();grip8=swipe8=null;wheel8.classList.remove('gripped');
 if(trial?.manual)driver().stopPedals()
}
function steerKeys8(){
 if(!carLive()||grip8)return;
 const keys=[...pedals8.values()];
 driver().turnWheel(Number(keys.includes('right'))-Number(keys.includes('left')))
}
function down8(kind,token){
 if(!carLive())return;
 pedals8.set(token,kind);
 if(kind==='left'||kind==='right')steerKeys8();
 else driver().pedal(kind,true)
}
function up8(token){
 const kind=pedals8.get(token);
 if(!kind)return;
 pedals8.delete(token);
 if(kind==='left'||kind==='right')steerKeys8();
 else if(carLive()&&![...pedals8.values()].includes(kind))driver().pedal(kind,false)
}
document.addEventListener('keyup',e=>up8(e.code));
window.addEventListener('blur',()=>{if(carLive())pauseCar()});
for(const btn of all('[data-ride]')){
 const kind=btn.dataset.ride;
 btn.onpointerdown=e=>{
  if(e.button!==0||!carLive())return;
  e.preventDefault();btn.setPointerCapture(e.pointerId);down8(kind,e.pointerId)
 };
 btn.onpointerup=btn.onpointercancel=btn.onlostpointercapture=e=>up8(e.pointerId);
 btn.onclick=e=>{if(!e.detail){down8(kind,'assist');up8('assist')}}
}
// A finger can rotate the rim, drag across its hub or tap either edge.
// Each pointer is captured separately so the accelerator can stay held.
wheel8.onpointerdown=e=>{
 if(!carLive()||e.button!==0||grip8)return;
 e.preventDefault();wheel8.setPointerCapture(e.pointerId);
 const r=wheel8.getBoundingClientRect(),radius=r.width/2,cx=r.left+radius,cy=r.top+r.height/2;
 const x=e.clientX-cx,y=e.clientY-cy;
 grip8={id:e.pointerId,cx,cy,radius,x,y,angle:Math.atan2(y,x),rotation:0,
  initial:driver().rack.angle,moved:false,edge:Math.abs(x)>radius*.47&&Math.abs(y)<radius*.5};
 if(grip8.edge)driver().turnWheel(Math.sign(x));
 wheel8.classList.add('gripped')
};
wheel8.onpointermove=e=>{
 const q=grip8;if(!carLive()||!q||q.id!==e.pointerId)return;
 const x=e.clientX-q.cx,y=e.clientY-q.cy,dx=x-q.x,dy=y-q.y;
 if(!q.moved&&Math.hypot(dx,dy)<4)return;
 q.moved=true;
 const a=Math.atan2(y,x),step=a-q.angle;
 q.rotation=clamp(q.rotation+Math.atan2(Math.sin(step),Math.cos(step)),-1.55,1.55);q.angle=a;
 const drag=Math.hypot(q.x,q.y)<q.radius*.5||Math.abs(dx)>Math.abs(dy)*1.12&&q.y<q.radius*.32;
 driver().turnWheel(q.initial+(drag?dx/(q.radius*.69):q.rotation/.94))
};
wheel8.onpointerup=wheel8.onpointercancel=wheel8.onlostpointercapture=e=>{
 if(grip8?.id!==e.pointerId)return;
 grip8=null;wheel8.classList.remove('gripped');steerKeys8()
};
windshield.onpointerdown=e=>{
 if(!carLive())return;
 swipe8={x:e.clientX,y:e.clientY,id:e.pointerId};windshield.setPointerCapture(e.pointerId)
};
windshield.onpointermove=e=>{
 if(!carLive()||swipe8?.id!==e.pointerId||grip8)return;
 const dx=e.clientX-swipe8.x;
 if(Math.abs(dx)>12&&Math.abs(dx)>Math.abs(e.clientY-swipe8.y))driver().turnWheel(dx/60)
};
windshield.onpointerup=windshield.onpointercancel=windshield.onlostpointercapture=e=>{
 if(swipe8?.id===e.pointerId){swipe8=null;steerKeys8()}
};
function hideRoad(){
 release8();approach=null;quickRide=false;arrivalFrame=null;strip8.hidden=true;
 motor.classList.remove('route8','city','manual');carPanel.hidden=false;
 $('#savings').hidden=false;$('#meters').hidden=false;carShown=''
}
function manualLayout(highway){
 strip8.hidden=false;motor.classList.add('manual');motor.classList.toggle('route8',highway);motor.classList.toggle('city',!highway);
 carPanel.hidden=true;$('#carLights').hidden=true;$('#savings').hidden=highway;$('#meters').hidden=true;
 $('#driveBar').hidden=highway;$('#nav8').hidden=!highway;
 motor.setAttribute('aria-label',t(quickRide?'ridePractice':'iron'));
 document.activeElement?.blur()
}
function saveCar(){
 if(!trial?.manual||trial.practice)return;
 const r=trial,b=r.bus,row=course.record(b.num,b.campus.id);
 if(!row.pending)return;
 course.save(b.num,b.campus.id,{...row,pending:{...row.pending,driveVersion:1,
  part:r.part,goal:r.goal,errors:r.errors+(approach?.attempts||0),fines:r.fines,
  avoided:r.avoided,bumps:r.bumps,chosen:r.chosen,entered:r.entered}})
}
function roadStart(free){
 release8();quickRide=free;approach=new RouteEight(trial.level);manualLayout(true);resumeCar()
}
$('#quick8').onclick=()=>{if(!modal&&!home.hidden)Valley.brief('highway')};
function startRampPractice(){
 stopFrame();stopTrial();dismiss();home.hidden=true;play.hidden=true;motor.hidden=false;
 const b=town.selected;
 trial=new CarTest(course.level(b.num),b,{chosen:true},true);
 $('#carPause').setAttribute('aria-label',t('pause'));$('#carPause').title=t('pause');
 $('#driveBar').innerHTML='<i></i>'+b.marks.map(m=>'<em style="left:'+100*m+'%"></em>').join('');
 $('#savings').dataset.sum='';carResult=null;Visuals.prepare(b);roadStart(true)
};
function roadPanel(k){
 carActive=false;cancelAnimationFrame(carFrame);AUDIO.motor(-1);release8();
 modal='road8';pop.dataset.panel='pit';
 const pause=k==='pause',miss=k==='exit';
 const heading=pause?'ridePause':miss?'exitMiss':'tooQuick';
 const next=pause?'resume':'retryRamp';
 let html='<button class="close" data-road="'+(pause?'resume':'map')+'" aria-label="'+t('closeDialog')+'">'+icon('close')+'</button><div class="eyebrow">'+t('highway')+' · '+t(quickRide?'tryRoute':'iron')+'</div><h2 id="popTitle">'+t(heading)+'</h2>';
 if(k==='speed')html+='<div class="badgeWin">'+icon('auto')+'<div><strong>'+approach.mph+' MPH</strong><span>'+t('targetTown')+'</span></div></div>';
 html+='<p class="levelNote">'+t(pause?'howToRide':miss?'exitHint':'brakeHint8')+'</p>';
 html+='<button class="primary" data-road="'+next+'">'+t(next)+'</button><div class="courseActions"><button data-road="map" class="subAction">'+t('mapAction')+'</button></div>';
 if(!pause)html+='<div class="vCoach">'+(miss?say('Missed your exit? Take the next one.','¿Perdiste la salida? Toma la siguiente.'):say('The faster you go, the more room you need to stop.','Si vas más rápido, necesitas más espacio para parar.'))+'<small>'+say('Valley Safety Moments · CT DMV','Seguridad en el Valle · CT DMV')+'</small></div>';
 $('#popBody').innerHTML=html;pop.setAttribute('aria-labelledby','popTitle');if(!pop.open)pop.showModal();pop.scrollTop=0;if(pause)honors.addMixer();
 $('#pop .primary')?.focus({preventScroll:true})
}
function retryBlock(){
 if(!trial?.manual)return;
 release8();arrivalFrame=null;trial.restartBlock();saveCar();resumeCar()
}
function showCoaching(){
 modal='retryCar';pop.dataset.panel='pit';
 $('#popBody').innerHTML='<button class="close" data-road="map" aria-label="'+t('exit')+'">'+icon('close')+'</button><div class="eyebrow">'+t('noFine')+'</div><h2 id="popTitle">'+t('tryBlock')+'</h2><p>'+t(trial.fail)+'</p><div class="vCoach">'+(trial.kind==='sign'&&trial.failedAt!=='crossing'?say('Stop before the line. Someone might be crossing.','Para antes de la línea. Alguien podría estar cruzando.'):trial.world.day.winter||trial.world.day.wet?say('Slippery road? Brake earlier.','¿La calle está resbalosa? Frena antes.'):say('Check for people before you go.','Mira si hay gente antes de avanzar.'))+'<small>'+say('Valley Safety Moments · CT DMV','Seguridad en el Valle · CT DMV')+'</small></div><button class="primary" data-road="retry">'+t('retryBlock')+'</button><div class="courseActions"><button data-road="map" class="subAction">'+t('mapAction')+'</button></div>';
 pop.setAttribute('aria-labelledby','popTitle');pop.showModal();pop.scrollTop=0;
 $('#pop button[data-road=retry]').focus({preventScroll:true})
}
// The windshield carries one large instruction and one short reason.
function cityInstruction(r){
 const emit=(main,sub,action='',gap=false)=>[main,t(sub)+(gap?' · '+Math.max(0,Math.floor(r.distance))+' '+t('ft'):''),action];
 const go=(sub)=>emit(r.brake?'liftBrake':r.gas?'easeUp':'holdGas',sub,r.brake||r.gas?'release':'gas');
 if(r.phase==='wrong')return emit('tryBlock',r.cited?'fine':'noFine');
 if(r.phase==='atGate'||r.phase==='won')return emit('arrivalCar','carDriveDone','ok');
 if(r.phase==='clear')return go(r.activeStop?'carLightsOff':'roadFree');
 if(r.phase==='depart')return emit('carWait',r.road.turn?'turnSafe':'carYield','wait');
 if(r.phase==='wait'||r.phase==='release')return emit('carWait',r.road.turn?'turnShort':r.distance>=10?'goodGap':'redFlash','wait',true);
 if(r.phase==='crossing')return emit('carWait',r.kind==='walk'?'crossBusy':r.kind==='signal'&&!r.world.green?'redWait':'greenBusy','wait');
 if(r.phase==='amber')return emit(r.slowing?'brakingNow':'coastAction','yellowFlash','release',true);
 if(r.phase==='red'){
  if(r.oppositeMedian){
   if(r.level<3||r.v<2.1||r.gapM<13)return r.v<2.1?go('farLane'):emit('carMove','farLane','ok');
   return emit('lookMedian','redFlash','',true)
  }
  if(r.road.wide&&r.level>=3&&!r.brakeSignal&&!r.slowing)return emit('lookMedian','redFlash','',true);
  if(!r.road.turn)return emit(r.slowing?'brakingNow':'brakeHold','carGap','brake',true)
 }
 if(r.phase==='junction'||r.phase==='parking'||r.road.turn&&r.phase==='red'){
  const reason=r.campus?'gateSoon':r.road.turn?'turnShort':r.kind==='signal'?'lightRed':r.kind;
  if(!r.atLine&&r.v<2.85)return emit(r.brake?'liftBrake':'approachLine',reason,'',true);
  if(r.brakeSignal||r.slowing)return emit(r.slowing?'brakingNow':'brakeHold',reason,'brake',true);
  return emit(r.campus?'schoolPark':'checkStopAhead',reason,'',true)
 }
 if(r.v<1.6&&!r.onPedal)return go('roadFree');
 if(r.steerZone){
  const h=r.world.hazard,ok=-h.side*r.world.offset>.27;
  return emit(ok?'carHoldLine':h.side===1?'carLeftWheel':'carRightWheel',h.type==='pothole'?'steerHole':h.type==='cones'?'steerCone':'steerBank',ok?'ok':'steer')
 }
 if(r.flashTime>0)return emit(r.flashKey,r.flashKey==='acrossSafe'?'farLane':'stayInLane',r.flashKey==='carBump'?'':'ok');
 if(r.sinceEntry<1.78)return emit('welcomeCity','welcomeNote','ok');
 if(r.slowing)return emit('liftBrake','roadFree');
 if(!r.gas&&r.v<5)return emit('holdGas','citySpeed','gas');
 return emit(r.activeStop&&r.gapM<48?'approachBus':'townPace','citySpeed')
}
function drawRoad(){
 const r=driver(),townDrive=!approach;
 let cue,detail,action='';
 if(!townDrive){
  Visuals.highwayView(windshield,r,trial.world.day,Math.max(.70,renderBudget));
  put($('#carLevel small'),t(r.ramp?'derbyGate':'north8'));
  put($('#carLevel strong'),t(r.ramp?'cityLimit':'signExit'));
  const feet=Math.max(0,Math.ceil(r.distance*3.28084/10)*10);
  put($('#dist8'),r.entered?'DERBY':feet+' '+t('ft'));
  $('#track8 i').style.transform='scaleX('+Math.min(1,r.z/r.gate)+')';
  cue=r.cue;
  detail=t(r.entered?'welcomeNote':r.ramp?'targetTown':cue==='leaveSpace'?'waitVan':r.nearExit?'laneRight':r.z<53?'howPass':'bridgeTitle');
  action=cue==='slowForTown'?'brake':cue==='holdGas'||cue==='softGas'?'gas':cue==='passOption'||cue==='mergeExit'?'steer':''
 }else{
  Visuals.carView(windshield,r,r.bus,Math.max(.64,renderBudget));
  if(arrivalFrame){
   if(r.sinceEntry<.61){
    const ctx=windshield.getContext('2d');ctx.save();ctx.resetTransform();
    ctx.globalAlpha=1-r.smooth(r.sinceEntry/.61);ctx.drawImage(arrivalFrame,0,0,windshield.width,windshield.height);ctx.restore()
   }else arrivalFrame=null
  }
  const i=r.streetIndex;
  put($('#carLevel small'),t('iron')+' · '+t(quickRide?'tryRoute':'bus')+(quickRide?'':' '+r.bus.num));
  put($('#carLevel strong'),i<4?DerbyPlaces.of(r.bus.num)[i].label:r.bus.campus.name);
  $('#driveBar i').style.width=100*r.progress+'%';
  budgetMeter(r);
  const lights=$('#carLights');lights.hidden=r.lights==='off';
  lights.className=r.lights+(Math.floor(r.clock*2.3)%2?' alt':'');
  put($('#carLights span'),t(r.lights==='red'?'redFlash':'yellowFlash'));
  [cue,detail,action]=cityInstruction(r)
 }
 put($('#mph8'),r.mph);put($('#cue8'),t(cue));put($('#hint8'),detail);
 strip8.dataset.action=cue;strip8.dataset.focus=action;
 strip8.classList.toggle('hot',action==='brake');
 strip8.classList.toggle('exit',!townDrive&&r.ramp);
 strip8.classList.toggle('ok',action==='ok');
 rim8.style.transform='rotate('+Math.round(r.rack.angle*73+(approach?approach.turn*32:0))+'deg)';
 wheel8.setAttribute('aria-valuenow',Math.round(r.rack.angle*100));
 for(const b of all('[data-ride]'))b.classList.toggle('active',!!r[b.dataset.ride])
}
function stepRoad(dt,parts){
 const r=driver(),mark=trial.lastMark;
 for(let i=0;i<parts;i++)r.tick(dt/parts);
 while(r.fx.length)AUDIO.effect(r.fx.shift());
 if(approach){
  if(r.issue){drawRoad();saveCar();roadPanel(r.issue);return}
  if(r.done){
   // Keep the same input handlers and pedal states across the sign.
   drawRoad();arrivalFrame=document.createElement('canvas');
   arrivalFrame.width=windshield.width;arrivalFrame.height=windshield.height;
   arrivalFrame.getContext('2d').drawImage(windshield,0,0);
   if(!trial.finishEntry(r))throw Error('Invalid Derby entry');
   approach=null;manualLayout(false);saveCar();honors.entry()
  }
 }else{
  if(r.lastMark!==mark||r.phase==='wrong')saveCar();
  if(r.phase==='wrong'){
   carActive=false;release8();AUDIO.motor(-1);drawRoad();
   if(r.cited)showTicket();else showCoaching();return
  }
  if(r.phase==='won'){drawRoad();winCar();return}
 }
 AUDIO.motor(driver().v*.67);
 drawRoad();carFrame=requestAnimationFrame(carLoop)
}
