// Run with Node. Validate the date mapping and the Blender export contract used in flight.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=name=>fs.readFileSync(__dirname+'/../'+name)
const base='assets/launchers/'
const {missions,rockets,launcherCatalog}=vm.runInNewContext(
 read('data.js')+'\n'+read(base+'catalog.js')+'\n;({missions,rockets,launcherCatalog})')
const ids=new Set(),dates=new Map()
const pods={'r7':4,titan:2,shuttle:2,delta:9,atlas:4,china:4,ariane:2,single:1}
for(const {id,group,height,seat,url,diagram,dates:flights} of launcherCatalog){
 assert.equal(group,'Launchers')
 assert(!ids.has(id)&&/^lv-[a-z0-9-]+$/.test(id),id)
 ids.add(id)
 assert(flights.length&&seat.every(Number.isFinite)&&seat[0]>0&&seat[0]<100&&seat[1]>0,id)
 for(const link of [url,diagram])assert(/^https?:$/.test(new URL(link).protocol),id)
 for(const suffix of ['.jpg','-thumb.jpg'])assert.equal(read(base+id+suffix).readUInt16BE(),0xffd8,id)
 const bytes=read(base+id+'.glb')
 assert.equal(bytes.toString('ascii',0,4),'glTF',id)
 assert.equal(bytes.readUInt32LE(4),2,id)
 assert.equal(bytes.readUInt32LE(8),bytes.length,id)
 const doc=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)))
 assert(doc.buffers.every(b=>!b.uri),id)
 const names=doc.nodes.map(n=>n.name)
 assert.equal(names.length,new Set(names).size,id)
 assert(names.includes('upper')||names.includes('orbiter'),id)
 assert.equal(names.filter(n=>n.startsWith('shell')).length,names.includes('orbiter')?0:id==='lv-saturn-v'?4:2,id)
 if(id==='lv-saturn-v')for(const n of ['core1','core2','capsule','crown'])assert(names.includes(n))
 let min=Infinity,max=-Infinity
 const parts=['portDoor','starboardDoor','upperBoom','foreBoom','snare']
 if(id==='lv-discovery'){
  const hull=doc.nodes.find(o=>o.name==='orbiter')
  assert.deepEqual(hull.children.map(i=>names[i]),parts)
 }
 for(const n of doc.nodes){
  if(id==='lv-discovery'&&parts.includes(n.name))continue
  assert.match(n.name,/^(core[12]|upper|orbiter|pod[0-8]|shell[0-3]|escape|crown|capsule)$/)
  const [p]=doc.meshes[n.mesh].primitives
  const get=key=>doc.accessors[p.attributes[key]],a=get('POSITION')
  assert(a.count&&a.count===get('NORMAL').count&&a.count===get('COLOR_0').count,id)
  const y=n.translation?.[1]||0
  min=Math.min(min,a.min[1]+y);max=Math.max(max,a.max[1]+y)
 }
 assert(Math.abs(min)<.05&&Math.abs(max-100)<.05,id)
 for(const date of flights){
  assert(!dates.has(date),date)
  dates.set(date,id)
  const mission=missions.find(m=>m[0]===date)
  assert(mission,date)
  const [,length,,family]=rockets[mission[3]]
  assert.equal(length,height,id)
  assert.equal(names.filter(n=>n.startsWith('pod')).length,pods[family]||0,id)
 }
}
for(const [date] of missions)assert(dates.has(date),date)
assert.equal(missions.length,dates.size)
console.log(ids.size+' launch vehicles cover '+dates.size+' launches.')
