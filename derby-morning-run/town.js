'use strict';
const townWords={
 routesWon:['Routes completed','Rutas completas'],fleetWon:['All 35 routes complete!','¡Completaste las 35 rutas!'],
 choose:['Choose your bus','Elige tu autobús'],pick:['Tap a bus and a school to plan your run.','Elige un bus y una escuela en el mapa.'],
 beginHere:['Select % to start.','Selecciona % para empezar.'],
 drive:['Drive bus','Conducir el bus'],bus:['Bus','Bus'],busBest:['Route record','Récord de ruta'],completed:['Routes completed','Rutas completas'],
 mapNote:['Game map · Fictional stops','Mapa del juego · Paradas ficticias'],complete:['Complete','Completa'],
 change:['Choose another bus','Cambiar de bus'],newBusBest:['New route record','Nuevo récord de ruta'],
};
const town=(()=>{
 let current,campus='dms';
 const total=fleet.schools.length*fleet.length;
 const key=(n,id=campus)=>id==='dms'?n:id+'-'+n;
 let records,previous;
 const completed=(n,id=campus)=>course.passed(n,id);
 const completedCount=()=>fleet.schools.reduce((count,c)=>count+fleet.filter(b=>completed(b.num,c.id)).length,0);
 let ready=false,painted=false;
 function prepareMap(){
  if(painted)return;
  Atlas.paint($('#atlas'));painted=true
 }
 function stamp(points,stars){
  const starKey='stars-'+key(current.num);
  write(starKey,Math.max(stars,Number(read(starKey,0))));

  const past=records.get(key(current.num));
  if(past!==null&&points<=Number(past))return false;
  write('record2'+key(current.num),points);
  records.set(key(current.num),points);return true;
 }
 function size(){
  const area=$('#town');
  if(!area.clientWidth||!area.clientHeight)return;
  const w=area.clientWidth,h=area.clientHeight;
  const width=Math.max(w/1.45,Math.min(w*1.035,h*1.43)),height=Math.max(h/1.52,Math.min(h*1.05,w*.97));
  area.classList.toggle('tight',h<532);area.classList.toggle('narrow',w<362);
  const panel=$('#map');panel.style.width=width+'px';panel.style.height=height+'px';
  panel.style.setProperty('--pin',Math.min(34,Math.max(w<400?18:20,Math.min(width/34,height/23)))+'px');
  panel.classList.toggle('tiny',w<590||h<360);
  panel.classList.toggle('compact',width<680||height<500);
 }
 function chooseSchool(id){
  campus=id;write('campus',id);select(current);AUDIO.init();AUDIO.effect('ping')
 }
 function options(){
  return '<div class="schoolList">'+fleet.schools.map(c=>{
   let done=completed(current.num,c.id);
   return '<button data-campus="'+c.id+'" aria-pressed="'+(c.id===campus)+'"><b style="--shade:'+c.tone+'">'+c.small+'</b><span>'+c.name+'<small>'+c.street+(done?' · '+t('complete'):'')+'</small></span>'+icon(c.id===campus?'check':'go')+'</button>'
  }).join('')+'</div>'
 }
 let guideTimer=0;
 function clearGuide(){
  clearTimeout(guideTimer);
  $('#modeRow .launchCue')?.classList.remove('launchCue');
  put($('#launchHint'),'')
 }
 function guideStart(keyboard=false){
  const target=$('#start').disabled?$('#iron'):$('#start');
  if(target.disabled)return;
  clearGuide();
  // Replaying the cue never commits a child to a route.
  void target.offsetWidth;
  target.classList.add('launchCue');
  put($('#launchHint'),t('beginHere').replace('%',target.querySelector('span').textContent));
  if(keyboard)target.focus({preventScroll:true});
  guideTimer=setTimeout(clearGuide,4200)
 }
 function select(base){
  if(!base||!course.unlocked(base.num))return;
  clearGuide();
  if(base.num!==current?.num){
   campus=course.pendingSchool(base.num,campus)||campus;
   write('campus',campus)
  }
  const b=fleet.route(base,campus);
  for(const btn of $('#schools').children){
   btn.setAttribute('aria-pressed',String(btn.dataset.campus===campus));
  }
  put($('#school strong'),b.campus.name);
  $('#school').setAttribute('aria-label',t('chooseSchool')+' · '+b.campus.name);
  $('#schools').setAttribute('aria-label',t('chooseSchool'));
  const pins=$('#pins');
  $('#map').dataset.route=b.num;current=b;write('bus',b.num);
  for(const btn of pins.children){
   const item=fleet[Number(btn.dataset.i)],won=course.cleared(item.num),locked=!course.unlocked(item.num);
   btn.disabled=locked;btn.classList.toggle('blocked',locked);
   btn.querySelector('i').innerHTML=icon(locked?'lock':'check');
   btn.classList.toggle('currentRoute',course.count<7&&item.num===course.current);
   btn.classList.toggle('won',won);
   btn.setAttribute('aria-pressed',String(b.num===item.num));
   btn.setAttribute('aria-label',t('bus')+' '+item.num+' · '+item.name+(won?' · '+t('complete'):locked?' · '+t('locked'):''));
   btn.title=btn.getAttribute('aria-label');
  }
  $('#course').innerHTML=Atlas.path(b);
  albumLabel(b.num);
  put($('#routeID'),t('bus')+' '+b.num);put($('#area'),b.name);
  $('#itinerary').innerHTML=DerbyPlaces.of(b.num).map((p,i)=>'<li title="'+p.name+' · '+p.street+'"><b>'+(i+1)+'</b><span class="short">'+p.label+'</span><span class="long">'+p.name+'</span></li>').join('');
  const best=records.get(key(b.num));
  const old=campus==='dms'?previous.get(b.num):null;
  const day=driveDays[course.level(b.num)-1];
  const stars=Number(read('stars-'+key(b.num),0));put($('#earnedStars'),stars?'★ '+stars+'/'+day.hazards:'');
  put($('#busBest'),best!==null?best+' / '+day.max:old!==null?old+' / 600':'—');
  levelHeader(b);
 }
 function show(){
  if(!ready){
   const previousBus=Number(read('bus',0));
   const pick=course.unlocked(previousBus)?previousBus:course.current;
   current=fleet.find(b=>b.num===pick);
   previous=new Map(fleet.map(b=>[b.num,read('record'+b.num,null)]));
   records=new Map();
   campus=fleet.schools.find(c=>c.id===read('campus','dms'))?.id||'dms';
   campus=course.pendingSchool(current.num,campus)||campus;
   write('campus',campus);
   for(const c of fleet.schools){
    for(const b of fleet){
     const a=key(b.num,c.id);records.set(a,read('record2'+a,null))
    }
    const chip=document.createElement('button');chip.className='gate '+c.id;chip.dataset.campus=c.id;
    chip.innerHTML=icon('finish')+'<span>'+c.label+'</span><b>'+c.small+'</b>';chip.title=c.name;
    chip.setAttribute('aria-label',c.name);chip.style.left=c.tag[0]/10+'%';chip.style.top=c.tag[1]/7.6+'%';
    chip.onclick=()=>chooseSchool(c.id);$('#schools').append(chip);
   }
   for(const [i,b] of fleet.entries()){
    const el=document.createElement('button');
    el.className='pin';el.dataset.i=i;
    el.innerHTML='<span>'+icon('yellow')+'<b>'+b.num+'</b></span><i>'+icon('check')+'</i>';
    el.style.left=b.pin[0]/10+'%';el.style.top=b.pin[1]/7.6+'%';
    el.addEventListener('click',e=>{
     if(!course.unlocked(b.num))return;
     if(current.num===b.num)guideStart(e.detail===0);
     else select(b);
     AUDIO.init();AUDIO.effect('ping')
    });
    el.addEventListener('keydown',e=>{
     const lr=['ArrowLeft','ArrowUp'].includes(e.key)?-1:['ArrowRight','ArrowDown'].includes(e.key)?1:0;
     if(!lr)return;
     e.preventDefault();
     for(let step=1;step<fleet.length;step++){
      const n=(i+lr*step+fleet.length)%fleet.length;
      if(!course.unlocked(fleet[n].num))continue;
      $('#pins').children[n].focus();select(fleet[n]);break
     }
    });
    $('#pins').append(el)
   }
   $('#modeRow').addEventListener('click',clearGuide);
   window.addEventListener('resize',size);
   if(typeof ResizeObserver!=='undefined')new ResizeObserver(size).observe($('#town'));
   ready=true;size();prepareMap();
  }
  select(current);size();
  $('#help').setAttribute('aria-label',t('help'));
 }
 // Show progress along the same path shown on the town map, including boarding.
 function mini(s){
  const cv=$('#progressMap');
  if(!cv||!cv.clientHeight)return;
  const b=s.bus,raw=$('#atlas'),points=b.path;
  const x=points.map(p=>p[0]),y=points.map(p=>p[1]);
  const [x0,y0,x1,y1]=[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)];
  const ratio=cv.clientWidth/cv.clientHeight;
  const h=Math.max(336,y1-y0+145,(x1-x0+220)/ratio),w=h*ratio;
  const dx=clamp((x0+x1-w)/2,-250,1250-w),dy=clamp((y0+y1-h)/2,-230,990-h);
  cv.width=Math.round(cv.clientWidth*1.7);cv.height=Math.round(cv.clientHeight*1.7);
  const c=cv.getContext('2d');
  c.drawImage(raw,(dx+250)*raw.width/1500,(dy+230)*raw.height/1220,w*raw.width/1500,h*raw.height/1220,0,0,cv.width,cv.height);
  c.scale(cv.width/w,cv.height/h);c.translate(-dx,-dy);
  const at=[0,...b.marks,1],z=[0,...s.stops.map(stop=>stop.z)],i=s.idx;
  const dist=at[i]+(at[i+1]-at[i])*clamp((s.z-z[i])/(z[i+1]-z[i]));
  const k=w/cv.clientWidth,route=new Path2D('M'+points.map(p=>p.join(' ')).join(' L'));
  c.lineJoin=c.lineCap='round';
  c.strokeStyle='#fffff4';c.lineWidth=k*7;c.stroke(route);
  c.strokeStyle='#ce3929';c.lineWidth=k*4;c.stroke(route);
  let length=0;
  for(let i=1;i<points.length;i++)length+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);
  if(dist>0){
   c.setLineDash([dist*length,length+10]);c.strokeStyle='#0a655c';c.stroke(route);c.setLineDash([])
  }
  for(const f of at.slice(1)){
   const [a,b]=Atlas.position(points,f);
   c.beginPath();c.arc(a,b,k*(f===1?6:4),0,Math.PI*2);
   c.fillStyle=f>dist&&f!==1?'#b71e20':'#005c54';c.fill();c.strokeStyle='#fff6db';c.lineWidth=1.8*k;c.stroke()
  }
  const [u,v]=Atlas.position(points,dist);
  const bus=$('.here');
  bus.style.left=clamp(100*(u-dx)/w,13,87)+'%';bus.style.top=clamp(100*(v-dy)/h,9,91)+'%';
 }
 function success(){
  if(course.count<7)return '<div class="progressline">'+icon('trophy')+t('visitedLevels')+' · '+course.count+' / 7</div>';
  const count=completedCount();
  return '<div class="progressline">'+icon('trophy')+(count===total?t('fleetWon'):t('routesWon')+' · '+count+' / '+total)+'</div>'
 }
 return {show,stamp,mini,prepareMap,success,chooseSchool,options,select,guideStart,completedCount,get selected(){return current},get record(){return records.get(key(current.num))}}
})();
