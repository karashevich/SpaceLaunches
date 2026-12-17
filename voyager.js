// Timeline dates are UTC. Horizons vectors are sampled in TDB, a negligible
// difference at this resolution. Keep physical coordinates separate from display.
const voyagerDates=[
 ['1977-09-05T12:56Z','1978-03-22','1979-03-05','1980-11-12','2012-08-25','2026-12-17'],
 ['1977-08-20T14:29Z','1978-04-04','1979-07-09','1981-08-25','1986-01-24','1989-08-25','2018-11-05','2026-12-17']
].map(row=>row.map(d=>Date.parse(d)/86400000))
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
function voyagerPosition(n,date){
 const epoch=voyagerDates[n-1][0],first=Math.ceil(epoch)
 if(date<first)return solarPosition(3,epoch).lerp(solarPosition(n+8,first),clamp((date-epoch)/(first-epoch)))
 return solarPosition(n+8,date)
}
function solarDisplay(p){
 const r=p.length()
 return new V(p.x,p.z,-p.y).setLength(12*Math.log1p(2*r))
}
function voyagerModel(){
 const group=new T.Group()
 const metal=new T.MeshPhongMaterial({color:0xe9e5df,side:T.DoubleSide})
 const gold=new T.MeshPhongMaterial({color:0xce9141})
 function part(geometry,material,x,y,z){
  const mesh=new T.Mesh(geometry,material)
  mesh.position.set(x,y,z);group.add(mesh);return mesh
 }
 const dish=new T.LatheGeometry(Array.from({length:24},(_,j)=>new T.Vector2(j/23,.35*(j/23)**2)),56)
 part(dish,metal,0,0,0).rotation.x=Math.PI/2
 part(new T.CylinderGeometry(.56,.56,.47,10),gold,0,0,-.24).rotation.x=Math.PI/2
 function pole(a,b,r,mat=metal){
  const end=new V(...b),start=new V(...a),dir=end.clone().sub(start)
  const o=part(new T.CylinderGeometry(r,r,dir.length(),8),mat,...start.lerp(end,.5).toArray())
  o.quaternion.setFromUnitVectors(new V(0,1,0),dir.normalize())
 }
 for(let j=0;j<3;j++)pole([.89*Math.cos(j*TAU/3),.89*Math.sin(j*TAU/3),.28],[0,0,.91],.026)
 pole([0,0,.83],[0,0,1],.12,gold)
 pole([0,0,-.32],[2.3,-.48,-.32],.055)
 pole([0,0,-.32],[-2.8,.85,-.37],.025)
 pole([0,0,-.32],[-1.4,-.78,-.32],.05)
 pole([-1.4,-.78,-.32],[-2.1,-1.17,-.32],.17,gold)
 part(new T.BoxGeometry(.4,.36,.38),gold,2.25,-.48,-.32)
 return group
}

function createVoyager(gl,n){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,800)
 const dates=voyagerDates[n-1],names=solarNames()
 const tag=document.createElement('canvas')
 tag.style.cssText='position:absolute;pointer-events:none;z-index:1'
 gl.domElement.after(tag)
 const g=tag.getContext('2d')
 const files=['sun','mercury','../2k_venus_atmosphere','../earth','mars','jupiter','saturn','uranus','neptune']
 const radii=[2.6,.62,.86,.92,.72,2.45,2,1.56,1.53]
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
 const belt=new T.InstancedMesh(new T.DodecahedronGeometry(1),new T.MeshPhongMaterial({color:0xb5a798}),2400)
 const rock=new T.Object3D()
 let seed=1977
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let j=0;j<belt.count;j++){
  const a=random()*TAU,r=2.15+1.1*random()
  rock.position.copy(solarDisplay(new V(r*Math.cos(a),r*Math.sin(a),.24*(random()-.5))))
  rock.scale.set(.55+random(),.6,1).multiplyScalar(.038+.125*random()**3)
  rock.rotation.set(a,a*4,a*9);rock.updateMatrix();belt.setMatrixAt(j,rock.matrix)
 }
 scene.add(belt)
 const route=[]
 for(let d=dates[0];d<dates.at(-1);d+=10)route.push(solarDisplay(voyagerPosition(n,d)))
 route.push(solarDisplay(voyagerPosition(n,dates.at(-1))))
 const flown=line(route,0xff8151,1),ahead=line(route,0xfed4ac,.42)
 const probe=voyagerModel();scene.add(probe)
 probe.traverse(o=>{if(o.isMesh){o.renderOrder=10;o.material.depthTest=false}})
 const locale=en?'en-GB':'ru-RU'
 const format=new Intl.NumberFormat(locale,{maximumFractionDigits:2})
 const distance=au=>{
  const km=au*149597870.7
  return km>=1e9?format.format(km/1e9)+tr(' млрд км',' bn km'):km>=1e6?format.format(km/1e6)+tr(' млн км',' M km'):format.format(Math.round(km))+tr(' км',' km')
 }
 function draw(date,step,box,azimuth,elevation,zoom,inspect,spin=0,tilt=0){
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
  for(let j=1;j<=8;j++){
   bodies[j].position.copy(solarDisplay(solarPosition(j,date)))
   bodies[j].rotation.y=(date%360)*Math.PI/180+j
  }
  belt.rotation.y=-date*TAU/1630
  const encounter=Math.round(step),planet=bodies[encounter+3]
  const near=encounter>=2&&encounter<dates.length-2?smooth((.44-Math.abs(step-encounter))/.28):0
  const base=solarDisplay(pos)
  const far=smooth((pos.length()-30)/90)
  const reach=50+far*8
  const target=base.clone().multiplyScalar(.13+.12*far)
  if(near)target.lerp(planet.position,near)
  target.lerp(base,inspect)
  const scale=span/T.MathUtils.lerp(2.04*reach,16,near)*zoom
  const centerX=x+width/2,centerY=y+height*(.5+.09*near)
  cam.left=-centerX/scale;cam.right=(W-centerX)/scale
  cam.top=centerY/scale;cam.bottom=(centerY-H)/scale
  cam.position.setFromSphericalCoords(320,Math.max(.15,Math.min(3, .71+elevation+near*.24)),azimuth+.31+far*1.22).add(target)
  cam.lookAt(target);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  const right=new V().setFromMatrixColumn(cam.matrixWorld,0)
  const up=new V().setFromMatrixColumn(cam.matrixWorld,1)
  probe.position.copy(base)
  // Exaggerate clearance at encounters so the enlarged planet never hides the dish.
  if(near){
   const u=(step-encounter)*4
   probe.position.lerp(planet.position.clone().addScaledVector(right,6*u).addScaledVector(up,3.55-2*u*u),near)
  }
  cam.position.addScaledVector(probe.position.clone().sub(base),inspect)
  const pixels=T.MathUtils.lerp(Math.min(10,span*.025)+near*span*.022,span*.115,inspect)
  probe.scale.setScalar(pixels/scale)
  probe.quaternion.copy(cam.quaternion);probe.rotateY(.6+spin);probe.rotateX(-.38+tilt)
  const count=date>=dates.at(-1)?route.length:Math.floor((date-dates[0])/10)+1
  flown.geometry.setDrawRange(0,count);ahead.geometry.setDrawRange(count-1,route.length-count+1)
  flown.material.opacity=(1-near);ahead.material.opacity=.42*(1-near)
  gl.render(scene,cam)
  function project(p){
   const q=p.clone().project(cam)
   return [(1+q.x)*W/2,(1-q.y)*H/2]
  }
  const compact=width<480
  const [px,py]=project(probe.position)
  g.strokeStyle='#ffaf71';g.lineWidth=1.5
  g.beginPath();g.arc(px,py,pixels*1.55,0,TAU);g.stroke()
  const occupied=[[px-pixels*2,py-pixels*1.4,px+pixels*2,py+pixels*1.4]]
  function label(text,a,b,color,force=false){
   const size=compact?11:13
   g.font='600 '+size+'px system-ui'
   const lines=text.split('\n'),l=Math.ceil(Math.max(...lines.map(s=>g.measureText(s).width)))+14,m=lines.length*(size+4)+6
   if(!force&&(a<x||a>x+width||b<y||b>y+height))return
   const initialLeft=Math.max(x,Math.min(a-l/2,x+width-l))
   let top=Math.max(y,Math.min(b,y+height-m))
   for(let j=0;j<(force?12:33);j++){
    const col=force?0:j%3,row=force?j:Math.floor(j/3)
    const left=Math.max(x,Math.min(initialLeft+(col===1?l:col===2?-l:0),x+width-l))
    const t=top+(row%2?-1:1)*Math.ceil(row/2)*22
    if(t<y||t+m>y+height||(!force||j<10)&&occupied.some(([a,b,c,d])=>left<c&&left+l>a&&t<d&&t+m>b))continue
    occupied.push([left,t,left+l,t+m])
    if(!force&&(col||Math.abs(t-b)>12)){
     g.strokeStyle='#94a4bc88';g.beginPath();g.moveTo(a,b);g.lineTo(left+l/2,t+m/2);g.stroke()
    }
    g.fillStyle='rgba(6,12,23,.85)';g.beginPath();g.roundRect(left,t,l,m,6);g.fill()
    g.fillStyle=color;lines.forEach((s,j)=>g.fillText(s,left+7,t+size+2+j*(size+4)))
    break
   }
  }
  const fromEarth=distance(pos.distanceTo(earth)),fromSun=distance(pos.length())
  const caption=tr('Вояджер-','Voyager ')+n+'  ·  '+new Date(date*86400000).toLocaleDateString(locale,{timeZone:'UTC'})+'\n'+tr('От Земли ≈ ','Earth ≈ ')+fromEarth+'\n'+tr('От Солнца ≈ ','Sun ≈ ')+fromSun
  const above=py>centerY||near>.45
  const side=px<centerX?1:-1
  const offset=near>.45&&width>510?side*155:0
  label(caption,px+offset,py+(above?-(pixels*1.6+65):pixels*1.6+7),'#ffb090',true)
  if(inspect<.5){
   for(const j of [5,6,7,8,0,3,4,2,1]){
    if(near>.5&&j!==encounter+3)continue
    const [a,b]=project(bodies[j].position)
    label(names[j],a,b+radii[j]*scale+3,'#e1edff')
   }
   if(near<.2)label(tr('Пояс астероидов','Asteroid belt'),...project(new V(0,0,-22)),'#d7c6a9')
  }
  return fromEarth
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
 const distance=solarView.draw(date,cursor-5,box,yaw,pitch,viewZoom,focusMix,modelYaw,modelPitch)
 $('#tele').textContent=tr('От Земли ≈ ','Earth ≈ ')+distance
 $('#clock').textContent=new Date(date*86400000).toLocaleDateString(en?'en-GB':'ru-RU',{timeZone:'UTC'})
 $('#hud>small').firstChild.textContent=tr('Орбиты сжаты · размеры увеличены','Compressed orbits · enlarged bodies')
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
  view.draw(T.MathUtils.lerp(dates[k],dates[k+1]||dates[k],f),k+f,{x:0,y:0,width,height},angle,0,1,0)
 },dispose(){view.dispose();gl.dispose()}}
}
