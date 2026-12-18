// Mission log, playback controls and geocentric renderer.
const V=T.Vector3,TAU=Math.PI*2,day=86400,clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
let updateRadio,scaleObserver,voice,events,cursor,paused,speed=1,closeup=false,viewZoom,yaw,pitch,modelYaw,modelPitch,activeRow
let following=false,followMix=0
let stationTime=0,approach=0,focusMix=0,live=false,liveOrigin,liveAngle=0,liveTime,fromGlobe
const isMoon=()=>[10,11,13,21,26,31].includes(index),isSaturn=()=>[10,11,31].includes(index),suborbital=()=>[3,6,8].includes(index)
const orbitData={
 31:[172,174,29.679],
 0:[228,947,65.1],1:[225,1671,65.3],2:[306,339,64.9],5:[181,327,64.95],7:[180,231,65],9:[167,475,65],10:[191,193,32.54],11:[182,185,33],16:[590,610,28.5],19:[331,338,42.4],23:[440,440,53]
}
function plan(){
 const m=missions[index],site=missionSite(index)[0]
 events=[[0,site,site,'0 km']]
 const add=(...args)=>events.push(args)
 if(isMoon()){
  lunarPlan(add)
  if(index!==11)landings.plan()
  if(index===11){
   for(const [at,len,ru,en] of apolloCues)events.push([at,ru,en,'CAPCOM',len])
   events.sort((a,b)=>a[0]-b[0])
  }
  return
 }
 if(station()){
 const shuttle=index===29,china=index===30
 add(shuttle?123:china?175:125,shuttle?'Отделение ускорителей':china?'Отделение блоков':'Первая ступень',shuttle||china?'Booster separation':'First stage')
 add(shuttle?510:china?490:333,shuttle?'Внешний бак':china?'Выключение двигателя':'Вторая ступень',shuttle?'External tank':china?'Core cutoff':'Second stage')
 add(shuttle?day:china?495:590,'Модуль на орбите','Module in orbit')
 add(({27:24,28:16,29:2,30:49})[index]*day,index===27||china?'Первый экипаж':'Заря + Unity',index===27||china?'First crew':'Zarya + Unity')
 add((china?553:index===27?3750:4600)*day,'Станция в сборе','Assembled station')
 }else if(index===16){
 add(123,'Отделение ускорителей','Booster separation')
 add(510,'Отделение бака','External tank separation')
 add(110000,'Подъём из грузового отсека','Hubble lifted from bay')
 add(111849,'Освобождение захвата','Arm releases Hubble')
 add(117900,'Самостоятельный полёт','Free flight')
 }else if(index===0){
 add(116.38,'Отделение 4 блоков','Four boosters separate','≈ 45 km')
 add(294.6,'Отключение двигателя','Core engine cutoff','228.6 km')
 add(314.5,'Отделение ПС-1','Sputnik separates','≈ 229 km')
 add(3180,'Первый апогей','First apogee','947 km')
 add(6066,'Первый виток','First revolution','228 km')
 add(21*day,'Передатчик замолкает','Radio falls silent','25.10.1957')
 add(92*day,'Сгорел в атмосфере','Burned up on reentry','04.01.1958')
 }else if(venusFlight()){
 add(118,'Отделение боковых блоков','Booster separation','≈ 45 km')
 add(300,'Отделение центрального блока','Core separation')
 add(540,'Опорная орбита','Parking orbit','≈ 200 km')
 add(1080,'Разгон к Венере','Venus injection')
 if(index===4){
 add(day*7,'Потеря связи','Contact lost')
 add(day*96,'Расчётный пролёт','Estimated flyby','≈ 100 000 km')
 }else{
 add(day*119,'Подлёт к Венере','Approach to Venus')
 add(day*120,'Посадка на Венеру','Venus touchdown','15.12.1970')
 }
 }else if(suborbital()){
 add(145,'Конец разгона','Burnout')
 add(index===8?210:300,'Апогей','Apogee',apex()+' km')
 add(({3:999,6:922,8:780})[index],'Возвращение','Recovery')
 }else{
 const r7=rockets[m[3]][3]==='r7'
 const axial=index===23||index===18
 add(r7?118:140,axial?'Первая ступень':'Отделение ускорителей',axial?'First stage':'Booster separation',r7?'≈ 45 km':'')
 add(r7?300:index===25?540:360,index===23?'Сброс обтекателя':'Отделение ступени',index===23?'Fairing jettison':'Stage separation')
 add(index===25?1634:540,index===1?'На орбите со ступенью':'Отделение аппарата',index===1?'In orbit with core stage':'Spacecraft release')
 if(orbitData[index]){
 add(3250,'Апогей','Apogee',orbitData[index][1]+' km')
 if(index===9){
 add(5293,'Подготовка шлюза «Волга»','Airlock preparation')
 add(5691,'Выход Леонова в космос','Spacewalk begins')
 add(6420,'Возвращение в шлюз','Return to airlock')
 }
 const end=({1:162*day,2:day,5:6480,7:255000,9:93600,19:75600})[index]
 if(end){
 add(end-800,'Сход с орбиты','Deorbit')
 add(end,({1:'Сгорел в атмосфере',5:'Посадка под Энгельсом',7:'Алтайский край',9:'Пермская область',19:'Внутренняя Монголия'})[index]||'Приземление',({1:'Burned up',5:'Near Engels',7:'Altai region',9:'Perm region',19:'Inner Mongolia'})[index]||'Landing')
 }else add(6400,'На орбите','In orbit')
 }else{
 add(3300,'Отлёт от Земли','Earth departure')
 if(index===14||index===15)voyagerPlan(add,index===15?1:2)
 else {add(7200,original[index][5],english[index].split('|')[2]);landings.plan()}
 }
 }
}
function apex(){return ({3:253,6:187,8:157})[index]}
function clock(t){
 let d=Math.floor(t/day)
 return (d?d+tr('д ','d '):'')+[Math.floor(t/3600)%24,Math.floor(t/60)%60,Math.floor(t)%60].map(pad).join(':')
}
function elapsedLabel(t,transcript=false,minutesOnly=false){
 const days=transcript?0:Math.floor(t/day)
 const hours=Math.floor((t-days*day)/3600)
 const prefix=days?days+tr('д ','d '):''
 const minutes=pad(Math.floor(t/60)%60)
 return prefix+pad(hours)+tr('ч ','h ')+minutes+tr('м','m')+
  (minutesOnly?'':' '+pad(Math.floor(t)%60)+tr('с','s'))
}
function positionLog(){
 const list=$('#log')
 if(!list||live||activeRow<0)return
 const rows=list.children,el=rows[activeRow]
 if(!el)return
 const width=list.clientWidth
 const minimum=mobile?48:width<360?61:54
 const capacity=Math.max(1,Math.floor(list.clientHeight/minimum))
 list.style.setProperty('--row-size',list.clientHeight/capacity+'px')
 const top=Math.max(0,Math.min(rows.length-capacity,activeRow-Math.floor((capacity-1)/2)))
 list.scrollTop=rows[top].offsetTop
}
const logSize=new ResizeObserver(positionLog)
function panel(){
 logSize.disconnect()
 plan();buildStory();activeRow=-1
 $('#marker').textContent=missionSite(index)[0]
 $('#hud').innerHTML=`<div class="kicker">${live?tr('Сейчас на орбите','In orbit now'):date(missions[index])}</div><div class="topline"><b>${live&&index!==30?tr('МКС','ISS'):missions[index][1]}</b><button id="leave" aria-label="${tr('Выйти','Exit')}">×</button></div><div class="manifest"><button id="hardware">${vehicleName(index)}</button> · ${complement(index).split('<br>')[0]}</div><div class="readings"><div id="clock"></div><div id="tele"></div></div><div id="log">${events.map(([t,a,b,info],i)=>`<button data-step="${i}"><time>${clock(t)}</time><i></i><span>${tr(a,b)}${info?'<small>'+tr(info.replace('km/s','км/с').replace('km','км').replace(/(\d)\.(\d)/,'$1,$2'),info)+'</small>':''}</span></button>`).join('')}</div><small>${tr('Реконструкция · без масштаба','Reconstruction · not to scale')}<span class="modelInfo">${index===0?tr('228 × 947 км · 65,1° · 96,2 мин','228 × 947 km · 65.1° · 96.2 min'):tr('Высоты и время приблизительны','Approximate times and altitudes')}</span></small>`
 $('#controls').innerHTML=`<button id="pause"></button><input id="seek" aria-label="${tr('Ход миссии','Mission progress')}" type="range" min="0" max="${events.length-1}" step="0.001"><button id="speed">${speed}×</button><button id="focus"></button><button id="info">${tr('История','Story')}</button>`
 if(index===16){
  const archive=document.createElement('button')
  archive.textContent=tr('▶ Видео NASA','▶ NASA film')
  archive.onclick=hubble.flightFilm
  $('#hud .manifest').append(' · ',archive)
 }
 if(index===14||index===15){
 const button=document.createElement("button")
 button.id="probeInspect";button.textContent=tr("Зонд · 3D","Probe · 3D")
 button.onclick=voyagerInspector
 $("#hud .manifest").append(" · ",button)
 }
 if(index===23){
  const recoveryButton=document.createElement('button')
  recoveryButton.textContent=tr('Посадка · 08:17','Landing · 08:17')
  recoveryButton.onclick=()=>{resetView();seek(cursorAt(497))}
  $('#hud .manifest').append(' · ',recoveryButton)
 }
 if(live){
 $('#log').innerHTML='<div id="status"></div><div id="elements"></div><div id="coords"></div>'
 $('#controls').innerHTML='<button id="focus"></button><button id="historic">'+tr('Смотреть запуск','Watch launch')+'</button><button id="info">'+tr('История','Story')+'</button>'
 $('#historic').onclick=()=>{stopFlight();begin(false)}
 $('#hud>small').textContent=tr('Высота в масштабе · модель увеличена','Altitude to scale · model enlarged')
 }
 if(itinerary.recurring){
 $('#focus').insertAdjacentHTML('beforebegin','<button id="follow" aria-pressed="false"></button>')
 $('#follow').onclick=()=>{
 following=!following;closeup=false;viewZoom=1
 }
 }
 enableMissionGestures($('#hud .topline b'))
 enableMissionGestures($('#hud .kicker'))
 if(!live&&transmissions[index]){
  const toggle=document.createElement('button')
  toggle.id='toggleComms'
  toggle.innerHTML=icon('chat')
  toggle.title=tr('Переговоры','Transcript')
  toggle.setAttribute('aria-label',toggle.title)
  toggle.setAttribute('aria-controls','comms')
  toggle.setAttribute('aria-expanded','false')
  $('#comms').hidden=true
  toggle.onclick=()=>{
   const open=toggle.getAttribute('aria-expanded')!=='true'
   toggle.setAttribute('aria-expanded',String(open))
   $('#comms').hidden=!open
   if(open){
    $('#comms').removeAttribute('data-entry')
    showComms(approach<1?-1:missionSeconds(cursor)+stationTime)
   }
  }
  $('#leave').before(toggle)
 }
 updateRadio=index===11?setupRadio():null
 $('#leave').onclick=stopFlight
 if(!live){
 logSize.observe($('#log'))
 $('#hud>small').insertAdjacentHTML('beforeend','<span class="guide"><i></i>'+tr('Пройдено','Flown')+'<i></i>'+tr('Впереди','Ahead')+'</span>')
 $('#log').onclick=e=>{let b=e.target.closest('button');if(b)seek(+b.dataset.step)}
 const slider=$('#seek')
 scaleObserver?.disconnect()
 scaleObserver=buildFlightScale(slider)
 slider.oninput=e=>seek(+e.target.value)
 slider.onpointermove=e=>{
  const {left,width}=slider.getBoundingClientRect()
  const step=Math.round(Math.max(0,Math.min(1,(e.clientX-left-2)/(width-4)))*(events.length-1))
  const [time,ru,english]=events[step]
  slider.title=clock(time)+' · '+tr(ru,english)
 }
 $('#pause').onclick=()=>{if(!station()&&cursor>=events.length-1){cursor=0;paused=true;resetView();if(voice)voice.currentTime=0}paused=!paused;syncAudio()}
 $('#speed').onclick=e=>{speed=speed===4?.5:speed*2;e.target.textContent=speed+'×'}
 }
 if(!live&&(isMoon()||itinerary.recurring))setupRate()
 if(isMoon())setupViews()
 $('#focus').onclick=()=>{
 if(voyagerActive()&&earthRail&&!earthRail.parentNode.hidden){
  earthRail.value=+earthRail.value>.5?0:1
  return
 }
 if(voyagerActive())return voyagerInspector()
 lunarMode=0;following=false;closeup=!closeup;viewZoom=1}
 $('#hardware').onclick=()=>{paused=true;syncAudio();details(true)}
 $('#info').onclick=()=>{paused=true;syncAudio();details()}
}
function syncAudio(){
 if(updateRadio)return updateRadio(missionSeconds(cursor))
 if(index===10)return firstStepAudio()
 if(voice){if(paused||cursor>3)voice.pause();else voice.play().catch(()=>{})}}
function firstStepAudio(){
 const mark=events.landing.first+4
 const age=fixedRate?missionSeconds(cursor)-events[mark][0]:storyTime(cursor)-storyTime(mark)
 if(paused||modal.open||landings.waiting||age<0||age>=(voice.duration||13)){
  if(!voice.paused)voice.pause()
  return
 }
 if(!voice.seeking&&Math.abs(voice.currentTime-age)>.32)voice.currentTime=age
 voice.playbackRate=Math.min(4,fixedRate||speed)
 if(voice.paused&&!voice.ended)voice.play().catch(()=>{})
}
function seek(n){if(n<3&&index===0)closeup=false;stationTime=0;approach=1;paused=true;cursor=n;voice?.pause()}
function resetView(){landings.reset();resetEarthRail();resetStages();lunarMode=0;following=false;followMix=0;yaw=0;pitch=0;modelYaw=.18;modelPitch=0;viewZoom=1;closeup=false}
function turnFlight(a,b){if(landings.active)return landings.turn(a,b);if(closeup||following){modelYaw+=a;modelPitch+=b}else{yaw+=a;pitch+=b}}
function zoomFlight(by){if(landings.active)return landings.scale(by);if(railZoom(by))return;viewZoom=Math.max(.45,Math.min(4,viewZoom*by))}
const flightObjects=new T.Group()
world.add(flightObjects,new T.AmbientLight(0xb2bed4,.52))
const sun=new T.DirectionalLight(0xfff8ec,2.4);sun.position.set(-5,5,4);world.add(sun)
const lander=new T.Group()
const moon=new T.Mesh(new T.SphereGeometry(1,64,48),new T.MeshStandardMaterial({map:loader.load('assets/moon.jpg')}))
const pathLine=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xff9358,transparent:true,opacity:.88}))
const craft=new T.Group()
flightObjects.add(moon,pathLine,craft,lander)
const metal=new T.MeshPhongMaterial({color:0xc9d1db,specular:0xffffff,shininess:24}),gold=new T.MeshPhongMaterial({color:0xd9a45b}),dark=new T.MeshPhongMaterial({color:0x333949})
function makeLander(){
 function add(g,x,y,z,m){const obj=new T.Mesh(g,m);obj.position.set(x,y,z);lander.add(obj);return obj}
 add(new T.CylinderGeometry(.41,.44,.28,8),0,-.17,0,gold)
 add(new T.DodecahedronGeometry(.4),0,.19,0,metal)
 add(new T.BoxGeometry(.61,.26,.45),0,.19,0,dark)
 add(new T.CylinderGeometry(.015,.015,.42),.2,.56,0,metal)
 add(new T.SphereGeometry(.14,12,8,0,TAU,0,1.3),.2,.73,0,gold).rotation.z=.73
 for(let i=0;i<4;i++){
 let a=i*TAU/4+.55
 let x=Math.cos(a),z=Math.sin(a)
 let leg=add(new T.CylinderGeometry(.019,.019,.78),x*.5,-.3,z*.5,metal)
 leg.quaternion.setFromUnitVectors(new V(0,1,0),new V(-x*.39,.68,-z*.39).normalize())
 add(new T.CylinderGeometry(.09,.1,.036),x*.69,-.64,z*.69,gold)
 }
}
makeLander()
function payload(){
 for(const part of lander.children)part.visible=true
 if(station()||[14,15,16,25].includes(index))return buildVehicle(false)
 craft.traverse(o=>o.geometry?.dispose());craft.clear()
 function piece(g,x=0,y=0,z=0,m=metal){let o=new T.Mesh(g,m);o.position.set(x,y,z);craft.add(o);return o}
 function rod(a,b,r,m){let mid=a.clone().lerp(b,.5),o=piece(new T.CylinderGeometry(r,r,a.distanceTo(b),10),...mid.toArray(),m);o.quaternion.setFromUnitVectors(new V(0,1,0),b.clone().sub(a).normalize())}
 if(index===23||index===9)return
 if(index===0){
 piece(new T.SphereGeometry(.29,48,32))
 piece(new T.TorusGeometry(.292,.012,8,64)).rotation.x=Math.PI/2
 for(let i=0;i<4;i++){
 let a=i*Math.PI/2+.63,l=i%2?2.4:2.9
 let p=new V(.23*Math.cos(a),-.17,.23*Math.sin(a))
 let q=p.clone().addScaledVector(new V(.42*Math.cos(a),-.907,.42*Math.sin(a)),l)
 piece(new T.SphereGeometry(.045),...p.toArray(),dark);rod(p,q,.009);rod(p,p.clone().lerp(q,.12),.026)
 }
 }else if(index===12){
 // The descent sphere stays on the cruise stage until atmospheric entry.
 piece(new T.SphereGeometry(.32,32,24))
 piece(new T.TorusGeometry(.32,.021,8,36),0,0,0,gold).rotation.x=Math.PI/2
 piece(new T.CylinderGeometry(.09,.16,.12,16),0,.32,0,gold)
 piece(new T.CylinderGeometry(.23,.18,.07,16),0,-.25,0,dark)
 }else if(isMoon()){
 piece(new T.CylinderGeometry(.31,.31,.72,24));piece(new T.CylinderGeometry(.04,.31,.48,24),0,.6)
 piece(new T.CylinderGeometry(.09,.24,.31),0,-.5,0,dark)
 if(!isSaturn()){piece(new T.CylinderGeometry(.46,.46,.34,8),0,-.47,0,gold)
 for(let i of [-1,1])rod(new V(i*.3,-.4,0),new V(i*.7,-.9,0),.025)}
 }else if(index===16||index===23||!orbitData[index]&&!suborbital()){
 piece(new T.CylinderGeometry(.24,.31,1.42,20));piece(new T.CylinderGeometry(.25,.25,.13,20),0,.71,0,dark)

 }else{piece(new T.SphereGeometry(.47,28,24));piece(new T.CylinderGeometry(.32,.54,.69,18),0,-.63,0,dark)}
}
function stopFlight(){
 landings.clear()
 hideVoyager()
 resetStages();hideCelestial();$('#sequence').hidden=true
 logSize.disconnect()
 start=0;live=false;$('#callout').hidden=true;$('#marker').style.opacity=0;globe.visible=glow.visible=true;voice?.pause();flightObjects.visible=false;document.body.classList.remove('flying')
 scaleObserver?.disconnect()
 $('#comms').hidden=true
 $('#hud').innerHTML=$('#controls').innerHTML=''
 $('#launch').innerHTML='<svg viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><path d="M6 3L21 12 6 21Z"/></svg>'+tr('Запуск','Launch')
}
$('#launch').onclick=()=>begin(false)
$('#watch').onclick=watch
function watch(){begin(index!==27,true)}
function begin(current,skip=false){
 fromGlobe={q:globe.quaternion.clone(),p:globe.position.clone(),r:globe.scale.x}
 live=current;liveOrigin=null;liveAngle=0;liveTime=Date.now()
 if(live)loadOrbit(index===30?48274:25544)
 stationTime=0;approach=skip?1:0;focusMix=0
 orient(true);resetView();start=1;fixedRate=0;cursor=skip?5:0;paused=false;speed=1
 document.body.classList.add('flying');flightObjects.visible=true;payload();panel();setupPad();buildStages();prepareDeployment()
 const file=missions[index][8];voice=index===11?new Audio():file?new Audio('assets/'+file+'.mp3'):null
}
// In-plane coordinates in Earth radii. A local east/north basis fixes inclination at liftoff.
const polar=(a,r)=>new V(Math.sin(a)*r,Math.cos(a)*r,0)
function earthBasis(inc){
 const east=new V().crossVectors(new V(0,1,0),launchPoint).normalize()
 const north=new V().crossVectors(launchPoint,east)
 const az=Math.asin(clamp(Math.cos(inc*rad)/Math.cos(missionSite(index)[1]*rad)))
 const x=east.multiplyScalar(Math.sin(az)).addScaledVector(north,Math.cos(az))
 return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,launchPoint,new V().crossVectors(x,launchPoint))).invert()
}
function orbitPoint(mean,low,high,offset){
 const a=6371+(low+high)/2,e=(high-low)/(2*a)
 let E=mean%TAU
 for(let k=0;k<5;k++)E-=(E-e*Math.sin(E)-mean%TAU)/(1-e*Math.cos(E))
 return new V(a*Math.sqrt(1-e*e)*Math.sin(E)/6371,a*(Math.cos(E)-e)/6371,0).applyAxisAngle(new V(0,0,1),-offset)
}
function fly(dt){
 const end=events.length-1
 if(!paused&&!modal.open&&approach<1){
 approach=clamp(approach+dt/2.6)
 if(approach===1)syncAudio()
 }else if(!live&&!paused&&!modal.open&&!landings.waiting){
 cursor=advancePlayback(dt)
 }
 if(cursor===end&&!live){
 if(!station()){
  paused=true
 }
 else if(!paused&&!modal.open)stationTime+=dt*(fixedRate||speed*190)
 }
 const release=releaseStep()
 const ended=cursor===end&&index<2
 if(ended)following=false
 const followButton=$('#follow')
 if(followButton){
 followButton.disabled=ended
 followButton.setAttribute('aria-pressed',String(following))
 const followLabel=following?tr('Общий вид','Overview'):tr('Следовать','Follow')
 if(followButton.textContent!==followLabel)followButton.textContent=followLabel
 followButton.title=following?tr('Вернуться к общему виду','Return to overview'):tr('Следовать за аппаратом после отделения','Follow the spacecraft after separation')
 }
 followMix=T.MathUtils.lerp(followMix,following&&cursor>=release?1:0,1-Math.exp(-dt*5))
 focusMix=T.MathUtils.lerp(focusMix,closeup?1:0,1-Math.exp(-dt*6))
 if(station()&&assembled!==(cursor>=5)){buildVehicle(cursor>=5);rig.drives=[];if(!assembled)satelliteHardware()}
 const now=new Date(),state=live?currentOrbit(index===30?48274:25544,now):null
 const k=Math.floor(cursor),t=missionSeconds(cursor)+stationTime
 if(live){
 $('#clock').textContent=now.toISOString().slice(11,19)+' UTC'
 $('#coords').innerHTML=state?`<span>${tr('Широта','Latitude')}</span><b>${state.lat.toFixed(2)}°</b><span>${tr('Долгота','Longitude')}</span><b>${state.lon.toFixed(2)}°</b><span>${tr('Скорость','Speed')}</span><b>${state.speed.toFixed(2)} ${tr('км/с','km/s')}</b>`:''
 $('#status').textContent=state?tr('Расчётное положение · SGP4','Estimated position · SGP4'):tr('Демонстрационная орбита','Illustrative orbit')
 $('#elements').textContent=state?'CelesTrak · '+new Date(state.epoch).toISOString().slice(0,16).replace('T',' ')+' UTC':tr('Нет свежих элементов орбиты','Recent orbital data unavailable')
 }else{
 if(activeRow!==k){
 activeRow=k
 document.querySelectorAll('.flightTick').forEach((tick,i)=>tick.classList.toggle('reached',i<=k))
 const list=$('#log')
 Array.from(list.children).forEach((el,i)=>el.className=i===k?'now':i<k?'past':'')
 positionLog()
 }
 updateRadio?.(t)
 if(index===10&&voice)firstStepAudio()
 if($('#toggleComms')?.getAttribute('aria-expanded')==='true')showComms(approach<1?-1:t)
 $('#clock').textContent=approach<1?'T− '+elapsedLabel(Math.ceil((1-approach)*2.6)):'T+ '+elapsedLabel(t)
 const slider=$('#seek')
 slider.value=cursor
 slider.style.setProperty('--progress',100*slider.value/slider.max+'%')
 $('#pause').textContent=cursor===end&&!station()?'↺':paused?'▶':'Ⅱ'
 $('#pause').title=paused?tr('Продолжить','Play'):tr('Пауза','Pause')
 }
 $('#focus').disabled=cursor===end&&index<2;$('#focus').textContent=closeup?tr('Общий вид','Overview'):tr('Приблизить','Close-up')
 streak.visible=false
 if(voyagerActive())return showVoyager(t,dt)
 hideVoyager()
 if(landings.update(t))return
 if(isMoon())return lunarFrame(Math.min(t,itinerary.end),dt)
 const sub=suborbital()
 const {insertion,inc,target:moonPos}=itinerary
 
 const f=clamp(t/insertion)
 let {point,tangent,height,spinTime,progress,outer}=itinerary.motion(t,cursor)
 let path
 let basis=earthBasis(inc),rotation=spinTime*TAU/86164
 if(live){
 if(state){
 if(!liveOrigin)liveOrigin=state.frame.clone()
 basis=liveOrigin
 rotation=state.theta
 height=state.height
 const local=liveOrigin.clone().multiply(state.frame.clone().invert())
 point=new V(0,1+height/6371,0).applyQuaternion(local)
 tangent=new V(1,0,0).applyQuaternion(local)
 path=s=>polar(TAU*s,1+height/6371).applyQuaternion(local)
 }else{
 liveAngle=(Date.now()-liveTime)*TAU/5500000
 path=s=>polar(s*TAU,1+height/6371)
 point=path(liveAngle/TAU);tangent=path(liveAngle/TAU+.001).sub(point).normalize()
 }
 }
 const display=point.clone()
 const intro=smooth(approach),focus=smooth(focusMix),trackMix=smooth(followMix)
 const H=mobile?h-344:h-178,area=mobile?w:w*.59
 const base=Math.min(area*.325,H*.332)
 const shot=shotAt(t)
 const span=Math.min(area,H)
 const deepSpace=itinerary.transfer&&!venusFlight()
 const align=deepSpace?Math.atan2(moonPos.y,moonPos.x):0
 const landing=index===12? smooth((progress-2.85)/.145):0
 const arrival=venusFlight()?smooth((progress-2.63)/.32):0
 const destination=arrival>0&&point.distanceTo(moonPos)<point.length()
 const bodyVector=destination?point.clone().sub(moonPos):point
 const gap=Math.max(.015,bodyVector.length()-(destination?itinerary.radius:1))
 const descent=index===12?run(t,events.at(-1)[0]-2800,660):0
 shot.ink*=1-descent
 const zoom=Math.max(shot.zoom,1+arrival*1.3+landing*3.1+descent*3)
 const overview=base*(1-(mobile?.615:.49)*outer)
 const nominal=zoom===1?overview:mix(overview,base*zoom,smooth((zoom-1)/.7))
 const closeScale=Math.max(5,Math.min(36,.67/gap))
 const trackScale=Math.max(3.25,Math.min(25,.32/gap))
 const detail=mix(mix(nominal,base*closeScale,focus),base*trackScale,trackMix)
 const size=Math.min(39000,detail*viewZoom)
 const center=new V(mobile?w*.49:w*.695,mobile?h-64-H*.5:h*.49,0)
 const tracked=Math.max(shot.follow,arrival,focus,trackMix)
 center.y+=H*(.055*tracked-.135*landing)
 if(mobile)center.x-=outer*29*(1-tracked)
 center.y-=H*.21*(1-smooth(cursor/.92))*(1-focus)
 const pull=1-shot.ascent
 const plane=new T.Quaternion().setFromEuler(new T.Euler(.085*pull*(1-tracked),0,mix(-.24*pull,-align,deepSpace?outer:0),'YXZ'))
 const flightAngle=Math.atan2(display.x,display.y)
 const level=Math.max(shot.eva,1-(1-shot.ascent)*(1-trackMix))
 plane.slerp(new T.Quaternion().setFromAxisAngle(new V(0,0,1),flightAngle),level)
 frameAscent(plane,display,shot)
 plane.premultiply(new T.Quaternion().setFromEuler(new T.Euler(pitch*(1-focus),yaw*(1-focus),0,'YXZ')))
 sunlightAt(plane.clone().multiply(basis),rotation,t,now)
 const transform=p=>p.clone().applyQuaternion(plane).multiplyScalar(size)
 // Blend screen-space displacements, so zooming never throws the payload
 // outside the frame when the scale and the tracked object change together.
 const wideAnchor=moonPos.clone().multiplyScalar(outer*.47)
 const anchor=display.clone().lerp(wideAnchor,(1-tracked)*overview*viewZoom/size)
 if(!sub&&cursor<release&&cursor<1.6){
 const lift=H*.035*smooth(cursor/.98)*(1-smooth((cursor-1.1)/.5))
 anchor.addScaledVector(display.clone().normalize(),-lift/size*(1-focus))
 }
 const origin=center.clone().sub(transform(anchor))
 const at=p=>transform(p).add(origin)
 const orientation=plane.clone().multiply(basis).multiply(new T.Quaternion().setFromAxisAngle(new V(0,1,0),rotation))
 globe.quaternion.copy(fromGlobe.q).slerp(orientation,smooth(approach*1.25))
 const radius=fromGlobe.r*(size/fromGlobe.r)**(intro**2)
 globe.scale.setScalar(radius)
 // Interpolate the actual launch point in screen space, keeping the pad in frame.
 const marker=launchPoint.clone().applyQuaternion(fromGlobe.q).multiplyScalar(fromGlobe.r).add(fromGlobe.p)
 const normal=launchPoint.clone().applyQuaternion(globe.quaternion)
 if(approach<1){
 $('#marker').classList.remove('pinOnly')
 globe.position.copy(marker.lerp(center,intro)).addScaledVector(normal,-radius)
 Object.assign($('#marker').style,{left:marker.x+'px',top:h-marker.y+'px',opacity:normal.z>0?1-smooth((approach-.48)/.25):0})
 }
 else {
 globe.position.copy(origin)
 const sitePos=globe.position.clone().addScaledVector(normal,radius)
 const markerVisible=!live&&normal.z>0&&cursor>1.3&&sitePos.x>w*(mobile?.04:.41)&&sitePos.x<w-22&&sitePos.y>85&&sitePos.y<h-80
 const el=$('#marker')
 el.classList.toggle('pinOnly',mobile||sitePos.x>w-126||trackMix>.1||focus>.1||sitePos.distanceTo(at(display))<110)
 Object.assign(el.style,{left:sitePos.x+'px',top:h-sitePos.y+'px',opacity:markerVisible?shot.ink:0})
 }
 glow.position.copy(globe.position);glow.position.z-=1;glow.scale.setScalar(radius)
 pathLine.visible=live
 if(live){
 pathLine.position.copy(origin);pathLine.quaternion.copy(plane);pathLine.scale.setScalar(size)
 pathLine.geometry.setFromPoints(Array.from({length:241},(_,j)=>path(j/240)));pathLine.geometry.computeBoundingSphere()
 }
 // Recompute the release attitude even when seeking directly past separation.
 const separated=!live&&index!==1&&t>shot.release
 const attitudePhase=separated?clamp(shot.release/insertion):f
 if(separated)tangent=itinerary.motion(shot.release,releaseStep()).tangent
 if(attitudePhase<.30)tangent.lerp(new V(0,1,0),1-smooth((attitudePhase-.07)/.23)).normalize()
 const dir=tangent.applyQuaternion(plane).normalize()
 const pos=approach<1?marker:at(display)
 const previewLength=Math.min(fromGlobe.r*(itinerary.transfer?.72:.55),h*(mobile?.136:.20))
 const length=rocketLength(shot,span,previewLength,intro,focus)
 plotRoute(approach<1?globe.quaternion.clone().multiply(basis.clone().invert()):plane,globe.position,radius,progress,(1-focus*.45)*(usePad()?0:shot.ink),spinTime)
 if(arrival)shot.releaseView=Math.max(shot.releaseView,arrival)
 const landingEarth=!live&&cursor>=end-1&&[2,3,5,6,7,8,9,19].includes(index)
 drawVehicle({t,dir,pos,length,focus,trackMix,base,area,H,normal,shot,body:destination?venus:globe,landed:index===12&&destination||landingEarth})
 satelliteNote(height,Math.max(focus,trackMix))

 lander.visible=false
 if(cursor===end&&index<2){closeup=false;pathLine.visible=false;globe.visible=glow.visible=true}
 else globe.visible=glow.visible=true
 if(!live){
 const jump=events[Math.min(k+1,end)][0]-events[k][0]>20000
 $('#hud>small').firstChild.textContent=following&&cursor<release?tr('Слежение включится после отделения','Tracking will start at separation'):usePad()?tr('Площадка · реконструкция','Launch site · reconstruction'):destinationFlight()?tr('Схема перелёта · без масштаба','Transfer · not to scale'):jump&&!fixedRate?tr('Показаны отдельные витки','Selected revolutions shown'):tr('Высота в масштабе · модель увеличена','Altitude to scale · model enlarged')
 }
 $('#tele').textContent=height!==null&&height<1&&height>=0?tr('Высота ≈ ','Altitude ≈ ')+Math.round(height*1000)+tr(' м',' m'):height===null?tr('Межпланетный перелёт','Transfer flight'):cursor===end&&index<2?tr('Связь завершена','Mission ended'):tr('Высота ≈ ','Altitude ≈ ')+Math.max(0,height).toFixed(1).replace('.',tr(',','.'))+tr(' км',' km')
}

// Selected exchanges by mission elapsed time. Vostok's source gives whole minutes.
const transmissions={
 5:{
  source:'https://library.bmstu.ru/static/Presentations/Poehali/Poehali.pdf#page=47',
  lines:[
   [0,'Кедр','Kedr','Поехали!','Let’s go!'],
   [60,'Кедр','Kedr','Самочувствие отличное, продолжаю полет…','I feel excellent, continuing the flight…'],
   [120,'Кедр','Kedr','Самочувствие хорошее. Как у Вас?..','I feel fine. How about you?'],
   [180,'Кедр','Kedr','…Сброс головного обтекателя… Вижу Землю…','…Fairing jettisoned… I see Earth…'],
   [240,'Кедр','Kedr','Наблюдаю облака…','I see clouds…']
  ]
 },
 10:{
  source:'https://www.nasa.gov/wp-content/uploads/static/history/alsj/a11/a11.landing.html',
  lines:[
   [369880,'Олдрин','Aldrin','120 футов.','120 feet.'],
   [369902,'Хьюстон','Houston','60 секунд.','60 seconds.'],
   [369931,'Хьюстон','Houston','30 секунд.','30 seconds.'],
   [369940,'Олдрин','Aldrin','Есть контакт.','Contact Light.'],
   [369958,'Армстронг','Armstrong','Хьюстон, это База Спокойствия. «Орёл» сел.','Houston, Tranquility Base here. The Eagle has landed.'],
   [393855,'Армстронг','Armstrong','Это маленький шаг для человека и гигантский скачок для всего человечества.','That’s one small step for a man, one giant leap for mankind.']
  ]
 },
 11:{
  source:'https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_13h_Timeline.htm',
  lines:[
   [201178,'Хьюстон','Houston','Просит включить вентиляторы криогенных баков.','Requests a stir of the cryogenic tanks.'],
   [201319,'Суайгерт','Swigert','Хьюстон, у нас тут возникла проблема.','Okay, Houston, we’ve had a problem here.'],
   [201328,'Хьюстон','Houston','Это Хьюстон. Повторите, пожалуйста.','This is Houston. Say again, please.'],
   [201335,'Ловелл','Lovell','Хьюстон, у нас возникла проблема. На основной шине B упало напряжение.','Houston, we’ve had a problem. We’ve had a main B bus undervolt.'],
   [201342,'Хьюстон','Houston','Подтверждает падение напряжения.','Acknowledges the voltage drop.'],
   [201370,'Хейз','Haise','Одновременно с сигналом тревоги раздался сильный хлопок.','Reports a loud bang when the alarm sounded.'],
   [202144,'Хьюстон','Houston','По приборам бак кислорода № 2 пуст.','Oxygen tank 2 reads empty.'],
   [202147,'Ловелл','Lovell','В иллюминатор видна утечка газа.','Reports gas escaping outside the hatch.'],
   [202162,'Хьюстон','Houston','Подтверждает приём сообщения об утечке.','Acknowledges the venting report.'],
   [206652,'Хьюстон','Houston','Предлагает использовать лунный модуль как убежище.','Suggests using the lunar module as a lifeboat.'],
   [206660,'Суайгерт','Swigert','Экипаж пришёл к тому же решению.','The crew has the same idea.'],
   [221404,'Хьюстон','Houston','Показания «Водолея» в норме.','Aquarius telemetry looks good.'],
   [279343,'Хейз','Haise','Проверяет связь с Землёй после облёта Луны.','Checks reception after the lunar flyby.'],
   [279353,'Хейз','Haise','Подтверждает уверенный приём.','Confirms clear reception.'],
   [286387,'Хьюстон','Houston','Подтверждает успешный манёвр PC+2.','Confirms the PC+2 burn was successful.'],
   [286398,'Ловелл','Lovell','Просит скорее отключить лишнее оборудование.','Asks to power down promptly.'],
   [497086,'Ловелл','Lovell','На служебном модуле отсутствует целая боковая панель.','Reports an entire side panel missing from the service module.'],
   [509403,'Ловелл','Lovell','Подтверждает отделение лунного модуля.','Confirms lunar module jettison.'],
   [509405,'Хьюстон','Houston','Прощается с «Водолеем» и благодарит его.','Bids Aquarius farewell with thanks.'],
   [513963,'Хьюстон','Houston','Вызывает «Одиссей» после радиомолчания.','Calls Odyssey after the blackout.'],
   [513968,'Суайгерт','Swigert','Отвечает Хьюстону.','Answers Houston.'],
   [513972,'Хьюстон','Houston','Связь с экипажем восстановлена.','Confirms contact with the crew.']
  ]
 }
}
function showComms(t){
 const archive=transmissions[index],link=$('#comms')
 link.classList.toggle('ascentComms',!!archive&&cursor<2.5)
 const last=archive?.lines.findLastIndex(row=>row[0]<=t)??-1
 if(last<0){
  if(link.dataset.entry!=='waiting'){
   link.dataset.entry='waiting'
   link.href=archive.source
   link.title=tr('Открыть источник переговоров','Open transmission source')
   link.textContent=tr('Начало переговоров','First transmission')+' · '+(index===5?'≈':'')+'T+ '+elapsedLabel(archive.lines[0][0],true,index===5)
   link.classList.remove('hasEarlier')
  }
  return
 }
 const key=index+'-'+last+'-'+en
 if(!link.hidden&&link.dataset.entry===key)return
 link.dataset.entry=key
 link.href=archive.source
 link.title=tr('Открыть источник переговоров','Open transmission source')
 link.replaceChildren(...archive.lines.slice(0,last+1).map(([at,ru,name,quote,translation])=>{
  const row=document.createElement('span'),label=document.createElement('small')
  const stamp=(index===5?'≈T+ ':'T+ ')+elapsedLabel(at,true,index===5)
  const time=document.createElement('time')
  time.textContent=stamp
  label.append(time,tr(ru,name))
  row.append(label,tr(quote,translation))
  return row
 }))
 link.hidden=false
 link.onscroll=()=>link.classList.toggle('hasEarlier',link.scrollTop>0)
 link.scrollTop=link.scrollHeight
 link.onscroll()
}
