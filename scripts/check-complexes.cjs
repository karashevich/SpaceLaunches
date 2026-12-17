// Run without a browser. Validate the mission table and all instanced geometry.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const T=require('../assets/three.js')
const context={T,V:T.Vector3,TAU:Math.PI*2,assert,ship:{children:[new T.Group()]}}
vm.runInNewContext(['data.js','complexes.js'].map(file=>fs.readFileSync(__dirname+'/../'+file,'utf8')).join('\n')+`
assert.equal(missionPads.length,missions.length)
assert.equal(missionPads[23],'SLC-40')
assert.equal(missionPads[16],'LC-39B')
assert.equal(missionPads[10],'LC-39A')
assert.notEqual(missionPads[12],missionPads[5])
const root=new T.Group()
for(const [i,m] of missions.entries()){
 const [,lat,lon]=missionSite(i)
 assert(Math.abs(lat)<=90&&Math.abs(lon)<=180)
 const [,length,,type]=rockets[m[3]]
 arms.length=feet.length=0
 assert(buildComplex(root,missionPads[i],type,length)>=0)
 assert.equal(arms.length,type==='r7'?4:0)
 if(i===23){buildRecovery(root,root);assert.equal(feet.length,4)}
 if(recoverySites[i])buildDescent(i,root,root,root)
 root.traverse(o=>{if(o.isInstancedMesh)assert(o.instanceMatrix.array.every(Number.isFinite),m[1])})
 clearStructure(root)
 assert.equal(root.children.length,0)
}
`,context)
console.log('All mission complexes passed')
