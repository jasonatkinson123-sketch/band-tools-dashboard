'use strict';
const say=(en,sp)=>es?sp:en;
// Cue edits use the supplied recording. The master mute also covers the
// theme, but the engine and warning effects have their own volume control.
const score=(()=>{
 const files=['theme.mp3','finale.mp3'],buffers=[];
 const button=$('#musicPlay'),mix=$('#mix');
 let playing='',source=null,bus=null,serial=0,deadline=0,quiet=false;
 function refresh(){
  const on=!!playing&&!muted&&musicVolume>0;
  button.setAttribute('aria-pressed',String(on));
  button.innerHTML=icon(on?'pause':'play')+'<span>'+(on?'Pause · Pausa':'Music · Música')+'</span>';
  $('#mixOpen').innerHTML=icon(muted?'mute':'sound');
  if(mix.open&&$('#previewMusic'))$('#previewMusic').textContent=playing?say('Stop music','Parar música'):say('Play theme','Oír tema')
 }
 function stop(){
  serial++;playing='';
  const ctx=AUDIO.context;
  if(source&&ctx){
   const now=ctx.currentTime;
   bus.gain.cancelScheduledValues(now);
   bus.gain.setTargetAtTime(0,now,.052);
   deadline=now+.245;
   try{source.stop(deadline)}catch{}
   source=null
  }
  refresh()
 }
 async function play(kind,n=1){
  if(playing===kind&&kind==='menu'){AUDIO.init();return}
  stop();
  if(muted||!musicVolume||document.hidden)return;
  AUDIO.init();
  const ctx=AUDIO.context,token=serial;
  if(!ctx||ctx.state==='closed')return;
  playing=kind;refresh();
  try{
   const f=+(kind==='final');
   if(!buffers[f]){
    const work=fetch(files[f]).then(r=>{if(!r.ok)throw Error('theme');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b));
    buffers[f]=work;work.catch(()=>{if(buffers[f]===work)buffers[f]=null})
   }
   const audio=await buffers[f];
   if(serial!==token||document.hidden)return;
   const node=ctx.createBufferSource(),gain=ctx.createGain(),env=ctx.createGain();
   node.buffer=audio;node.connect(env);env.connect(gain);gain.connect(ctx.destination);
   gain.gain.value=musicVolume*.0064;
   const offset=kind==='bus'?(n%2?6.076:12.152):kind==='car'?(n<=3?18.228:12.152):kind==='practice'?15.19:0;
   const len=Math.min(audio.duration-offset,kind==='bus'||kind==='practice'?3.08:kind==='car'?(n<=3?4.63:n<7?6.17:9.2):audio.duration);
   const at=Math.max(ctx.currentTime+.005,deadline);
   env.gain.setValueAtTime(0,at);env.gain.linearRampToValueAtTime(1,at+(kind==='menu'?.46:.075));
   env.gain.setValueAtTime(1,at+len-(kind==='menu'||f?1:.58));env.gain.linearRampToValueAtTime(0,at+len);
   node.onended=()=>{node.disconnect();env.disconnect();gain.disconnect();if(serial===token){source=null;playing='';refresh()}};
   source=node;bus=gain;node.start(at,offset,len)
  }catch{if(serial===token){stop();if(mix.open&&$('#previewMusic'))$('#previewMusic').textContent=say('Retry music','Reintentar música')}}
 }
 function toggleMute(){
  muted=!muted;write('mute',+muted);
  if(muted){AUDIO.hush();stop()}else{AUDIO.init();AUDIO.effect('ping')}
  localize();refresh()
 }
 function settings(){
  const row=(id,name,v)=>'<label for="'+id+'">'+name+'<output>'+v+'%</output></label><input id="'+id+'" type="range" min="0" max="100" value="'+v+'">';
  mix.innerHTML='<h2 id="mixTitle">'+say('Sound settings','Ajustes de sonido')+'</h2>'+row('melody',say('Music','Música'),musicVolume)+row('sounds',say('Sound effects','Efectos de sonido'),fxVolume)+'<div class="mixActions"><button id="previewMusic"></button><button id="silence"></button></div><button class="primary" id="mixDone">'+say('Done','Listo')+'</button>';
  const sync=()=>{$('#silence').textContent=t(muted?'soundOn':'soundOff');$('#previewMusic').textContent=playing?say('Stop music','Parar música'):say('Play theme','Oír tema')};
  sync();
  $('#melody').oninput=e=>{
   const el=e.target;musicVolume=+el.value;write('musicVolume',musicVolume);
   el.previousSibling.lastElementChild.value=musicVolume+'%';
   if(source&&bus)bus.gain.setTargetAtTime(musicVolume*.0064,AUDIO.context.currentTime,.05);
   if(!musicVolume)stop();refresh();sync()
  };
  $('#sounds').oninput=e=>{
   const el=e.target;fxVolume=+el.value;write('fxVolume',fxVolume);
   el.previousSibling.lastElementChild.value=fxVolume+'%';AUDIO.init()
  };
  $('#sounds').onchange=()=>AUDIO.effect('ping');
  $('#silence').onclick=()=>{toggleMute();sync()};
  $('#previewMusic').onclick=()=>{toggleTheme();sync()};
  $('#mixDone').onclick=()=>mix.close();
  mix.onclose=()=>{if(!mix.open&&modal&&playing==='menu')stop()};
  mix.showModal()
 }
 function toggleTheme(){
  if(playing){quiet=true;stop();return}
  quiet=false;if(muted)toggleMute();
  if(!musicVolume){musicVolume=54;write('musicVolume',54);if(mix.open){$('#melody').value=54;$('#melody').previousSibling.lastElementChild.value='54%'}}
  play('menu')
 }
 button.onclick=toggleTheme;$('#mixOpen').onclick=settings;
 let resumeMenu=false;
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){resumeMenu=playing==='menu'&&!modal;stop();AUDIO.hush()}
  else if(resumeMenu){resumeMenu=false;if(!quiet&&!modal&&(!home.hidden||!titleScreen.hidden))play('menu')}
 });
 refresh();
 return {play,stop,settings,toggleMute,refresh,menu(){if(!quiet)play('menu')}}
})();
const honors=(()=>{
 const ranks=[
 ['Morning Run','Ruta matinal'],['Downtown Driver','Al volante en el centro'],['Rain Rider','Ruta bajo la lluvia'],
 ['Storm Navigator','Rumbo en la tormenta'],['Snow Day Driver','Ruta nevada'],['Ice Route','Ruta sobre hielo'],['Winter Weather Warrior','Desafío invernal']
 ];
 const icons=['bus','auto','wheel','shield','finish','route','trophy'];
 const action=(id,label,main=false)=>'<button type="button" data-award="'+id+'" class="'+(main?'primary':'awardBtn')+'">'+label+(main?icon('go'):'')+'</button>';
 const audioBtn=()=>'<button class="soundAward" data-award="mix" aria-label="'+say('Sound settings','Ajustes de sonido')+'">'+icon(muted?'mute':'sound')+'</button>';
 const addMixer=()=>{$('#popBody').insertAdjacentHTML('beforeend',action('mix',icon('sound')+say('Sound settings','Ajustes de sonido')));Valley.pauseTools()};
 const metric=(value,label)=>'<div><b>'+value+'</b><span>'+label+'</span></div>';
 const badge=(n,id)=>'<div class="rosette" aria-hidden="true"><div class="coin">'+icon(id)+'</div><strong>'+(n?'DERBY • '+String(n).padStart(2,'0'):'DERBY • CT')+'</strong></div>';
 const replay=()=>say('Replay','Repetir'),menu=()=>say('Main menu','Menú principal'),next=()=>say('Continue','Continuar');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let movie=0,previous='final',entryTimer=0;
 function confetti(n){
  if(reduced.matches)return '';
  let h='<div aria-hidden="true" class="streamers">';
  for(let i=0;i<9+n*3;i++)h+='<i style="left:'+((i*47)%97+1)+'%;animation-delay:'+(i%7*.115)+'s;--spin:'+(i%3?395:-480)+'deg;--shift:'+(i%2?-48:51)+'px"></i>';
  return h+'</div>'
 }
 function show(kind,html,focus='button.primary'){
  modal=kind;pop.dataset.panel='honor';pop.dataset.celebration=kind;
  $('#popBody').innerHTML=html;pop.setAttribute('aria-labelledby','popTitle');
  if(!pop.open)pop.showModal();
  pop.scrollTop=0;$('#popBody').querySelector(focus)?.focus({preventScroll:true})
 }
 function card(kind,n,id,kicker,title,sub,stats,detail,buttons){
  show(kind,confetti(kind==='final'?14:n)+'<div class="honorTop">'+audioBtn()+badge(n,id)+'<div class="awardCopy"><div class="caps">'+kicker+'</div><h2 id="popTitle">'+title+'</h2><div class="place">'+sub+'</div></div></div><div class="honorBody"><div class="metrics">'+stats+'</div>'+detail+Valley.award(kind,n)+'<div class="honorActions">'+buttons+'</div></div>')
 }
 function bus(){
  const r=state;if(r.state!=='done')return;
  score.play('bus',r.level);
  const title=r.stars===r.day.hazards&&r.assists===0&&r.missed===0&&r.smooth===8?say('School Bus Safety Champion','Campeón de seguridad en el bus'):say('Route complete','Ruta completada');
  const stats=metric(r.points+' / '+r.day.max,t('busScore'))+metric('★ '+r.stars+' / '+r.day.hazards,t('hazardStars'))+metric(r.boarded,say('Riders delivered','Pasajeros en la escuela'));
  const detail='<div class="skills">'+[r.checks+' / 4 '+say('pickups','paradas'),r.smooth+' / 8 '+say('smooth stops','frenadas suaves'),r.photos.length+' / '+r.day.shots+' '+t('images')].map(x=>'<span>'+x+'</span>').join('')+'</div>';
  card('busWin',r.level,'bus',levelText(r.level)+' · '+t('bus')+' '+r.bus.num,title,r.bus.name+' · '+r.bus.campus.name,stats,detail,
   action('car',next()+' · '+t('iron'),true)+action('busAgain',replay())+action('menu',menu()))
 }
 function entry(){
  // Non-blocking milestone. Keep the player's pedal and steering input live.
  const old=$('#rampBadge');if(old)old.remove();clearTimeout(entryTimer);
  const tag=document.createElement('div');tag.id='rampBadge';tag.setAttribute('role','status');
  tag.innerHTML=icon('check')+say('Route 8 Ready','Ruta 8 superada');
  motor.append(tag);entryTimer=setTimeout(()=>tag.remove(),1750)
 }
 function result(music){
  const r=trial;if(!r||r.phase!=='won')return;
  const n=r.level,practice=r.practice,quick=practice&&r.manual,finalWin=!practice&&carResult.fresh&&course.graduated;
  if(music)score.play(practice?'practice':'car',n);
  const title=quick?say('Route 8 Ready','Ruta 8 superada'):practice?t('practiceWon'):ranks[n-1][es];
  const stages=r.iron?r.plan.length:r.lesson.parts.length;
  const stats=metric(stages+' / '+stages,say('Stages cleared','Etapas superadas'))+
   metric(r.errors,say('Mistakes','Errores'))+(r.manual?metric(r.avoided+' / '+(r.avoided+r.bumps),t('clearCount')):metric(r.fines,t('fines')));
  const skill=quick?say('You slowed down at the Derby exit.','Redujiste la velocidad al salir hacia Derby.'):
   practice&&words[r.lessonKey]?t(r.lessonKey):say('Route 8 exit and school arrival complete.','Completaste la salida de la Ruta 8 y la llegada a la escuela.');
  const line=skill+' '+(practice?t(quick?'practiceExit':'practiceOnly'):!r.errors?t('shieldWon'):t('badgeTry'));
  const unlocked=!practice&&carResult.fresh&&course.count<7?say('Unlocked','Desbloqueado')+' · '+getBus(course.current).name:'';
  const detail=budgetResult(r)+'<p class="summaryNote">'+line+(unlocked?' · '+unlocked:'')+'</p>';
  const go=finalWin?'film':quick?'menu':practice?'practice':course.count===7?'menu':'next';
  const buttons=action(go,finalWin?next()+' · '+say('Finale','Final'):go==='next'?next()+' · '+t('level')+' '+course.next:next(),true)+
    action(quick?'rampAgain':practice?'lessonAgain':'carAgain',replay())+(!practice?action('report',t('schoolTrip')):'')+(go==='menu'?'':action('menu',menu()));
  card('victory',n,!practice&&!r.errors?'shield':'auto',practice?t('carPractice'):levelText(n)+' · '+say('Complete','Superado'),title,
   practice?(quick?t('arrivalCar'):r.lesson.name[es]):t('iron')+' · '+r.bus.campus.name,stats,detail,buttons)
 }
 function film(){
  if(!course.graduated)return;
  if(reduced.matches){final(true);return}
  const row=course.campaign().at(-1),b=fleet.route(getBus(row.num),row.school.id);
  const route=new Route(()=>.39,b,1);
  route.idx=4;route.junctions.forEach(j=>j.passed=true);route.hazards=[];route.cars=[];route.oncoming=[];
  score.play('final');
  show('cinema','<canvas id="movie" aria-hidden="true"></canvas><div class="endCaption"><div class="caps">Derby • Connecticut</div><h2 id="popTitle">'+b.campus.name+'</h2>'+action('skip',say('Skip','Saltar'))+'</div>','button');
  const cv=$('#movie'),start=performance.now();let last=-1;
  const tick=now=>{
   if(modal!=='cinema')return;
   const t=(now-start)/1000;
   if(t>=6.4){final(false);return}
   if(t-last>.041){
    last=t;route.clock=t;route.parade=t+.001;
    route.z=527-16*(1-clamp(t/2.53))**2;route.v=Math.max(0,12.65*(1-t/2.53));
    Visuals.draw(cv,route,true,Math.min(.92,renderBudget))
   }
   movie=requestAnimationFrame(tick)
  };
  movie=requestAnimationFrame(tick)
 }
 const reviewButton=()=>course.graduated?action('film',icon('trophy')+say('Finale & certificate','Final y certificado')):'';
 function final(music){
  cancelAnimationFrame(movie);if(!course.graduated)return;
  if(music)score.play('final');
  const rows=course.campaign(),shields=rows.filter(r=>r.shield).length;
  const stars=rows.every(v=>Number.isFinite(v.run.stars))?rows.reduce((a,v)=>a+v.run.stars,0):null;
  const stats=metric('7 / 7',say('Paired levels','Niveles dobles'))+metric(shields+' / 7',say('Perfect Car Tests','Pruebas sin errores'))+
   (stars===null?metric(town.completedCount()+' / 35',t('routesWon')):metric('★ '+stars+' / '+driveDays.reduce((a,d)=>a+d.hazards,0),t('hazardStars')));
  const badges=rows.map((v,i)=>'<li title="'+v.school.name+'">'+icon(icons[i])+'<small>'+v.num+'</small><b>'+ranks[i][es]+'</b>'+(v.shield?icon('shield'):'')+'</li>').join('');
  const lessonsDone=say('You waited at crossings, watched for bus lights and slowed down entering Derby.','Esperaste en los cruces, observaste las luces del bus y bajaste la velocidad al entrar en Derby.');
  const details='<ul class="collection">'+badges+'</ul><p class="summaryNote">'+lessonsDone+'</p><small class="credits">Vocal Pocket 79 · '+say('Original theme','Tema original')+' · '+town.completedCount()+' / 35 '+t('routesWon')+'</small>';
  card('final',0,'trophy','Derby · Morning Run',say('Mission Complete','Misión cumplida'),say('Derby School Safety Champion','Campeón de seguridad escolar de Derby'),stats,details,
   action('certificate',say('Get certificate','Obtener certificado'),true)+action('menu',menu())+action('levels',say('Replay levels','Repetir niveles'))+action('new',say('New game','Nueva partida')))
 }
 function certificate(){
  if(!course.graduated)return;
  show('certificate','<div class="honorBody"><div id="diploma">'+badge(0,'trophy')+'<div class="caps">Derby · Morning Run</div><h2 id="popTitle">'+say('Derby School Safety Champion','Campeón de seguridad escolar de Derby')+'</h2><strong id="recipient"></strong><p>'+say('Completed all seven bus routes and Car Tests in Derby: Morning Run.','Completó las siete rutas en bus y las siete pruebas en auto de Derby: Morning Run.')+'</p><small>Derby, Connecticut · '+new Date().toLocaleDateString(es?'es-US':'en-US',{dateStyle:'long'})+'</small></div><label class="nameInput">'+say('Optional name · Never saved','Nombre opcional · No se guarda')+'<input autocomplete="off" type="text" maxlength="48" id="localName"></label><div class="honorActions">'+action('print',say('Print or save PDF','Imprimir o guardar PDF'),true)+action('final',say('Back to results','Ver resultados'))+'</div></div>','#localName');
  $('#localName').oninput=e=>$('#recipient').textContent=e.target.value.trim()
 }
 function newRun(){
  if(!course.graduated)return;
  show('newRun','<div class="honorBody"><h2 id="popTitle">'+say('Start a new game?','¿Empezar una partida?')+'</h2><p>'+say('This resets all levels, photos and scores on this device. Sound and language settings stay.','Se borrarán los niveles, fotos y puntos de esta partida. Se conserva el idioma y el sonido.')+'</p><div class="honorActions">'+action('final',say('Keep my progress','Conservar progreso'),true)+action('confirm',say('Start over','Volver a empezar'))+'</div></div>')
 }
 function act(id){
  switch(id){
   case 'car':startTrial(state.level,false);break;
   case 'busAgain':start(true);break;
   case 'carAgain':if(course.replay(town.selected))startTrial(trial.level,false,true);break;
   case 'lessonAgain':startTrial(trial.level,true);break;
   case 'rampAgain':startRampPractice();break;
   case 'report':returnReport=true;score.stop();openDialog('end');break;
   case 'practice':back();openDialog('practice');break;
   case 'menu':back();break;
   case 'next':back();town.select(getBus(course.current));town.guideStart(true);break;
   case 'mix':score.settings();break;
   case 'levels':back();openDialog('journey');break;
   case 'film':film();break;
   case 'skip':final(false);break;
   case 'final':final(false);break;
   case 'certificate':certificate();break;
   case 'print':if(course.graduated&&modal==='certificate')window.print();break;
   case 'new':newRun();break;
   case 'confirm':if(course.graduated&&modal==='newRun'){
    try{localStorage.setItem('derby.run.slot','run'+Date.now()+'.');location.reload()}
    catch{$('#popBody p').textContent=say('Storage unavailable. Your game is unchanged.','No hay almacenamiento. Se conserva tu partida.')}
   }break
  }
 }
 function cancel(){if(modal==='cinema'||modal==='certificate'||modal==='newRun')final(false);else back()}
 return {bus,entry,result,act,cancel,addMixer,reviewButton}
})();
