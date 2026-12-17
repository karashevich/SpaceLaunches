// The generated tables store elapsed seconds and geocentric ICRF kilometres.
// THREE uses +Y for north, so map (x,y,z) to (x,z,-y) once at load.
const lunarData={},RE=6371,RM=1737.4/RE,up=new V(0,1,0)
let lunarMode=0,fixedRate=0
function illuminate(v){
 solarDirection.value.copy(v).normalize()
 sun.position.copy(solarDirection.value).multiplyScalar(1000)
}
function sunlightAt(basis,rotation,t,now){
 // Low-precision solar longitude for the catalogue outside the DE421 tables.
 const launchUT=({0:70114,5:22020})[index]??43200
 const instant=live?now:new Date(Date.parse(missions[index][0])+(t+launchUT)*1000)
 const d=instant/86400000-10957.5,mean=rad*(357.529+.98560028*d)
 const lambda=rad*(280.459+.98564736*d+1.915*Math.sin(mean)+.020*Math.sin(2*mean))
 const y=Math.sin(lambda)
 illuminate(new V(Math.cos(lambda),y*.39778,-y*.91748).applyAxisAngle(up,rotation-satellite.gstime(instant)).applyQuaternion(basis))
}
function lunarPlan(add){
 const d=lunarData[index],a=index===10,b=index===11,c=index===26
 if(index===31){
  add(161.2,'Отделение S-IC','S-IC separation')
  add(550.1,'Отделение S-II','S-II separation')
  add(d.insertion,'Опорная орбита','Parking orbit','≈ 173 km')
  add(d.insertion+5300,'Второй виток','Second revolution')
  add(d.burn,'Повторный запуск S-IVB','S-IVB restart')
  add(d.dep,'Курс на Луну','Translunar injection','≈ 10.85 km/s')
  add(12147.2,'Отделение корабля','CSM separation')
  add(15481.2,'Извлечение Falcon','Falcon extraction')
  add(103222,'Коррекция курса','Midcourse correction')
  add(264674.81,'Сближение с Луной','Lunar approach')
  add(282706.7,'Торможение у Луны','Lunar braking')
  add(283105.06,'Орбита Луны','Lunar capture')
  add(297589.09,'Орбита снижения','Descent orbit')
  add(362356.2,'Отделение Falcon','Falcon undocks')
  add(376949.3,'Хэдли — Апеннины','Hadley–Apennines')
  add(617843.2,'Взлёт с Луны','Lunar liftoff')
  add(805725.84,'Разгон к Земле','Transearth injection')
  add(815000,'Отлёт от Луны','Leaving the Moon')
  add(d.end-44000,'Сближение с Землёй','Earth approach')
  add(1061035.2,'Отделение командного модуля','Command module separation')
  add(1061934.7,'Вход в атмосферу','Atmospheric entry','≈ 122 km')
  add(1062454,'Основные парашюты','Main parachutes')
  add(d.end,'Тихий океан','Pacific splashdown')
 }else if(a||b){
 add(a?162.3:164.3,'Отделение S-IC','S-IC separation')
 add(a?549:593.5,'Отделение S-II','S-II separation')
 add(d.insertion,'Опорная орбита','Parking orbit',a?'191 km':'183 km')
 add(d.insertion+5300,'Второй виток','Second revolution')
 add(d.burn,'Повторный запуск S-IVB','S-IVB restart')
 add(d.dep,'Курс на Луну','Translunar injection','≈ 10.83 km/s')
 add(a?11723:11199,'Отделение корабля','CSM separation')
 add(a?15423:14461,'Извлечение лунного модуля','Lunar module extraction')
 if(a){
 add(96298.64,'Коррекция курса','Midcourse correction')
 add(222000,'Сближение с Луной','Lunar approach')
 add(272990,'Торможение у Луны','Lunar braking')
 add(273348,'Орбита Луны','Lunar capture','≈ 111 × 314 km')
 add(288697,'Скругление орбиты','Circularisation')
 add(362393,'Отделение «Орла»','Eagle undocks')
 add(365774,'Снижение','Descent orbit')
 add(369939.9,'Море Спокойствия','Sea of Tranquility')
 add(447720.79,'Взлёт с Луны','Lunar liftoff')
 add(487422,'Разгон к Земле','Transearth injection')
 add(497000,'Отлёт от Луны','Leaving the Moon')
 }else{
 add(110449,'Коррекция курса','Midcourse correction')
 add(201293.555,'Авария кислородного бака','Oxygen tank failure')
 add(221383,'Возврат на траекторию облёта','Free-return correction')
 add(270000,'Сближение с Луной','Lunar approach')
 add(d.capture,'Облёт Луны','Lunar flyby','≈ 254 km')
 add(286059,'Разгон к Земле · PC+2','Return burn · PC+2')
 }
 add(d.end-44000,'Сближение с Землёй','Earth approach')
 add(d.end-4300,'Подход к атмосфере','Final approach')
 add(a?702185.7:513645.7,'Вход в атмосферу','Atmospheric entry','≈ 122 km')
 add(d.end,'Тихий океан','Pacific splashdown')
 }else{
 add(140,'Первая ступень','First stage')
 add(360,'Вторая ступень','Second stage')
 add(d.insertion,c?'Вытянутая орбита':'Опорная орбита',c?'Elliptical orbit':'Parking orbit')
 if(c){
 add(44000,'Подъём апогея','Raising apogee')
 add(532000,'Дальние витки','High Earth orbits')
 }
 add(d.burn,'Разгон к Луне','Translunar burn')
 add(d.dep,'Перелёт к Луне','Translunar coast')
 add(d.dep+7200,'Уход от Земли','Earth departure')
 add(d.capture-50000,'Сближение с Луной','Lunar approach')
 add(d.capture-5200,'Подход к периселению','Approaching perilune')
 add(d.capture,'Орбита Луны','Lunar capture')
 add(d.capture+6900,'Первый виток у Луны','First lunar pass')
 if(c)add(d.capture+890000,'Низкая орбита','Low lunar orbit')
 add(d.end-6600,'Последний виток','Final revolution')
 add(d.end-1600,'Снижение','Descent')
 add(d.end,'Посадка на Луну','Lunar landing')
 }
}
function samples(rows){
 const points=rows.map(([,x,y,z])=>new V(x,z,-y).divideScalar(RE))
 const last=rows.length-1
 function floor(t){
 let i=0,j=last
 while(j-i>1){let m=(i+j)>>1;if(rows[m][0]<=t)i=m;else j=m}
 return i
 }
 const vel=points.map((p,i)=>{
 const l=Math.max(0,i-1),r=Math.min(i+1,last)
 return points[r].clone().sub(points[l]).divideScalar(rows[r][0]-rows[l][0])
 })
 function at(t){
 const i=floor(t),dt=rows[i+1][0]-rows[i][0],u=clamp((t-rows[i][0])/dt)
 return points[i].clone().lerp(points[i+1],smooth(u)).addScaledVector(vel[i],dt*u*(1-u)**2).addScaledVector(vel[i+1],-dt*u*u*(1-u))
 }
 return {points,floor,at}
}
function axes(x,y){
 const z=new V().crossVectors(x,y).normalize()
 return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x.clone().normalize(),new V().crossVectors(z,x).normalize(),z)).invert()
}
function orbitInk(line,points,rows){
 const dist=[0]
 for(let i=1;i<points.length;i++)dist[i]=dist[i-1]+points[i].distanceTo(points[i-1])
 line.geometry.dispose()
 const g=line.geometry=new T.BufferGeometry().setFromPoints(points)
 g.setAttribute('distanceAlong',new T.Float32BufferAttribute(dist,1))
 g.setAttribute('stepAlong',new T.Float32BufferAttribute(rows.map(r=>r[0]),1))
 line.frustumCulled=false
}
const moonTrack=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xb8c9ea,opacity:.26,transparent:true,depthWrite:false}))
const localTrack=new T.Line(new T.BufferGeometry(),routeInk)
const annualTrack=new T.Line(new T.BufferGeometry(),moonTrack.material)
const solarTrack=new T.Line(new T.BufferGeometry(),routeInk.clone())
const star=new T.Mesh(new T.SphereGeometry(695700/RE,64,32),new T.MeshBasicMaterial({color:0xfff0ce}))
world.add(annualTrack,moonTrack,localTrack,solarTrack,star)
function hideCelestial(){
 $('#destination').classList.remove('distantMoon')
 annualTrack.visible=moonTrack.visible=localTrack.visible=solarTrack.visible=star.visible=false
 for(const id of ['skyView','earthTag','solarTag','probeTag','meetingTag'])$('#'+id).hidden=true
}
function prepareLunar(){
 const d=lunarData[index],path=samples(d.path),luna=samples(d.moon),sol=samples(d.sun)
 const gst=satellite.gstime(new Date(d.epoch))
 // Include precession: align the first sample precisely with the launch pad.
 const initial=launchPoint.clone().applyAxisAngle(up,gst)
 const spin=new T.Quaternion().setFromUnitVectors(initial,path.points[0]).multiply(new T.Quaternion().setFromAxisAngle(up,gst))
 const origin=path.points[0],along=path.at(d.insertion).projectOnPlane(origin).normalize()
 const departure=axes(along,origin)
 const x=luna.at(d.capture),y=luna.at(d.capture-3600).sub(x)
 const overview=axes(x,y)
 const solarView=axes(sol.at(d.end/2),sol.at(0).sub(sol.at(d.end)))
 annualTrack.geometry.dispose()
 annualTrack.geometry=new T.BufferGeometry().setFromPoints(d.annual.map(([x,y,z])=>new V(x,z,-y).divideScalar(RE)))
 const local=path.points.map((p,i)=>p.clone().sub(luna.at(d.path[i][0])))
 orbitInk(routeLine,path.points,d.path)
 orbitInk(localTrack,local,d.path)
 orbitInk(solarTrack,sol.points.map(p=>p.clone().negate()),d.sun)
 moonTrack.geometry.dispose()
 moonTrack.geometry=new T.BufferGeometry().setFromPoints(luna.points)
 const motion=t=>({height:(path.at(t).length()-1)*RE})
 const crew=index===31?{undock:362356.2,land:376949.3,rise:617843.2,dock:624985.5}:
  index===10?{undock:362393,land:369939.9,rise:447720.79,dock:461000}:{}
 itinerary={...d,...crew,inc:orbitData[index]?.[2]||51.6,transfer:true,motion,path,luna,sol,spin,departure,overview,solarView}
}
function configureLine(line,plane,origin,size,t,alpha){
 line.visible=alpha>.001
 line.position.copy(origin);line.quaternion.copy(plane);line.scale.setScalar(size)
 if(!line.material.uniforms)return
 const u=line.material.uniforms
 u.progress.value=t;u.pixels.value=size;u.alpha.value=alpha;u.laps.value=0
}
function lunarPreview(origin){
 hideCelestial()
 venus.visible=moon.visible=false;$('#destination').hidden=true
 const view=globe.quaternion.clone().multiply(itinerary.spin.clone().invert())
 illuminate(itinerary.sol.at(0).applyQuaternion(view))
 configureLine(routeLine,view,origin,R,0,.92)
 routeLine.geometry.setDrawRange(0,Infinity)
}
function setupRate(){
 const select=document.createElement('select')
 select.id='rate'
 select.title=tr('Сюжет ускоряет время между событиями. 1× соответствует реальному времени.','Story compresses time between events. 1× runs in real time.')
 select.setAttribute('aria-label',tr('Скорость воспроизведения','Playback speed'))
 for(const [rate,label] of [[0,tr('Сюжет','Story')],[-.5,tr('Сюжет ×½','Story ×½')],[-2,tr('Сюжет ×2','Story ×2')],[-4,tr('Сюжет ×4','Story ×4')],[1,tr('1× · UTC','1× · UTC')],[60,'60×'],[600,'600×'],[3600,'3 600×'],[86400,'86 400×']]){
 const opt=new Option(label,rate)
 opt.selected=rate===(fixedRate||(speed!==1?-speed:0))
 select.add(opt)
 }
 select.onchange=()=>{fixedRate=Math.max(0,+select.value);speed=select.value<0?-select.value:1}
 $('#speed').replaceWith(select)
}
function setupViews(){
 $('#skyView').hidden=false
 const bar=$('#views')
 bar.innerHTML=[tr('Авто','Auto'),tr('Земля — Луна','Earth – Moon'),tr('Солнце','Sun')].map((s,i)=>'<button data-view="'+i+'">'+s+'</button>').join('')
 bar.onclick=e=>{
 if(!e.target.matches('button'))return
 resetView();lunarMode=+e.target.dataset.view;approach=1;focusMix=0
 }
 $('#hud .modelInfo').textContent=tr('Размер аппарата увеличен','Spacecraft enlarged for visibility')
}
function skyLabel(id,p,r,text,offset=1){
 const el=$('#'+id),top=h-p.y+offset*(r+15)
 el.hidden=!text||p.x<(mobile?36:w*.41)||p.x>w-38||top<(mobile?116:139)||top>h-(mobile?349:78)
 if(el.hidden)return
 el.style.left=p.x+'px';el.style.top=top+'px';el.textContent=text
}
function lunarFrame(t,dt){
 const watch=selectStage(t,dt)
 const tracking=smooth(stageMix)
 const d=itinerary,{path,luna,sol}=d
 const end=events.length-1,focus=smooth(focusMix),intro=smooth(approach)
 const p=path.at(t),m=luna.at(t),s=sol.at(t),delta=p.clone().sub(m)
 const nearMoon=delta.length()<10.4,alt=Math.max(0,((nearMoon?delta.length():p.length())-(nearMoon?RM:1))*RE)
 const H=mobile?h-380:h-203,area=mobile?w*.94:w*.55,span=Math.min(H,area),base=span*.36
 const center=new V(mobile?w*.46:w*.684,mobile?h-91-H*.5:h*.47,0)
 const system=lunarMode===1,solar=lunarMode===2
 const shot=shotAt(t)
 const auto=!solar&&!system
 const landingTime=d.land??d.end
 const landing=index!==11&&nearMoon?smooth((t-landingTime+1950)/1650)*(d.rise?1-smooth((t-d.rise)/1050):1):0
 const capture=nearMoon?smooth((t-d.capture+12000)/10000)*(1-smooth((t-d.capture-680)/4200)):0
 const finalEarth=isSaturn()?smooth((t-d.end+3900)/2700):0
 const split=t-d.undock
 const undock=shot.undock=d.undock&&auto?run(split,-780,365)*(1-run(split,245,600)):0
 shot.ink*=1-undock
 const localShot=Math.max(capture,landing,finalEarth,undock)
 if(localShot)shot.releaseView=Math.max(shot.releaseView,localShot)
 const highEllipses=index===26?smooth((t-d.insertion)/13000)*(1-smooth((t-d.dep)/24000)):0
 const distant=Math.max(highEllipses,smooth((Math.min(p.length(),delta.length()*2.2)-1.2)/19))
 // At high narrative speeds show the whole system between close lunar passes.
 const event=Math.floor(cursor),gap=(events[event+1]?.[0]||t)-events[event][0]
 const lapse=!fixedRate&&gap>25000&&t>=d.capture&&t<=d.ret&&!(d.land&&t>=d.land&&t<=d.rise)
 const coast=lapse?smooth(Math.min(t-events[event][0],events[event+1][0]-t)/Math.min(17000,gap*.42)):0
 const wide=system?1:Math.max(distant,coast)*(1-shot.deploy)*(1-undock)
 const local=nearMoon&&!solar&&!system?1-wide:0
 const plane=d.departure.clone().slerp(d.overview,system?1:smooth((t-d.dep)/23000))
 if(solar)plane.copy(d.solarView)
 if(auto){
 // Face the launch plane edge-on locally. The landing camera levels the
 // horizon at the touchdown site without rolling around the orbit each turn.
 const startNormal=p.clone().normalize()
 const heading=d.departure.clone().invert()
 const east=new V(1,0,0).applyQuaternion(heading).projectOnPlane(startNormal).normalize()
 if(shot.ascent>0)plane.slerp(axes(east,startNormal),shot.ascent)
 if(landing>0||finalEarth>0){
 const contact=path.at(landing?landingTime:d.end)
 if(landing)contact.sub(luna.at(landingTime))
 const toward=new V(0,0,1).applyQuaternion(plane.clone().invert())
 plane.slerp(axes(contact.clone().cross(toward).normalize(),contact),Math.max(landing,finalEarth))
 }
 }
 if(watch&&tracking>0){
 const epoch=Math.min(t,watch.impact)
 const here=watch.at(epoch).normalize(),east=watch.at(epoch+1).sub(watch.at(epoch-1)).projectOnPlane(here).normalize()
 plane.slerp(axes(east,here),tracking)
 }
 if(auto)frameAscent(plane,p,shot,1-tracking)
 plane.premultiply(new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,0,'YXZ')))
 const earthQ=d.spin.clone().multiply(new T.Quaternion().setFromAxisAngle(up,t*TAU/86164.0905))
 const turn=plane.clone().multiply(earthQ)
 globe.quaternion.copy(fromGlobe.q).slerp(turn,intro)
 if(approach<1)plane.copy(globe.quaternion).multiply(earthQ.clone().invert())
 const light=s.clone().applyQuaternion(plane)
 illuminate(light)
 let scale=base/Math.max(nearMoon?.35:1,nearMoon?delta.length():p.length())
 let anchor=nearMoon?m.clone():new V()
 const follow=auto?Math.max(shot.follow,localShot):0
 const orbitalScale=scale
 const finalZoom=landing*smooth((t-landingTime+880)/780)
 const orbitZoom=nearMoon?base/RM*(1+1.4*capture+2.7*landing+15*finalZoom+10*undock):base*(1+2.6*finalEarth)
 scale=auto?Math.max(scale,base*shot.zoom*shot.follow,orbitZoom*localShot):scale
 anchor.lerp(p,1-orbitalScale*(1-follow)/scale)
 if(auto&&cursor<1.6)anchor.addScaledVector(p,-H*.035*smooth(cursor)*(1-smooth((cursor-1.1)/.5))/scale)
 // In a local shot the overview has zero weight. Avoid sampling weeks
 // of ephemerides every frame during ascent and separation.
 if(wide>0&&!solar){
 // Fit the extent of the entire inertial route; the Moon moves a substantial
 // fraction of a turn during the flight and is not at the rendezvous yet.
 const box=new T.Box3().expandByPoint(new V())
 // Fit the relevant lunar arc in automatic view and the full arc on request.
 const spanTime=system?Infinity:Math.max(90000,Math.abs(t-d.capture)+10000)
 for(let i=0;i<luna.points.length;i++){
 const sample=d.moon[i][0]
 if(Math.abs(sample-d.capture)<spanTime+3600){
 const v=Math.abs(sample-d.capture)<=spanTime?luna.points[i].clone():luna.at(d.capture+Math.sign(sample-d.capture)*spanTime)
 box.expandByPoint(v.applyQuaternion(plane))
 }
 }
 box.expandByPoint(p.clone().applyQuaternion(plane))
 const range=box.getSize(new V()),mid=box.getCenter(new V()).applyQuaternion(plane.clone().invert())
 const fit=Math.min(area*.81/(range.x+5),H*.71/(range.y+5),span/16)
 scale=mix(scale,fit,wide)
 anchor.lerp(mid,fit*wide/scale)
 }
 if(solar){
 anchor.copy(s).addScaledVector(d.sol.at(d.end/2),-.5)
 scale=Math.min(area*.74,H*.77)/d.sol.at(d.end/2).length()
 }
 const detailScale=base*Math.max(nearMoon?12:5,Math.min(45,.54*RE/Math.max(alt,1)))
 scale=T.MathUtils.lerp(scale,detailScale,focus)
 anchor.lerp(p,detailScale*focus/scale)
 if(watch&&tracking>0){
 const stageZoom=base*18
 scale=mix(scale,stageZoom,tracking)
 anchor.lerp(watch.at(t),stageZoom*tracking/scale)
 }
 scale=Math.min(39000,scale*viewZoom)
 const radius=fromGlobe.r*(scale/fromGlobe.r)**(intro**2)
 const toView=q=>q.clone().applyQuaternion(plane).multiplyScalar(radius)
 const origin=center.clone().sub(toView(anchor))
 const normal=launchPoint.clone().applyQuaternion(globe.quaternion)
 if(approach<1){
 const before=launchPoint.clone().applyQuaternion(fromGlobe.q).multiplyScalar(fromGlobe.r).add(fromGlobe.p)
 origin.copy(before.lerp(center,intro)).addScaledVector(normal,-radius)
 }
 const at=q=>toView(q).add(origin)
 globe.position.copy(origin);globe.scale.setScalar(radius)
 glow.position.copy(origin);glow.position.z-=1;glow.scale.setScalar(radius)
 globe.visible=glow.visible=true
 const site=origin.clone().addScaledVector(normal,radius)
 const pin=$('#marker')
 pin.classList.toggle('pinOnly',mobile||cursor>1)
 Object.assign(pin.style,{left:site.x+'px',top:h-site.y+'px',opacity:normal.z>0&&site.x>(mobile?22:w*.42)&&site.x<w-25&&site.y>90&&site.y<h-120&&radius>60&&!usePad()&&cursor>1.3?shot.ink:0})
 moon.position.copy(at(m));moon.scale.setScalar(radius*RM);moon.visible=!solar
 const lunarNorth=m.clone().cross(luna.at(t+1800).sub(luna.at(t-1800))).normalize()
 moon.quaternion.copy(plane).multiply(axes(m.clone().negate(),lunarNorth).invert())
 venus.visible=pathLine.visible=false
 const t1=Math.max(0,t-2),t2=Math.min(d.end,t+2)
 const pos=at(p),dir=path.at(t2).sub(path.at(t1))
 if(nearMoon)dir.sub(luna.at(t2).sub(luna.at(t1)))
 const velocity=dir.length()*RE/(t2-t1)
 dir.normalize().applyQuaternion(plane)
 if(t<65)dir.lerp(normal,1-smooth((t-15)/50)).normalize()
 const length=rocketLength(shot,span,Math.min(fromGlobe.r*.55,h*(mobile?.136:.20)),intro,focus)
 const onLander=index!==11&&(d.undock?t>=d.undock&&t<d.dock:t>=d.end-6600)
 const body=nearMoon?moon:globe
 drawVehicle({t,dir,pos,length,focus,base,area,H,normal,shot,body,landed:finalEarth>0})
 if(index===31)craft.children.forEach((part,i)=>part.visible=t<1061035.2||i===1)
 lander.visible=onLander
 if(onLander){
 lander.children.forEach((part,i)=>part.visible=!d.rise||t<d.rise||i>=1&&i<=4)
 craft.visible=false
 lander.scale.setScalar(mix(mix(8,span*.09,Math.max(capture,landing)),span*.15,focus)*Math.sqrt(viewZoom))
 lander.position.copy(pos)
 lander.quaternion.setFromUnitVectors(up,delta.clone().normalize().applyQuaternion(plane))
 lander.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(modelPitch,modelYaw,0)),focus)
 if(undock>0)undockEagle(split,pos,body)
 fitVehicle(lander,moon,true)
 }
 const small=onLander?lander.scale.x:craft.scale.x
 drawSpent(t,plane,origin,radius,span)
 if(index===31&&auto&&t>=1061934.7&&alt<100&&alt>15){
  const heat=smooth((100-alt)/35)*smooth((alt-15)/25)
  const size=craft.scale.x
  const axis=up.clone().applyQuaternion(craft.quaternion)
  streak.quaternion.copy(craft.quaternion)
  streak.position.copy(craft.position).addScaledVector(axis,size*(.34+.87*heat))
  streak.scale.set(size*.88*heat,size*1.74*heat,size*.88*heat)
  streak.visible=craft.visible
 }
 if(solar||system){sequenceGroup.visible=false;$('#sequence').hidden=true;ship.visible=plume.visible=craft.visible=lander.visible=false}
 star.visible=solar
 star.position.copy(at(s));star.scale.setScalar(radius)
 configureLine(annualTrack,plane,star.position,radius,t,solar?1:0)
 configureLine(solarTrack,plane,star.position,radius,t,solar?1:0)
 configureLine(moonTrack,plane,origin,radius,t,!solar&&wide>.4?(system?1:shot.ink):0)
 // Near the Moon draw in the co-moving lunar frame to resolve individual
 // revolutions. In the system frame every sample retains its inertial position.
 const moonDetail=local>.94
 const line=moonDetail?localTrack:routeLine
 localTrack.visible=routeLine.visible=false
 configureLine(line,plane,moonDetail?moon.position:origin,radius,t,solar||usePad()?0:(.94-focus*.45)*(system?1:shot.ink*(1-smooth(tracking*3))))
 let first=0,count=Infinity
 if(moonDetail){
 const half=landing>.3?2200:index===26&&t<d.capture+870000?24000:7400
 first=path.floor(t-half);count=path.floor(t+half)-first+2
 }else if(!system&&t<d.capture-25000)count=path.floor(d.capture)+1
 line.geometry.setDrawRange(first,count)
 const date=new Date(Date.parse(d.epoch)+t*1000)
 const km=tr(' км',' km')
 const number=n=>Math.round(n).toLocaleString(en?'en-US':'ru-RU')
 $('#tele').textContent=(nearMoon?tr('Над Луной','Lunar alt.'):tr('Над Землёй','Earth alt.'))+' ≈ '+(alt<1?number(alt*1000)+tr(' м',' m'):number(alt)+km)
 const unit=tr(' км/с',' km/s')
 $('#hud .modelInfo').textContent=solar?tr('Орбита Земли вокруг Солнца','Earth orbit around the Sun'):tr('Скорость ≈ ','Speed ≈ ')+velocity.toFixed(2).replace('.',tr(',','.'))+unit+(mobile?'':tr(' · модель увеличена',' · model enlarged'))
 $('#hud>small').firstChild.textContent=solar?tr('Гелиоцентрическая система','Heliocentric frame'):moonDetail?tr('Траектория относительно Луны','Moon-centred trajectory'):tr('Траектория относительно Земли','Earth-centred trajectory')
 for(const button of $('#views').children)button.setAttribute('aria-pressed',String(+button.dataset.view===lunarMode))
 const arrow=Math.atan2(-light.y,light.x)
 const scaleText='<span>'+date.toISOString().slice(0,16).replace('T',' ')+' UTC</span><span class="sunDir"><b style="transform:rotate('+arrow.toFixed(3)+'rad)">➝</b> ☀ '+number(s.length()*RE)+km+'</span>'
 if($('#scaleView').dataset.value!==scaleText){$('#scaleView').dataset.value=scaleText;$('#scaleView').innerHTML=scaleText}
 skyLabel('earthTag',origin,radius,solar?tr('Земля и Луна','Earth & Moon'):radius<65?tr('Земля','Earth'):'')
 $('#destination').classList.toggle('distantMoon',radius*RM<4)
 skyLabel('destination',moon.position,radius*RM,solar||radius*RM>span*.55?'':tr('Луна','Moon'),-1)
 const meet=at(luna.at(d.capture))
 skyLabel('meetingTag',meet,3,!solar&&wide>.88&&t<d.capture-18000&&meet.distanceTo(moon.position)>64?tr('Встреча','Encounter'):'')
 skyLabel('solarTag',star.position,star.geometry.parameters.radius*radius,solar?tr('Солнце','Sun'):'')
 const tag=$('#probeTag')
 tag.hidden=shot.deploy>.1||tracking>.1||solar||usePad()||focus>.2||!system&&(ship.visible||small>5||cursor<1.85)
 tag.style.left=pos.x+'px';tag.style.top=h-pos.y+'px'
}

// Mission notes share their geometry with the live scene. Show the outbound
// leg to the Moon's position at encounter, not its position at launch.
function lunarNotes(){
 const d=itinerary,m=d.luna.at(d.capture).applyQuaternion(d.overview)
 const scale=346/m.x
 const map=v=>{const p=v.clone().applyQuaternion(d.overview);return [44+p.x*scale,86-p.y*scale]}
 const points=[]
 for(let i=0;i<=d.path.floor(d.capture);i++){
 const p=map(d.path.points[i])
 if(!points.length||Math.hypot(p[0]-points.at(-1)[0],p[1]-points.at(-1)[1])>1)points.push(p)
 }
 const lo=Math.min(0,...points.map(p=>p[1]-12)),hi=Math.max(138,...points.map(p=>p[1]+12))
 const path=points.map(p=>p.map(x=>x.toFixed(2)).join(',')).join(' ')
 const url=index===31?'https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_15i_Timeline.htm':index===10?'https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_11i_Timeline.htm':index===11?'https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_13h_Timeline.htm':index===26?'https://www.isro.gov.in/Chandrayaan3.html':'https://www.nasa.gov/wp-content/uploads/2018/09/beyond-earth-tagged.pdf'
 return `<svg class="route" viewBox="0 ${lo} 440 ${hi-lo}"><polyline points="${path}" fill="none" stroke="#ff9056" stroke-width="1.5"/><circle cx="44" cy="86" r="${scale}" fill="#b5c5d5" stroke="none"/><circle cx="390" cy="86" r="${RM*scale}" fill="white"/><text x="44" y="115" text-anchor="middle">${tr('Земля','Earth')}</text><text x="390" y="115" text-anchor="middle">${tr('Луна','Moon')}</text></svg><small>${tr('Проекция перелёта до встречи с Луной. Между центрами тел в этот момент','Outbound trajectory projected at lunar encounter. Centre-to-centre distance')} ${Math.round(m.length()*RE).toLocaleString(en?'en-US':'ru-RU')}${tr(' км',' km')}.</small>
 <p>${tr('Земля, Луна и Солнце показаны по эфемеридам JPL DE421. Перелёт рассчитан с учётом притяжения трёх тел. Выведение, манёвры и движение вблизи поверхности реконструированы приближённо. В режиме «Сюжет» время ускоряется между событиями.','Earth, Moon and Sun positions use JPL DE421. The transfer includes the gravity of all three bodies. Launch, manoeuvres and surface operations are approximate reconstructions. Story mode compresses time between events.')}</p><a href="${url}" target="_blank" rel="noopener">${tr('Данные миссии','Mission data')} · ${index===26?'ISRO':'NASA'}</a>`
}
