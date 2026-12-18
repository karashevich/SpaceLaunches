// Timeline dates are UTC. Horizons vectors are sampled in TDB, a negligible
// difference at this resolution. Keep physical coordinates separate from display.
const AU=149597870.7
const voyagerDates=[
 ['1977-09-05T12:56Z','1978-03-22','1979-03-05','1980-11-12','2012-08-25','2026-12-17'],
 ['1977-08-20T14:29Z','1978-04-04','1979-07-09','1981-08-25','1986-01-24','1989-08-25','2018-11-05','2026-12-17']
].map((row,n)=>row.map((d,k)=>k>=2&&k<row.length-2?encounters[n][k+3].closest:Date.parse(d)/86400000))
// The main Kuiper belt occupies roughly 30–50 AU. This is a radial
// milestone, not an assertion that either probe stayed in the disk.
voyagerDates.forEach((dates,i)=>{
 let low=dates.at(-3),high=dates.at(-2)
 for(let j=0;j<32;j++){
  const middle=(low+high)/2
  if(solarPosition(9+i,middle).length()<50)low=middle
  else high=middle
 }
 dates.splice(-2,0,high)
})
const solarNames=()=>tr('Солнце Меркурий Венера Земля Марс Юпитер Сатурн Уран Нептун','Sun Mercury Venus Earth Mars Jupiter Saturn Uranus Neptune').split(' ')
const voyagerActive=()=>[14,15].includes(index)&&cursor>=5
function voyagerPlan(add,n){
 const dates=voyagerDates[n-1]
 const names=[['Солнечная система','Solar system'],['Пояс астероидов','Asteroid belt'],['Юпитер','Jupiter'],['Сатурн','Saturn'],['Уран','Uranus'],['Нептун','Neptune']].slice(0,dates.length-3)
 names.push(['Пояс Койпера · 50 а.е.','Kuiper belt · 50 AU'],['Гелиопауза','Heliopause'],['Межзвёздное пространство','Interstellar space'])
 dates.forEach((date,i)=>add(i?Math.round((date-dates[0])*day):7200,...names[i],new Date(date*86400000).toISOString().slice(0,10)))
}
function solarPosition(id,date){
 const rows=solarVectors[id-1],epoch=Date.UTC(1977,7,21)/86400000+(id===9?16:0)
 const step=id>=5&&id<=8?60:10
 const u=Math.max(0,Math.min(rows.length-1,(date-epoch)/step))
 const k=Math.floor(u),f=u-k
 const point=j=>new V(...rows[Math.max(0,Math.min(rows.length-1,j))])
 const p=point(k),q=point(k+1)
 // Cubic interpolation keeps the inner planets moving smoothly between samples.
 const v=q.clone().sub(point(k-1)).multiplyScalar(k?.5:1)
 const z=point(k+2).sub(p).multiplyScalar(k+2<rows.length?.5:1)
 return p.lerp(q,smooth(f)).addScaledVector(v,f*(1-f)**2).addScaledVector(z,-f*f*(1-f))
}
function relativeSample(rows,u){
 const t=Math.max(0,Math.min(rows.length-1,u)),k=Math.floor(t)
 return new V(...rows[k]).lerp(new V(...rows[k+1]||rows[k]),t-k).divideScalar(AU)
}
function voyagerPosition(n,date){
 const coarse=solarPosition(n+8,date)
 for(const [id,e] of Object.entries(encounters[n-1])){
  const u=(date-e.start)*144
  if(u>e.probe.length-1||u<0&&id!=='3')continue
  if(u<0&&id==='3'){
   const earth=solarPosition(3,date),launch=voyagerDates[n-1][0]
   return earth.addScaledVector(relativeSample(e.probe,0),clamp((date-launch)/(e.start-launch)))
  }
  const exact=solarPosition(+id,date).add(relativeSample(e.probe,u))
  // Blend into the cruise ephemeris only at the edges of the local tables.
  return coarse.lerp(exact,smooth(Math.min(id==='3'?144:u,e.probe.length-1-u)/144))
 }
 return coarse
}
function solarDisplay(p){return new V(p.x,p.z,-p.y)}
const moonInfo={
 501:['Ио','Io',1822,0xfac25c],502:['Европа','Europa',1561,0xf9e2bc],
 503:['Ганимед','Ganymede',2634,0xb7a893],504:['Каллисто','Callisto',2410,0x92867c],
 606:['Титан','Titan',2575,0xf4af44],703:['Титания','Titania',789,0xe2d6d5],801:['Тритон','Triton',1353,0xe6ccbc]
}
// Keep the dish on the Earth vector while the viewer orbits the probe.
// The scale is illustrative, in CSS pixels per metre of hardware.
function poseCruiseProbe(probe,earth,scale,span,inspect,reverse){
 probe.visible=reverse<1
 if(!probe.visible)return
 const direction=earth.clone().sub(probe.position)
 probe.quaternion.setFromUnitVectors(up,direction.normalize())
 probe.scale.setScalar(Math.min(9,span/52)*(1+inspect*.7)*(1-reverse)/scale)
}
function createVoyager(gl,n){
 const scene=new T.Scene(),wide=new T.OrthographicCamera(),eye=new T.PerspectiveCamera()
 let cam=wide
 const dates=voyagerDates[n-1],names=solarNames()
 const tag=document.createElement('canvas')
 tag.style.cssText='position:absolute;pointer-events:none;z-index:1'
 gl.domElement.after(tag)
 const g=tag.getContext('2d')
 const files=['sun','mercury','../2k_venus_atmosphere','../earth','mars','jupiter','saturn','uranus','neptune']
 const radii=[695700,2440,6052,6371,3390,69911,58232,25362,24622].map(km=>km/AU)
 const sphere=new T.SphereGeometry(1,80,48)
 const bodies=files.map((file,j)=>{
  const map=loader.load(j===3?'assets/8k_earth_daymap.jpg':'assets/solar/'+file+'.jpg')
  map.colorSpace=T.SRGBColorSpace
  const mesh=new T.Mesh(sphere,j?new T.MeshPhongMaterial({map,shininess:3}):new T.MeshBasicMaterial({map}))
  mesh.scale.setScalar(radii[j])
  mesh.rotation.z=[0,0,.05,.41,.44,.05,.47,1.71,.49][j]
  scene.add(mesh);return mesh
 })
 for(let j=0;j<65;j++){
  const r=1.24+j*.015
  const ring=new T.Mesh(new T.RingGeometry(r,r+.014,144),new T.MeshBasicMaterial({color:0xe6d4ad,side:T.DoubleSide,transparent:true,opacity:j>46&&j<50?.07:.32+.44*Math.sin(j*3.4)**2}))
  ring.rotation.x=Math.PI/2;bodies[6].add(ring)
 }
 scene.add(new T.AmbientLight(0xffffff,.64),new T.PointLight(0xfff6e5,1.55,0,0))
 const fill=new T.DirectionalLight(0xdce9ff,.6)
 fill.position.set(3,5,8);scene.add(fill)
 function line(points,color,opacity){
  const o=new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false}))
  scene.add(o);return o
 }
 for(const a of [.39,.72,1,1.52,5.2,9.58,19.2,30.1]){
  line(Array.from({length:257},(_,j)=>solarDisplay(new V(a*Math.cos(j*TAU/256),a*Math.sin(j*TAU/256),0))),0x9cc3eb,.25)
 }
 const belt=new T.InstancedMesh(new T.DodecahedronGeometry(1),new T.MeshPhongMaterial({color:0xd3c2a8}),2400)
 const rock=new T.Object3D()
 let seed=1977
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let j=0;j<belt.count;j++){
  const a=random()*TAU,r=2.15+1.1*random()
  rock.position.copy(solarDisplay(new V(r*Math.cos(a),r*Math.sin(a),.24*(random()-.5))))
  rock.scale.set(.55+random(),.6,1).multiplyScalar(.004+.016*random()**3)
  rock.rotation.set(a,a*4,a*9);rock.updateMatrix();belt.setMatrixAt(j,rock.matrix)
 }
 scene.add(belt)
 const ice=[]
 for(let j=0;j<5200;j++){
  const r=30+20*random(),a=random()*TAU
  ice.push(r*Math.cos(a),r*(random()+random()-1)*.19,r*Math.sin(a))
 }
 const dust=new T.BufferGeometry()
 dust.setAttribute('position',new T.Float32BufferAttribute(ice,3))
 const kuiper=new T.Points(dust,new T.PointsMaterial({color:0x9ecfff,size:1.35,sizeAttenuation:false,transparent:true,depthWrite:false}))
 scene.add(kuiper)
 const moons=Object.entries(moonInfo).map(([id,[ru,enName,r,color]])=>{
  const mesh=new T.Mesh(sphere,new T.MeshPhongMaterial({color}))
  scene.add(mesh)
  return {id,mesh,name:tr(ru,enName),radius:r/AU}
 })
 const times=[]
 for(let d=dates[0];d<dates.at(-1);d+=2)times.push(d)
 for(const e of Object.values(encounters[n-1])){
  e.probe.forEach((_,j)=>times.push(e.start+j/144))
 }
 times.push(dates.at(-1));times.sort((a,b)=>a-b)
 const path=times.map(d=>solarDisplay(voyagerPosition(n,d)))
 function tracks(points){
  return [line(points,0xff884e,1),line(points,0xffdbab,.55)]
 }
 const cruise=tracks(path)
 const local={}
 for(const [id,e] of Object.entries(encounters[n-1])){
  local[id]=tracks(e.probe.map(p=>solarDisplay(new V(...p).divideScalar(AU))))
 }
 const probe=new T.Group()
 scene.add(probe)
 const finishes=new Map()
 let disposed=false
 loadVoyagerHardware().then(parts=>{
  if(disposed)return
  const model=voyagerHardware(parts)
  // Give the small, backlit surfaces a little fill without changing the
  // shared materials used by the deployment inspector.
  model.root.traverse(piece=>{
   if(!piece.isMesh)return
   const source=piece.material
   if(!finishes.has(source)){
    const finish=source.clone()
    finish.emissive.copy(source.color)
    finish.emissiveMap=source.map
    finish.emissiveIntensity=.46
    finishes.set(source,finish)
   }
   piece.material=finishes.get(source)
  })
  model.pose(80)
  probe.add(model.root)
 }).catch(console.warn)
 const locale=en?'en-GB':'ru-RU'
 const format=new Intl.NumberFormat(locale,{maximumFractionDigits:2})
 const distance=au=>{
  const km=au*AU
  return km>=1e9?format.format(km/1e9)+tr(' млрд км',' bn km'):km>=1e6?format.format(km/1e6)+tr(' млн км',' M km'):format.format(Math.round(km))+tr(' км',' km')
 }
 function draw(date,step,box,azimuth,elevation,zoom,inspect,rail=0){
  const canvas=gl.domElement,W=canvas.clientWidth,H=canvas.clientHeight
  const {x,y,width,height}=box,span=Math.min(width,height)
  const dpr=gl.getPixelRatio()
  if(tag.width!==canvas.width||tag.height!==canvas.height){
   tag.width=canvas.width;tag.height=canvas.height
   tag.style.width=W+'px';tag.style.height=H+'px'
  }
  tag.style.left=canvas.offsetLeft+'px';tag.style.top=canvas.offsetTop+'px'
  g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H)
  const pos=voyagerPosition(n,date),earth=solarPosition(3,date)
  probe.position.copy(solarDisplay(pos))
  const encounter=Math.round(step),id=encounter===0?3:encounter+3
  const e=encounters[n-1][id]
  const dt=e?date-e.closest:Infinity
  const localTime=e?(date-e.start)*144:0
  const gap=Math.abs(step-encounter)
  const near=e?smooth((.42-gap)/.31):0
  const center=e?solarDisplay(solarPosition(id,date)):new V()
  const separation=probe.position.distanceTo(center)
  // Linear AU coordinates throughout. Pull back before moving the focus to the Sun.
  const overview=Math.max(1.75,pos.length()*1.23)
  const detail=e?Math.max(radii[id]*2.8,separation*1.25,id===5?.004:0):overview
  const reach=e?detail*(overview/detail)**(1-near):overview
  const target=center.clone().multiplyScalar(near>0?1-(reach-detail)/(overview-detail||1):0).lerp(probe.position,inspect)
  // At high magnification follow Io instead of leaving all four moons off screen.
  const ioFocus=id===5?smooth((zoom-1.6)/1.8)*smooth((2-Math.abs(dt))/1.5)*(1-inspect):0
  if(ioFocus)target.lerp(center.clone().add(solarDisplay(relativeSample(e.moons[501],localTime/6))),ioFocus)
  const reverse=smooth((step-dates.length+1.65)/.65)
  const centerX=x+width/2,centerY=y+height/2
  const toEarth=solarDisplay(earth)
  const offset=probe.position.clone().sub(toEarth)
  const distanceToEarth=offset.length()
  // Move along the probe–Earth line. Equal slider increments change distance
  // by a constant ratio so the last few thousand km remain navigable.
  const remaining=distanceToEarth*(.000172/distanceToEarth)**rail
  const halfField=T.MathUtils.lerp(reach/(zoom*(1+inspect+ioFocus*3)),remaining*.41,reverse)
  const scale=span/(2*halfField)
  const range=reach*8
  const origin=new V().setFromSphericalCoords(range,Math.max(.05,Math.min(3,.36+elevation+near*.45)),azimuth+.3).add(target)
  cam=reverse?eye:wide
  if(reverse){
   const destination=toEarth.clone().addScaledVector(offset,remaining/distanceToEarth)
   target.multiplyScalar(1-reverse).lerp(toEarth,reverse*smooth(rail*4))
   cam.position.copy(origin).lerp(destination,reverse)
   const depth=cam.position.distanceTo(target)
   cam.near=depth*.001;cam.far=depth*4+100
   cam.fov=T.MathUtils.radToDeg(2*Math.atan(halfField/depth))
   cam.setViewOffset(span,span,span/2-centerX,span/2-centerY,W,H)
  }else{
   cam.left=-centerX/scale;cam.right=(W-centerX)/scale
   cam.top=centerY/scale;cam.bottom=(centerY-H)/scale
   cam.near=range*.01;cam.far=range*2
   cam.position.copy(origin)
  }
  cam.lookAt(target);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  kuiper.material.opacity=.54*smooth((reach-18)/20)*(1-smooth(rail*4))
  kuiper.visible=kuiper.material.opacity>.001
  for(let j=0;j<=8;j++){
   if(j)bodies[j].position.copy(solarDisplay(solarPosition(j,date)))
   bodies[j].rotation.y=(date%360)*Math.PI/180+j
   bodies[j].scale.setScalar(Math.max(radii[j],(j?1.7:4)/scale))
  }
  belt.visible=reach>.35&&reach<40
  belt.rotation.y=-date*TAU/1630
  const blend=e?smooth((3-Math.abs(dt))/1.5):0
  for(const moon of moons){
   const rows=e?.moons[moon.id]
   moon.mesh.visible=!!rows&&blend>0
   if(!moon.mesh.visible)continue
   moon.mesh.position.copy(center).add(solarDisplay(relativeSample(rows,localTime/6)))
   moon.mesh.scale.setScalar(Math.max(moon.radius,2.25/scale))
  }
  let lo=0,hi=times.length
  while(lo<hi){
   const mid=(lo+hi)>>1
   if(times[mid]<=date)lo=mid+1
   else hi=mid
  }
  function showTracks(pair,count,opacity,origin){
   pair.forEach((track,j)=>{
    track.visible=opacity>0
    if(!track.visible)return
    track.position.copy(origin)
    track.material.opacity=opacity*(j?.53:1)
    track.geometry.setDrawRange(j?Math.max(0,count-1):0,j?Infinity:count)
   })
  }
  showTracks(cruise,lo,(1-blend)*(1-reverse),new V())
  for(const [key,pair] of Object.entries(local)){
   showTracks(pair,Math.floor(localTime)+1,+key===id?blend:0,center)
  }
  poseCruiseProbe(probe,earth,scale,span,inspect,reverse)
  gl.render(scene,cam)
  function project(p){
   const q=p.clone().project(cam)
   return [(1+q.x)*W/2,(1-q.y)*H/2]
  }
  const compact=width<480
  function label(text,a,b,alpha=1,symbol=false){
   if(alpha<=0||a<x||a>x+width||b<y+10||b>y+height-10)return
   g.save();g.globalAlpha=alpha
   g.font=symbol?'16px system-ui':'600 '+(compact?11:13)+'px system-ui'
   g.textAlign='center';g.textBaseline='middle'
   g.lineWidth=3;g.strokeStyle='#060b17';g.strokeText(text,a,b)
   g.fillStyle=symbol?'#c3d5ec':'#edf5ff';g.fillText(text,a,b);g.restore()
  }
  const glyphs=['☉','☿','♀','⊕','♂','♃','♄','♅','♆']
  for(let j=0;j<=8;j++){
   const body=bodies[j],q=body.position.clone().project(cam)
   if(Math.abs(q.z)>1)continue
   const [a,b]=project(body.position)
   const radius=reverse?radii[j]*span/(2*Math.tan(cam.fov*Math.PI/360)*body.position.distanceTo(cam.position)):radii[j]*scale
   const full=smooth((radius-7)/7)
   const visible=smooth((body.position.length()*scale-26)/25)*(1-smooth(rail*3))
   label(glyphs[j],a,b+15,(1-full)*visible*.85,true)
   label(names[j],a,b+radius+14,full)
  }
  for(const moon of moons)if(moon.mesh.visible){
   const [a,b]=project(moon.mesh.position),radius=moon.radius*scale
   label(moon.name,a,b+radius+12,smooth((radius-2)/3)*blend)
  }
  const cue=smooth((pos.length()-28)/7)*(1-smooth((pos.length()-51)/9))
  label(tr('Пояс Койпера · 30–50 а.е.','Kuiper belt · 30–50 AU'),centerX,y+18,cue)
  label(tr('Пояс астероидов','Asteroid belt'),centerX,y+18,smooth((pos.length()-2)/.4)*(1-smooth((pos.length()-3)/.45))*(1-near))
  return distance(pos.distanceTo(earth))
 }
 return {draw,tag,dispose(){
  disposed=true
  // The hardware cache shares meshes and textures with the inspection view.
  scene.remove(probe)
  for(const finish of finishes.values())finish.dispose()
  tag.remove()
  scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})
  belt.dispose()
 }}
}
let solarView,earthRail,railPosition=0
function resetEarthRail(){
 railPosition=0
 if(earthRail)earthRail.value=0
}
function railZoom(factor){
 if(!earthRail||earthRail.parentNode.hidden)return false
 earthRail.value=clamp(+earthRail.value+Math.log(factor)*.28)
 return true
}
function buildEarthRail(){
 const bar=document.createElement('div')
 bar.id='earthRail'
 bar.hidden=true
 bar.innerHTML='<button>Voyager</button><input type="range" min="0" max="1" step=".001" value="0"><button>'+tr('Земля','Earth')+'</button>'
 $('main').append(bar)
 earthRail=bar.querySelector('input')
 earthRail.setAttribute('aria-label',tr('От аппарата к Земле','From Voyager to Earth'))
 bar.firstChild.onclick=()=>earthRail.value=0
 bar.lastChild.onclick=()=>earthRail.value=1
 bar.onwheel=event=>{event.preventDefault();railZoom(Math.exp(-event.deltaY*.001))}
}
function hideVoyager(){
 if(!solarView)return
 resetEarthRail();earthRail.parentNode.remove();earthRail=null
 solarView.dispose();solarView=null
}
function showVoyager(t,dt){
 const n=index===15?1:2
 if(!solarView){
  solarView=createVoyager(renderer,n)
  buildEarthRail()
  for(const id of ['stageView','sequence','callout','destination'])$('#'+id).hidden=true
  $('#marker').style.opacity=0
  localCaption.hidden=true
 }
 const box=mobile?{x:6,y:65,width:w-12,height:h-384}:{x:w*.41,y:68,width:w*.56,height:h-210}
 const date=voyagerDates[n-1][0]+t/day
 const bar=earthRail.parentNode
 bar.hidden=cursor<events.length-1
 if(bar.hidden)resetEarthRail()
 else{
  bar.style.left=box.x+box.width/2+'px'
  bar.style.top=box.y+'px'
  railPosition=T.MathUtils.lerp(railPosition,+earthRail.value,1-Math.exp(-dt*5))
 }
 const distance=solarView.draw(date,cursor-5,box,yaw,pitch,viewZoom,focusMix,railPosition)
 $('#tele').textContent=tr('От Земли ≈ ','Earth ≈ ')+distance
 if(!bar.hidden){
  $('#hud>small').firstChild.textContent=tr('Вид с аппарата · ползунок приближает Землю','Probe view · slide to approach Earth')
  $('#focus').textContent=+earthRail.value>.5?tr('К аппарату','To Voyager'):tr('К Земле','To Earth')
 }
 $('#clock').textContent=new Date(date*86400000).toLocaleDateString(en?'en-GB':'ru-RU',{timeZone:'UTC'})
 $('#hud>small').firstChild.textContent=tr('Линейный масштаб · малые тела отмечены точками','Linear scale · small bodies marked by dots')
}
function voyagerDialog(canvas,n){
 const gl=new T.WebGLRenderer({canvas,antialias:true})
 gl.setPixelRatio(Math.min(2,devicePixelRatio));gl.setClearColor(0x040914)
 const view=createVoyager(gl,n),dates=voyagerDates[n-1]
 let angle=0,drag=null
 canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(drag!==null){angle+=(e.clientX-drag)*.009;drag=e.clientX}}
 canvas.onlostpointercapture=()=>drag=null
 return {draw(t){
  const width=canvas.clientWidth,height=canvas.clientHeight
  gl.setSize(width,height,false)
  const k=Math.min(dates.length-1,Math.floor(t)),f=smooth((t-k-.2)/.8)
  const end=dates[k+1]||dates[k]
  const u=k===0||k>=2&&k<dates.length-3
  const v=k+1>=2&&k+1<dates.length-3
  const a=u?.42:0,b=v?.58:1
  const date=f<a?dates[k]+20*(f/a)**4:f>b?end-20*((1-f)/(1-b))**4:
   T.MathUtils.lerp(dates[k]+(u?20:0),end-(v?20:0),smooth((f-a)/(b-a)))
  view.draw(date,k+f,{x:0,y:0,width,height},angle,0,1,0)
 },dispose(){view.dispose();gl.dispose()}}
}
