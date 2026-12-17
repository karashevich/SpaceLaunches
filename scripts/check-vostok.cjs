const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const T=require('../assets/three.js')
const read=file=>fs.readFileSync(__dirname+'/../'+file,'utf8')
const pad=read('launchpad.js')
const clamp=x=>Math.min(1,Math.max(0,x))
for(const index of [5,7]){
 const context={T,index,assert,V:T.Vector3,TAU:Math.PI*2,smooth:x=>clamp(x)**2*(3-2*clamp(x)),
  lens:new T.PerspectiveCamera(),mobile:false,viewZoom:1,tr:a=>a,localCaption:{},$:()=>({})}
 vm.runInNewContext(read('complexes.js')+pad.slice(pad.indexOf('function drawVostokReturn'))+`
 const field=new T.Group(),cargo=new T.Group(),chute=new T.Group(),vostokReturn=buildVostokReturn(field)
 buildDescent(index,field,cargo,chute)
 cargo.add(chute)
 for(let i=0;i<=1320;i++){
  const s=600-Math.abs(660-i)
  drawVostokReturn(s,.43,.29,recoverySites[index])
  assert.equal(cargo.visible,s>0)
  assert.equal(vostokReturn.canopy.visible,s>58)
  assert.equal(chute.visible,s>4)
  assert(lens.position.toArray().every(Number.isFinite))
  if(s===0)assert.equal(vostokReturn.sphere.position.y,index===5?7000:6500)
  if(s===600)assert.equal(cargo.position.y,0)
 }
 `,context)
 console.log(index,'descent passed')
}
