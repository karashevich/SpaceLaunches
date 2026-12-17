const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm'),T=require('../assets/three.js')
const source=file=>fs.readFileSync(require('node:path').join(__dirname,'..',file),'utf8')
let scene
const api={T:{...T,WebGLRenderer:class{
 setSize(){}
 setPixelRatio(){}
 render(s){scene=s;s.updateMatrixWorld()}
 dispose(){}
}},$:()=>({}),devicePixelRatio:1}
vm.runInNewContext(source('rovers.js')+source('journey.js').replace('panel.onclose=clear','globalThis.surface=surface'),api)
for(const i of [0,1,2,3,4,5,8,9]){
 const view=api.surface({clientWidth:960,clientHeight:480},i)
 for(const t of [0,1,1.5,2,2.25,2.5,2.75,3,4,1.5]){
  view.draw(t)
  scene.traverseVisible(o=>{
   assert(o.matrixWorld.elements.every(Number.isFinite),i+' transform at '+t)
   if(o.geometry?.parameters?.height)assert(Number.isFinite(o.geometry.parameters.height))
  })
  if(i<2)continue
  const [lander,car]=scene.children.filter(o=>o.isGroup)
  const wheels=car.children.filter(o=>o.isGroup&&o.children.length>=16&&o.children[0].geometry?.type==="CylinderGeometry")
  assert.equal(wheels.length,i===2?8:6)
  if(i===4||i===5){
   if(t<=3)assert.equal(car.position.x,0)
   if(t>=2)assert(Math.abs(car.position.y)<1e-6)
   if(t===3)assert(lander.position.x<0)
  }
  if(t>=3)assert(Math.abs(car.position.y)<1e-6)
  if(t===4)assert(car.position.x>3)
 }
 view.dispose()
}
console.log('Rover scenes OK')
