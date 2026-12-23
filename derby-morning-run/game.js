'use strict';
const words={
 safetyInfo:['Safety quiz','Reto vial'],
 ...townWords,...driveWords,
 titleMenu:['Title screen · Choose a language','Pantalla de inicio · Elige un idioma'],
 landmarks:['Landmarks','Lugares'],albumTitle:['Derby landmarks','Lugares de Derby'],
 albumNote:['Reach a pickup to collect its postcard. The game pairs real places with fictional routes.','Llega a cada parada para coleccionar su postal. El juego combina lugares reales con rutas ficticias.'],
 visited:['Visited','Visitado'],visits:['Visited','Visitados'],nearby:['On your right','A la derecha'],selectTour:['Choose bus','Elegir bus'],
 toPause:['Back to pause menu','Volver a la pausa'],toResults:['Back to results','Volver a los resultados'],
 guideTip:['Collect Derby postcards','Colecciona postales de Derby'],
 guideBody:['Each bus passes four local landmarks. The postcards are saved automatically at pickups. Open Landmarks on the map or while paused to see all 28.','Cada bus pasa por cuatro lugares. Las postales se guardan al parar. Abre Lugares en el mapa o en la pausa para ver las 28.'],
 obstacle:['Road hazard','Obstáculo'],pothole:['Pothole','Bache'],cones:['Road cones','Conos'],ducks:['Duck crossing','Patos cruzando'],ball:['Rolling ball','Pelota suelta'],
 passing:['Passing','Avanzando'],leftTurn:['Left','Izquierda'],rightTurn:['Right','Derecha'],slower:['Slow','Despacio'],hazardStars:['Road stars','Estrellas de ruta'],
 steerChoice:['Which side of your lane is clear?','¿Qué lado de tu carril está libre?'],steerHelp:['Steering assist took over','Dirección asistida activada'],
 wrongSide:['Blocked side! Steering assist on','¡Lado bloqueado! Ayuda activada'],
 leftGood:['Moving left in your lane','Por la izquierda del carril'],rightGood:['Moving right in your lane','Por la derecha del carril'],
 hazWait:['Wait for the road to clear','Espera a que se despeje la vía'],waitBall:['Watch for a child. Wait.','Espera por si viene un niño.'],
 waitDucks:['Wait for the last duckling','Espera al último patito'],goodBrake:['Nice stop! Keep watching.','¡Bien! Sigue mirando.'],
 stopBall:['Ball in the road! Brake.','¡Pelota en la calle! Frena.'],stopDucks:['Ducks ahead! Brake.','¡Patos en la calle! Frena.'],
 starWon:['★  Hazard cleared','★  Obstáculo superado'],clearAhead:['Road clear','Vía libre'],avoidNow:['Passing safely','Pasando despacio'],
 steerTip:['Steer around potholes and cones','Esquiva baches y conos'],
 steerBody:['Drag the rim left or right toward the clear side of the lane, or use ← / → or Z / C. Lift your finger to center the wheel. The bus holds your line until the rear wheels pass.','Gira el volante hacia el lado libre del carril o usa ← / → o Z / C. Suelta para centrarlo. El bus mantiene la trayectoria hasta que pasen las ruedas traseras.'],
 wildTip:['Stop for a ball or crossing ducks','Frena si ves una pelota o patos'],
 wildBody:['Brake and let everyone cross. Press Gas when the road is clear. Each hazard you handle without help earns one star.','Frena y deja pasar a todos. Acelera cuando la vía esté libre. Gana una estrella por cada obstáculo que superes sin ayuda.'],
 chooseSchool:['Choose your school','Elige tu escuela'],
 level:['Level 01','Nivel 01'],role:['Bus driver','Conductor de autobús'],pitch:['Watch the road and your mirror. Sound the horn when a driver isn’t slowing down.','Mira la calle y el espejo. Toca la bocina si un conductor no reduce la velocidad.'],
 start:['Start route','Iniciar ruta'],help:['How to play','Cómo jugar'],route:['4 stops','4 paradas'],best:['Best score','Récord'],score:['Score','Puntos'],
 horn:['Horn','Bocina'],space:['Space','Espacio'],full:['Full screen','Pantalla completa'],soundOff:['Mute sound','Silenciar'],soundOn:['Turn on sound','Activar sonido'],
 brake:['Brake','Frenar'],door:['Open door','Abrir puerta'],lock:['Door locked','Bloqueada'],board:['Boarding','Subiendo'],done:['At school','En la escuela'],close:['Closing door','Cerrando'],
 bank:['Fines','Multas'],photo:['Photo','Foto'],viewCab:['Driver view','Al volante'],viewAir:['Aerial view','Vista aérea'],
 sign:['Stop sign','Señal de alto'],signal:['Traffic light','Semáforo'],walk:['Crosswalk','Paso peatonal'],intersection:['Intersection','Cruce'],stopLine:['Stop at line','Frena en la línea'],
 lightRed:['Red light','Luz roja'],lightGreen:['Green light','Luz verde'],pedestrian:['Pedestrians','Peatones'],yield:['Stop & look','Alto y mira'],go:['Go','Avanza'],hold:['Wait','Espera'],
 stillRed:['Wait for green and a clear road','Espera el verde y la vía libre'],pedHold:['Wait for everyone to reach the sidewalk','Espera a que todos lleguen a la acera'],
 crossHold:['Wait for cross traffic to clear','Espera a que terminen de pasar los autos'],
 stillCrossing:['Green, but a car is still crossing','Está en verde, pero aún cruza un auto'],
 junctionGood:['+100   Safe crossing','+100   Cruce seguro'],junctionClear:['Intersection clear','Cruce despejado'],
 approachWalk:['Watch the crosswalk','Vigila el paso peatonal'],approachLight:['Red light ahead','Semáforo en rojo'],approachStop:['Stop sign ahead','Se acerca una señal de alto'],
 parkSchool:['Brake at the school','Frena en la escuela'],
 ignored:['+100   Horn sounded. Get the camera ready.','+100   Aviso dado. Prepara la cámara.'],stillComing:['Driver passing! Get the camera ready.','¡Va a pasar! Prepara la cámara.'],lineUp:['Stop-arm camera · Stand by','Cámara del bus · Espera'],
 snapNow:['Take the photo now!','¡Toma la foto ya!'],cameraReady:['In frame · Take photo','En cuadro · Toma la foto'],photoMiss:['Car passed. Photo missed.','El auto pasó. Se perdió la foto.'],
 captured:['$250 car fine recorded · Game','Multa de $250 al auto · Juego'],finePhoto:['$250 fine','Multa de $250'],noMoving:['The stop-arm camera works at pickups','La cámara funciona durante las recogidas'],noViolation:['Wait for a car to pass the stopped bus','Espera a que un auto rebase al bus detenido'],
 crossingBonus:['Safe crossings','Cruces seguros'],photoHeading:['Stop-arm photos','Fotos de infracciones'],prize:['Fines recorded','Multas registradas'],images:['Fines recorded','Multas registradas'],
 checkCount:['Stop signs deployed','Señales desplegadas'],manualStops:['Manual stops','Frenadas manuales'],clearSafety:['Traffic clear','Paso libre'],review:['Your photos','Tus fotos'],
 reviewHint:['Only the game scene is photographed.','Solo se fotografía la escena del juego.'],
 brakeTip:['Brake at the line','Frena en la línea'],brakeBody:['Tap Brake when it lights up to stop smoothly at the line for 25 points. Hold it earlier to slow down. Brake assist catches late stops.','Toca el freno cuando se ilumine para parar en la línea y ganar 25 puntos. Mantenlo pulsado antes para reducir la velocidad. Si tardas, el bus frena solo.'],
 goTip:['Wait for a clear intersection','Espera a que se despeje el cruce'],goBody:['Stop at signs, red lights and occupied crosswalks. Wait for green at a signal and a clear road. Press Gas to cross for 100 points.','Frena ante señales de alto, luces rojas y peatones. Espera el verde y deja pasar a todos. Acelera para cruzar y ganar 100 puntos.'],
 hornTip:['Warn an approaching car','Avisa al auto que se acerca'],hornBody:['Tap the center of the wheel or press Space when the red warning appears. A timely horn earns 100 points. An unnecessary honk costs 25.','Toca el centro del volante o pulsa Espacio cuando veas la alerta roja. Ganas 100 puntos si avisas a tiempo. Tocar la bocina sin motivo cuesta 25.'],
 photoTip:['Photograph the pass','Fotografía la infracción'],photoBody:['Wait for the gold frame. Tap the camera image or Take Photo, or press F while the car is passing. Each valid photo records a $250 fine for the passing car.','Espera el marco dorado. Toca la imagen, Toma la foto o la tecla F mientras pasa el auto. Cada foto válida registra una multa de $250 al auto que rebasó el bus.'],
 doorTip:['Extend the stop sign','Extiende la señal de alto'],doorBody:['Once stopped at a pickup, slide the red sign left, tap it, or press E. The doors open when traffic clears. Watch the mirrors as students board. The arm folds back before you drive away.','Al parar, desliza la señal roja a la izquierda, tócala o pulsa E. La puerta se abre cuando la vía está libre. Mira los espejos mientras suben. La señal se guarda sola.'],
 viewTip:['Change your view','Cambia de vista'],viewBody:['Use the view button or V to switch between the overhead camera and the driver’s seat. Press P to pause.','Usa el botón de vista o V para alternar entre la vista aérea y el volante. Pulsa P para pausar.'],
 note:['This is a game. In participating Connecticut towns, a reviewed camera case can lead to a $250 fine. The bus driver doesn’t collect that money. Use only the built-in game camera.','Es un juego. En Connecticut, la multa municipal por rebasar ilegalmente un bus escolar es de $250 si la cámara registra la infracción. El conductor del bus no cobra la multa. Usa la cámara simulada solo en este juego.'],
 safety:['Flashing red lights mean stop at least 10 feet from the bus. On a public road, the exception applies only across a physical barrier or safety island. Painted lines don’t count.','Con luces rojas, detente al menos a 10 pies del bus. En vías públicas, la excepción solo se aplica al otro lado de una barrera física o isleta. Las líneas pintadas no cuentan.'],
 pause:['Pause','Pausa'],paused:['Route paused','Ruta en pausa'],resume:['Resume','Continuar'],restart:['Restart route','Reiniciar ruta'],exit:['Bus map','Mapa de buses'],closeDialog:['Close','Cerrar'],
 arrived:['Route complete','Ruta completa'],perfect:['Perfect run!','¡Ruta perfecta!'],riders:['All 8 students made it to ','Los 8 estudiantes llegaron a '],
 warnings:['Drivers warned in time','Avisos a tiempo'],assists:['Backup warnings','Avisos automáticos'],honks:['Unnecessary honks','Bocinazos innecesarios'],brakes:['Smooth stops','Frenadas suaves'],again:['Play again','Otra vez'],
 stop:['Stop','Parada'],destination:['Destination','Destino'],mirror:['Left mirror','Espejo izq.'],ahead:['Car ahead isn’t slowing','El auto de enfrente no frena'],behind:['Car behind isn’t slowing','El auto de atrás no frena'],danger:['Honk now!','¡Toca la bocina!'],slow:['Slowing','Frenando'],halt:['Stopped','Se detuvo'],
 amber:['Amber lights','Luces ámbar'],red:['Stop arm out','Señal de alto'],rolling:['On route','En ruta'],arriving:['At school','En la escuela'],
 smooth:['+25   Smooth stop','+25   Frenada suave'],assist:['Brake assist activated','Freno automático activado'],
 frontSave:['+100   Driver ahead is braking','+100   El auto de enfrente frena'],rearSave:['+100   Driver behind is braking','+100   El auto de atrás frena'],
 false:['−25   No warning needed','−25   No hacía falta avisar'],missed:['Missed it! Backup warning sent','Aviso automático de seguridad'],wait:['Wait until both cars stop','Espera a que ambos autos paren'],
 readyToBrake:['Approaching the stop','Se acerca la parada'],brakeNow:['Brake now','Frena ahora'],stopping:['Stopping…','Frenando…'],toSchool:['Next up','Destino'],
 scan:['Check the road and left mirror','Mira la calle y el espejo izquierdo'],frontSlow:['Car ahead is slowing down','El auto de enfrente está frenando'],backSlow:['Car behind is slowing down','El auto de atrás está frenando'],
 watchFront:['Watch the car ahead','Vigila el auto de enfrente'],watchRear:['Check the left mirror','Mira el espejo izquierdo'],bothSafe:['Both cars stopped','Ambos autos se detuvieron'],
 boarding:['Students boarding','Estudiantes subiendo'],seated:['All aboard','Todos a bordo'],school:['Welcome to ','Llegamos a '],newBest:['New best score','Nuevo récord'],
};
const $=q=>document.querySelector(q),all=q=>document.querySelectorAll(q);
const icon=name=>'<svg aria-hidden="true"><use href="#i-'+name+'"/></svg>';
// A new campaign can be started without overwriting the original save.
let slot='';
try{slot=localStorage.getItem('derby.run.slot')||''}catch{}
const storageKey=name=>'derby.run.v1.'+(['mute','musicVolume','fxVolume','lang','cockpitOverhead'].includes(name)?'':slot)+name;
// School devices may disable persistent storage. Keep the whole session
// playable in memory and tell players if a later reload will lose changes.
const unsaved=new Map();
function read(name,fallback){
 const k=storageKey(name);
 if(unsaved.has(k))return unsaved.get(k);
 try{return localStorage.getItem(k)??fallback}catch{return fallback}
}
function write(name,val){
 const k=storageKey(name);
 try{localStorage.setItem(k,val);unsaved.delete(k)}
 catch{unsaved.set(k,String(val))}
}
let es=Number(read('lang',0))===1?1:0,muted=read('mute','0')==='1',best=+read('best',0)||0;
const t=id=>words[id][es];
const course=new Course(read,write);
const levelPref=(name,initial)=>clamp(Number(read(name,initial))||0,0,100);
let musicVolume=levelPref('musicVolume',54),fxVolume=levelPref('fxVolume',80);
const effectGain=()=>.31*fxVolume/80;
const AUDIO=(()=>{
 let ac,master,engine,rumble,enabled=false;
 function init(){
  if(muted)return;
  try{
   if(!ac){
    ac=new(window.AudioContext||window.webkitAudioContext)();
    master=ac.createGain();master.gain.value=effectGain();master.connect(ac.destination);
    engine=ac.createGain();engine.gain.value=0;engine.connect(master);
    rumble=ac.createOscillator();rumble.type='triangle';rumble.frequency.value=61;rumble.connect(engine);rumble.start()
   }
   if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().catch(()=>{});
   enabled=true;master.gain.setTargetAtTime(effectGain(),ac.currentTime,.01)
  }catch{}
 }
 function tone(f,amp,len,wave='sine',delay=0,end=f){
  const gain=ac.createGain(),n=ac.createOscillator(),start=ac.currentTime+delay;
  n.type=wave;n.frequency.setValueAtTime(f,start);n.frequency.linearRampToValueAtTime(end,start+len);
  gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(amp,start+.018);
  gain.gain.setValueAtTime(amp,start+len*.65);gain.gain.exponentialRampToValueAtTime(.0001,start+len);
  n.connect(gain);gain.connect(master);n.start(start);n.stop(start+len+.04)
 }
 function air(){
  const ln=Math.floor(ac.sampleRate*.49),b=ac.createBuffer(1,ln,ac.sampleRate),data=b.getChannelData(0);
  let q=0;for(let i=0;i<ln;i++){q=q*.7+(Math.random()-.5)*.26;data[i]=q*Math.sin(Math.PI*i/ln)**2*.49}
  const s=ac.createBufferSource();s.buffer=b;s.connect(master);s.start()
 }
 function effect(id){
  if(muted||!enabled)return;
  if(id==='shutter'){tone(205,.38,.066,'triangle');tone(124,.26,.064,'triangle',.08);tone(659,.135,.2,'sine',.16);tone(988,.12,.35,'sine',.25)}
  else if(id==='arm'){tone(441,.09,.15);tone(485,.08,.15,'sine',.15)}
  else if(id==='lock'){tone(845,.1,.11);tone(1120,.1,.14,'sine',.12)}
  else if(id==='oops')tone(210,.12,.22,'triangle',0,159)
  else if(id==='horn'||id==='backup'){
   let len=id==='horn'?.48:.29;
   for(const f of [296,370]){tone(f,.205,len,'triangle',0,f*.984);tone(f*2,.049,len,'sine',0,f*1.97);tone(f/2,.065,len,'sine')}
  }else if(id==='good'){tone(659,.13,.18,'sine',.24);tone(880,.12,.26,'sine',.38)}
  else if(id==='warn'){tone(602,.125,.145);tone(602,.125,.14,'sine',.19)}
  else if(id==='ping'){tone(555,.136,.21);tone(745,.084,.22,'sine',.085)}
  else if(id==='door'||id==='park'){air();tone(90,.26,.22,'triangle',.25,57)}
  else if(id==='step')tone(344,.138,.20,'sine',0,450);

 }
 function motor(v){
  if(!enabled)return;
  engine.gain.setTargetAtTime(v<0||muted?0:.046+v*.004,ac.currentTime,.045);rumble.frequency.setTargetAtTime(64+v*4.3,ac.currentTime,.045)
 }
 function hush(){if(ac&&master){engine?.gain.setTargetAtTime(0,ac.currentTime,.012);master.gain.setTargetAtTime(0,ac.currentTime,.012);enabled=false}}
 return {init,effect,motor,hush,get context(){return ac}}
})();
let state=null,modal='',fromPause=false,active=false,high=false,prev,frame=0;
const home=$('#home'),play=$('#play'),pop=$('#pop'),horn=$('#horn'),tip=$('#prompt'),canvas=$('#scene');
function put(el,v){if(el.textContent!==String(v))el.textContent=String(v)}
function localize(){
 $('#quick8').setAttribute('aria-label',t('ridePractice'));
 for(const dial of [$('#carWheel'),$('#wheel')]){
  dial.setAttribute('aria-label',t('wheelLabel'));
  dial.setAttribute('aria-description',t('wheelHow'));
  dial.setAttribute('aria-keyshortcuts','ArrowLeft Z A ArrowRight C D');
  dial.title=t('wheelHow')
 }
 $('#horn').setAttribute('aria-label',t('horn')+' · '+t('space'));
 delete $('#feed').dataset.mode;
 $('#armLever').setAttribute('aria-label',t('pullSign')+' · '+t('pullHint'));
 document.documentElement.lang=es?'es':'en';viewLabel();
 all('[data-t]').forEach(el=>put(el,t(el.dataset.t)));
 if(!home.hidden){
  town.show();
  if(unsaved.size)put($('#notice'),es?'Progreso solo en esta pestaña':'Progress stays in this tab only')
 }
 put($('#lang span'),es?'English':'Español');
 $('#lang').lang=es?'en':'es';
 $('#showTitle').setAttribute('aria-label',t('titleMenu'));$('#showTitle').title=t('titleMenu');
 all('.audio').forEach(el=>{el.setAttribute('aria-label',t(muted?'soundOn':'soundOff'));el.title=t(muted?'soundOn':'soundOff');el.innerHTML=icon(muted?'mute':'sound');if(home.contains(el)){el.title=es?'Ajustes de sonido':'Sound settings';el.setAttribute('aria-label',el.title)}});
 $('#pause').setAttribute('aria-label',t('pause'));$('.expand').setAttribute('aria-label',t('full'));$('.expand').title=t('full');
}
function effects(){while(state.fx.length)AUDIO.effect(state.fx.shift())}
let overhead=read('cockpitOverhead','0')!=='0';
const feed=$('#feed'),lens=$('#lens'),vision=$('#switch');
function viewLabel(){
 const v=t(overhead?'viewCab':'viewAir');
 vision.innerHTML=icon(overhead?'wheel':'aerial')+'<span>'+v+'</span><kbd>V</kbd>';
 vision.setAttribute('aria-label',v);vision.title=v+' (V)';
 play.classList.toggle('air',overhead)
}
function toggleView(){
 overhead=!overhead;write('cockpitOverhead',+overhead);viewLabel();vision.blur();
 if(state&&motor.hidden)ui()
}
function shoot(){
 if(!active)return;
 if(state.snap()){
  Visuals.cameraImage(lens,state.liveCam);
  try{state.film.photo.img=lens.toDataURL('image/jpeg',.91)}catch{}
  const flash=$('#flash');flash.className='';void flash.offsetWidth;flash.className='shoot';
 }
 effects();ui()
}
const spot=$('#spot'),glass=$('#magnify');
function roadAlert(r){
 const h=r.hazard,choosing=r.steerNow;
 spot.hidden=!r.hazardActive||r.roadClear;
 if(!spot.hidden){
  Visuals.roadDetail(glass,h);
  put($('#spot span'),t(h.type));
  put($('#spot b'),h.fixed&&h.steer||h.set||r.roadClear?'✓':Math.max(0,Math.round((h.z-r.z)*3.28))+' ft');
  const wait=choosing||r.state==='caution'||r.sliding,end=h.z-(h.fixed?11.5:h.type==='ice'?6:15.8);
  spot.className=wait?'timing':h.assist?'helped':'tracked';
  $('#spot i').style.transform='scaleX('+(wait?clamp((end-r.z)/(end-h.start)):1)+')'
 }
}
// The illustrated guide can be explored before a run or with the bus safely paused.
const guide=$('#guide'),poi=$('#poi');
DerbyPlaces.init();
let albumBus=51,albumFrom='',albumScroll=0;
function tourList(n){return DerbyPlaces.count(n)+' / 4'}
function albumLabel(n){put($('#tourCount'),tourList(n));guide.setAttribute('aria-label',t('landmarks')+' · '+t('bus')+' '+n+' · '+tourList(n))}
function tourButton(n){
 return '<button class="tourButton" data-cmd="album">'+icon('pin')+t('landmarks')+'<b>'+tourList(n)+'</b>'+icon('go')+'</button>'
}
function beginAlbum(){
 albumFrom=modal;albumBus=town.selected.num;albumScroll=pop.scrollTop;openDialog('album')
}
function leaveAlbum(){
 if(!albumFrom)dismiss();
 else{openDialog(albumFrom);pop.scrollTop=albumScroll}
}
function album(n){
 const b=fleet.find(b=>b.num===n);
 const tabs=fleet.map(item=>'<button aria-label="'+t('bus')+' '+item.num+' · '+item.name+'" data-tour="'+item.num+'" aria-pressed="'+(item===b)+'">'+item.num+(DerbyPlaces.count(item.num)===4?'<i>✓</i>':'')+'</button>').join('');
 const places=DerbyPlaces.of(n);
 const cards=places.map((p,i)=>{
  const seen=DerbyPlaces.visited.has(p.id);
  return '<article class="postcard"><div><canvas aria-hidden="true"></canvas><b class="num">'+(i+1)+'</b>'+(seen?'<b class="stamp">'+icon('check')+t('visited')+'</b>':'')+'</div><footer><h3>'+p.name+'</h3><small>'+icon('pin')+p.street+'</small><p>'+p.tip[es]+'</p></footer></article>'
 }).join('');
 const chooseTour=course.unlocked(n)?'<button data-cmd="pickTour" class="primary">'+t('selectTour')+' '+n+icon('go')+'</button>':'<span class="tourLocked">'+icon('lock')+t('level')+' '+course.level(n)+' · '+t('locked')+'</span>';
 const exit=albumFrom==='pause'?'toPause':albumFrom==='end'?'toResults':'exit';
 return '<div class="albumTabs" role="group" aria-label="'+t('choose')+'">'+tabs+'</div><div class="tourHead">'+icon('yellow')+'<strong>'+b.name+'</strong><span>'+tourList(n)+'</span></div><div class="postcards">'+cards+'</div><p class="albumNote">'+t('albumNote')+'</p><div class="tourFoot"><button data-cmd="backAlbum">'+t(exit)+'</button>'+(albumFrom?'':chooseTour)+'</div>'
}
function drawCards(){
 const places=DerbyPlaces.of(albumBus);
 all('.postcard canvas').forEach((cv,i)=>Visuals.postcard(cv,places[i]))
}
function showPlace(r){
 const here=r.idx<4&&!r.junction&&r.gap<39&&!r.hazardActive;
 const p=here?DerbyPlaces.of(r.bus.num)[r.idx]:null;
 if(p&&r.red&&!DerbyPlaces.visited.has(p.id))DerbyPlaces.visit(p);
 const visible=here&&!r.danger&&!r.liveCam&&!r.film&&['braking','board'].includes(r.state);
 if(poi.hidden===visible)poi.hidden=!visible;
 if(!visible)return;
 put($('#poi span'),r.red?t('visited'):t('nearby'));
 put($('#poi strong'),p.name);
 poi.classList.toggle('seen',r.red)
}
guide.onclick=beginAlbum;
document.fonts?.ready.then(()=>{
 DerbyPlaces.clearArt();if(modal==='album')drawCards()
});

const cueTap=$('#cueTap'),cueRest=$('#cueRest');
function showCue(r){
 const c=drivingCue(r),key=[es,c.tone,c.title,c.why,c.target].join('/');
 if(tip.dataset.cue!==key){
  const tap=!!c.target&&c.target!=='steer';
  tip.dataset.cue=key;tip.dataset.tone=c.tone;tip.dataset.target=c.target;
  play.dataset.focus=c.target;
  tip.hidden=!c.title;
  cueTap.hidden=!tap;cueRest.hidden=tap;
  if(c.title){
   const line=tap?cueTap:cueRest;
   put(line.querySelector('span'),c.why?t(c.why):'');
   put(line.querySelector('strong'),t(c.title));
   if(tap){
    const key=({arm:'E',horn:t('space'),photo:'F',brake:'↓',gas:'↑'})[c.target];
    put($('#cueKey'),key?t(c.target==='gas'?'holdKey':'pressKey')+' '+key:'')
   }
   if(c.target&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
    tip.animate?.([{transform:'scale(.94)',opacity:.82},{transform:'scale(1)',opacity:1}],{duration:165,easing:'ease-out'})
  }
 }
 if(c.time&&c.target==='brake')$('#brake').style.setProperty('--left',clamp(c.time));
 if(c.time&&c.target==='horn')horn.style.setProperty('--left',clamp(c.time))
}
function ui(){
 const r=state,mode=r.state,stop=r.idx<4,risk=r.danger;
 const obstacle=r.hazardActive;
 const j=r.junction,clear=r.canGo||r.roadClear,shot=r.photoTarget,one=r.liveCam;
 const mirror=Visuals.draw(canvas,r,overhead,renderBudget);
 if(!mirror)return;
 roadAlert(r);showPlace(r);
 put($('#stop'),t('bus')+' '+r.bus.num+' · '+(j?t('intersection'):stop?t('stop')+' '+(r.idx+1)+' / 4':t('destination')));
 put($('#place'),j?t(j.type):r.dest.name);
 const starCount=$('#starCount');
 const tally=r.stars+'/'+r.day.hazards;
 if(starCount.dataset.count!==tally){
  starCount.dataset.count=tally;
  put(starCount,'★ '+tally);
  starCount.setAttribute('aria-label',t('hazardStars')+' '+tally);
  if(r.stars>0&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
   starCount.animate?.([{transform:'scale(1.46)',color:'#fff'},{transform:'scale(1)',color:'#ffcc41'}],{duration:710,easing:'ease-out'})
 }
 put($('#score'),r.points);put($('#money'),'$'+r.cash);put($('#speed'),Math.round(r.v*2.237));put($('#count'),r.boarded+' / 8');
 all('#track i').forEach((el,i)=>{const k=i<r.idx?'passed':i===r.idx?'current':'';if(el.className!==k)el.className=k});
 let lamps=obstacle?clear?'clearAhead':'obstacle':r.red?'red':r.amber?'amber':mode==='arrival'||mode==='done'?'arriving':'rolling';
 if(j)lamps=j.type==='signal'?r.green?'lightGreen':'lightRed':j.type==='walk'?'pedestrian':'yield';
 const signal=$('#signal');
 // Keep actual signal lights, never give opposite orders at the same time.
 signal.hidden=mode==='sweep'||!(r.red||r.amber||j?.type==='signal');
 let cls=lamps+((Math.floor(r.clock*2.5)%2&&['red','amber'].includes(lamps))?' alt':'');
 if(signal.className!==cls)signal.className=cls;
 put($('#signal span'),t(lamps));
 const mt=$('#mirrorTag'),rear=r.cars.find(c=>c.rear&&c.mode==='danger')||r.cars.find(c=>c.rear&&c.mode!=='gone');
 mt.style.left=mirror.x+'px';mt.style.top=(mirror.y-1)+'px';
 const phase=mode==='scan'&&rear?rear.mode:'';
 put(mt,phase==='slowing'?t('slow'):phase==='still'?t('halt'):t('mirror'));
 mt.className=risk?.rear||one?.rear?'hot':phase==='still'||mode==='sweep'?'safe':'';
 busControls.draw(r);
 feed.hidden=!r.film&&(!one||one.shot);
 if(!feed.hidden){
  if(!r.film)Visuals.cameraImage(lens,one);
  const key=r.film?'captured':shot?'cameraReady':'lineUp';
  if(feed.dataset.mode!==key){
   feed.dataset.mode=key;
   feed.title=r.film?t(key):t('tapPhoto')+' (F)';
   feed.setAttribute('aria-disabled',r.film?'true':'false');
   if(r.film)feed.removeAttribute('aria-keyshortcuts');else feed.setAttribute('aria-keyshortcuts','F')
  }
  put($('#feed span'),t(key));feed.setAttribute('aria-label',t(key));feed.className=r.film?'paid':shot?'armed':'staged';
  $('#feed i').style.transform='scaleX('+(shot?clamp(1-shot.age/shot.duration):1)+')'
 }
 showCue(r);
}
function gallery(){
 if(!state?.photos.length)return '';
 return '<div class="roll">'+state.photos.map(p=>'<figure>'+(p.img?'<img src="'+p.img+'" alt="'+p.plate+'">':'')+'<figcaption>'+p.place+' <strong>'+t('finePhoto')+'</strong></figcaption></figure>').join('')+'</div>'
}
// One update per display refresh. Keep the physics clock continuous
// across braking, steering and boarding, and absorb isolated late frames.
let cadence=1/60,renderBudget=1,observed=0,slowTime=0;
// Both vehicles use the same adaptive detail budget. Low refresh rates
// can lower the render resolution without changing input or physics.
function adaptDetail(raw,average){
 if(observed++>4&&raw<.25){
  slowTime=clamp(slowTime+(average>.027?raw:-2*raw),0,1.2);
  if(slowTime>=.94&&renderBudget>.62){renderBudget=Math.max(.62,renderBudget*.77);slowTime=0}
 }
}
function schedule(){frame=requestAnimationFrame(loop)}
function loop(now){
 if(!active)return;
 const raw=(now-prev)/1000;
 if(raw<=0){schedule();return}
 prev=now;
 cadence+=.14*(Math.min(.075,raw)-cadence);
 const dt=Math.min(.075,raw,.006+cadence*1.36);
 adaptDetail(raw,cadence);
 const n=Math.ceil(dt*120);
 for(let i=0;i<n;i++)state.tick(dt/n);
 effects();AUDIO.motor(state.v);ui();
 if(state.state==='done'){
  high=town.stamp(state.points,state.stars);if(state.points>best){best=state.points;write('best',best)}stopFrame();schoolArrived();return
 }
 schedule()
}
function stopFrame(){busControls.release();active=false;cancelAnimationFrame(frame);AUDIO.motor(-1)}
function run(){score.stop();AUDIO.init();active=true;prev=performance.now();cadence=1/60;ui();schedule()}
function dismiss(){
 if(pop.dataset.panel==='honor')score.stop();
 delete pop.dataset.celebration;
 modal='';if(pop.open)pop.close();$('#popBody').replaceChildren()
}
function start(repeat=false){
 if(active||carActive)return;
 stopTrial();
 dismiss();
 const bus=town.selected;
 if(!course.unlocked(bus.num)){town.select(getBus(course.current));return}
 if(repeat!==true&&course.pending(bus.num,bus.campus.id)){startTrial(course.level(bus.num),false,true);return}
 if(repeat!==true){Valley.brief('brief');return}
 stopFrame();state=new Route(Math.random,town.selected,course.level(bus.num));play.hidden=false;home.hidden=true;
 Visuals.prepare(state.bus);document.activeElement?.blur();run();AUDIO.effect('ping')
}
function back(){
 const advance=trial?.phase==='won'&&carResult?.fresh&&course.count<7;
 if(advance)town.select(getBus(course.number(course.next)));
 stopTrial();dismiss();stopFrame();state=null;home.hidden=false;play.hidden=true;localize();
}
function pause(){if(!active)return;stopFrame();AUDIO.hush();openDialog('pause')}
function resume(){dismiss();document.activeElement?.blur();run()}
function keyboardHelp(){
 const rows=[['← '+t('leftKeys'),es?'Gira a la izquierda':'Steer left'],['→ '+t('rightKeys'),es?'Gira a la derecha':'Steer right'],['↑',t('gas')],['↓',t('brake')],
  [t('space'),t('horn')],['E',t('pullSign')],['F',t('tapPhoto')],['V',t('viewTip')],['P',t('pause')]];
 return '<div class="keyGuide"><h3>'+t('keyboard')+'</h3><div>'+rows.map(([keys,label])=>'<div><kbd>'+keys+'</kbd>'+label+'</div>').join('')+'</div></div>'
}
function openDialog(kind){
 if(kind==='victory'){honors.result(false);return}
 if(['journey','practice','pit','victory'].includes(kind)){showCourseDialog(kind);return}
 modal=kind;
 const button=(text,action=text,main=false)=>'<button data-cmd="'+action+'"'+(main?' class="primary"':'')+'>'+(main?icon('play'):'')+t(text)+'</button>';
 const row=(img,k)=>'<div class="row">'+icon(img)+'<div><strong>'+t(k+'Tip')+'</strong><p>'+t(k+'Body')+'</p></div></div>';
 const result=(name,num)=>'<div class="resultline"><span>'+t(name)+'</span><strong>'+num+'</strong></div>';
 const heading=kind==='album'?'albumTitle':kind==='schools'?'chooseSchool':kind==='end'?(state.points===(state.day?.max||1000)&&state.photos.length===(state.day?.shots||2)&&state.stars===(state.day?.hazards||4)?'perfect':'arrived'):kind==='pause'?'paused':'help';
 let html='<button class="close" data-cmd="cancel" aria-label="'+t('closeDialog')+'">'+icon('close')+'</button><div class="eyebrow">'+(kind==='album'?DerbyPlaces.visited.size+' / '+DerbyPlaces.all.length+' · '+t(DerbyPlaces.visited.size===1?'visited':'visits'):kind==='end'&&high?t('newBusBest')+' · '+t('bus')+' '+town.selected.num:t('bus')+' '+town.selected.num+' / '+town.selected.name)+'</div><h2 id="popTitle">'+t(heading)+'</h2>';
 if(kind==='album')html+=album(albumBus);
 else if(kind==='schools')html+=town.options();
 else if(kind==='help')html+=keyboardHelp()+row('auto','cue')+row('auto','car')+row('brake','brake')+row('crossing','go')+row('wheel','steer')+row('brake','weather')+row('brake','wild')+row('horn','horn')+row('camera','photo')+row('door','door')+row('wheel','view')+row('pin','guide')+'<p class="note">'+t('safety')+'<br><br>'+t('note')+'</p>'+button(fromPause?'resume':'start',fromPause?'resume':'start',true);
 else if(kind==='pause')html+='<div class="minimap" aria-hidden="true"><canvas id="progressMap"></canvas><div class="here">'+icon('yellow')+state.bus.num+'</div></div><p>'+state.bus.campus.name+'<br>'+state.points+' pts · '+t('bank')+' $'+state.cash+' · ★ '+state.stars+' / '+state.day.hazards+'</p>'+button('resume','resume',true)+'<div class="bottom">'+button('help')+button('restart','start')+button('exit')+'</div>'+tourButton(state.bus.num)+gallery();
 else html+='<p>'+t('riders')+state.bus.campus.name+'.</p><div class="result">'+state.points+'<span> / '+(state.day?.max||1000)+'</span><div class="payout">$'+state.cash+'<small>'+t('prize')+'</small></div></div>'+result('hazardStars','★ '+state.stars+' / '+(state.day?.hazards||4))+result('images',state.photos.length+' / '+(state.day?.shots||2))+gallery()+result('warnings',state.saved+' / '+(state.day?.warn||5))+result('assists',state.missed)+result('honks',state.unneeded)+result('manualStops',state.smooth+' / 8')+result('crossingBonus',state.clearMoves+' / 3')+result('checkCount',(state.signs??state.checks)+' / 4')+town.success()+tourButton(state.bus.num)+'<p class="note">'+t('note')+'</p><div class="finishBtns">'+button('again','start',true)+'<div class="bottom">'+button('change','exit')+'<strong>'+t('best')+' · '+town.record+'</strong></div></div>';
 $('#popBody').innerHTML=html;pop.dataset.panel=kind;pop.setAttribute('aria-labelledby','popTitle');if(!pop.open)pop.showModal();pop.scrollTop=0;if(kind==='pause')town.mini(state);if(kind==='album')drawCards();if(kind==='pause')honors.addMixer();
}
function cancel(){
 if(['briefing','library','sources'].includes(modal)){Valley.close();return}
 if(modal==='busWin'||modal==='cinema'||modal==='final'||modal==='newRun'||modal==='certificate'){honors.cancel();return}
 if(modal==='road8'){if(approach.issue||approach.done)back();else resumeCar();return}
 if(modal==='goal'){back();return}
 if(modal==='retryCar'||modal==='citation'&&trial?.manual){retryBlock();return}
 if(modal==='citation'){resumeCar();return}
 if(modal==='journey'||modal==='practice'){dismiss();return}
 if(modal==='pit'){resumeCar();return}
 if(modal==='victory'){back();return}
 if(modal==='end'&&returnReport){openDialog('victory');return}
 if(modal==='album')leaveAlbum();else if(modal==='schools')dismiss();else if(modal==='pause')resume();else if(modal==='help'&&fromPause)openDialog('pause');else if(modal==='help')dismiss();else back()
}
pop.addEventListener('cancel',e=>{e.preventDefault();cancel()});
pop.onclick=e=>{
 // Only actionable controls can claim the click. A past celebration on this
 // shared dialog must never swallow a goal, retry, or other menu action.
 const button=e.target.closest('button');
 if(!button||button.disabled||!pop.contains(button)||!pop.open)return;
 const {award,tour,campus,cmd,valley}=button.dataset;
 if(valley){if(valley==='language')Valley.language();else Valley.act(valley);return}
 if(award){honors.act(award);return}
 if(courseClick(button,e.detail===0))return;
 if(tour){
  albumBus=Number(tour);openDialog('album');
  $('#popBody [data-tour="'+albumBus+'"]').focus({preventScroll:true});return
 }
 if(campus){dismiss();town.chooseSchool(campus);return}
 if(!cmd)return;
 const actions={album:beginAlbum,backAlbum:leaveAlbum,pickTour:()=>{
  if(albumFrom||!course.unlocked(albumBus))return;
  dismiss();town.select(getBus(albumBus));town.guideStart(e.detail===0)
 },start:()=>start(modal==='pause'||modal==='end'),resume,exit:back,cancel,help:()=>{fromPause=true;openDialog('help')}};actions[cmd]?.()
};
function honk(){if(!active)return;state.horn();effects();ui()}
// The language buttons enter the same saved town, including any open Car Test.
const titleScreen=$('#titleScreen'),languageChoices=all('#titleScreen [data-language]');
function openMap(language,keyboard){
 if(titleScreen.hidden)return;
 es=language==='es'?1:0;score.menu();
 write('lang',es);
 titleScreen.hidden=true;
 home.hidden=false;
 localize();
 if(keyboard)$('#choose').focus({preventScroll:true});
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  home.animate?.([{opacity:.4},{opacity:1}],{duration:200,easing:'ease-out'})
 }
}
for(const choice of languageChoices){
 choice.onclick=e=>openMap(choice.dataset.language,e.detail===0)
}
$('#showTitle').onclick=e=>{
 if(home.hidden||modal)return;
 home.hidden=true;titleScreen.hidden=false;score.refresh();
 if(e.detail===0)languageChoices[es].focus({preventScroll:true})
};
function selectLanguageKey(e){
 const step=['ArrowLeft','ArrowUp'].includes(e.key)?0:['ArrowRight','ArrowDown'].includes(e.key)?1:-1;
 if(step!==-1){
  e.preventDefault();languageChoices[step].focus({preventScroll:true})
 }else if(e.key==='Enter'&&document.activeElement===document.body){
  e.preventDefault();
  if(!e.repeat)openMap(languageChoices[es].dataset.language,true)
 }
}
$('#lang').onclick=()=>{es=1-es;write('lang',es);localize()};
$('#help').onclick=()=>{fromPause=false;openDialog('help')};
$('#school').onclick=()=>openDialog('schools');
$('#start').onclick=()=>{if(!home.hidden&&!modal)start()};$('#pause').onclick=pause;
all('.audio').forEach(b=>b.onclick=()=>{if(home.contains(b)){score.settings();return}score.toggleMute();b.blur()});
const fs=$('.expand');fs.hidden=!document.fullscreenEnabled;
fs.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{fs.hidden=true}};
// Each pointer owns its own control. Dragging a second finger over the
// wheel must never release the pedal under the first one.
const driveKeys=Object.freeze({
 ArrowLeft:'left',KeyZ:'left',KeyA:'left',ArrowRight:'right',KeyC:'right',KeyD:'right',
 ArrowUp:'gas',KeyW:'gas',ArrowDown:'brake',KeyS:'brake',KeyB:'brake'
});
const busKeys=Object.freeze({...driveKeys,KeyF:'photo',Space:'horn',KeyH:'horn'});
const busControls=(()=>{
 const gas=$('#gas'),brake=$('#brake'),lever=$('#armLever'),rim=$('#rim'),wheel=$('#wheel');
 const holds={gas:new Set(),brake:new Set()},keys=new Map();
 let grip=null,pull=null,drag=0;
 function live(){return active&&state&&!modal}
 function touch(kind,token,on){
  if(!live())return;
  const set=holds[kind],before=set.size;
  if(on)set.add(token);else set.delete(token);
  if(!!before!==!!set.size)state.pedal(kind,on)
 }
 function single(kind){
  if(!live())return;
  if(kind==='horn')honk();
  if(kind==='photo')shoot();
  if(kind==='arm')state.deploy()
 }
 function begin(kind,token){
  if(!live())return;
  if(holds[kind])touch(kind,token,true);else single(kind)
 }
 function end(token){
  for(const p of ['gas','brake'])if(holds[p].has(token))touch(p,token,false)
 }
 function virtual(kind){
  if(!live())return;
  begin(kind,'click');end('click')
 }
 function control(el,select){
  el.onpointerdown=e=>{
   if(!live()||e.button!==0)return;
   e.preventDefault();el.setPointerCapture(e.pointerId);begin(select(),e.pointerId)
  };
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>end(e.pointerId);
  el.onclick=e=>{if(e.detail===0)virtual(select())}
 }
 control(gas,()=>'gas');control(brake,()=>'brake');control(feed,()=>'photo');
 control(cueTap,()=>drivingCue(state).target);
 function steerKeys(){
  if(!live()||grip)return;
  const values=[...keys.values()];
  state.turn(+values.includes('right')-values.includes('left'))
 }
 function startDrag(e){
  if(!live()||e.button!==0||grip)return;
  e.preventDefault();const b=wheel.getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+b.height/2;
  const dx=e.clientX-cx,dy=e.clientY-cy,rr=b.width/2;
  grip={id:e.pointerId,cx,cy,rr,x:e.clientX,y:e.clientY,fromHub:e.currentTarget===horn,
        angle:Math.atan2(dy,dx),start:state.wheel,rotation:0,moved:false};
  e.currentTarget.setPointerCapture(e.pointerId);
  wheel.classList.add('gripped')
 }
 function rotate(e){
  const p=grip;if(!p||p.id!==e.pointerId||!live())return;
  const dx=e.clientX-p.x,dy=e.clientY-p.y,x=e.clientX-p.cx,y=e.clientY-p.cy;
  if(!p.moved&&Math.hypot(dx,dy)<4)return;
  p.moved=true;
  const a=Math.atan2(y,x),delta=a-p.angle;
  p.rotation=clamp(p.rotation+Math.atan2(Math.sin(delta),Math.cos(delta)),-1.5,1.5);p.angle=a;
  // A horizontal swipe through the hub works as well as a circular drag.
  const side=dx/(p.rr*.72),circular=p.rotation/1.16;
  const linear=p.fromHub||Math.abs(p.y-p.cy)<p.rr*.4&&Math.abs(dx)>1.15*Math.abs(dy);
  state.turn(p.start+(linear?side:circular))
 }
 function lift(e){
  if(!grip||grip.id!==e.pointerId)return;
  const tap=grip.fromHub&&!grip.moved&&e.type==='pointerup';
  grip=null;wheel.classList.remove('gripped');steerKeys();
  if(tap&&live())honk()
 }
 for(const el of [wheel,horn]){
  el.onpointerdown=startDrag;el.onpointermove=rotate;
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=lift
 }
 horn.onclick=e=>{if(!e.detail)virtual('horn')};
 lever.onpointerdown=e=>{
  if(!live()||e.button!==0||pull||state.state!=='arm')return;
  e.preventDefault();lever.setPointerCapture(e.pointerId);
  pull={id:e.pointerId,x:e.clientX,y:e.clientY,range:lever.clientWidth*.47};
  lever.classList.add('sliding')
 };
 lever.onpointermove=e=>{
  if(!pull||e.pointerId!==pull.id||!live())return;
  drag=clamp((pull.x-e.clientX)/pull.range);
  lever.style.setProperty('--pull',drag);
  if(drag>=.68)state.deploy()
 };
 lever.onpointerup=lever.onpointercancel=lever.onlostpointercapture=e=>{
  if(!pull||pull.id!==e.pointerId)return;
  if(e.type==='pointerup'&&live()&&(drag>.28||Math.hypot(e.clientX-pull.x,e.clientY-pull.y)<12))state.deploy();
  drag=0;pull=null;lever.classList.remove('sliding');lever.style.removeProperty('--pull')
 };
 lever.onclick=e=>{if(!e.detail)virtual('arm')};
 function down(key){
  if(keys.has(key))return;
  const kind=key==='KeyE'||key==='Enter'?drivingCue(state).target:busKeys[key];
  if(!kind)return;
  keys.set(key,kind);
  if(kind==='left'||kind==='right')steerKeys();else begin(kind,key)
 }
 function up(key){
  if(!keys.has(key))return;
  keys.delete(key);end(key);steerKeys()
 }
 function release(){
  keys.clear();holds.gas.clear();holds.brake.clear();grip=pull=null;drag=0;
  lever.classList.remove('sliding');lever.style.removeProperty('--pull');wheel.classList.remove('gripped');
  state?.resetInput?.()
 }
 function draw(r){
  rim.style.transform='rotate('+(r.wheel*69).toFixed(2)+'deg)';
  const n=String(Math.round(r.wheel*100));
  if(wheel.getAttribute('aria-valuenow')!==n)wheel.setAttribute('aria-valuenow',n);
  brake.classList.toggle('pressed',r.foot||['braking','halting'].includes(r.state));
  gas.classList.toggle('pressed',r.power&&!r.foot&&!r.zone&&r.state!=='caution');
  gas.classList.toggle('locked',!r.free&&!r.canGo&&!r.roadClear);
  const pulling=r.state==='arm';
  lever.hidden=!pulling&&!r.red;
  lever.classList.toggle('out',r.red);
  if(lever.disabled===pulling)lever.disabled=!pulling;
  if(!lever.hidden)lever.setAttribute('aria-label',pulling?t('pullSign')+' · '+t('pullHint'):t('red'));
  brake.hidden=!lever.hidden;
  horn.classList.toggle('flash',!!r.danger);horn.classList.toggle('pressed',r.buzz>.31);
 }
 document.addEventListener('keyup',e=>up(e.code));
 window.addEventListener('blur',()=>{release();if(active)pause()});
 return {draw,release,down}
})();
vision.onclick=toggleView;
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||$('#mix').open||$('#recovery').open)return;
 if(e.repeat&&['Space','Enter','NumpadEnter'].includes(e.code)){e.preventDefault();return}
 if(!titleScreen.hidden){selectLanguageKey(e);return}
 if(modal&&Valley.shortcut(e))return;
 if(!motor.hidden){carKey(e);return}
 if(modal){if(e.code==='KeyP'&&modal==='pause'&&!e.repeat)resume();return}
 if(!active){if(!home.hidden&&e.code==='Enter'&&document.activeElement===document.body&&!e.repeat){e.preventDefault();start()}return}
 const key=e.code;
 if(!busKeys[key]&&!['KeyE','Enter','KeyV','KeyP','Escape'].includes(key))return;
 if(document.activeElement?.tagName==='BUTTON'&&(key==='Enter'||key==='Space'))return;
 e.preventDefault();if(e.repeat)return;
 if(key==='KeyP'||key==='Escape')pause();
 else if(key==='KeyV')toggleView();
 else busControls.down(key)
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)pause();if(document.hidden&&carActive)pauseCar()});
window.addEventListener('resize',()=>{if(state&&!active&&!play.hidden)ui();if(!motor.hidden&&trial)drawCar();if(modal==='pause')town.mini(state);if(modal==='goal'||modal==='pit')showIronMap()});
for(let i=0;i<14;i++){
 const leaf=document.createElement('i');leaf.style.cssText='left:'+(25+Math.random()*86)+'%;--size:'+(8+Math.random()*18)+'px;--s:'+(8+Math.random()*11)+'s;animation-delay:-'+Math.random()*16+'s';$('#leaves').append(leaf)
}
// Draw the town once while the player reads the title. An immediate
// choice still renders it synchronously on the first visit to the map.
if(window.requestIdleCallback){
 requestIdleCallback(town.prepareMap);requestIdleCallback(Visuals.makeArt)
}else{
 setTimeout(town.prepareMap,200);setTimeout(Visuals.makeArt,400)
}
