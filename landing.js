// The local camera uses fractional log steps. Story mode and fixed-rate
// playback both pass through the same mission timestamps, including seeks.
const landings=(()=>{
 const ids={10:'flag',31:'drive',13:'lunokhod-1',17:'sojourner',20:'curiosity',21:'yutu',24:'perseverance',26:'pragyan'}
 const marsDays={17:212,20:254,24:203}
 let job,stage,active=false,waiting=false,angle=0,elevation=0,zoom=1
 function plan(){
  if(!ids[index])return
  const apollo=index===10,mars=marsDays[index],crane=index===20||index===24
  const contact=index===31?376949.3:apollo?369939.9:mars?mars*day:lunarData[index].end
  const rows=[]
  function cue(time,seconds,ru,en){rows.push(Object.assign([time,ru,en],{seconds}))}
  // Preserve the calculated transfer and return legs. Surface operations
  // after robotic touchdown lie outside the ephemeris tables.
  const first=mars?events.length:events.findIndex(row=>row[0]===contact)
  if(index===31){
   // Elapsed mission time from NASA SP-4029. The three drives are condensed.
   const at=(h,m,s)=>3600*h+60*m+s
   cue(at(104,30,9.4),6,'Торможение Falcon','Falcon powered descent')
   cue(contact-65,12,'Финальное снижение','Final descent')
   cue(contact,4,'Посадка · Хэдли — Апеннины','Landing · Hadley–Apennines')
   cue(at(119,52,45),23,'Выход на поверхность','Down the ladder')
   cue(at(120,18,31),10,'Спуск ровера на лентах','Lowering the rover')
   cue(at(120,31,33),5,'Раскрытие сидений','Unfolding the seats')
   cue(at(121,24,3),6,'Экипаж садится в ровер','Boarding the rover')
   cue(at(121,44,55),8,'Выезд 1 · к кратеру Элбоу','Drive 1 · Elbow Crater')
   cue(at(122,10,46),10,'Станция 1 · изучение кратера','Station 1 · crater survey')
   cue(at(143,10,43),7,'Выезд 2 · к горе Хэдли-Дельта','Drive 2 · Hadley Delta')
   cue(at(143,53,46),6,'Станция 6 · выход из ровера','Station 6 · dismount')
   cue(at(144,42,15),16,'Сбор грунта · пакет № 167','Soil sampling · bag 167')
   cue(at(146,45,44),12,'Обратный путь к Falcon','Drive back to Falcon')
   cue(at(147,8,9),5,'Выгрузка образцов','Unloading samples')
   cue(at(164,4,13),13,'Выезд 3 · борозда Хэдли','Drive 3 · Hadley Rille')
   cue(at(167,35,24),22,'Парковка и возвращение в модуль','Parking and boarding Falcon')
   cue(at(168,8,4),3,'Люк закрыт','Hatch closed')
   cue(at(171,37,23.2),6,'Взлёт с Луны','Lunar liftoff')
   cue(at(171,37,43.2),8,'Выход на орбиту Луны','Climbing to lunar orbit')
   cue(at(173,11,7),8,'Сближение с Endeavour','Approaching Endeavour')
   cue(at(173,36,25.5),4,'Стыковка с Endeavour','Docking with Endeavour')
   cue(at(179,30,1.4),10,'Сброс взлётной ступени','Ascent stage jettison')
  }else if(apollo){
   cue(contact-753,6,'Торможение «Орла»','Eagle powered descent')
   cue(contact-65,13,'Финальное снижение','Final descent')
   cue(contact,6,'Посадка · Море Спокойствия','Landing · Sea of Tranquility')
   cue(109*3600+19*60+16,8,'Выход на лестницу','Onto the ladder')
   cue(109*3600+24*60+15,14,'Первый шаг на Луне','First step on the Moon')
   cue(109*3600+43*60+16,11,'Второй астронавт на Луне','Second moonwalker')
   cue(110*3600+9*60+43,19,'Установка флага','Planting the flag')
   cue(111*3600+39*60+13,3,'Люк закрыт','Hatch closed')
   cue(447720.79,6,'Взлёт с Луны','Lunar liftoff')
   cue(447740.79,9,'Набор высоты','Climbing to orbit')
   const dock=461000
   cue(dock-1500,9,'Сближение с «Колумбией»','Approaching Columbia')
   cue(dock,5,'Стыковка с «Колумбией»','Docking with Columbia')
   cue(dock+600,8,'Экипаж в «Колумбии»','Crew aboard Columbia')
  }else{
   // Approximate rover operations, with a separate lowering interval on Mars.
   cue(contact-(crane?45:65),10,mars?'Спуск к Марсу':'Финальное снижение',mars?'Mars descent':'Final descent')
   if(crane){
    cue(contact-12,7,'Спуск на тросах','Sky crane lowering')
    cue(contact,5,'Касание и отделение','Touchdown and release')
   }else{
    cue(contact,6,mars?'Посадка на подушках':'Посадка на Луну',mars?'Airbag landing':'Lunar landing')
    cue(contact+3600,8,'Съезд с платформы','Rover rollout')
   }
   cue(contact+(crane?3600:7200),8,'Начало движения','First drive')
   cue(contact+day,0,'Работа на поверхности','Surface exploration')
  }
  events.splice(first,mars?0:apollo||index===31?2:1,...rows)
  events.landing={first,last:first+rows.length-1,contact,id:ids[index]}
 }
 function reset(){angle=elevation=0;zoom=1}
 function show(value){
  active=value
  stage?.invalidate?.()
  document.body.classList.toggle('surface',value)
 }
 function clear(){
  job?.abort();job=stage=null;waiting=false
  show(false);reset()
 }
 async function load(id){
  job=new AbortController()
  const {signal}=job
  try{
   const {createLanding}=await import('./surface-stage.js')
   if(signal.aborted)return
   const loaded=await createLanding(id,signal)
   if(signal.aborted){loaded?.dispose();return}
   stage=loaded
   signal.addEventListener('abort',stage.dispose,{once:true})
  }catch(error){
   if(signal.aborted)return
   console.warn('Landing assets unavailable',error)
   const canvas=document.createElement('canvas'),fallback=surfaceFallback(canvas)
   canvas.className='fallback'
   view.append(canvas)
   stage={
    draw(renderer,{step}){
     step=Math.max(0,step)
     const u=id==='drive'?step<3?step*2/3:step<6?2+(step-3)*2/3:step<15?4+(step-6)/9:Math.min(7,5+(step-15)/1.5):
      id==='flag'?step<=2?step/2:1+(step-2)*6/7:step
     fallback.draw(u)
     return null
    },
    dispose(){fallback.dispose();canvas.remove()}
   }
   signal.addEventListener('abort',stage.dispose,{once:true})
  }
 }
 function update(t){
  const shot=events.landing
  if(!shot)return false
  // Switch at lunar approach. Keep the event clock intact, with -1 at undocking.
  const crew=shot.id==='drive'||shot.id==='flag'
  const start=crew?10:shot.first
  const split=crew?events.findIndex(row=>row[0]===itinerary.undock):0
  const step=crew&&cursor<shot.first?cursor<split?-1-(split-cursor)/(split-start):
   (cursor-shot.first)/(shot.first-split):cursor-shot.first
  if(!job&&cursor>=start-1.5&&cursor<=shot.last)load(shot.id)
  const local=cursor>=start&&cursor<=shot.last&&!lunarMode
  waiting=local&&!stage
  if(active!==local)show(local)
  if(!local)return false
  const tele=$('#tele')
  if(!stage){
   tele.textContent=tr('Загрузка места посадки…','Loading landing site…')
   return true
  }
  const altitude=stage.draw(renderer,{step,t,contact:shot.contact,w,h,mobile,angle,elevation,zoom:zoom*(closeup?1.32:1)})
  tele.textContent=altitude===null?tr('Упрощённая модель','Simplified model'):altitude>.1?tr('Высота ≈ ','Altitude ≈ ')+Math.round(altitude).toLocaleString(en?'en-US':'ru-RU')+tr(' м',' m'):tr('На поверхности','On the surface')
  $('#hud>small').firstChild.textContent=tr('Реконструкция · высота примерная','Reconstruction · approximate altitude')
  $('#hud .modelInfo').textContent=tr('Потяните для вращения камеры','Drag to orbit the camera')
  if(isMoon()){
   for(const button of $('#views').children)button.setAttribute('aria-pressed',String(+button.dataset.view===0))
   const date=new Date(Date.parse(itinerary.epoch)+t*1000)
   $('#scaleView').textContent=date.toISOString().slice(0,16).replace('T',' ')+' UTC'
   delete $('#scaleView').dataset.value
  }
  return true
 }
 function play(){
  begin(false)
  seek(events.landing.first)
  paused=false
 }
 return {plan,clear,play,update,reset,get active(){return active},get waiting(){return waiting},
  turn(x,y){angle-=x;elevation=T.MathUtils.clamp(elevation+y,-.6,1.1)},
  scale(by){zoom=T.MathUtils.clamp(zoom*by,.48,2.4)}}
})()
