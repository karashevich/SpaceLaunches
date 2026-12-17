const base='assets/exploration/'
const media=item=>item.group==='Launchers'?'assets/launchers/':base
const scenes=(await fetch(base+'scenes.json').then(response=>response.json())).concat(launcherCatalog)

export function createViewer(panel,id,tr){
 const groups={Launchers:tr('Ракеты','Rockets'),Apollo:tr('Аполлон','Apollo'),Moon:tr('Луна','Moon'),Mars:tr('Марс','Mars'),Orbit:tr('Орбита','Orbit')}
 const $=selector=>panel.querySelector(selector),local=pair=>tr(...pair)
 let selected,items,stage,job,frozen=false
 const hint=matchMedia('(pointer:coarse)').matches
  ?tr('Вращайте пальцем · Масштаб двумя пальцами','Drag to orbit · Pinch to zoom')
  :tr('Тяните для вращения · Колесо для масштаба · Двойной щелчок по детали для приближения','Drag to orbit · Scroll to zoom · Double-click a detail to focus')
 panel.innerHTML=`
 <div class="exTop">
  <b>3D</b><nav></nav>
  <button class="dismiss" aria-label="${tr('Закрыть','Close')}">×</button>
 </div>
 <div class="exStage">
  <canvas tabindex="0"></canvas><img alt="">
  <div class="exHeading"><small></small><h2></h2></div>
  <div class="exViews"><button class="exDetail" hidden></button><button class="exPhoto"></button><button class="exReset" title="${tr('Вернуть камеру','Reset camera')}" aria-label="${tr('Вернуть камеру','Reset camera')}">
   <svg viewBox="0 0 24 24"><path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/></svg>
  </button></div>
  <div class="exBusy" role="status"></div>
  <div class="exPlayback" hidden><button class="exPlay"></button><input aria-label="${tr('Время','Time')}" type="range" min="0" step="0.001"><output></output></div>
 </div>
 <div class="exInfo"><span></span><a target="_blank" rel="noopener noreferrer">${tr('Источник','Reference')} ↗</a><a class="exDiagram" target="_blank" rel="noopener noreferrer" hidden>${tr('Материалы','Details')} ↗</a></div>
 <div class="exRail"><button class="exPrev" aria-label="${tr('Назад','Previous')}">‹</button><div class="exStrip"></div><button class="exNext" aria-label="${tr('Далее','Next')}">›</button></div>`
 const canvas=$('canvas'),photo=$('img'),bar=$('.exPlayback'),slider=$('input'),play=$('.exPlay'),busy=$('.exBusy'),strip=$('.exStrip')
 $('.dismiss').onclick=()=>panel.close()
 $('.dismiss').focus({preventScroll:true})
 for(const [key,name] of Object.entries(groups)){
  const tab=document.createElement('button')
  tab.textContent=name;tab.dataset.group=key
  tab.onclick=()=>{if(selected.group!==key)choose(key==='Launchers'?(launchers.current()||launcherCatalog[0]):scenes.find(s=>s.group===key))}
  $('nav').append(tab)
 }
 function list(group){
  for(const tab of $('nav').children)tab.setAttribute('aria-pressed',tab.dataset.group===group)
  items=scenes.filter(s=>s.group===group)
  strip.replaceChildren()
  for(const item of items){
   const b=document.createElement('button'),thumb=new Image(),title=document.createElement('span')
   thumb.loading='lazy'
   thumb.alt='';thumb.src=media(item)+item.id+'-thumb.jpg'
   title.textContent=local(item.name);b.title=title.textContent;b.dataset.scene=item.id
   b.append(thumb,title);b.onclick=()=>choose(item);strip.append(b)
  }
 }
 function mode(still){
  frozen=still
  stage?.freeze(still)
  if(still)photo.src=media(selected)+selected.id+'.jpg'
  photo.hidden=!still
  canvas.hidden=still
  $('.exPhoto').textContent=still?tr('В 3D','View 3D'):tr('Кадр Blender','Blender still')
  $('.exReset').hidden=still
  $('.exDetail').hidden=still||selected.group!=='Launchers'
  $('.exDetail').disabled=!busy.hidden
  bar.hidden=still||!stage?.duration
  const compact=selected.group==='Launchers'&&matchMedia('(max-width:740px)').matches
  $('.exInfo span').textContent=compact?tr('Реконструкция','Reconstruction'):still?tr('Реконструкция · Рендер Blender','Reconstruction · Blender render'):tr('Реконструкция','Reconstruction')+' · '+hint
 }
 function progress(time,duration,playing){
  slider.max=duration;slider.value=time
  $('output').textContent=time.toFixed(1)+' / '+duration.toFixed(1)+' s'
  play.textContent=playing?'Ⅱ':'▶'
  play.ariaLabel=playing?tr('Пауза','Pause'):tr('Пуск','Play')
 }
 async function choose(item){
  if(item.group!==selected?.group)list(item.group)
  selected=item;detail=0;labelDetail()
  strip.classList.toggle('rockets',item.group==='Launchers')
  for(const button of strip.children)button.setAttribute('aria-pressed',button.dataset.scene===item.id)
  const active=strip.children[items.indexOf(item)]
  strip.scrollLeft=active.offsetLeft-(strip.clientWidth-active.offsetWidth)/2
  $('h2').textContent=canvas.ariaLabel=local(item.name)
  $('.exHeading small').textContent=local(item.tag)
  $('a').href=item.url;$('a').title=item.credit
  $('.exStage').classList.toggle('launcher',item.group==='Launchers')
  $('.exDiagram').hidden=!item.diagram||item.diagram===item.url
  $('.exDiagram').href=item.diagram||item.url
  photo.alt=local(item.name)
  job?.abort();job=new AbortController()
  const {signal}=job
  stage?.clear()
  mode(false)
  busy.hidden=false;busy.textContent=tr('Загрузка 3D…','Loading 3D…')
  canvas.style.visibility='hidden'
  $('.exReset').disabled=$('.exPhoto').disabled=true
  try{
   const {createStage}=await import('./explorer-stage.js')
   if(signal.aborted)return
   stage??=createStage(canvas,progress)
   await stage.load(item,signal)
   if(signal.aborted)return
   canvas.style.visibility='visible'
   busy.hidden=true;mode(false)
   $('.exReset').disabled=$('.exPhoto').disabled=false
  }catch(e){
   if(signal.aborted)return
   console.error(e)
   stage?.clear();mode(true)
   busy.textContent=tr('3D недоступно. Показан кадр Blender.','3D unavailable. Showing a Blender still.')
   $('.exPhoto').disabled=false
   $('.exPhoto').textContent=tr('Повторить','Retry')
  }
 }
 function step(by){choose(items[(items.indexOf(selected)+by+items.length)%items.length])}
 $('.exPrev').onclick=()=>step(-1)
 $('.exNext').onclick=()=>step(1)
 $('.exPhoto').onclick=()=>busy.hidden?mode(!frozen):choose(selected)
 let detail=0
 function labelDetail(){
  $('.exDetail').textContent=[tr('Двигатели','Engines'),tr('Носовая часть','Nose'),tr('Общий вид','Full view')][detail]
 }
 $('.exDetail').onclick=()=>{detail=(detail+1)%3;stage.reset(detail);labelDetail()}
 $('.exReset').onclick=()=>{detail=0;labelDetail();stage?.reset()}
 play.onclick=()=>stage?.toggle()
 slider.oninput=()=>stage?.seek(+slider.value)
 function keys(e){
  if(e.target===slider)return
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
  if(e.code==='Space'&&e.target===canvas&&!bar.hidden){e.preventDefault();stage.toggle()}
 }
 panel.addEventListener('keydown',keys)
 choose(scenes.find(s=>s.id===id)||scenes[0])
 return {get current(){return selected.id},dispose(){
  job.abort();panel.removeEventListener('keydown',keys);stage?.dispose()
 }}
}
