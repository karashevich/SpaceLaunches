import {GLTFLoader} from './assets/exploration/GLTFLoader.js'
import {OrbitControls} from './assets/exploration/OrbitControls.js'
import {MeshoptDecoder} from './assets/exploration/meshopt_decoder.module.js'

const T=globalThis.THREE, base='assets/exploration/'
const gltf=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
async function model(path,signal,folder=base){
 const response=await fetch(folder+path+'.glb',{signal})
 if(!response.ok)throw Error(path+' '+response.status)
 return gltf.parseAsync(await response.arrayBuffer(),base)
}
function release(root){
 const resources=new Set()
 root.traverse(o=>{
  if(o.isInstancedMesh)resources.add(o)
  if(o.geometry)resources.add(o.geometry)
  if(o.shadow)resources.add(o.shadow)
  for(const mat of [o.material].flat()){
   if(!mat)continue
   resources.add(mat)
   for(const v of Object.values(mat))if(v?.isTexture)resources.add(v)
  }
 })
 for(const r of resources){if(r.isTexture)r.image?.close?.();r.dispose()}
 root.clear()
}
// A small reflection map for the thermal blankets, visors and instruments.
function reflection(mars,orbit){
 const pixels=new Uint8Array(128*64*4)
 for(let row=0;row<64;row++)for(let col=0;col<128;col++){
  const sky=row>32,glint=Math.hypot(row-39,col-88)<4
  const v=glint?255:sky?(mars?128:22):orbit?78:156-1.6*row
  pixels.set([v,mars?v*.71:v,mars?v*.49:v,255],(row*128+col)*4)
 }
 const env=new T.DataTexture(pixels,128,64)
 env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true
 return env
}
function terrain(scene,ground,grain,tracks,mars,seed,horizon,item,landing=false){
 // Rebuild world coordinates from the quantized Blender mesh before computing normals.
 let mesh
 ground.traverse(o=>{if(o.isMesh)mesh=o})
 mesh.updateWorldMatrix(true,false)
 const geometry=mesh.geometry,positions=geometry.attributes.position
 const xyz=new Float32Array(positions.count*3),uv=new Float32Array(positions.count*2)
 const point=new T.Vector3()
 for(let i=0;i<positions.count;i++){
  point.fromBufferAttribute(positions,i).applyMatrix4(mesh.matrixWorld).toArray(xyz,i*3)
  if(landing&&mars)xyz[i*3+1]*=.025+.975*T.MathUtils.smoothstep(Math.hypot(point.x,point.z),10,19)
  uv[i*2]=.5+point.x/15;uv[i*2+1]=.5-point.z/15
 }
 geometry.setAttribute('position',new T.BufferAttribute(xyz,3))
 geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
 geometry.computeVertexNormals();geometry.computeBoundingSphere();geometry.computeBoundingBox()
 grain.wrapS=grain.wrapT=T.RepeatWrapping
 grain.repeat.set(3.2,3.2);grain.anisotropy=4
 const mat=new T.MeshStandardMaterial({map:grain,color:mars?0xb07c5a:0x777573,
  bumpMap:tracks||grain,bumpScale:tracks? .059:.009,roughness:1})
 if(landing){
  mat.bumpScale=.022
  mat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
    vec2 p=vMapUv;
    vec3 grain=texture2D(map,p).rgb;
    vec3 relief=texture2D(map,mat2(.31,-.27,.27,.31)*p).rgb;
    vec3 fine=texture2D(map,p*4.83).rgb;
    diffuseColor.rgb*=mix(grain,relief,.44)*(.47+1.06*fine);
   `)
  }
 }
 const floor=new T.Mesh(geometry,mat)
 floor.receiveShadow=true;scene.add(floor)
 mesh.material.dispose()
 // Scatter stones at actual surface samples, preserving the wheel paths.
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const rock=new T.DodecahedronGeometry(1,0),n=landing?5400:4200
 if(landing){
  const p=rock.attributes.position
  for(let i=0;i<p.count;i++){
   point.fromBufferAttribute(p,i)
   point.multiplyScalar(.94+.23*Math.sin(point.x*15+point.y*9+point.z*12))
   p.setXYZ(i,point.x,point.y,point.z)
  }
  rock.computeVertexNormals()
 }
 const stones=new T.InstancedMesh(rock,new T.MeshStandardMaterial({roughness:1,map:landing?grain:null}),n)
 const shape=new T.Object3D(),color=new T.Color()
 for(let i=0;i<n;i++){
  const j=Math.floor(rand()*positions.count)
  shape.position.fromArray(xyz,j*3)
  const {x,z}=shape.position
  const size=(.006+rand()**5*(mars? .116:.072))*(Math.abs(x)<1.9&&Math.abs(z)<6? .19:1)
  shape.scale.set(size,size*(.4+rand()*.55),size*(.6+rand()))
  if(landing){
   const lane=item.id==='drive'&&Math.abs((x+z)*.707-2)<5||x>0&&x<12&&Math.abs(z)<1.5
   const outer=Math.hypot(x,z)>11
   shape.scale.multiplyScalar(lane?.13:outer&&!mars?1+rand()**3*3:1)
  }
  shape.rotation.set(rand(),rand()*6.28,rand())
  shape.position.y-=landing?shape.scale.y*.34:size*.16;shape.updateMatrix()
  stones.setMatrixAt(i,shape.matrix)
  stones.setColorAt(i,color.set(mars?0x89593f:0x787470).multiplyScalar(.24+rand()*.75))
 }
 stones.castShadow=stones.receiveShadow=true;scene.add(stones)
 if(mars){
  // Continue the finite landing patch into the dusty distance.
  scene.fog=new T.FogExp2(0xd3a283,landing?.021:.014)
  const farGrain=grain.clone()
  farGrain.repeat.setScalar(56)
  const plain=new T.Mesh(new T.PlaneGeometry(340,340),new T.MeshStandardMaterial({color:0xb57950,map:farGrain}))
  plain.rotation.x=-Math.PI/2;plain.position.y=-.19;scene.add(plain)
  if(horizon){
   const [level,width]=item.horizon,[x,y,z,tx,,tz]=item.camera
   const radius=landing?57:36,height=radius*width*horizon.image.height/horizon.image.width
   const wall=new T.CylinderGeometry(radius,radius,90,144,1,true)
   const pos=wall.attributes.position,tex=wall.attributes.uv
   const cycles=Math.round(2*Math.PI/width)
   for(let i=0;i<pos.count;i++){
    tex.setXY(i,.5+(tex.getX(i)-.5)*cycles,1-level+pos.getY(i)/height)
   }
   horizon.wrapS=T.MirroredRepeatWrapping;horizon.colorSpace=T.SRGBColorSpace
   const ring=new T.Mesh(wall,new T.MeshBasicMaterial({map:horizon,side:T.BackSide,fog:false,color:0xffe6ce}))
   ring.position.set(x,0,z);ring.rotation.y=Math.atan2(x-tx,z-tz)
   scene.add(ring)
  }
 }
}
// The Blender version uses animated shape keys. Sample the same ballistic paths
// from the playback clock so the spray also runs backwards when scrubbing.
export function wheelDust(scene){
 const n=2716,period=34/24
 const points=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage)
 const geometry=new T.BufferGeometry().setAttribute('position',points)
 const cloud=new T.Points(geometry,new T.PointsMaterial({color:0xbcb8af,size:.028,transparent:true,opacity:.58,depthWrite:false}))
 cloud.frustumCulled=false;scene.add(cloud)
 const velocities=Array.from({length:n},(_,i)=>[
  .225*(Math.sin(i*12.01)+Math.sin(i*2.7)),.84+.48*Math.cos(i*13.17),2.6+1.17*Math.sin(i*.39)
 ])
 return (seconds,speed=1)=>{
  cloud.visible=speed>0
  if(!cloud.visible)return
  cloud.material.opacity=.58*speed
  cloud.position.z=2*seconds-5-1.325
  for(let i=0;i<n;i++){
   const t=(seconds+i/n*period)%period,[side,up,back]=velocities[i]
   points.setXYZ(i,(i%2? .9:-.9)+side*t,.037+up*t-.81*t*t,-back*t)
  }
  points.needsUpdate=true
 }
}

export async function loadAssets(entry,signal,landing=false){
  const key=entry.model||entry.id,orbit=!!entry.planet
  const mars=entry.group==='Mars'||['mro','mgs','maven','odyssey'].includes(key)
  const textures=new T.TextureLoader()
  const results=await Promise.allSettled([
   model(key,signal),orbit||landing&&!mars?null:model(key+'-ground',signal),
   textures.loadAsync(orbit?(mars?'assets/solar/mars.jpg':'assets/moon.jpg'):base+'regolith.jpg'),
   entry.track?textures.loadAsync(base+entry.track+'.png'):null,
   entry.horizon?textures.loadAsync(base+key+'-horizon.jpg'):null,
   landing&&key==='flag'?textures.loadAsync('assets/moon.jpg'):null,
   landing&&entry.id==='drive'?model('drive',signal):null,
   landing&&entry.id==='drive'?model('columbia',signal):null
  ])
  const error=results.find(r=>r.status==='rejected')
  if(signal.aborted||error){
   for(const {value} of results){
    if(value?.scene)release(value.scene)
    else value?.dispose()
   }
   if(error)throw error.reason
   return
  }
  const [asset,floor,texture,tracks,horizon,lunarMap,rover,command]=results.map(r=>r.value)
  return {key,orbit,mars,asset,floor,texture,tracks,horizon,lunarMap,rover,command}
}

export {release,reflection,terrain}

export function createStage(canvas,progress){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.setPixelRatio(Math.min(1.7,devicePixelRatio))
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.012,700)
 const controls=new OrbitControls(camera,canvas)
 controls.enableDamping=true;controls.dampingFactor=.12;controls.screenSpacePanning=true
 let item,subject,dust,mixer,duration=0,time=0,playing=false,raf,last,dirty=true,offset=0
 const mark=()=>{dirty=true}
 controls.addEventListener('change',mark)
 const watch=new ResizeObserver(resize)
 watch.observe(canvas.parentElement)
 let launcherView=0
 function resize(){
  const {clientWidth:w,clientHeight:h}=canvas.parentElement
  if(!w||!h||!item)return
  const wasWide=camera.aspect>1.18
  camera.aspect=w/h
  camera.near=item.group==='Launchers'? .65:.012
  if(item.group==='Launchers'){
   camera.fov=38
   if(subject&&wasWide!==(camera.aspect>1.18))reset(launcherView)
   camera.updateProjectionMatrix();renderer.setSize(w,h,false);mark()
   return
  }
  const fit=Math.min(camera.aspect,1.64)
  camera.fov=Math.min(87,360/Math.PI*Math.atan(18/(item.camera[6]*fit)))
  camera.updateProjectionMatrix();renderer.setSize(w,h,false);mark()
 }
 function follow(){
  if(item.id!=='drive')return
  dust(time)
  const next=2*time-5
  camera.position.z+=next-offset;controls.target.z+=next-offset;offset=next
 }
 // Focus a physical part of the model, leaving the camera free to orbit it.
 canvas.ondblclick=e=>{
  if(!subject)return
  const rect=canvas.getBoundingClientRect(),ray=new T.Raycaster()
  ray.setFromCamera({x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height},camera)
  const hit=ray.intersectObject(subject,true)[0]
  if(!hit)return
  if(duration){playing=false;sample()}
  controls.target.copy(hit.point)
  camera.position.lerp(hit.point,.58)
  controls.update();mark()
 }
 function reset(detail=0){
  if(!item)return
  if(item.group==='Launchers'){
   launcherView=detail
   const landscape=camera.aspect>1.18
   // Keep the entire length legible without stretching the body or boosters.
   subject.rotation.set(0,item.id==='lv-saturn-v'?-.61:.35,landscape?-.99:0,'ZXY')
   const axis=new T.Vector3(0,1,0).applyQuaternion(subject.quaternion)
   subject.position.copy(axis).multiplyScalar(-50)
   controls.target.copy(axis).multiplyScalar(detail===1?-43:detail===2?39:0)
   const extent=landscape?Math.max(.69,1.08/camera.aspect):Math.max(1.02,.52/camera.aspect)
   const distance=detail?Math.max(49,42/camera.aspect):178*extent
   const dir=new T.Vector3(.13,.04,1).addScaledVector(axis,detail===1?-1.27:detail===2?.35:0)
   camera.position.copy(controls.target).addScaledVector(dir.normalize(),distance)
   controls.update();mark();return
  }
  camera.position.fromArray(item.camera);controls.target.fromArray(item.camera,3)
  offset=0;follow();controls.update();mark()
 }
 function sample(){
  mixer?.setTime(Math.min(time,duration-.00001));follow();progress(time,duration,playing);mark()
 }
 function tick(now){
  const dt=Math.max(0,Math.min(.1,(now-last)/1000));last=now
  if(playing&&duration){time=(time+dt)%duration;sample()}
  controls.update()
  if(!item.planet&&item.group!=='Launchers'&&camera.position.y<.032){camera.position.y=.032;mark()}
  if(dirty){renderer.render(scene,camera);dirty=false}
  raf=requestAnimationFrame(tick)
 }
 function freeze(value){
  cancelAnimationFrame(raf)
  if(!value&&item){last=performance.now();raf=requestAnimationFrame(tick)}
 }
 function clear(){
  cancelAnimationFrame(raf);playing=false;duration=time=0
  mixer?.stopAllAction();mixer=null;item=null;subject=null;dust=null
  scene.environment?.dispose();scene.environment=null;scene.fog=null
  release(scene);renderer.renderLists.dispose()
 }
 async function load(entry,signal){
  if(entry.group==='Launchers'){
   const asset=await model(entry.id,signal,'assets/launchers/')
   if(signal.aborted){release(asset.scene);return}
   item=entry
   scene.background=new T.Color(0x0b1626)
   scene.environment=reflection(false,true)
   const key=new T.DirectionalLight(0xfff0db,3.05),edge=new T.DirectionalLight(0x94cfff,4.1)
   key.position.set(-5,7,5);edge.position.set(6,1,-4)
   scene.add(key,edge,new T.HemisphereLight(0xe4eeff,0xa6a7b6,1.04))
   subject=asset.scene
   scene.add(subject)
   controls.minDistance=2;controls.maxDistance=430;controls.maxPolarAngle=Math.PI
   resize();reset();renderer.render(scene,camera);mark()
   return
  }
  const data=await loadAssets(entry,signal)
  if(!data)return
  const {key,orbit,mars,asset,floor,texture,tracks,horizon}=data
  item=entry
  scene.background=new T.Color(mars&&!orbit?0xe8b68e:0x010103)
  scene.environment=reflection(mars,orbit)
  const sun=new T.DirectionalLight(mars?0xffead4:0xfff9f1,orbit?3.2:mars?3.1:4.7)
  const span=key==='slim'&&item.id==='sora-q'?2:key==='sojourner'?3:orbit?12:entry.group==='Apollo'?16:7
  if(entry.group==='Apollo'){
   sun.target.position.set(0,0,-8);scene.add(sun.target)
  }
  sun.position.copy(sun.target.position).add(new T.Vector3(-22,mars?17:orbit?16:10,13))
  if(orbit){
   const fill=new T.DirectionalLight(0xfff8ec,key==='lro'?4:1.55)
   fill.position.set(5,1,7);scene.add(fill)
   fill.layers.set(1);camera.layers.enable(1)
  }
  sun.castShadow=true;sun.shadow.mapSize.setScalar(innerWidth<640?1024:2048)
  Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:.1,far:65})
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.0012*span;sun.shadow.bias=-.00004
  scene.add(sun,new T.HemisphereLight(mars?0xffddbe:0xc9d8ed,mars?0xa35b37:0x736e68,orbit? .75:mars? .82:.4))
  if(orbit){
   texture.colorSpace=T.SRGBColorSpace
   const planet=new T.Mesh(new T.SphereGeometry(100,144,90),new T.MeshStandardMaterial({map:texture,roughness:1}))
   planet.position.set(item.planet,key==='eagle'?-100:-88,-87)
   planet.rotation.y=1.6+item.planet/9
   scene.add(planet)
  }else terrain(scene,floor.scene,texture,tracks,mars,key.charCodeAt(0)*1337,horizon,item)
  asset.scene.traverse(o=>{
   if(!o.isMesh)return
   o.castShadow=o.receiveShadow=true
   if(orbit)o.layers.enable(1)
   o.material.envMapIntensity=key==='lro'?2.9:orbit?1.4:.6
  })
  subject=asset.scene;scene.add(subject)
  if(key==='drive')dust=wheelDust(scene)
  if(asset.animations.length){
   // Blender exports separate clips for the moving parts. Keep them on one clock.
   mixer=new T.AnimationMixer(asset.scene)
   duration=Math.max(...asset.animations.map(clip=>clip.duration))
   for(const clip of asset.animations){
    const action=mixer.clipAction(clip)
    action.play()
   }
   playing=!matchMedia('(prefers-reduced-motion: reduce)').matches
   if(!playing&&key==='leap')time=1.75
   sample()
  }
  controls.minDistance=item.id==='sora-q'? .1:.36
  controls.maxDistance=orbit?46:mars?13:32
  controls.maxPolarAngle=orbit?Math.PI:Math.PI*.56
  resize();reset();renderer.render(scene,camera);mark()
 }
 return {get duration(){return duration},load,reset,clear,freeze,
  toggle(){playing=!playing;if(playing&&time>=duration)time=0;sample()},
  seek(t){time=t;playing=false;sample()},
  dispose(){clear();watch.disconnect();controls.dispose();canvas.ondblclick=null;renderer.dispose();renderer.forceContextLoss()}
 }
}
