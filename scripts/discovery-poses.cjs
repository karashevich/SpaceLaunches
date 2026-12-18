// Feed the same deterministic arm and blanket poses to Blender and the site.
const fs=require('node:fs'),vm=require('node:vm')
const T=require('../assets/three.js')
const source=fs.readFileSync(__dirname+'/../deployment.js','utf8')
const V=T.Vector3,up=new V(0,1,0)
const smooth=x=>{x=Math.max(0,Math.min(x,1));return x*x*(3-2*x)}
const pose=vm.runInNewContext(source.slice(source.indexOf('function discoveryPose('),source.indexOf('function prepareDiscovery('))+'\ndiscoveryPose',
 {V,up,run:(t,start,duration)=>smooth((t-start)/duration)})
const samples=[]
const stops=[[1,-2750],[65,-2510],[185,-1849],[282,-1470],[416,-220],[440,0],[505,51]]
for(let f=1;f<=505;f++){
 const j=stops.findIndex(([end])=>end>=f)
 const [end,t1]=stops[j],[start,t0]=stops[Math.max(0,j-1)]
 const age=j?t0+(t1-t0)*(f-start)/(end-start):t1
 const p=pose(age)
 samples.push({frame:f,age,...p})
}
process.stdout.write(JSON.stringify(samples))
