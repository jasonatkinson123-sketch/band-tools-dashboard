'use strict';
// Every tip, illustration and reference is bundled locally. Only source links leave the game.
const Valley=(()=>{
 const data=ValleyLibrary,items=data.cards,get=id=>items.find(x=>x.id===id);
 const txt=(s)=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 const title=()=>say('Valley Safety Moments','Seguridad en el Valle');
 const byID=key=>data.sources[key];
 const ref=c=>byID(c.sources[0]).short||byID(c.sources[0]).name;
 const b=(a,name,cl='')=>'<button type="button" class="'+cl+'" data-valley="'+a+'">'+name+'</button>';
 const xButton=()=>'<button class="close" data-valley="back" aria-label="'+say('Close','Cerrar')+'">'+icon('close')+'</button>';
 function art(c){
  return '<img class="vScene" src="'+txt(c.art)+'" width="504" height="333" alt="'+txt(c.alt[es])+'" draggable="false">';
 }
 const role=c=>({rider:say('Bus rider','Pasajero'),car:say('Car driver','Al volante'),road:say('On the road','En la calle'),bus:say('Bus driver','Al volante del bus')})[c.role];
 let ledger={};
 try{
  const old=JSON.parse(read('moments','{}'));
  for(const c of items)ledger[c.id]=Math.max(0,Math.min(10000,Number(old?.[c.id])||0))
 }catch{}
 const count=c=>ledger[c.id]||0;
 function mark(c){ledger[c.id]=count(c)+1;write('moments',JSON.stringify(ledger))}
 const find=(list)=>list.slice().sort((a,b)=>count(a)-count(b)||b.priority-a.priority)[0]||items[0];
 const select=(where,n,allow=()=>true)=>find(items.filter(c=>c.when.includes(where)&&c.levels.includes(n)&&allow(c)));
 let selected=0,round=null,mode='',lastCard=null;
 function present(kind,html,focus){
  if(active||carActive)return;
  modal=kind;
  pop.dataset.panel=kind;delete pop.dataset.celebration;
  $('#popBody').innerHTML=html;
  pop.setAttribute('aria-labelledby','popTitle');
  if(!pop.open)pop.showModal();
  pop.scrollTop=0;$('#popBody').querySelector(focus)?.focus({preventScroll:true})
 }
 // A view keeps the same order until the player leaves the question. The
 // local view count rotates options without tracking answers or names.
 function newRound(c){
  const slots=c.quiz.choices.map((_,i)=>i);
  const offset=Math.floor(count(c))%slots.length;
  mark(c);
  return {c,order:slots.slice(offset).concat(slots.slice(0,offset)),answer:null}
 }
 function current(){
  if(modal==='briefing'||modal==='library')return round;
  if(modal==='busWin'||modal==='victory')return lastCard?.round;
 }
 function contents(turn,mini=false){
  const {c,order,answer}=turn;
  const {ask,choices,correct}=c.quiz;
  const done=answer!==null,ok=answer===correct;
  const word=done?(ok?say('Good call!','¡Bien hecho!'):say('Not quite','Piénsalo otra vez')):role(c);
  const tag=mini?'h3':'h2',id=mini?'vRecapTitle':'popTitle';
  const copy=done?c.text:ask;
  const heading='<'+tag+' id="'+id+'" tabindex="-1" class="vQTitle">'+txt(copy[es])+'</'+tag+'>';
  const status='<div class="vLabel"><span class="vRole">'+(done?icon(ok?'check':'shield'):'')+txt(word)+'</span>'+
    (done?'<small>'+txt(ref(c))+'</small>':'')+'</div>';
  const options=order.map((index,i)=>{
   const key=i+1;
   return '<button type="button" data-valley="pick'+key+'" class="vPick" aria-keyshortcuts="'+key+'"><kbd>'+key+'</kbd><span>'+txt(choices[index].label[es])+'</span></button>'
  }).join('');
  const inside=done?'<p class="vWhy">'+txt(choices[answer].why[es])+'</p>'+
    (ok?'':b('again',say('Try again','Volver a intentar'),'vAgain')):
    '<div class="vOptions" role="group" aria-labelledby="'+id+'">'+options+'</div>';
  return '<div class="vWords '+(done?(ok?'vRight':'vLearn'):'vAsk')+'">'+status+heading+inside+'</div>'
 }
 function panel(turn,mini=false){
  const c=turn.c;
  return '<div class="vQuiz '+(mini?'vRecap':'vMain')+'" data-moment="'+txt(c.id)+'">'+
   '<div class="vArt">'+art(c)+'</div>'+contents(turn,mini)+'</div>'
 }
 function updateTurn(turn){
  const box=$('#pop .vQuiz');
  if(!box||box.dataset.moment!==turn.c.id)return;
  const mini=box.classList.contains('vRecap');
  box.querySelector('.vWords').outerHTML=contents(turn,mini);
  const answered=turn.answer!==null;
  if(modal==='briefing'){
   $('#pop [data-valley=drive]').hidden=!answered;
   $('#pop .vHint').hidden=answered
  }
  if(modal==='library')$('#pop [data-valley=more]').className=answered?'primary':'vMinor';
  if(answered){
   const target=modal==='briefing'?'[data-valley=drive]':modal==='library'?'[data-valley=more]':'.honorActions .primary';
   $('#pop '+target)?.focus({preventScroll:true});
   const live=$('#pop .vAnnounce');
   if(live)live.textContent=box.querySelector('.vRole').textContent+' '+turn.c.text[es]+' '+turn.c.quiz.choices[turn.answer].why[es]
  }else{
   const live=$('#pop .vAnnounce');
   if(live)live.textContent='';
   box.querySelector('.vPick').focus({preventScroll:true})
  }
  if(!mini)pop.scrollTop=0;
  else if(box.getBoundingClientRect().top<pop.getBoundingClientRect().top)box.scrollIntoView({block:'nearest'})
 }
 function answer(k){
  const turn=current();
  if(!turn||!pop.open||active||carActive||!$('#pop .vQuiz'))return;
  if(k==='again'){
   if(turn.answer===null||turn.answer===turn.c.quiz.correct)return;
   turn.answer=null
  }else{
   if(turn.answer!==null)return;
   const index=turn.order[Number(k.slice(4))-1];
   if(index===undefined)return;
   turn.answer=index
  }
  updateTurn(turn)
 }
 function shortcut(e){
  if(!pop.open||!current()||e.shiftKey||e.isComposing||document.activeElement?.closest('select,input,textarea'))return false;
  const key=/^[1-3]$/.test(e.key)?e.key:'';
  if(!key)return false;
  const choice=$('#pop .vQuiz [data-valley="pick'+key+'"]');
  if(!choice)return false;
  e.preventDefault();if(!e.repeat)choice.click();
  return true
 }
 const announcement='<span class="vAnnounce" role="status" aria-live="polite" aria-atomic="true"></span>';
 function header(tag){
  return xButton()+'<div class="vBrand">'+icon('shield')+'<span>'+title()+'</span></div><div class="vTag">'+txt(tag)+'</div>'
 }
 function brief(kind){
  if(active||carActive)return;
  const bus=town.selected,n=course.level(bus.num),free=kind==='highway';
  mode=kind;round=newRound(select(free?'highway':'brief',n));
  const label=free?say('Route 8 practice','Práctica en la Ruta 8'):t('level')+' '+n+'  ·  '+driveDays[n-1].name[es]+'  ·  '+bus.campus.name;
  const action=free?say('Drive Route 8','Conducir por la Ruta 8'):say('Drive bus ','Conducir el bus ')+bus.num;
  const help=say('Choose an answer to drive','Elige una respuesta para conducir');
  present('briefing',header(label)+panel(round)+announcement+'<div class="vActions">'+b('back',t('mapAction'),'vMinor')+
   '<span class="vHint">'+help+'</span><button type="button" data-valley="drive" class="primary" hidden>'+icon(free?'auto':'bus')+action+'</button></div>','#popTitle')
 }
 function browse(position=0,focus,returning=false){
  selected=(position+items.length)%items.length;
  const c=items[selected];
  if(!returning||round?.c!==c)round=newRound(c);
  const options=items.map((m,i)=>'<option value="'+i+'"'+(i===selected?' selected':'')+'>'+(i+1)+' · '+txt(m.title[es])+'</option>').join('');
  const progress=say('Question ','Pregunta ')+(selected+1)+say(' of ',' de ')+items.length;
  present('library',header(progress)+panel(round)+announcement+
    '<div class="vActions">'+b('prev',say('Previous','Anterior'),'vMinor')+
    '<label class="vPicker vMinor"><span aria-hidden="true">'+say('Topics','Temas')+'</span>'+
    '<select id="momentPick" aria-label="'+say('Choose a topic','Elige un tema')+'">'+options+'</select></label>'+
    b('more',say('Next','Siguiente'),round.answer===null?'vMinor':'primary')+'</div>'+
    '<div class="vFoot">'+b('back',t('mapAction'),'vLink')+b('sources',say('Sources for families','Fuentes para familias'),'vLink')+'</div>',focus||'#popTitle');
  $('#momentPick').onchange=e=>browse(Number(e.target.value))
 }
 function sources(){
  const c=items[selected],keys=[...new Set([...c.sources,'derby','vote','shelton','neighbors',...Object.keys(data.sources)])];
  const rows=keys.map(k=>{
   const s=byID(k);
   return '<li><a href="'+txt(s.url)+'" target="_blank" rel="noreferrer noopener">'+txt(s.name)+'</a>'+(s.date?' · '+txt(s.date):'')+
     '<p>'+txt(s.note[es])+'</p></li>'
  }).join('');
  present('sources',header(say('Reviewed ','Revisado el ')+data.verified)+'<h2 id="popTitle" tabindex="-1">'+say('Sources for families','Fuentes para familias')+'</h2>'+
   '<p>'+say('Game routes, stops, plates and tickets are fictional. Sources for this question come first, followed by Valley news and more safety information. Links open in a new tab and need internet.','Las rutas, paradas, placas y multas son ficticias. Primero aparecen las fuentes de esta pregunta. Después encontrarás noticias del Valle y más información. Los enlaces necesitan internet y abren otra pestaña.')+'</p>'+
   b('return',say('Back to topic','Volver al tema'),'vLink')+'<ol>'+rows+'</ol>'+b('return',say('Back to topic','Volver al tema'),'primary'),'#popTitle')
 }
 function close(){
  if(modal==='sources'){browse(selected,'[data-valley=sources]',true);return}
  const was=modal;
  dismiss();
  if(was==='library')$('#safety').focus({preventScroll:true});
  else (mode==='highway'?$('#quick8'):$('#start')).focus({preventScroll:true})
 }
 function act(k){
  if(k==='back'){if(modal==='sources'){dismiss();$('#safety').focus({preventScroll:true})}else close();return}
  if(k==='again'||/^pick[123]$/.test(k)){answer(k);return}
  if(k==='drive'&&modal==='briefing'&&round&&round.answer!==null){
   const free=mode==='highway';dismiss();if(free)startRampPractice();else start(true);return
  }
  if(modal==='sources'&&k==='return'){browse(selected,'[data-valley=sources]',true);return}
  if(modal!=='library')return;
  if(k==='sources')sources();
  if(k==='more'||k==='prev')browse(selected+(k==='more'?1:-1))
 }
 function award(stage,n){
  if(stage==='final')return '<div class="vFinal"><strong>'+say('The Valley is safer when we look out for one another.','El Valle es más seguro cuando nos cuidamos entre todos.')+'</strong><span>'+say('Every stop matters. Every child matters.','Cada parada importa. Cada niño importa.')+'</span></div>';
  const bus=stage==='busWin',r=bus?state:trial;
  if(!r)return '';
  let c;
  if(lastCard?.r!==r){
   if(bus)c=select('bus',n,item=>item.id!=='evidence'||r.photos.length>0);
   else if(r.practice)c=get(r.manual?'turnpike':['wait','ten','both','both','median','corner','wait'][n-1]);
   else if(r.fines)c=select('fine',n);
   else c=select('car',n,item=>!item.when.includes('fine')&&
     (item.id!=='median'||r.plan.some(s=>courseAPI.challenges[s.kind]?.front&&courseAPI.challenges[s.kind]?.median))&&
     (item.id!=='corner'||r.plan.some(s=>courseAPI.challenges[s.kind]?.turn))&&
     (item.id!=='both'||r.plan.some(s=>['opposite','paint','hatched'].includes(s.kind))));
   lastCard={r,round:newRound(c)}
  }

  return panel(lastCard.round,true)+announcement
 }
 function pauseTools(){
  if(!['pause','pit','road8'].includes(modal))return;
  const audio=$('#popBody [data-award=mix]');
  if(!audio)return;
  const wrap=document.createElement('div');wrap.className='vPause';
  audio.replaceWith(wrap);wrap.append(audio);
  wrap.insertAdjacentHTML('beforeend',b('language',icon('globe')+say('Español','English'),'awardBtn'))
 }
 function language(){
  const kind=modal;
  if(!['pause','pit','road8'].includes(kind)||active||carActive)return;
  es=1-es;write('lang',es);localize();score.refresh();
  if(kind==='pause')ui();
  else{
   motor.setAttribute('aria-label',t(trial.practice&&!trial.manual?'carPractice':'carMode'));
   $('#carPause').setAttribute('aria-label',t('pause'));$('#carPause').title=t('pause');
   $('#savings').dataset.sum='';carShown='';drawCar()
  }
  if(kind==='road8')roadPanel('pause');else openDialog(kind);
  $('#popBody [data-valley=language]')?.focus({preventScroll:true})
 }
 $('#safety').onclick=()=>{if(!modal&&!home.hidden)browse(selected)};
 return {brief,act,close,award,language,pauseTools,shortcut}
})();
