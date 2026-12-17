// Timeline dates are UTC. Horizons vectors are sampled in TDB, a negligible
// difference at this resolution. Keep physical coordinates separate from display.
const AU=149597870.7
const voyagerDates=[
 ['1977-09-05T12:56Z','1978-03-22','1979-03-05','1980-11-12','2012-08-25','2026-12-17'],
 ['1977-08-20T14:29Z','1978-04-04','1979-07-09','1981-08-25','1986-01-24','1989-08-25','2018-11-05','2026-12-17']
].map((row,n)=>row.map((d,k)=>k>=2&&k<row.length-2?encounters[n][k+3].closest:Date.parse(d)/86400000))
const solarNames=()=>tr('Солнце Меркурий Венера Земля Марс Юпитер Сатурн Уран Нептун','Sun Mercury Venus Earth Mars Jupiter Saturn Uranus Neptune').split(' ')
const voyagerActive=()=>[14,15].includes(index)&&cursor>=5
function voyagerPlan(add,n){
 const dates=voyagerDates[n-1]
 const names=[['Солнечная система','Solar system'],['Пояс астероидов','Asteroid belt'],['Юпитер','Jupiter'],['Сатурн','Saturn'],['Уран','Uranus'],['Нептун','Neptune']].slice(0,dates.length-2)
 names.push(['Гелиопауза','Heliopause'],['Межзвёздное пространство','Interstellar space'])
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
function createVoyager(gl,n){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,800)
 const dates=voyagerDates[n-1],names=solarNames()
 const tag=document.createElement('canvas')
 tag.style.cssText='position:absolute;pointer-events:none;z-index:1'
 gl.domElement.after(tag)
 const g=tag.getContext('2d')
 const files=['sun','mercury','../2k_venus_atmosphere','../earth','mars','jupiter','saturn','uranus','neptune']
 const radii=[695700,2440,6052,6371,3390,69911,58232,25362,24622].map(km=>km/AU)
 const sphere=new T.SphereGeometry(1,80,48)
 const bodies=files.map((file,j)=>{
  const map=loader.load('assets/solar/'+file+'.jpg')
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
 const probe=new T.Object3D()
 const locale=en?'en-GB':'ru-RU'
 const format=new Intl.NumberFormat(locale,{maximumFractionDigits:2})
 const distance=au=>{
  const km=au*AU
  return km>=1e9?format.format(km/1e9)+tr(' млрд км',' bn km'):km>=1e6?format.format(km/1e6)+tr(' млн км',' M km'):format.format(Math.round(km))+tr(' км',' km')
 }
 function draw(date,step,box,azimuth,elevation,zoom,inspect){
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
  const scale=span/(2*reach)*zoom*(1+inspect)
  const centerX=x+width/2,centerY=y+height/2
  cam.left=-centerX/scale;cam.right=(W-centerX)/scale
  cam.top=centerY/scale;cam.bottom=(centerY-H)/scale
  const range=reach*8
  cam.near=range*.01;cam.far=range*2
  cam.position.setFromSphericalCoords(range,Math.max(.05,Math.min(3,.36+elevation+near*.45)),azimuth+.3).add(target)
  cam.lookAt(target);cam.updateProjectionMatrix();cam.updateMatrixWorld()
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
  showTracks(cruise,lo,1-blend,new V())
  for(const [key,pair] of Object.entries(local)){
   showTracks(pair,Math.floor(localTime)+1,+key===id?blend:0,center)
  }
  gl.render(scene,cam)
  function project(p){
   const q=p.clone().project(cam)
   return [(1+q.x)*W/2,(1-q.y)*H/2]
  }
  const compact=width<480
  const [px,py]=project(probe.position)
  // A fixed-size pictogram leaves the measured position visible at every zoom.
  const pixels=6+inspect*9
  const forward=solarDisplay(voyagerPosition(n,date+.001).sub(voyagerPosition(n,date-.001)))
  if(blend>0){
   const relative=relativeSample(e.probe,localTime+.144).sub(relativeSample(e.probe,localTime-.144))
   forward.lerp(solarDisplay(relative),blend)
  }
  const [tx,ty]=project(probe.position.clone().add(forward))
  g.save();g.translate(px,py);g.rotate(Math.atan2(ty-py,tx-px));g.scale(pixels,pixels)
  g.fillStyle='#ff9456';g.strokeStyle='#261505';g.lineWidth=.2
  g.beginPath();g.moveTo(1.25,0);g.lineTo(-.95,-.85);g.lineTo(-.55,0);g.lineTo(-.95,.85);g.closePath();g.stroke();g.fill()
  g.restore()
  const occupied=[[px-9,py-9,px+9,py+9]]
  function label(text,a,b,color){
   const size=compact?11:13
   g.font='600 '+size+'px system-ui'
   const lines=text.split('\n'),l=Math.ceil(Math.max(...lines.map(s=>g.measureText(s).width)))+14,m=lines.length*(size+4)+6
   if(a<x||a>x+width||b<y||b>y+height)return
   const initialLeft=Math.max(x,Math.min(a-l/2,x+width-l))
   let top=Math.max(y,Math.min(b,y+height-m))
   for(let j=0;j<33;j++){
    const col=j%3,row=Math.floor(j/3)
    const left=Math.max(x,Math.min(initialLeft+(col===1?l:col===2?-l:0),x+width-l))
    const t=top+(row%2?-1:1)*Math.ceil(row/2)*22
    if(t<y||t+m>y+height||occupied.some(([a,b,c,d])=>left<c&&left+l>a&&t<d&&t+m>b))continue
    occupied.push([left,t,left+l,t+m])
    if(col||Math.abs(t-b)>12){
     g.strokeStyle='#94a4bc88';g.beginPath();g.moveTo(a,b);g.lineTo(left+l/2,t+m/2);g.stroke()
    }
    g.fillStyle='rgba(6,12,23,.85)';g.beginPath();g.roundRect(left,t,l,m,6);g.fill()
    g.fillStyle=color;lines.forEach((s,j)=>g.fillText(s,left+7,t+size+2+j*(size+4)))
    break
   }
  }
  if(inspect<.5){
   for(const j of [0,5,6,7,8,3,4,2,1]){
    const [a,b]=project(bodies[j].position)
    label(names[j],a,b+bodies[j].scale.x*scale+4,'#e1edff')
   }
   for(const moon of moons)if(moon.mesh.visible){
    const [a,b]=project(moon.mesh.position)
    label(moon.name,a,b+5,'#e2cbab')
   }
   if(reach>2.6&&reach<15&&near<.2)label(tr('Пояс астероидов','Asteroid belt'),...project(new V(0,0,-2.7)),'#d7c6a9')
  }
  return distance(pos.distanceTo(earth))
 }
 return {draw,tag,dispose(){
  tag.remove()
  scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})
  belt.dispose()
 }}
}
let solarView
function hideVoyager(){
 if(!solarView)return
 solarView.dispose();solarView=null
}
function showVoyager(t){
 const n=index===15?1:2
 if(!solarView){
  solarView=createVoyager(renderer,n)
  for(const id of ['stageView','sequence','callout','destination'])$('#'+id).hidden=true
  $('#marker').style.opacity=0
  localCaption.hidden=true
 }
 const box=mobile?{x:6,y:65,width:w-12,height:h-384}:{x:w*.41,y:68,width:w*.56,height:h-210}
 const date=voyagerDates[n-1][0]+t/day
 const distance=solarView.draw(date,cursor-5,box,yaw,pitch,viewZoom,focusMix)
 $('#tele').textContent=tr('От Земли ≈ ','Earth ≈ ')+distance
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
  const u=k===0||k>=2&&k<dates.length-2
  const v=k+1>=2&&k+1<dates.length-2
  const a=u?.42:0,b=v?.58:1
  const date=f<a?dates[k]+20*(f/a)**4:f>b?end-20*((1-f)/(1-b))**4:
   T.MathUtils.lerp(dates[k]+(u?20:0),end-(v?20:0),smooth((f-a)/(b-a)))
  view.draw(date,k+f,{x:0,y:0,width,height},angle,0,1,0)
 },dispose(){view.dispose();gl.dispose()}}
}
