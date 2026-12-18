const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const path = require('node:path')
const T = require('../assets/three.js')
const clamp = x => Math.min(1, Math.max(0, x))
const api = vm.createContext({
 itinerary:{}, T, V:T.Vector3, up:new T.Vector3(0,1,0), day:86400, clamp, smooth:x=>clamp(x)**2*(3-2*clamp(x)),
 suborbital:()=>false, venusFlight:()=>false, isSaturn:()=>false, isMoon:()=>false
})
for(const file of ['assets/solar/vectors.js','assets/solar/encounters.js','voyager.js','playback.js']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),api)
}
for(const n of [1,2]){
 api.index=16-n
 const start=Date.parse(n===1?'1977-09-05T12:56Z':'1977-08-20T14:29Z')/86400000
 api.events=[0,140,360,540,3300].map(t=>[t])
 api.voyagerPlan((...e)=>api.events.push(e),n)
 const end=api.events.length-1
 const flightModel=new T.Group()
 for(const date of [start+10,start+500,start+1500]){
  const earth=api.solarDisplay(api.solarPosition(3,date))
  const position=api.solarDisplay(api.voyagerPosition(n,date))
  flightModel.position.copy(position)
  api.poseCruiseProbe(flightModel,earth,100,520,0,1)
  assert(!flightModel.visible)
  for(const scale of [10,10000]){
   api.poseCruiseProbe(flightModel,earth,scale,520,0,0)
   assert(flightModel.visible&&flightModel.position.equals(position))
   assert(Math.abs(flightModel.scale.x*scale-9)<1e-8)
   const dish=api.up.clone().applyQuaternion(flightModel.quaternion)
   assert(dish.dot(earth.clone().sub(position).normalize())>.99999)
  }
 }
 assert.equal(end,n===1?11:13)
 api.buildStory()
 for(let i=5;i<=end;i++){
  const t=api.missionSeconds(i),date=start+t/86400
  assert.equal(t,api.events[i][0])
  if(i>=7 && i<=end-3){
   const miss=api.voyagerPosition(n,date).distanceTo(api.solarPosition(i-2,date))
   const expected=n===1?[348487,184082]:[721375,160788,107154,29599]
   assert(Math.abs(miss*149597870.7-expected[i-7])<30,'Check encounter distance for '+api.events[i][2])
   const displayed=api.solarDisplay(api.voyagerPosition(n,date))
   assert(Math.abs(displayed.length()-api.voyagerPosition(n,date).length())<1e-10)
  }
 }
 for(let k=500;k<100*end;k++){
  const t=api.missionSeconds(k/100)
  assert(t<api.missionSeconds((k+1)/100))
  assert(Math.abs(api.cursorAt(t)-k/100)<1e-5)
 }
 const kuiper=start+api.missionSeconds(end-2)/86400
 assert(Math.abs(api.voyagerPosition(n,kuiper).length()-50)<1e-5)
 assert.match(api.events[end-2][2],/Kuiper/)
 const now=start+api.missionSeconds(end)/86400
 assert.equal(now,Date.UTC(2026,11,17)/86400000)
 const probe=api.voyagerPosition(n,now)
 assert(Math.abs(probe.length()-(n===1?172.67:144.75))<.1)
 assert(Math.abs(probe.distanceTo(api.solarPosition(3,now))-(n===1?173.51:145.48))<.1)
 assert(n===1?probe.z>0:probe.z<0)
 console.log('Voyager',n,'passed')
}

// Exercise the actual packed mesh and hinge transforms without a WebGL context.
async function checkHardware(){
 const asset=file=>fs.readFileSync(path.join(__dirname,'..',file))
 api.fetch=async file=>({ok:true,arrayBuffer:()=>Uint8Array.from(asset(file)).buffer})
 api.renderer={capabilities:{getMaxAnisotropy:()=>1}}
 api.loader={loadAsync:file=>{
  assert.equal(asset(file).readUInt32BE(),0x89504e47)
  return new T.Texture()
 }}
 api.run=(age,start,duration)=>api.smooth((age-start)/duration)
 vm.runInContext(asset('voyager-hardware.js').toString(),api)
 const parts=await api.loadVoyagerHardware()
 assert.equal(parts.length,8)
 const model=api.voyagerHardware(parts)
 function state(age){
  model.pose(age)
  model.root.updateMatrixWorld(true)
  return model.root.children.map(child=>child.matrixWorld.toArray())
 }
 const stowed=state(0),opening=state(9),extended=state(80)
 assert.deepEqual(stowed[1],opening[1])
 assert.notDeepEqual(stowed[2],opening[2])
 assert.notDeepEqual(opening[3],extended[3])
 assert.deepEqual(stowed,state(0))
 assert.deepEqual(extended,state(80))
 console.log('Voyager deployment passed')
}
checkHardware().catch(error=>{console.error(error);process.exitCode=1})
