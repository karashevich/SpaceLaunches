// Clock regression tests. No WebGL or third-party packages are required.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const path = require('node:path')
const source = fs.readFileSync(path.join(__dirname, '..', 'playback.js'), 'utf8')
const clamp = x => Math.max(0, Math.min(1, x))
const api = {
  clamp, smooth: x => clamp(x)**2*(3-2*clamp(x)),
  T:{MathUtils:{lerp:(x,y,u)=>x*(1-u)+y*u}},
  suborbital:()=>false, venusFlight:()=>api.index===12,
  isMoon:()=>api.index===10, isSaturn:()=>api.index===10,
  itinerary:{capture:273169},speed:1,fixedRate:0
}
vm.createContext(api)
vm.runInContext(source,api)
for(const [index,marks] of [
  [0,[0,116.38,294.6,314.5,3180,6066,1814400,7948800]],
  [5,[0,118,300,540,3250,5680,6480]],
  [7,[0,118,300,540,3250,254200,255000]],
  [10,[0,162.3,549,709.33,6009.33,9856.2,10213.03,11723,15423]],
  [12,[0,118,300,540,1080,10281600,10368000]],
  [29,[0,123,510,86400,172800,397440000]]
]){
  api.index=index
  api.events=marks.map(t=>[t])
  api.buildStory()
  let prev=-1
  for(let n=0;n<=(marks.length-1)*100;n++){
    const c=n/100, t=api.missionSeconds(c)
    assert(t>prev)
    assert(Math.abs(api.cursorAt(t)-c)<1e-6)
    if(n%100===0)assert.equal(t,marks[c])
    prev=t
  }
  for(const k of [1,2,3]){
    const epsilon=1e-6
    const l=(marks[k]-api.missionSeconds(k-epsilon))/(api.storyTime(k)-api.storyTime(k-epsilon))
    const r=(api.missionSeconds(k+epsilon)-marks[k])/(api.storyTime(k+epsilon)-api.storyTime(k))
    assert(Math.abs(r-l)<.001*Math.max(1,l),'Playback speed changed abruptly at '+k)
  }
  for(const k of new Set([1,2,3,api.releaseStep()])){
    const t=marks[k]
    for(const delta of [-12,-6,6,12]){
      const seconds=api.storyTime(api.cursorAt(t+delta))-api.storyTime(k)
      assert(Math.abs(seconds-delta/10)<1e-6,'Unexpected slowdown near event '+k)
    }
  }
  console.log(index,'playback passed')
}
