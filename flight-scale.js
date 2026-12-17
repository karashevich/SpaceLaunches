// Short bilingual labels for the flight ruler. Keep the full log entry on each button.
const flightSymbols={
 radio:'M2 6v4M5 3v10M8 1v14M11 4v8M14 6v4',
 up:'M8 14V2M3 7l5-5 5 5',
 split:'M8 14V9M8 9L2 3M2 7V3h4M8 9l6-6M10 3h4v4',
 down:'M8 2v12M3 9l5 5 5-5',
 land:'M8 1v10M4 7l4 4 4-4M2 14h12',
 alert:'M8 1L1 14h14ZM8 6v3M8 11.5v.1',
 orbit:'M14 8a6 6 0 1 1-12 0 6 6 0 0 1 12 0M8 8h.1',
 stop:'M3 3h10v10H3z',
 pass:'M1 12Q8-3 15 12M8 12h.1',
 move:'M2 8h12M9 3l5 5-5 5'
}
const flightLabels=[
 [/Down the ladder/,'down','Лестница','Ladder'],[/Lowering/,'down','Ровер','Rover'],
 [/Unfolding/,'move','Сиденья','Seats'],[/Boarding/,'move','Экипаж','Board'],
 [/Drive 1/,'move','Выезд 1','Drive 1'],[/Drive 2/,'move','Выезд 2','Drive 2'],[/Drive 3/,'move','Выезд 3','Drive 3'],
 [/Station 1/,'stop','Элбоу','Elbow'],[/Station 6/,'stop','Хэдли','Hadley'],[/Soil sampling/,'move','Грунт','Sample'],
 [/Drive back/,'move','Назад','Return'],[/Unloading/,'move','Образцы','Unload'],[/Parking and/,'stop','Парковка','Park'],
 [/Docking/,'orbit','Стыковка','Dock'],[/jettison/,'split','Сброс','Drop'],[/Main parachutes/,'down','Купола','Chutes'],
 [/powered descent/,'down','Тяга','Powered'],[/Final descent/,'down','Спуск','Descent'],
 [/Onto the ladder/,'down','Лестница','Ladder'],[/First step/,'move','Шаг','Step'],
 [/Second moonwalker/,'move','Выход 2','EVA 2'],[/Planting the flag/,'move','Флаг','Flag'],
 [/Hatch closed/,'stop','Люк','Hatch'],[/Climbing to orbit/,'up','Подъём','Climb'],
 [/Rover rollout/,'move','Съезд','Rollout'],[/First drive/,'move','Путь','Drive'],
 [/Surface exploration/,'stop','Грунт','Surface'],[/Sky crane/,'down','Тросы','Crane'],
 [/Cryogenic/,'radio','Баки','Stir'],[/Houston,/,'radio','Хьюстон','Houston'],
 [/Haise/,'radio','Хлопок','Bang'],[/venting/,'radio','Утечка','Venting'],
 [/lifeboat/,'radio','Убежище','Lifeboat'],[/Aquarius status/,'radio','Проверка','Status'],
 [/Contact after flyby/,'radio','Связь','Contact'],[/confirmed/,'radio','Манёвр','Burn OK'],
 [/Damage/,'radio','Осмотр','Damage'],[/Farewell/,'radio','Прощание','Farewell'],
 [/Contact after reentry/,'radio','Приём','Signal'],
 [/failure/,'alert','Авария','Fault'],[/lost|silent/,'alert','Нет связи','LOS'],
 [/Burned/,'down','Сгорание','Burn-up'],[/Deorbit/,'down','Сход','Deorbit'],
 [/entry/,'down','Вход','Entry'],[/Descent/,'down','Снижение','Descent'],
 [/Airlock preparation/,'move','Шлюз','Airlock'],[/Spacewalk/,'move','Выход','EVA'],[/Return to airlock/,'move','Возврат','Return'],
 [/splashdown/,'land','Океан','Splash'],
 [/landing|touchdown|Tranquility|Engels|Altai|Perm region|Mongolia|Recovery/i,'land','Посадка','Landing'],
 [/booster/i,'split','Блоки','Boosters'],[/tank/i,'split','Бак','Tank'],
 [/S-IC |First stage/,'split','Ступ. 1','Stage 1'],[/S-II |Second stage/,'split','Ступ. 2','Stage 2'],
 [/Fairing/,'split','Обтек.','Fairing'],[/undocks/,'split','Расстык.','Undock'],
 [/Sputnik/,'split','ПС-1','PS-1'],[/separat|release|extraction/,'split','Отдел.','Release'],
 [/cutoff|Burnout/,'stop','Отсечка','Cutoff'],[/restart/,'up','Запуск','Restart'],
 [/liftoff/,'up','Взлёт','Liftoff'],[/apogee/i,'pass','Апогей','Apogee'],
 [/revolution|lunar pass/i,'orbit','Виток','Rev.'],[/orbit|capture|Circular/i,'orbit','Орбита','Orbit'],
 [/flyby/i,'pass','Пролёт','Flyby'],[/correction/i,'move','Корр.','Adjust'],
 [/braking/,'down','Тормож.','Braking'],[/approach/i,'move','Подлёт','Approach'],
 [/burn|injection/i,'up','Разгон','Burn'],[/departure|Leaving/,'move','Отлёт','Depart'],
 [/crew/,'move','Экипаж','Crew'],[/assembled/i,'orbit','Сборка','Assembly']
]
function buildFlightScale(slider){
 const scale=document.createElement('div')
 scale.id='flightScale'
 slider.before(scale)
 scale.append(slider)
 events.forEach(([time,ru,english],i)=>{
  const [,symbol,label,name]=i?(flightLabels.find(([pattern])=>pattern.test(english))||[null,'move',ru.split(' ')[0],english.split(' ')[0]]):[null,'up','Старт','Launch']
  const button=document.createElement('button')
  button.className='flightTick '+symbol
  button.style.left=100*i/(events.length-1)+'%'
  button.title=clock(time)+' · '+tr(ru,english)
  button.setAttribute('aria-label',button.title)
  button.innerHTML='<span></span><svg aria-hidden="true" viewBox="0 0 16 16"><path d="'+flightSymbols[symbol]+'"/></svg>'
  button.firstChild.textContent=tr(label,name).slice(0,9)
  button.onclick=()=>seek(i)
  scale.append(button)
 })
 const resize=new ResizeObserver(([entry])=>{
  const gap=entry.contentRect.width/(events.length-1)
  scale.classList.toggle('dense',gap<63)
  scale.classList.toggle('vertical',gap<24)
  scale.classList.toggle('compact',gap<15)
  scale.classList.toggle('narrow',gap<10)
 })
 resize.observe(scale)
 return resize
}
