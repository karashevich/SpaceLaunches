// The Blender assets use the same +Y, 100-unit flight frame as the original meshes.
const launchers=(()=>{
 const active=new Map()
 for(const entry of launcherCatalog)for(const date of entry.dates)active.set(date,entry)
 const current=()=>active.get(missions[index][0])
 let pending
 const loader=Promise.all([import('./assets/exploration/GLTFLoader.js'),import('./assets/exploration/meshopt_decoder.module.js')])
  .then(([{GLTFLoader},{MeshoptDecoder}])=>new GLTFLoader().setMeshoptDecoder(MeshoptDecoder))
 function clear(){
  ship.traverse(o=>{
   o.geometry?.dispose()
   if(o.userData.refined)o.material.dispose()
  })
  ship.clear()
 }
 function fit(entry,group){
  const sections=group.children.slice()
  const shells=sections.filter(s=>s.name.startsWith('shell')).length
  if(!sections.length||sections.some(s=>!s.isMesh||!s.geometry.attributes.color))throw Error('Missing launch stack geometry')
  for(const s of sections){
   const key=s.name,d=s.userData
   d.refined=true
   d.base=s.position.clone()
   d.rest=s.quaternion.clone()
   s.geometry.computeBoundingBox()
   d.mid=s.geometry.boundingBox.getCenter(new T.Vector3())
   if(key==='core1'||key==='core2')d.drop=Number(key.at(-1))
   if(key.startsWith('pod')){d.drop=1;d.side=true}
   if(key.startsWith('shell'))d.shell=(Number(key.slice(5))+.5)*2*Math.PI/shells
   if(key==='crown'||key==='escape')d.crown=true
   if(key==='escape')d.escape=true
   if(key==='capsule')d.capsule=true
   // Keep painted surfaces legible against the blue globe at small pixel sizes.
   s.material.metalness=.09
   s.material.roughness=.54
  }
  clear()
  ship.add(...sections)
  const [mount,radius]=entry.seat
  ship.userData={mount,radius,shuttle:isShuttle(),launcher:entry.id}
  if(start){
   // A launch may start before its network request finishes.
   setupPad()
   buildStages()
   prepareDeployment()
  }
 }
 async function load(){
  pending?.abort()
  const entry=current()
  if(!entry)return
  pending=new AbortController()
  const {signal}=pending
  try{
   const [reader,response]=await Promise.all([loader,fetch('assets/launchers/'+entry.id+'.glb',{signal})])
   if(!response.ok)throw Error(entry.id+' HTTP '+response.status)
   const result=await reader.parseAsync(await response.arrayBuffer(),'')
   if(signal.aborted||current()!==entry){
    result.scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
    return
   }
   fit(entry,result.scene)
  }catch(e){
   if(!signal.aborted)console.warn('Launcher fallback',entry.id,e)
  }
 }
 return {load,current,clear}
})()
