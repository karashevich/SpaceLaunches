// Exercise the actual Three.js mechanisms without starting WebGL or a browser.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const T=require('../assets/three.js')
const source=['playback','cinema','deployment'].map(name=>fs.readFileSync(__dirname+'/../'+name+'.js','utf8')).join('\n')
const material=new T.MeshPhongMaterial()
const api={T,assert,V:T.Vector3,TAU:Math.PI*2,up:new T.Vector3(0,1,0),
 flightObjects:new T.Group(),craft:new T.Group(),ship:new T.Group(),
 blue:material,ivory:material,metal:material,steel:material,dark:material,
 clamp:x=>Math.min(1,Math.max(0,x)),live:false,approach:1}
vm.runInNewContext(source+`
let index,events,itinerary
const isMoon=()=>index===10,isSaturn=()=>index===10||index===11,venusFlight=()=>index===12,
 suborbital=()=>false,smooth=x=>clamp(x)**2*(3-2*clamp(x))
for(const [i,insertion,marks] of [
 [0,294.6,[0,116.38,294.6,314.5,3180]],
 [10,709,[0,162.3,549,709,6009,9856,10213,11723,15423,96298,222000,272990,273348,288697,362393,365774,369939.9]],
 [16,510,[0,123,510,110000,111849,117900]],
 [25,1634,[0,140,540,1634,3300,7200]],
 [28,590,[0,125,333,590,1382400]],
 [29,510,[0,123,510,86400,172800]]
]){
 index=i;events=marks.map(t=>[t]);itinerary={insertion,capture:273169}
 const release=marks[releaseStep()]
 buildStory()
 let prev=-1
 for(let j=0;j<=100*(events.length-1);j++){
 const t=missionSeconds(j/100)
 assert(t>prev,'Mission time reversed on '+index)
 assert(Math.abs(cursorAt(t)-j/100)<1e-6)
 prev=t
 }
 for(const t of [marks[1],marks[2],insertion,release-1,release,release+3]){
 assert.equal(shotAt(t).ink,0,'Orbit visible during separation on '+index)
 }
 assert.equal(shotAt(release+5000).ink,1)
 const point=new V(0,1+45/6371,0)
 const cameraAt=t=>{
  const plane=new T.Quaternion()
  frameAscent(plane,point,shotAt(t))
  assert(point.clone().applyQuaternion(plane).z>.1,'Stack behind limb on '+i)
  return plane
 }
 const before=cameraAt(marks[1]-5),after=cameraAt(marks[1]+5)
 assert(before.angleTo(after)>.1,'No staging parallax on '+i)
 assert(before.angleTo(cameraAt(marks[1]-5))<1e-6,'Seek changed viewpoint')
 if(i===10){
 rig={mount:new V(0,89.737,0),scale:5.4}
 const dock=apolloMotion(release+520.7,520.7)
 assert.equal(dock.turn,1)
 assert.equal(dock.retreat,0)
 const contact=rig.mount.y+dock.offset-.911*rig.scale
 assert(Math.abs(contact-(dock.lmY+.69*4.35))<1e-8)
 assert(apolloMotion(15424,3701).retreat>0)
 let previous=Infinity
 for(let age=242;age<=521;age+=.25){
  const pose=apolloMotion(release+age,age)
  const gap=rig.mount.y+pose.offset-.911*rig.scale-pose.lmY-.69*4.35
  assert(gap>=-1e-8&&gap<=previous,'Docking ports overshot or moved apart')
  assert.equal(pose.turn,1)
  previous=gap
 }
 assert(previous<1e-8)
 assert(apolloMotion(15423.01,3700.01).retreat<.002)
 }
}
for(const [i,before,during,after] of [[25,68,95,130],[16,-1470,-700,-210],[28,0,29,60]]){
 index=i;rig={drives:[]};craft.clear()
 arrayWing(1,0,1.14,.5,4,i===16)
 function sample(age){
 rig.drives.forEach(drive=>drive(0,age))
 craft.updateMatrixWorld(true)
 const values=craft.children.flatMap(o=>o.matrixWorld.toArray())
 assert(values.every(Number.isFinite))
 return {values,x:craft.children.at(-1).position.x}
 }
 const start=sample(before),mid=sample(during),end=sample(after)
 assert(start.x<mid.x&&mid.x<end.x)
 assert.deepEqual(sample(during),mid,'Rewinding changed the mechanism')
 assert.deepEqual(sample(before),start)
}
// The two booms never telescope. The snare stays on the rotating fixture
// until release, even when seeking backwards through the lifting manoeuvre.
let previous
for(let age=-2750;age<=55;age++){
 const {shoulder,elbow,wrist,direction,fixture}=discoveryPose(age)
 assert(Math.abs(shoulder.distanceTo(elbow)-11.8)<1e-6,'upper boom '+age)
 assert(Math.abs(wrist.distanceTo(elbow)-12.1)<1e-6,'forearm '+age)
 if(age>=-1900&&age<=0)assert(wrist.clone().addScaledVector(direction,2.55).distanceTo(fixture)<1e-6)
 if(previous&&age<0)assert(previous.distanceTo(elbow)<.3,'elbow jump '+age)
 previous=elbow
}
const raised=discoveryPose(-1580)
discoveryPose(30)
assert.deepEqual(discoveryPose(-1580),raised)
index=9
events=[0,118,300,540,3250,5293,5691,6420,92800,93600].map(t=>[t])
itinerary={insertion:540}
craft.clear()
const viewZoom=1,walk=buildVoskhod(),leonov=craft.getObjectByName('Leonov')
function atTime(t){
 const shot=shotAt(t)
 craft.position.set(0,0,0)
 walk(t,shot.eva,360,new T.Quaternion())
 craft.updateMatrixWorld()
 return leonov.matrixWorld.toArray()
}
atTime(5293)
assert(!leonov.visible)
const exit=atTime(5691)
assert(leonov.visible)
const hinge=craft.getObjectByName('Volga hatch')
const lid=hinge.children[0]
assert(lid.getWorldPosition(new V()).x>hinge.getWorldPosition(new V()).x,'Hatch must swing outboard')
assert(atTime(6000)[12]>exit[12])
atTime(6420)
assert(!leonov.visible)
assert.deepEqual(atTime(5691),exit)
`,api)
console.log('Deployment clock, trajectory visibility, docking and array hinges passed')
