// Adapted from NASA VTAD Voyager.glb. Geometry is partitioned at the hinges.
// Each block begins with four uint32s: assembly, material, vertex and index counts.
// Interleaved XYZ, normal and UV floats precede four-byte aligned uint16 triangles.
let voyagerAsset
function loadVoyagerHardware(){
 if(voyagerAsset)return voyagerAsset
 const folder='assets/voyager/'
 voyagerAsset=Promise.all([
  fetch(folder+'probe.bin').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}),
  ...[0,1,2].map(i=>loader.loadAsync(folder+i+'.png'))
 ]).then(([data,...maps])=>{
  for(const map of maps){
   map.flipY=false;map.colorSpace=T.SRGBColorSpace
   map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
  }
  const coating=(map,metalness,roughness,color=0xffffff)=>new T.MeshStandardMaterial({map,metalness,roughness,color,side:T.DoubleSide})
  const materials=[coating(maps[0],.22,.47),coating(null,.35,.36,0xf6c868),coating(maps[1],.13,.53),coating(maps[2],.2,.46)]
  const parts=[]
  for(let offset=0;offset<data.byteLength;){
   const [id,material,count,length]=new Uint32Array(data,offset,4)
   offset+=16
   const vertices=new T.InterleavedBuffer(new Float32Array(data,offset,count*8),8)
   offset+=count*32
   const geometry=new T.BufferGeometry()
   for(const [name,size,start] of [['position',3,0],['normal',3,3],['uv',2,6]]){
    geometry.setAttribute(name,new T.InterleavedBufferAttribute(vertices,size,start))
   }
   geometry.setIndex(new T.BufferAttribute(new Uint16Array(data,offset,length),1))
   offset+=(length+(length%2))*2
   parts.push({id,geometry,material:materials[material]})
  }
  return parts
 }).catch(error=>{voyagerAsset=null;throw error})
 return voyagerAsset
}
function voyagerHardware(parts){
 const root=new T.Group()
 const hinges=[[0,0,0],[0,-.88,-.84],[0,-1,.88],[0,-.96,1.26],[-.07,-1.09,1.08],[.07,-1.09,1.08]].map(p=>{
  const pivot=new T.Group()
  pivot.position.set(...p);root.add(pivot);return pivot
 })
 for(const {id,geometry,material} of parts){
  const piece=new T.Mesh(geometry,material)
  piece.position.copy(hinges[id].position).negate()
  hinges[id].add(piece)
 }
 // Align the deployable truss with its local Z axis before extending it.
 const truss=hinges[3],angle=Math.atan2(8.55,11.38)
 truss.rotation.x=-angle
 const sleeve=new T.Group()
 sleeve.rotation.x=angle
 sleeve.add(...truss.children.slice());truss.add(sleeve)
 function pose(age){
  hinges[2].rotation.x=1.48*(1-run(age,6,26))
  hinges[1].rotation.x=-1.52*(1-run(age,11,26))
  const extension=run(age,39,34)
  truss.scale.z=Math.max(.001,extension*13/14.24)
  truss.visible=extension>.003
  for(const id of [4,5]){
   const arm=hinges[id],from=new V(id===4?-3.8:3.8,-2.2,1.65).normalize()
   const open=run(age,27,13)
   arm.quaternion.setFromUnitVectors(from,new V(0,-1,0).lerp(from,open).normalize())
   arm.scale.setScalar(.52+(10/4.69-.52)*open)
  }
 }
 pose(0)
 return {root,pose}
}
function attachVoyager(){
 const mount=new T.Group()
 craft.add(mount)
 let model
 loadVoyagerHardware().then(parts=>{
  if(mount.parent!==craft)return
  model=voyagerHardware(parts)
  for(const child of craft.children)child.visible=child===mount
  mount.add(model.root)
  mount.rotation.y=1.23
  mount.scale.setScalar(.38)
 }).catch(console.warn)
 rig.drives.push((t,age)=>{
  if(!model)return
  model.pose(age)
  const extended=run(age,39,34)
  mount.scale.setScalar(.38-.18*extended)
  mount.position.set(-.55*extended,-.38*extended,-.2*extended)
 })
}
function voyagerPhase(age){
 if(age<6)return tr('Стартовая конфигурация','Launch configuration')
 if(age<11)return tr('Поворот штанги трёх РИТЭГ','Three-generator RTG boom swings out')
 if(age<27)return tr('Раскрытие штанги научных приборов','Science boom swings out')
 if(age<39)return tr('Антенны и научная платформа','Antennas and scan platform')
 if(age<73)return tr('Выдвижение мачты магнитометра','Magnetometer mast extends')
 return tr('Полётная конфигурация','Cruise configuration')
}
function voyagerInspector(){
 paused=true;syncAudio()
 const panel=document.createElement('dialog')
 panel.id='probeStudio'
 panel.innerHTML=`<nav><b>${missions[index][1]} · NASA / VTAD</b><button aria-label="${tr('Закрыть','Close')}">×</button></nav>
 <canvas></canvas><nav><button>▶</button><input type="range" min="0" max="80" step=".05" value="80" aria-label="${tr('Развёртывание','Deployment')}"><button>−</button><button>+</button><button>${tr('Весь зонд','Fit')}</button></nav>
 <output>${tr('Загрузка модели…','Loading model…')}</output>
 <small>${tr('815 кг при старте · 3 РИТЭГ · мачта магнитометра 13 м · две антенны по 10 м','815 kg at launch · 3 RTGs · 13 m magnetometer boom · two 10 m antennas')}</small>
 <small>${tr('Вращайте мышью или пальцем · последовательность условная, время сжато','Drag to rotate · illustrative deployment, time compressed')}</small>
 <nav><a target="_blank" rel="noopener" href="https://science.nasa.gov/resource/voyager-3d-model/">NASA · 3D ↗</a><a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=WvKvqidwRVw">${tr('Видео о раскрытии','Deployment video')} ↗</a></nav>`
 document.body.append(panel);panel.showModal()
 panel.onkeydown=e=>e.stopPropagation()
 const canvas=panel.querySelector('canvas'),slider=panel.querySelector('input'),status=panel.querySelector('output')
 const [close,play,minus,plus,fit]=panel.querySelectorAll('button')
 close.onclick=()=>panel.close()
 let gl,frame
 panel.onclose=()=>{cancelAnimationFrame(frame);gl?.dispose();panel.remove()}
 loadVoyagerHardware().then(parts=>{
  if(!panel.open)return
  gl=new T.WebGLRenderer({canvas,antialias:true})
  gl.setPixelRatio(Math.min(2,devicePixelRatio))
  gl.setClearColor(0x04070d)
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.05,180)
  const model=voyagerHardware(parts)
  scene.add(model.root,new T.HemisphereLight(0xfffaf0,0xa0bfe7,1.25))
  for(const [color,power,x,y,z] of [[0xfff0d7,3.8,4,8,-3],[0x9ecfff,3,-4,1,4],[0xffdfbb,1.6,-3,-5,-4]]){
   const light=new T.DirectionalLight(color,power)
   light.position.set(x,y,z);scene.add(light)
  }
  let spin=1.95,tilt=.68,zoom=2.65,drag,playing=false,age=80,last=performance.now()
  const magnify=factor=>zoom=Math.min(6,Math.max(.65,zoom*factor))
  canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.001))}
  canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}
  canvas.onlostpointercapture=()=>drag=null
  canvas.onpointermove=e=>{
   if(!drag)return
   spin-=(e.clientX-drag[0])*.009
   tilt=Math.min(1.54,Math.max(-1.54,tilt+(e.clientY-drag[1])*.009))
   drag=[e.clientX,e.clientY]
  }
  fit.onclick=()=>{zoom=1;spin=1.95;tilt=.68}
  plus.onclick=()=>magnify(1.3);minus.onclick=()=>magnify(1/1.3)
  slider.oninput=()=>{playing=false;age=+slider.value}
  play.onclick=()=>{if(age>=80){age=0;zoom=1}playing=!playing}
  function draw(now){
   if(!panel.open)return
   if(playing)age=Math.min(80,age+(now-last)/225)
   last=now
   if(age===80)playing=false
   slider.value=age
   play.textContent=playing?'Ⅱ':age===80?tr('▶ Раскрытие','▶ Deploy'):'▶'
   status.textContent=voyagerPhase(age)
   model.pose(age)
   const W=canvas.clientWidth,H=canvas.clientHeight
   if(camera.aspect!==W/H||canvas.width!==Math.floor(W*gl.getPixelRatio()))gl.setSize(W,H,false)
   camera.aspect=W/H;camera.updateProjectionMatrix()
   const unfolded=run(age,39,34),wide=1-run(zoom,1,1.3)
   const center=new V(0,-.75+3.6*unfolded*wide,4.2*unfolded*wide)
   const distance=(12+5*run(age,6,30)+14*unfolded+14*run(age,27,13)*(1-unfolded))/Math.min(1,camera.aspect)/zoom
   camera.position.setFromSphericalCoords(distance,Math.PI/2-tilt,spin).add(center)
   camera.lookAt(center);gl.render(scene,camera)
   frame=requestAnimationFrame(draw)
  }
  draw(last)
 }).catch(error=>{console.warn(error);status.textContent=tr('Не удалось загрузить модель','Model unavailable')})
}
