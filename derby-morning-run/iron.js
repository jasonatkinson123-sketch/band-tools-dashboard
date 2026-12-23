'use strict';
// Illustrated examples are fictional price points, not local price quotes.
const goals=[
 {name:['A new bike','Una bicicleta'],units:1,price:250,fill:'#73e2c3',art:'<g stroke="#bee4f3" stroke-width="2.7" fill="none"><circle cx="13" cy="29" r="10.5"/><circle cx="49" cy="29" r="10.5"/><path d="M22 16 20 9M16 9H24M40 13 38 5H46"/></g><path d="M13 29 22 15 29 29H13M22 15 41 14 29 29M40 12 49 29" stroke="currentColor" stroke-width="3" fill="none"/><circle cx="29" cy="29" r="2.6" fill="#ffc354" stroke="none"/>'},
 {name:['5 video games','5 videojuegos'],units:5,price:50,fill:'#beacff',art:'<path d="M18 7C9 6 6 16 4 31Q3 43 14 36l9-8h16l8 8Q60 44 58 31L55 16Q53 5 43 7L38 9H24Z"/><path d="M12 19h12m-6-6v12"/><circle cx="41" cy="21" r="2" fill="currentColor"/><circle cx="48" cy="15" r="2" fill="currentColor"/>'},
 {name:['10 pizza nights','10 noches de pizza'],units:10,price:25,fill:'#ffc354',art:'<path d="M8 11Q30-5 54 11L31 40Z"/><path d="M12 16Q30 2 50 16"/><circle cx="26" cy="18" r="3" fill="#fe6959"/><circle cx="38" cy="16" r="2.8" fill="#fe6959"/><circle cx="32" cy="28" r="2.5" fill="#fe6959"/>'},
 {name:['25 movie tickets','25 entradas de cine'],units:25,price:10,fill:'#80cdff',art:'<g transform="rotate(-13 31 22)"><path d="M6 9h50v8a5 5 0 0 0 0 10v8H6v-8a5 5 0 0 0 0-10Z"/><path stroke-dasharray="2 5" d="M42 10v24"/><path d="m24 14 2 5 6 .5-4.5 4 1 6L24 26l-5 3 1-6-4-3.5 6-.5Z"/></g>'}
];
function tokenPic(i){
 const item=goals[i];
 return '<svg class="goalArt" aria-hidden="true" viewBox="0 0 62 44" style="color:'+item.fill+'">'+item.art+'</svg>'
}
const amount=n=>(n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-US');
const priceLine=i=>goals[i].units===1?'$250':goals[i].units+' × $'+goals[i].price;
Object.assign(words,{
 iron:['Car Test','Prueba en auto'],ironTitle:['Car Test ace','As al volante'],
 carMode:['Car Test','Prueba en auto'],resumeIron:['Car Test','Prueba en auto'],runDone:['Bus done','Bus listo'],
 unlockIron:['Finish the bus route to unlock the Car Test.','Termina la ruta en bus para abrir la prueba en auto.'],
 againIron:['Retry Car Test','Repetir prueba'],goals:['What could you buy with that $250?','¿Qué podrías comprar con esos $250?'],
 carTip:['Pass the Car Test','Supera la prueba en auto'],
 carBody:['Now you drive a car. Drag the wheel to steer and hold Gas or Brake. Take Exit 12B on the right. Slow to 25 mph or less by the Derby sign, then watch for buses, people and red lights. If you illegally pass a stopped school bus, you could get a $250 camera fine. A perfect drive earns a shield.','Ahora conduces un auto. Gira el volante y mantén Acelerar o Frenar. Toma la salida 12B a la derecha. Llega a Derby a 25 mph o menos. Mira los buses, peatones y semáforos. Si rebasas ilegalmente a un bus escolar detenido, podrías recibir una multa de $250 por cámara. Sin errores ganas un escudo.'],
 badgeTry:['Try again without mistakes to earn the Car Test shield.','Repite sin errores para ganar el escudo vial.'],
 withMe:['Check the gap. Take Exit 12B. In the game, slow to 25 mph by the Derby sign. Keep driving to school with the same wheel and pedals.','Busca espacio y toma la salida 12B. En el juego, baja a 25 mph al llegar al letrero de Derby. Sigue hasta la escuela con el mismo volante y los mismos pedales.'],
 readRoad:['Read the road','Observa la vía'],checkWay:['Check before moving','Mira antes de avanzar'],
 findDivider:['Look between the lanes. Which side is the bus on?','Mira entre los carriles. ¿De qué lado está el bus?'],
 watchBothSides:['Watch the intersection.','Observa el cruce.'],
 yourMove:['Flashing red. Does this bus require a stop?','Luces rojas. ¿Debes parar por este bus?'],
 required:['Must stop','Debo parar'],careful:['May proceed','Puedo seguir'],
 watchRed:['Wait for the red lights to go off and the road to clear.','Espera a que se apaguen las luces rojas y la vía esté libre.'],
 watchTraffic:['Tap Go when the crossing is clear and you have the right of way.','Avanza cuando el cruce esté libre y tengas el paso.'],
 pathBusy:['Check that the bus has cleared your turn.','Espera a que el bus deje libre el giro.'],
 pathRule:['The bus is still crossing your path. Wait until the turn is clear.','El bus aún cruza delante de ti. Espera para girar.'],
 hatchRule:['Those stripes are flat paint. Both directions must stop at least 10 feet from the bus.','Las franjas son pintura. En ambos sentidos debes parar a 10 pies o más del bus.'],
 islandRule:['The bus is across a raised safety island. If your side is clear, you may proceed.','Hay una isleta elevada entre el bus y tú. Puedes seguir si tu lado está libre.'],
 sameRule:['You and the bus are on the same side of the median. Stop at least 10 feet from the bus.','Estás del mismo lado que el bus. Detente a 10 pies o más del bus.'],
 byMedian:['The bus is on your side of the median.','El bus está de tu lado de la separación.'],
 dividedRoad:['The bus is across a physical divider.','El bus está al otro lado de una separación física.'],
 wallRoad:['Divided road','Vía dividida'],wallAsk:['Does this bus require a stop?','¿Debes parar por este bus?'],
 practiceOnly:['Practice only. Complete the Car Test after your bus run to unlock the next level.','Práctica. Completa la prueba en auto después de la ruta en bus para abrir el siguiente nivel.'],
 safeClear:['Lights off. Check the road, then go.','Luces apagadas. Mira antes de avanzar.'],
 practiceExit:['Practice complete. Drive your bus and pass its Car Test to unlock the next route.','Práctica completa. Completa la ruta en bus y su prueba en auto para abrir la siguiente ruta.'],
 ride8:['Route 8','Ruta 8'],ridePractice:['Route 8 practice drive into Derby','Práctica en la ruta 8 hasta Derby'],
 highway:['Route 8 North','Ruta 8 norte'],north8:['8 North','8 norte'],signExit:['Exit 12B · Derby','Salida 12B · Derby'],
 moveLeft:['Change to the left lane','Ir al carril izquierdo'],moveRight:['Change to the right lane','Ir al carril derecho'],
 exitMiss:['You missed Exit 12B','Pasaste la salida 12B'],tooQuick:['Too fast into Derby','Demasiado rápido'],
 exitHint:['Move into the right lane before the fork. Try again from the bridge.','Cambia al carril derecho antes del desvío. Vuelve a intentarlo desde el puente.'],
 brakeHint8:['Take your foot off Gas and hold Brake on the ramp. Reach 25 mph or less by the town sign.','Suelta el acelerador y mantén el freno en la rampa. Llega al letrero a 25 mph o menos.'],
 targetTown:['Game target · 25 mph or less','Meta del juego · 25 mph o menos'],target8:['Target','Meta'],
 welcomeCity:['Welcome to Derby','Llegaste a Derby'],welcomeNote:['Speed check passed','Velocidad correcta'],
 leaveSpace:['Wait for room','Espera espacio'],softGas:['Ease on the gas','Acelera un poco'],mergeExit:['Steer right','Gira a la derecha'],
 waitVan:['Leave a gap before moving right','Deja espacio antes de cambiar'],settleLane:['Changing lanes','Cambiando de carril'],rampSoon:['Stay right for Derby','Sigue a la derecha'],
 gateGood:['Hold 25 or less','No pases de 25'],slowForTown:['Brake to 25 mph','Frena a 25 mph'],
 passSmooth:['Pass the van','Rebasa la camioneta'],passOption:['Pass left or follow','Rebasa o sigue'],
 bridgeRun:['Watch for Exit 12B','Busca la salida 12B'],bridgeTitle:['Commodore Hull Bridge','Puente Commodore Hull'],
 derbyGate:['Exit 12B','Salida 12B'],cityLimit:['Derby · CT 34','Derby · CT 34'],laneRight:['Exit 12B · Right lane','Salida 12B · Carril derecho'],
 howPass:['Steer with the wheel, ← / → or Z / C','Gira con el volante, ← / → o Z / C'],ridePause:['Drive paused','En pausa'],
 howToRide:['Drag the wheel to steer. Hold Gas to accelerate or Brake to slow. Press ↑ for gas and ↓ for brake. Use ← or Z for left and → or C for right. WASD also works. Take Exit 12B on the right. Reach Derby at 25 mph or less, then drive all the way to school.','Gira el volante y mantén Acelerar o Frenar. Usa ↑ para acelerar y ↓ para frenar. Gira con ← o Z a la izquierda y → o C a la derecha. También puedes usar WASD. Toma la salida 12B a la derecha, llega a Derby a 25 mph o menos y conduce hasta la escuela.'],
 repeatRide:['Drive again','Otra vuelta'],retryRamp:['Retry the exit','Repetir la salida'],tryRoute:['Practice','Práctica'],

 carPractice:['Quick quiz','Preguntas'],tryIt:['Review the rules from the levels you’ve completed.','Repasa las reglas de los niveles completados.'],
 carSaved:['Resume your Car Test from the map.','Continúa tu prueba en auto desde el mapa.'],
 carPause:['Car Test paused','Prueba en pausa'],challengeDone:['Car Test passed','Prueba superada'],
 nowCar:['You’re driving the car now','Ahora conduces el auto'],
 wheelHow:['Drag the wheel. Use ← or Z for left and → or C for right.','Gira el volante. Usa ← o Z para la izquierda y → o C para la derecha.'],
 cityWelcome:['Derby · 25 mph zone','Derby · Zona de 25 mph'],
 townPace:['Drive to school','Ve a la escuela'],
 citySpeed:['Town speed · 25 mph max','En la ciudad · Máx. 25 mph'],
 schoolPark:['Park at school','Para en la escuela'],parkRule:['Brake to a complete stop at the school entrance.','Frena hasta detenerte en la entrada de la escuela.'],
 carWait:['Stay stopped','Espera aquí'],lookMedian:['Check the divider','Mira la separación'],
 carLook:['Check both sides','Mira ambos lados'],carBoth:['Both directions stop','Todos deben parar'],
 carGap:['Leave at least 10 ft','Deja al menos 10 pies'],
 brakeHold:['Hold brake','Mantén el freno'],
 carMove:['Drive on','Avanza'],carLightsOff:['Lights off · Road clear','Luces apagadas · Vía libre'],
 carYield:['Wait for the bus','Espera al bus'],
 turnShort:['Bus on the side street','Bus en la calle lateral'],
 checkStopAhead:['Stop ahead','Alto adelante'],
 parkNear:['Roll closer, then brake','Acércate y frena'],approachLine:['Ease forward','Avanza despacio'],
 acrossSafe:['Divider between you','Hay una barrera'],
 farLane:['Other side · Lane clear','Otro lado · Vía libre'],
 carBump:['Bump! Steer earlier','¡Bache! Gira antes'],
 slowPass:['Easy does it','Muy despacio'],niceSteer:['Nice steering!','¡Buen giro!'],
 carLeftWheel:['Steer left','Gira a la izquierda'],carRightWheel:['Steer right','Gira a la derecha'],
 carHoldLine:['Hold this line','Mantén el rumbo'],
 stayInLane:['Stay in your lane','Sin salir del carril'],turnSafe:['Wait for a clear turn','Espera para girar'],
 busAheadCar:['Bus ahead','Bus adelante'],approachBus:['Watch the lights','Mira las luces'],
 noFine:['Coaching · No fine','Consejo · Sin multa'],
 retryBlock:['Retry this block','Repite la cuadra'],tryBlock:['One more try','Inténtalo de nuevo'],
 arrivalCar:['You made it to school','Llegaste a la escuela'],
 carDriveDone:['Drive complete','Viaje completo'],clearCount:['Hazards cleared','Obstáculos superados'],
 carStreets:['In town, hold Brake to stop. Use Gas again when the road is clear. Steer around obstacles or slow to 5 mph.','En la ciudad, mantén el freno hasta parar. Acelera de nuevo con la vía libre. Esquiva los obstáculos o baja a 5 mph.'],
 wheelMark:['Wheel','Volante'],
 fineRisk:['If you pass a stopped school bus illegally,','Si rebasas ilegalmente a un bus escolar detenido,'],
 fineRiskCost:['you could get a $250 camera fine.','podrías recibir una multa de $250 por cámara.'],
 goPick:['One fine would wipe out your savings. Choose one to start driving.','Una multa te costaría todos tus ahorros. Elige una opción para conducir.'],
 savedGoal:['No fines! You kept your $250.','¡Sin multas! Conservaste tus $250.'],
 backInCar:['Back in the car','De vuelta al auto'],
 budget:['Savings','Ahorros'],fine:['You received a $250 fine','Recibiste una multa de $250'],fines:['Camera fines','Multas por cámara'],
 cautionChild:['A child could step out from behind the bus.','Puede salir un niño de detrás del bus.'],
 ticketPass:['You drove past a bus with flashing red lights.','Rebasaste un bus con luces rojas intermitentes.'],
 ticketGo:['You moved while the red lights were still flashing.','Avanzaste mientras las luces rojas parpadeaban.'],
 ticketTurn:['You turned toward a bus while children were boarding.','Giraste hacia un bus mientras subían niños.'],
 weeks:['At $10 a week, it takes 25 weeks to save $250.','Si ahorras $10 por semana, tardas 25 semanas en juntar $250.'],
 ticketTag:['School bus camera · Game ticket','Cámara del bus · Multa del juego'],
 ticketLaw:['In towns with bus cameras, someone checks the photo before a fine.','En los pueblos con cámaras en los buses, alguien revisa la foto antes de multar.'],
 lost:['That $250 could have paid for','Con los $250 de una multa podrías pagar'],
 levelOpenReplay:['Try the route with another school.','Prueba la ruta con otra escuela.'],
 shieldWon:['Perfect trip · Shield earned','Viaje perfecto · Escudo ganado'],
 shieldCount:['Shields','Escudos'], keepGoing:['Keep going','Seguir'],
 sameTrip:['Your route','Tu ruta'],nextLandmark:['Next landmark','Próximo lugar'],stopAtGate:['Pull up to the school. Brake at the curb.','Llegas a la escuela. Frena junto a la acera.'],
 gateRule:['You made it to school. Check the sidewalk before opening your door.','Llegaste a la escuela. Mira la acera antes de abrir la puerta.'],
 parkSoon:['The school entrance is coming up. Watch the crosswalk.','Se acerca la entrada de la escuela. Mira el cruce.'],
 watchRoad:['Stay alert for buses and children.','Presta atención a los buses y a los niños.'],
 watchSign:['Stop sign ahead. Watch for cross traffic.','Se acerca una señal de alto. Mira el tráfico.'],
 watchSignal:['Watch the traffic light ahead.','Mira el semáforo.'],
 watchWalk:['Watch the sidewalk near the crosswalk.','Mira la acera cerca del cruce.'],
 signalAsk:['The traffic light is red. What do you do?','El semáforo está en rojo. ¿Qué haces?'],
 signAsk:['You reach a stop sign. What do you do?','Llegas a una señal de alto. ¿Qué haces?'],
 walkAsk:['Someone is about to cross. What do you do?','Alguien va a cruzar. ¿Qué haces?'],
 walkRule:['Stop before the crosswalk. Wait for everyone to cross.','Detente antes del paso de peatones y espera a que todos crucen.'],
 signRule:['Come to a full stop. Check for people and cars before going.','Para del todo. Mira si hay personas o autos antes de avanzar.'],
 signalRule:['Stop at the red light. Wait for green and a clear intersection.','Para ante la luz roja. Espera la luz verde y comprueba que el cruce esté libre.'],
 watchBoth:['Keep your foot on the brake. Look both ways.','Sigue frenando. Mira a ambos lados.'],
 readyCar:['The way is clear. You can go.','El camino está libre. Puedes avanzar.'],
 trialName:['Car challenge','Reto en auto'],brakeHint:['Brake or keep going?','¿Frenar o seguir?'],
 adviceOnly:['Try again · No camera fine','Reintenta · Sin multa de cámara'],
 finishedPractice:['Finished with coaching','Terminaste con ayuda'],mapAction:['Bus map','Mapa de buses'],spared:['No camera fines','Sin multas de cámara']
});
function ironMap(){
 return '<div class="minimap carMap"><canvas id="progressMap" aria-hidden="true"></canvas><div class="here">'+icon('auto')+'</div></div>'
}
function showIronMap(){
 if(!trial?.iron||!$('#progressMap'))return;
 const w=trial.world,i=w.stops.findIndex(s=>s.z>w.z);
 town.mini({...w,idx:i<0?4:i})
}
function beginDrive(){
 const b=town.selected;
 carActive=false;cancelAnimationFrame(carFrame);AUDIO.motor(-1);
 modal='goal';pop.dataset.panel=modal;
 let h='<button class="close" data-road="map" aria-label="'+t('exit')+'">'+icon('close')+'</button><div class="eyebrow">'+levelText(trial.level)+' · '+t('bus')+' '+b.num+'</div>';
 h+='<div class="carIntro"><svg class="carPic" aria-hidden="true"><use href="#carPic"/></svg><div><h2 id="popTitle">'+t('iron')+'</h2><strong>'+t('nowCar')+'</strong></div></div>';
 h+='<div class="driveDest">'+t('ride8')+' · '+b.name+' · '+b.campus.name+'</div>';
 h+='<p class="stakes">'+t('withMe')+'</p>';
 h+='<div class="fineRisk">'+icon('camera')+'<div>'+t('fineRisk')+' <strong>'+t('fineRiskCost')+'</strong></div></div>';
 h+='<h3>'+t('goals')+'</h3><p class="pickHint">'+t('goPick')+'</p><div class="goals">';
 h+=goals.map((g,i)=>'<button data-goal="'+i+'">'+tokenPic(i)+'<span>'+g.name[es]+'<small>'+priceLine(i)+'</small></span></button>').join('');
 $('#popBody').innerHTML=h+'</div>';
 pop.setAttribute('aria-labelledby','popTitle');pop.showModal();pop.scrollTop=0;$('#pop [data-goal]').focus({preventScroll:true});showIronMap()
}
function pickGoal(i){
 if(modal!=='goal'||!goals[i])return;
 trial.goal=i;trial.chosen=true;saveCar();roadStart(false)
}
function costTile(i){
 return '<div class="example">'+tokenPic(i)+'<div><small>'+t('lost')+'</small><b>'+goals[i].name[es]+' · '+priceLine(i)+'</b></div></div>'
}
function showTicket(){
 carActive=false;cancelAnimationFrame(carFrame);AUDIO.motor(-1);
 const r=trial,b=town.selected,key=['wait','release'].includes(r.failedAt)?'ticketGo':r.road.turn?'ticketTurn':'ticketPass';
 const street=r.iron?b.places[r.event.i]:t('carPractice');
 modal='citation';pop.dataset.panel=modal;
 let h='<button class="close" data-road="notice" aria-label="'+t('closeDialog')+'">'+icon('close')+'</button><div class="eyebrow">'+t('ticketTag')+'</div>';
 h+='<h2 id="popTitle">'+t('fine')+'</h2><div class="receipt"><div class="ticketTop">'+icon('camera')+'<strong>−$250</strong><span>'+t('bus')+' '+b.num+'<br>'+street+'</span></div>';
 h+='<p><b>'+t(key)+'</b> '+t('cautionChild')+'</p><div class="moneyDelta"><b>'+t('budget')+'</b> '+amount(r.budget+250)+icon('go')+'<strong>'+amount(r.budget)+'</strong></div></div>';
 h+=costTile(r.goal)+'<p class="weeks">'+t('weeks')+'</p><p class="lessonRule">'+t(r.fail==='gapRule'?'redRule':r.fail)+'</p>';
 h+='<button class="primary" data-road="retryFine">'+t('retryScene')+'</button><div class="issuer">'+t('ticketLaw')+'</div>';
 $('#popBody').innerHTML=h;pop.setAttribute('aria-labelledby','popTitle');pop.showModal();pop.scrollTop=0;$('#pop [data-road=retryFine]').focus({preventScroll:true})
}
function budgetMeter(r){
 const value=amount(r.budget),el=$('#savings');
 if(el.dataset.sum!==value||el.dataset.goal!==String(r.goal)){
  el.dataset.sum=value;el.dataset.goal=r.goal;el.classList.toggle('spent',!!r.fines);
  el.innerHTML=tokenPic(r.goal)+'<div><small>'+t('budget')+'</small><strong>'+value+'</strong></div>';
  el.setAttribute('aria-label',t('budget')+' '+value+' · '+goals[r.goal].name[es])
 }
}
function budgetResult(r){
 return '<div class="budgetResult '+(r.fines?'spent':'')+'">'+tokenPic(r.goal)+'<div><b>'+(r.fines?t('fines')+' · '+r.fines+' × $250':t('savedGoal'))+'</b><small>'+(r.fines?t('budget')+' '+amount(r.budget)+' · '+(es?'Costo total ':'Total cost ')+amount(250*r.fines):goals[r.goal].name[es]+' · '+priceLine(r.goal))+'</small></div></div>'
}
localize();
