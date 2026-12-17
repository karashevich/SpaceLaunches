const {updateJourney,surfaceFallback}=(()=>{
 const menu=$('#expedition'), panel=$('#journey')
 const dates=['1969-07-16','1971-07-26','1970-11-10','1996-12-04','2011-11-26','2020-07-30','1977-09-05','1977-08-20','2013-12-01','2023-07-14']
 const names=['Аполлон-11|Apollo 11','Аполлон-15|Apollo 15','Луноход-1|Lunokhod 1','Sojourner','Curiosity','Perseverance','Вояджер-1|Voyager 1','Вояджер-2|Voyager 2','Юйту|Yutu','Прагьян|Pragyan']
 const local=s=>s.split('|')[+en]||s.split('|')[0]
 const clip=x=>Math.min(1,Math.max(0,x))
 const ease=x=>clip(x)**2*(3-2*clip(x))
 const mix=(a,b,t)=>a+(b-a)*t
 function chapters(i){
  if(i<2)return [
   tr('Торможение над Луной. Двигатель посадочной ступени гасит скорость.','Powered descent. The descent engine slows the lander.'),
   tr('Опоры касаются грунта. Экипаж выключает двигатель и проверяет системы.','Touchdown. The crew shuts down the engine and checks the systems.'),
   i?tr('Дэвид Скотт и Джеймс Ирвин по очереди спускаются по лестнице.','David Scott and James Irwin climb down the ladder in turn.'):
    tr('Нил Армстронг спускается первым. За ним выходит Базз Олдрин.','Neil Armstrong descends first, followed by Buzz Aldrin.'),
   i?tr('Астронавты опускают сложенный автомобиль из бокового отсека. Колёса раскрываются.','The astronauts lower the folded rover from a side bay. Its wheels swing out.'):
    tr('Море Спокойствия. Астронавты собирают образцы пешком. Первый автомобиль доставит «Аполлон-15».','Sea of Tranquility. The astronauts collect samples on foot. Apollo 15 will bring the first car.'),
   i?tr('Скотт за рулём, Ирвин рядом. За три выезда у гор Апеннин они проехали около 28 км.','Scott drives with Irwin beside him. Three trips near the Apennines covered about 28 km.'):
    tr('Экипаж устанавливает приборы, в том числе лазерный отражатель для измерения расстояния до Луны.','The crew sets up instruments including a laser reflector to measure the distance to the Moon.'),
   tr('Оба астронавта возвращаются в кабину с образцами и закрывают люк.','Both astronauts return to the cabin with samples and seal the hatch.'),
   tr('Взлётная ступень уходит на встречу с командным модулем. Нижняя ступень остаётся на Луне.','The ascent stage lifts off to rendezvous with the command module. The descent stage stays behind.')]
  if(i===8)return [tr('14 декабря 2013 года. «Чанъэ-3» садится в Море Дождей.','14 December 2013. Chang’e 3 lands in Mare Imbrium.'),tr('«Юйту» раскрывает солнечные батареи и заезжает на подъёмник. Платформа опускается.','Yutu deploys its solar wings and boards the lift. The platform lowers.'),tr('Шесть колёс сходят с направляющих на реголит.','All six wheels leave the rails for lunar soil.'),tr('«Юйту» начинает исследование поверхности Луны.','Yutu begins exploring the Moon.')]
  if(i===9)return [tr('23 августа 2023 года. «Викрам» садится в южных широтах Луны.','23 August 2023. Vikram lands in the southern lunar highlands.'),tr('Раскрываются две секции трапа и солнечная панель «Прагьяна».','The two ramp sections and Pragyan’s solar panel deploy.'),tr('«Прагьян» съезжает на лунный грунт.','Pragyan rolls down onto the Moon.'),tr('Луноход исследует состав реголита.','The rover studies the composition of lunar soil.')]
  if(i===2)return [tr('17 ноября 1970 года. «Луна-17» садится в Море Дождей.','17 November 1970. Luna 17 lands in Mare Imbrium.'),tr('С платформы опускаются направляющие.','The platform deploys its ramps.'),tr('Восьмиколёсный «Луноход-1» съезжает на грунт.','Eight-wheeled Lunokhod 1 rolls down to the surface.'),tr('Водители на Земле ориентируются по телекадрам. За всю миссию пройдено около 10,5 км.','Drivers on Earth use TV images to steer. The rover covered about 10.5 km in total.')]
  if(i===3)return [tr('4 июля 1997 года. Pathfinder отскакивает от поверхности Марса на воздушных подушках.','4 July 1997. Pathfinder bounces on airbags on Mars.'),tr('Подушки сдуваются, раскрываются панели посадочного аппарата.','The bags deflate and the lander petals unfold.'),tr('Sojourner спускается по трапу на шести колёсах.','Sojourner rolls down the ramp on six wheels.'),tr('Марсоход подъезжает к камням для анализа их состава. За миссию он преодолел около 100 м.','The rover approaches rocks to measure their composition. It travelled about 100 m in total.')]
  if(i<6)return [i===4?tr('6 августа 2012 года · кратер Гейла. После отделения парашюта работает двигательная ступень.','6 August 2012 · Gale crater. Powered descent after parachute separation.'):tr('18 февраля 2021 года · кратер Езеро. Двигательная ступень тормозит над площадкой.','18 February 2021 · Jezero crater. The descent stage brakes over the landing site.'),tr('«Небесный кран» опускает марсоход на тросах прямо на колёса.','The sky crane lowers the rover on bridles to land directly on its wheels.'),tr('После касания тросы обрезаются. Ступень улетает в сторону.','At touchdown the bridles are cut and the stage flies clear.'),i===4?tr('Curiosity едет по дну кратера к горе Шарп, изучая слои осадочных пород.','Curiosity crosses the crater floor toward Mount Sharp to study sedimentary layers.'):tr('Perseverance исследует древнюю речную дельту и отбирает керны для хранения в пробирках.','Perseverance explores an ancient delta and collects rock cores in sample tubes.')]
  return [tr('Старт с Земли','Launch from Earth'),tr('Пересечение главного пояса астероидов','Crossing the main asteroid belt'),
   (i===6?'05.03.1979':'09.07.1979')+tr(' · Юпитер меняет скорость и направление полёта к Сатурну.',' · Jupiter redirects and accelerates the probe toward Saturn.'),
   i===6?tr('12.11.1980 · После встречи с Титаном и Сатурном аппарат уходит над плоскостью планет.','12 Nov 1980 · The Titan and Saturn encounter sends the probe above the planetary plane.'):tr('26.08.1981 · Сатурн направляет аппарат к Урану.','26 Aug 1981 · Saturn sends the probe toward Uranus.'),
   ...i===7?[tr('24.01.1986 · Первый и пока единственный пролёт у Урана.','24 Jan 1986 · The only spacecraft flyby of Uranus to date.'),tr('25.08.1989 · После Нептуна и Тритона аппарат уходит под плоскость планет.','25 Aug 1989 · After Neptune and Triton the probe heads below the planetary plane.')]:[],
   tr('50 а.е. от Солнца · За внешней границей основной части пояса Койпера.','50 AU from the Sun · Beyond the main Kuiper belt.'),
   (i===6?'2012':'2018')+tr(' · Пересечение гелиопаузы, границы солнечного ветра.',' · Crossing the heliopause, the boundary of the solar wind.'),tr('Межзвёздное пространство','Interstellar space')]
 }
 function surface(canvas,i){
  const mars=i>=3&&i<=5,crew=i<2
  const gl=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.1,180)
  gl.setPixelRatio(Math.min(2,devicePixelRatio))
  scene.background=new T.Color(mars?0xe5a77e:0x030611)
  scene.fog=new T.Fog(scene.background,18,65)
  const light=new T.DirectionalLight(0xffefd9,2)
  light.position.set(-6,9,4)
  scene.add(light,new T.HemisphereLight(0xe4efff,mars?0xad5032:0x626678,1.35))
  const gold=0xc99036,white=0xeeeef1,dark=0x242734,blue=0x25457d
  function put(p,o,x,y,z){p.add(o);o.position.set(x,y,z);return o}
  const group=(p,x=0,y=0,z=0)=>put(p,new T.Group(),x,y,z)
  function shape(p,g,c,x,y,z){return put(p,new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.72})),x,y,z)}
  const box=(p,c,x,y,z,a,b,d)=>shape(p,new T.BoxGeometry(a,b,d),c,x,y,z)
  const ball=(p,c,x,y,z,r)=>shape(p,new T.SphereGeometry(r,20,14),c,x,y,z)
  const tube=(p,c,x,y,z,r,h,b=r)=>shape(p,new T.CylinderGeometry(r,b,h,16),c,x,y,z)
  function rod(p,c,a,b,r=.04){
   const v=new T.Vector3(...b).sub(new T.Vector3(...a)),o=tube(p,c,...a,r,v.length())
   o.position.addScaledVector(v,.5)
   o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
   return o
  }
  let seed=31
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  box(scene,mars?0xb36643:0x77777b,0,-.1,0,150,.2,150)
  for(let n=0;n<340;n++){
   const x=rand()*50-25,z=rand()*36-28
   if(Math.abs(x)<12&&Math.abs(z)<3)continue
   const r=z<-16?rand()*5+.8:rand()**3*.45+.03
   const rock=shape(scene,new T.DodecahedronGeometry(r),mars?0x91472e:0x595961,x,0,z)
   rock.scale.set(1.7,.35+rand()*.45,1)
   rock.rotation.y=rand()*6
  }
  const landing=crew?null:roverLanding(i,{scene,group,box,tube,ball,rod,ease,mix,clip})
  let zoom=1
  if(landing)canvas.onwheel=e=>{
   e.preventDefault()
   zoom=Math.max(.52,Math.min(2,zoom*Math.exp(e.deltaY*.001)))
  }
  const base=group(scene,-3),top=group(base),car=group(scene)
  const shadow=(r)=>tube(scene, mars?0x77412e:0x383840,0,.009,0,r,.014)
  const shade=shadow(1.6),trackShadow=shadow(1.4)
  shade.position.x=-3
  const flame=(p,y)=>{const f=tube(p,0xffcb71,0,y, .23,1.3,.01);f.material.emissive.setHex(0xf46322);return f}
  const fire=flame(base,-.25),lift=flame(top,-.45)
  lift.visible=false
  const wheels=[],people=[]
  if(crew){
   tube(base,gold,0,.96,0,1.38,.86,1.48)
   for(let j=0;j<4;j++){
    const leg=group(base);leg.rotation.y=j*Math.PI/2
    rod(leg,white,[0,1.32,1],[0,.1,2.13],.075)
    for(const s of [-1,1])rod(leg,dark,[s*.7,.6,1],[0,.38,1.9])
    tube(leg,gold,0,.08,2.13,.19,.13,.32)
   }
   if(crew){
    top.position.y=1.42
    box(top,dark,0,.88,0,2.15,1.65,1.88)
    tube(top,white,0,1.04,.45,1.05,1.4).rotation.x=Math.PI/2
    box(top,dark,0,.6,1.2,.69,.88,.08)
    for(const s of [-1,1]){
     box(top,blue,s*.53,1.42,1.22,.55,.4,.06).rotation.z=s*.38
     rod(base,white,[s*.24,.18,2.22],[s*.24,1.68,1.42])
     tube(top,dark,s*1.14,1,0,.22,1.25)
    }
    for(let k=0;k<9;k++)box(base,white,0,.22+k*.17,2.22-k*.09,.5,.04,.05)
    rod(top,white,[0,2,0],[0,2.75,0])
    tube(top,white,0,2.75,0,.45,.18,.06).rotation.z=.62
   }
  }
  if(!crew){base.visible=car.visible=shade.visible=false}
  if(i===1){
  const axleCount=2
  box(car,gold,0,.76,0,2.36,.34,1.35)
  for(const s of [-1,1])for(let a=0;a<axleCount;a++){
   const x=-1.05+2.1*a/(axleCount-1)
   rod(car,dark,[0,.77,s*.55],[x,.32,s*.86],.06)
   const w=group(car,x,.32,s*.86)
   tube(w,dark,0,0,0,.32,.25).rotation.x=Math.PI/2
   tube(w,gold,0,0,s*.13,.18,.04).rotation.x=Math.PI/2
   box(w,white,0,0,s*.16,.04,.36,.025)
   wheels.push(w)
  }
   for(const s of [-1,1])box(car,white,-.4,1.22,s*.37,.12,.65,.6)
   tube(car,white,1,1.55,0,.035,1.3)
   tube(car,white,1,2.15,0,.34,.15,.06).rotation.z=-.8
  }
  if(crew)for(let j=0;j<2;j++){
   const p=group(scene),limbs=[]
   box(p,white,0,.91,0,.46,.58,.34)
   box(p,0xb5b6b9,0,1,-.26,.49,.66,.23)
   ball(p,white,0,1.45,0,.31)
   ball(p,0xb5721e,0,1.46,.12,.245)
   for(const s of [-1,1]){
    const leg=group(p,s*.14,.68),arm=group(p,s*.32,1.15)
    tube(leg,white,0,-.31,0,.12,.6)
    box(leg,dark,0,-.61,.06,.23,.14,.36)
    tube(arm,white,0,-.26,0,.096,.52)
    limbs.push({leg,arm,s})
   }
   people.push({p,limbs})
  }
  const kit=group(scene,2.6,0,1.8)
  box(kit,gold,0,.24,0,.62,.48,.5)
  box(kit,blue,0,.55,0,.68,.07,.55).rotation.x=.55
  let angle=.52,drag=null
  canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)}
  canvas.onpointermove=e=>{if(drag!==null){angle+=(e.clientX-drag)*.009;drag=e.clientX}}
  canvas.onlostpointercapture=()=>drag=null
  return {draw(t){
   const w=canvas.clientWidth,h=canvas.clientHeight
   gl.setSize(w,h,false);cam.aspect=w/h
   if(landing){
    kit.visible=trackShadow.visible=false
    const [x,y,size]=landing(t)
    const d=size*zoom*Math.max(1.38,1.58/cam.aspect)
    cam.position.set(x+d*Math.sin(angle),y+d*.32,d*Math.cos(angle))
    cam.lookAt(x,y,0);cam.updateProjectionMatrix();gl.render(scene,cam)
    return
   }
   const drop=ease(t),roll=ease(t-2)
   base.position.y=6*(1-drop)
   fire.visible=t<1
   fire.scale.y=.8+.2*Math.sin(t*90)
   car.visible=i!==0
   kit.visible=i===0&&t>4.45
   const deploy=ease(t-3),trip=ease(t-4),leave=ease((t-6)*1.12)
   top.position.y=1.42+12*leave
   lift.visible=crew&&t>6
   if(crew){
    car.position.set(-1.6+2*deploy+7*trip,1.32*(1-deploy),-1)
    car.scale.set(.28+.72*deploy,.8,.8)
    car.rotation.z=(1-deploy)*1.45
    people.forEach(({p,limbs},j)=>{
     const out=clip((t-2)*2-j),back=clip((t-5)*2-(1-j))
     const down=ease((out-back)*1.9),walk=ease((out-back-.48)*2)
     const seated=i===1?ease((t-3.68)*3.125)*(1-ease(back*2)):0
     p.visible=out>0&&back<1
     p.position.set((-3)+(i?2+j*2:4+j*3)*walk,1.65*(1-down),1.45+.92*down)
     p.rotation.y=walk*(j?-1:1)
     if(seated){
      p.position.lerp(new T.Vector3(car.position.x,.35,car.position.z+(j?-.33:.33)),seated)
      p.rotation.y=mix(p.rotation.y,Math.PI/2,seated)
     }
     for(const {arm,leg,s} of limbs){
      leg.rotation.x=mix(s*.48*Math.sin((out+back)*Math.PI*7),-1.35,seated)
      arm.rotation.x=mix(-leg.rotation.x-.4,-1.1,seated)
     }
    })
   }
   trackShadow.visible=car.visible&&car.position.y<.3
   trackShadow.position.set(car.position.x,.02,car.position.z)
   wheels.forEach(w=>w.rotation.z=-car.position.x/.32)
   const focus=i===1?trip*(1-ease(t-5)):0
   const x=mix(-1,car.position.x,focus)-leave*2,y=1.5+base.position.y*.5*(1-roll)+leave*9
   const distance=Math.max(crew?10:12,12/cam.aspect)*(1+.36*(1-drop)+leave*.45)
   cam.position.set(x+distance*Math.sin(angle),y+distance*.29,distance*Math.cos(angle))
   cam.lookAt(x,y,0);cam.updateProjectionMatrix();gl.render(scene,cam)
  },dispose(){scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});gl.dispose()}}
 }
 let view,frame
 function clear(){cancelAnimationFrame(frame);view?.dispose();view=null}
 panel.onclose=clear
 panel.onkeydown=e=>e.stopPropagation()
 function open(i,initial=0){
  clear()
  const steps=chapters(i),space=i===6||i===7
  panel.innerHTML='<nav><select aria-label="'+tr('Экспедиция','Expedition')+'">'+names.map((n,j)=>'<option '+(i===j?'selected':'')+'>'+local(n)+'</option>').join('')+'</select><button aria-label="'+tr('Закрыть','Close')+'">×</button></nav><canvas></canvas><nav><button>‹</button><button>Ⅱ</button><button>›</button><input type="range" min="0" step=".001" max="'+steps.length+'" aria-label="'+tr('Этап','Chapter')+'"></nav><output></output><small></small>'
  if(!panel.open)panel.showModal()
  panel.scrollTop=0
  const select=panel.querySelector('select'),[close,prev,play,next]=panel.querySelectorAll('button'),slider=panel.querySelector('input'),out=panel.querySelector('output'),note=panel.querySelector('small'),canvas=panel.querySelector('canvas')
  view=space?voyagerDialog(canvas,i-5):surface(canvas,i)
  note.innerHTML=space?tr('Линейный масштаб расстояний · 17.12.2026 · от Солнца / от Земли, млрд км','Linear distances · 17 Dec 2026 · from Sun / from Earth, billion km')+'<br>V1 ≈ 25.83 / 25.95　 V2 ≈ 21.65 / 21.76　<a target="_blank" rel="noopener" href="https://science.nasa.gov/specials/apps/voyager-vital-signs/table/">NASA ↗</a>':tr('Потяните для вращения · Условная реконструкция, время сжато','Drag to orbit · Illustrative reconstruction, time compressed')
  select.onchange=()=>{
   const next=select.selectedIndex,id=missions.findIndex(m=>m[0]===dates[next])
   if(id<0||next===6||next===7)return open(next)
   panel.close();selectMissionLanding(id)
  }
  close.onclick=()=>panel.close()
  let t=initial,last=performance.now(),running=true,chapter=-1
  function render(){
   const k=Math.min(steps.length-1,Math.floor(t))
   if(k!==chapter){chapter=k;out.innerHTML='<b>'+ (k+1)+' / '+steps.length+'　</b>'+steps[k]}
   slider.value=t;play.textContent=running?'Ⅱ':t>=steps.length?'↻':'▶'
   play.ariaLabel=running?tr('Пауза','Pause'):tr('Продолжить','Play')
   prev.disabled=k===0;next.disabled=k===steps.length-1
   view.draw(t)
  }
  function tick(now){
   if(running){
    t=Math.min(steps.length,t+Math.max(0,now-last)/4500)
    if(t===steps.length)running=false
    render()
   }
   last=now;frame=requestAnimationFrame(tick)
  }
  function seek(v){running=false;t=v;render()}
  slider.oninput=()=>seek(+slider.value)
  prev.onclick=()=>seek(chapter-1)
  next.onclick=()=>seek(chapter+1)
  play.onclick=()=>{if(t===steps.length)t=0;running=!running;render()}
  canvas.addEventListener('pointermove',e=>{if(!running&&e.buttons)render()})
  canvas.addEventListener('wheel',()=>{if(!running)render()})
  const observer=new ResizeObserver(()=>{if(canvas.isConnected&&panel.open)render()})
  observer.observe(canvas)
  const dispose=view.dispose
  view.dispose=()=>{observer.disconnect();dispose()}
  render();frame=requestAnimationFrame(tick)
 }
 function updateJourney(date){
  const i=dates.indexOf(date)
  menu.hidden=i<0
  menu.textContent='▷ '+(i===6||i===7?tr('Путь «Вояджеров»','Voyager routes'):i===1?tr('Посадка и лунный ровер','Landing and lunar rover'):i<3||i>=8?tr('Посадка на Луну','Lunar landing'):tr('Посадка на Марс','Mars landing'))
  menu.onclick=()=>events.landing?landings.play():open(i)
 }
 function selectMissionLanding(id){select(id,true);landings.play()}
 function surfaceFallback(canvas){return surface(canvas,dates.indexOf(missions[index][0]))}
 return {updateJourney,surfaceFallback}
})()
