const icons={chat:'M4 4h16v13H9l-5 4z M8 9h8 M8 13h5',grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',wave:'M2 10v4m4-8v12m4-15v18m4-14v10m4-12v14m4-9v4',full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',arrow:'M4 12h16m-7-7 7 7-7 7',target:'M12 2v4m0 12v4M2 12h4m12 0h4M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',pin:'M19 10q0 5-7 12Q5 15 5 10a7 7 0 0 1 14 0M14 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0',rocket:'M8 15C9 8 15 3 21 3c0 6-5 12-12 13zM10 10H6l-4 5h6m6-1v4l-5 4v-6m-3 2-3 3M16 8l-1 1'}
const icon=k=>'<svg viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'
document.querySelectorAll('i').forEach(i=>i.innerHTML=icon(i.dataset.i))
let index=5,rail=$('#rail'),track=$('#track'),modal=$('dialog'),content=$('section')
const date=m=>new Date(m[0]).toLocaleDateString(en?'en-GB':'ru',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).replace(' г.','')
const pad=n=>String(n).padStart(2,'0')
const rank=()=>chronology.indexOf(index)
const ordered=()=>chronology.map(i=>missions[i])
function timeline(){track.innerHTML=ordered().map(([d,n,s],j)=>`<button class="event" data-id="${chronology[j]}"><em>${vehicleIcon(chronology[j])}${d.slice(0,4)}</em><div></div>${n}<small>${sites[s][0]}</small></button>`).join('')
}
function center(smooth){const el=track.children[rank()];rail.scrollTo({left:el.offsetLeft+el.offsetWidth/2-rail.clientWidth/2,behavior:smooth?'smooth':'instant'})}
function select(i,first=false){
 if(i==null||i<0||i>=missions.length)return
 if(i!==index){
  const url=new URL(location.href)
  url.searchParams.set('mission',missionSlugs[i])
  url.searchParams.delete('phase')
  url.searchParams.delete('explore')
  history.pushState(null,'',url)
 }
 displayMission(i,first)
}
function displayMission(i,first){
 index=i;stopFlight();orient(first);plan();prepareRoute();modal.close();renderInfo(first) }
function renderInfo(first){const i=index
 updateJourney(missions[i][0])
 exploration.update()
 $('#rocket3d').hidden=!launchers.current()
 $('#rocket3d').textContent=tr('Ракета 3D','Rocket 3D')
 $('#rocket3d').onclick=()=>exploration.open(launchers.current().id)
 const m=missions[i],site=missionSite(i),r=rockets[m[3]]
 buildRocket(r[3])
 $('#date').textContent=date(m);$('h1').textContent=m[1];$('h1').style.fontSize=m[1].length>9?'clamp(34px,4.35vw,84px)':''
 $('#desc').textContent=m[4];$('#facts').innerHTML='<span>'+icon('pin')+site[0]+'</span><span>'+icon('rocket')+vehicleLink(i,vehicleName(i))+'</span>'
 $('#team').innerHTML=crewLinks(i)
 $('#ship').href=vehicleUrl(i)
 $('#pin').innerHTML='<span>'+site[0]+'</span>';$('#spec').innerHTML=specs(r);hideSpec()
 $('.event.active')?.classList.remove('active');track.children[rank()].classList.add('active')
 $('#prev').disabled=!rank();$('#next').disabled=rank()===missions.length-1
 $('#counter').innerHTML='<b>'+pad(rank()+1)+'</b> / '+missions.length
 $('#watch').hidden=!station()
 $('#watch').textContent=index===27?tr('Смотреть на орбите','View in orbit'):tr('На орбите сейчас','In orbit now')
 center(!first)
}
function specs(r,label=r[0]){if(en)return '<b>'+label+'</b><br>Height ≈ '+r[1]+' m<br>Liftoff thrust ≈ '+r[2]+' MN';return '<b>'+label+'</b><br>Высота ≈ '+r[1]+' м<br>Стартовая тяга ≈ '+r[2]+' МН'}
$('#prev').onclick=()=>select(chronology[rank()-1]);$('#next').onclick=()=>select(chronology[rank()+1])
function enableMissionGestures(title){
 let origin
 title.onpointerdown=e=>{
  if(e.pointerType!=='touch'||!e.isPrimary){origin=null;return}
  title.setPointerCapture(e.pointerId)
  origin=e
 }
 title.onpointercancel=()=>{origin=null}
 title.onpointerup=e=>{
  if(!origin||origin.pointerId!==e.pointerId)return
  const dx=e.clientX-origin.clientX,dy=e.clientY-origin.clientY,ms=e.timeStamp-origin.timeStamp
  origin=null
  const x=Math.abs(dx),y=Math.abs(dy)
  if(x>=36&&x>1.3*y){
   const next=chronology[rank()+(dx<0?1:-1)]
   if(next==null)return
   swipeMission(next,Math.sign(dx))
  }else if(y>=36&&y>1.3*x){
   if(dy>0){if(start)stopFlight();else if(globeTurn)globeTurn.resume=false}
   else if(!start)begin(false)
   else if(paused)$('#pause')?.click()
  }else if(x<10&&y<10&&ms<400){
   if(!start)begin(false)
   else $('#pause')?.click()
  }
 }
}
function swipeMission(next,direction){
 const resume=!!start||!!globeTurn?.resume
 const delta=(missionSite(index)[2]-missionSite(next)[2])*rad
 // Use the longer arc between meridians, including a full turn at the same pad.
 const short=Math.atan2(Math.sin(delta),Math.cos(delta))
 const angle=Math.abs(short)<1e-8?direction*TAU:short-Math.sign(short)*TAU
 if(start){
  stopFlight()
  orient(true)
  preview()
 }
 const turn={rotation:globe.quaternion.clone(),position:globe.position.clone(),radius:R,
  angle,elapsed:0,duration:.65+.75*Math.abs(angle)/TAU,resume}
 select(next,true)
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)globeTurn=turn
 else if(resume)begin(false)
}
enableMissionGestures($('#swipeHint'))
enableMissionGestures($('h1'))
enableMissionGestures($('#date'))
track.onclick=e=>{let b=e.target.closest('button');if(b)select(+b.dataset.id)}
rail.onwheel=e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();return zoomRail(e.deltaY<0?1:-1)}if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();rail.scrollLeft+=e.deltaY}}
window.addEventListener('resize',()=>center(false))
document.onkeydown=e=>{if(modal.open||e.target.type==='range')return;if(e.key==='ArrowRight')select(chronology[rank()+1]);if(e.key==='ArrowLeft')select(chronology[rank()-1]);if(e.key==='Escape')stopFlight()}
function hideSpec(){$('#spec').style.display='none'}
$('#ship').onmouseenter=$('#ship').onfocus=()=>$('#spec').style.display='block'
$('#ship').onmouseleave=$('#ship').onblur=hideSpec

$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
if(!document.fullscreenEnabled)$('#full').hidden=true
function show(html){content.innerHTML=html;modal.showModal();modal.scrollTop=0}
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
modal.onclose=()=>content.querySelector('audio')?.pause()
$('#stations').onclick=()=>catalog(true)
$('#catalog').onclick=()=>catalog(false)
function catalog(onlyStations){
 show(en?'<h2>All missions</h2><input placeholder="Mission, year, site or rocket" type="search"><div id="rows"></div>':'<h2>Все миссии</h2><input placeholder="Миссия, год, космодром или ракета" type="search"><div id="rows"></div>')
 if(onlyStations){
 $('section h2').textContent=tr('Орбитальные станции','Space stations')
 $('section input').hidden=true
 $('section input').insertAdjacentHTML('afterend','<div class="liveLinks"><button data-live="28">'+tr('МКС сейчас','ISS now')+'</button><button data-live="30">'+tr('Тяньгун сейчас','Tiangong now')+'</button></div>')
 $('.liveLinks').onclick=e=>{if(e.target.dataset.live){select(+e.target.dataset.live,true);watch()}}
 }
 let search=$('section input')
 search.oninput=()=>{$('#rows').innerHTML=ordered().map((m,j)=>{const i=chronology[j];if(onlyStations&&!isStation(i))return '';
 let site=missionSite(i)[0];return [...m,site,rockets[m[3]][0]].join(' ').toLowerCase().includes(search.value.trim().toLowerCase())?`<button class="row" data-id="${i}"><span>${m[0].slice(0,4)}</span>${m[1]}<small>${site}</small></button>`:''}).join('')||tr('<p>Миссий не найдено</p>','<p>No results</p>')}
 search.oninput();$('#rows').onclick=track.onclick;search.focus()
}
const photos=[['1501','Столпы Творения · туманность Орёл'],['0601','Туманность Ориона'],['0406','Сверхглубокое поле Хаббла']]
function photo(i){
 let [id,n]=photos[i];if(en)n=['Pillars of Creation','Orion Nebula','Hubble Ultra Deep Field'][i]
 $('#gallery').innerHTML=`<img alt="${n}" src="assets/heic${id}a-screen.jpg"><div class="gallery"><button aria-label="${tr('Предыдущий снимок','Previous image')}">←</button>${n}<button aria-label="${tr('Следующий снимок','Next image')}">→</button></div><a target="_blank" href="https://esahubble.org/images/heic${id}a/">NASA, ESA / Hubble · ${tr('Авторство и оригинал','Image credits')}</a>`
 $('.gallery button').onclick=()=>photo((i+2)%3);$('.gallery button:last-child').onclick=()=>photo((i+1)%3)
}
function iCountry(){return index===28?tr('Россия / США','Russia / USA'):index===30?tr('Китай','China'):''}
function details(rocket=false){
 const m=missions[index],site=missionSite(index),r=rockets[m[3]]
 const country=iCountry()||(en?['USSR','USA','USA','France','Japan','ESA / NASA / CSA','India','China','China'][m[2]]:['СССР','США','США','Франция','Япония','ЕКА / NASA / CSA','Индия','Китай','Китай'][m[2]])
 const hardware=`<h3>${tr('Ракета-носитель','Launch vehicle')}</h3><p>${country} · ${specs(r,vehicleLink(index,r[0]))}<br>${site[0]} · ≈ ${site[1]}° ${tr('с. ш.','N')} · ${Math.abs(site[2])}° ${en?(site[2]<0?'W':'E'):(site[2]<0?'з. д.':'в. д.')}</p>`
 show(`<div class="kicker">${date(m)}</div><h2>${m[1]}</h2>${crewLinks(index,true)}${rocket?hardware:''}<p>${m[4]}</p><h3>${m[5]}</h3>${route(m)}<p>${m[6]}</p>${m[8]?`<h3>${tr('Радиопереговоры','Radio archive')}</h3>${m[9]}<audio controls src="assets/${m[8]}.mp3"></audio><a href="${m[8]==='gagarin'?'https://commons.wikimedia.org/wiki/File:Gagarin-Poyekhali.ogg':'https://www.nasa.gov/historical-sounds/'}" target="_blank">${tr('Архив записи','Audio source')}</a>`:''}<h3>${tr('Как прошла миссия','Mission highlights')}</h3><p>${m[7]}</p><div id="gallery"></div>${rocket?'':hardware}<small>${isMoon()?tr('Модель аппарата увеличена. Время указано по UTC.','Spacecraft enlarged for visibility. Times in UTC.'):tr('Схема полёта и модель носителя условны. Время и расстояния показаны без масштаба. Даты запусков приведены по UTC.','Illustrative models and routes. Times and distances are compressed. Launch dates use UTC.')}</small><br><a href="https://science.nasa.gov/mission/" target="_blank">${tr('Каталог миссий NASA','NASA mission catalogue')}</a>`)
 if(index===11)content.insertAdjacentHTML('beforeend',`<p>${tr('В сюжете звучат фрагменты переговоров. На скорости 1× доступна непрерывная запись канала CAPCOM через интернет.','Story plays selected calls. At 1× the full CAPCOM channel streams over the internet.')} <a href="https://apolloinrealtime.org/13/" target="_blank" rel="noopener">NASA · Apollo in Real Time</a></p>`)
 if(index===0)content.insertAdjacentHTML('beforeend',tr('<p>ПС-1 · масса 83,6 кг, диаметр 58 см. Четыре антенны передавали сигналы на частотах 20,005 и 40,002 МГц.</p>','<p>PS-1 · 83.6 kg, diameter 58 cm. Four antennas transmitted on 20.005 and 40.002 MHz.</p>'))
 content.insertAdjacentHTML('beforeend','<p><small>Earth, Venus, Milky Way · <a href="https://www.solarsystemscope.com/textures/" target="_blank">Solar System Scope</a> · <a target="_blank" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · '+tr('цветокоррекция','colour grading')+'</small></p>')
 if(index===16)photo(0)
}
$('#more').onclick=()=>details()
function route(m){
 if(isMoon())return lunarNotes()
 let dest=m[5].split(' · ')[0],sub=[3,6,8].includes(index),earth=station()||[0,1,2,5,7,9,16,19,23].includes(index),fly=[4,11,14,15,18,22].includes(index)
 if(index===14||index===15){
 const bodies=en?['Earth','Jupiter','Saturn','Uranus','Neptune'].slice(0,index===14?5:3):index===14?['Земля','Юпитер','Сатурн','Уран','Нептун']:['Земля','Юпитер','Сатурн']
 const line=index===14?'M32 54Q76 12 111 42T196 65Q240 79 277 42T355 60L430 96':'M32 54Q76 12 111 42T196 65Q235 80 427 12'
 return `<svg class="route" viewBox="0 0 440 124"><path d="${line}" stroke-dasharray="4 5"/>${bodies.map((n,i)=>`<circle cx="${[32,111,196,277,355][i]}" cy="${[54,42,65,42,60][i]}" r="${[9,17,14,11,10][i]}" fill="${['#577aaa','#a9794b','#ccb79a','#8eafbe','#6379ab'][i]}"/><text x="${[32,111,196,277,355][i]}" y="112" text-anchor="middle">${n}</text>`).join('')}<circle r="5" fill="#ff713d" stroke="none"><animateMotion path="${line}" dur="6s" repeatCount="indefinite"/></circle></svg>`
 }
 let path=earth?'M94 61a126 39 0 1 1 252 0a126 39 0 1 1-252 0':sub?'M115 82Q220 -60 325 82':fly?'M42 61 Q160 -18 330 41 Q405 70 340 101 '+([11,18,22].includes(index)?'Q180 128 42 61':'L433 74'):index===25?'M42 61 Q160 -15 315 61a45 26 0 1 0 90 0a45 26 0 1 0-90 0':index===10?'M42 61Q170 -30 339 61Q180 152 42 61':'M42 61 Q170 -30 339 61'
 return `<svg class="route" viewBox="0 0 440 124"><circle cx="${earth?220:42}" cy="61" r="22" fill="#55606b" stroke="#adbcc8" ${sub?'opacity="0"':''}/>${sub?'<path d="M75 110 Q220 -6 365 110" fill="#55606b"/>':earth?'':'<circle cx="360" cy="61" r="21" fill="#8d7165"/>'}${!earth&&!sub?`<text x="42" y="106" text-anchor="middle">${tr('Земля</text>','Earth</text>')}<text x="360" y="119" text-anchor="middle">${index===25?'L2':dest}</text>`:''}<path d="${path}" stroke="#bbb" stroke-dasharray="4 5"/><circle r="5" fill="#ff713d" stroke="none"><animateMotion path="${path}" dur="6s" repeatCount="indefinite"/></circle></svg>`
}
const soundLabel=on=>on?tr('Звук вкл.','Sound on'):tr('Звук выкл.','Sound off')
$('#version').onclick=showChangelog
function language(){
 updateVersion()
 translateData();timeline()
 document.title=tr('Space Launches — история космических запусков','Space Launches — spaceflight history')
 $('#swipeHint span').textContent=tr('Смахните для смены миссии','Swipe to switch missions')
 $('#language').textContent=tr('EN','RU')
 $('#stations').textContent=tr('Станции','Stations')
 $('#catalog').lastChild.textContent=tr('Все миссии','All missions')
 $('#more').firstChild.textContent=tr('О миссии ','Mission ')
 $('#tracks').setAttribute('aria-label',tr('Выбор трека','Track selection'))
 $('#musicPrev').setAttribute('aria-label',tr('Предыдущий трек','Previous track'))
 $('#musicNext').setAttribute('aria-label',tr('Следующий трек','Next track'))
 $('#sound span').textContent=soundLabel($('#sound').classList.contains('on'))
 $('.bar b').textContent=tr('Хронология запусков','Launch timeline')
 for(const [id,a,b] of [['sound','Музыка','Music'],['full','На весь экран','Fullscreen'],['close','Закрыть','Close'],['ship','Ракета в Википедии','Rocket on Wikipedia'],['prev','Назад','Previous'],['next','Далее','Next'],['plus','Приблизить','Zoom in'],['minus','Отдалить','Zoom out'],['reset','Сбросить вид','Reset view'],['less','Сжать шкалу','Zoom timeline out'],['extra','Растянуть шкалу','Zoom timeline in']]){
 const el=$('#'+id);el.title=tr(a,b);el.setAttribute('aria-label',el.title)
 }
}
$('#language').onclick=()=>{
 en=!en;localStorage.setItem('language',en?'en':'ru');language();renderInfo(true)
 if(start)panel();else stopFlight()
}
let level=0
function zoomRail(by){
 level=Math.max(-3,Math.min(4,level+by))
 track.style.setProperty('--w','max('+(level<0?74:136)+'px,'+(mobile?37:w<=1000?19:14)*1.24**level+'vw)')
 track.classList.toggle('compact',level<0)
 $('#less').disabled=level===-3;$('#extra').disabled=level===4
 center(false)
}
$('#less').onclick=()=>zoomRail(-1);$('#extra').onclick=()=>zoomRail(1)
// Stable URL names in data.js order, independent of language and timeline position.
const missionSlugs=[
 'sputnik','sputnik-2','belka-strelka','ham','venera-1','vostok-1','freedom-7','vostok-6',
 'felicette','voskhod-2','apollo-11','apollo-13','venera-7','luna-17','voyager-2','voyager-1',
 'hubble','pathfinder','hayabusa','shenzhou-5','curiosity','change-3','osiris-rex','starlink',
 'perseverance','webb','chandrayaan-3','mir','zarya','unity','tiangong','apollo-15'
]
function openMissionLink(){
 const linkParams=new URLSearchParams(location.search)
 const id=missionSlugs.indexOf(linkParams.get('mission'))
 displayMission(id<0?0:id,true)
 const phaseLink=linkParams.get('phase')
 if(['release','panels','stage1','stage2'].includes(phaseLink)||
  isMoon()&&phaseLink==='tli'||events.landing&&phaseLink==='landing'||
  index===9&&phaseLink==='eva'||index===11&&phaseLink==='fault'||
  (index===10||index===31)&&phaseLink==='undock'||index===31&&['rover','samples','liftoff','return'].includes(phaseLink)||index===12&&phaseLink==='descent'){
  preview()
  begin(false)
  const release=events[releaseStep()][0]
  const startOfShot={
  release:release-(index===16?1930:index===29?340:index===0?22:12),
  panels:release+(index===16?-1470:index===25?65:9),
  stage1:events[1][0]-6,stage2:events[2][0]-6,
  eva:5780,fault:201293.555,undock:(itinerary.undock||362393)-40,descent:events.at(-1)[0]-2140,
  tli:itinerary.burn
  }
  const chapter={landing:0,rover:4,samples:11,liftoff:17,return:21}[phaseLink]
  seek(chapter===undefined?cursorAt(startOfShot[phaseLink]):events.landing.first+chapter)
 }
 if(linkParams.has('explore'))exploration.open(linkParams.get('explore'))
}
window.addEventListener('popstate',()=>{
 document.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close())
 openMissionLink()
})
language();openMissionLink();zoomRail(0)
for(const background of [globe,glow,moon,venus,star,pathLine,routeLine,annualTrack,moonTrack,localTrack,solarTrack]){
 background.traverse(object=>object.layers.set(1))
}
world.children.filter(object=>object.isLight).forEach(light=>light.layers.enable(1))
requestAnimationFrame(frame)
new ResizeObserver(()=>zoomRail(0)).observe(rail)

// Warm the browser cache once for each shared crew photograph.
const crewPhotos=[...new Set(Object.values(portraits).flat().map(row=>row[2]))].map(file=>{
 const photo=new Image()
 photo.fetchPriority='low'
 photo.src='assets/crew/'+file+'.jpg'
 return photo
})
