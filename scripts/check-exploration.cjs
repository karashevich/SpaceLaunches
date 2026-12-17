const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const root=path.join(__dirname,'..','assets','exploration')
const scenes=require(path.join(root,'scenes.json'))
const seen=new Set(),models=new Set()
function check(name){
 const bytes=fs.readFileSync(path.join(root,name))
 assert(bytes.length>100,name)
 if(!name.endsWith('.glb'))return
 assert.equal(bytes.toString('ascii',0,4),'glTF',name)
 assert.equal(bytes.readUInt32LE(8),bytes.length,name)
 const doc=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)))
 assert(doc.meshes.length,name)
 assert(doc.buffers.every(b=>!b.uri),name)
 assert(doc.extensionsRequired.includes('EXT_meshopt_compression'),name)
 if(['flag.glb','leap.glb','drive.glb'].includes(name)){
  assert(doc.animations.length>1,name)
  const clip=doc.animations[0],input=doc.accessors[clip.samplers[0].input]
  assert.equal(input.max[0],name==='flag.glb'?4:5,name)
 }
}
for(const scene of scenes){
 const {id,group,camera,model=id}=scene
 assert(!seen.has(id),id)
 seen.add(id);models.add(model)
 assert(camera.length===7&&camera.every(Number.isFinite)&&camera[6]>0,id)
 assert(scene.name.every(Boolean)&&scene.tag.every(Boolean),id)
 assert.equal(new URL(scene.url).protocol,'https:',id)
 check(id+'.jpg');check(id+'-thumb.jpg');check(model+'.glb')
 if(group!=='Orbit')check(model+'-ground.glb')
 if(scene.track)check(scene.track+'.png')
 if(scene.horizon)check(id+'-horizon.jpg')
}
assert.equal(seen.size,30)
assert.equal(models.size,27)
console.log('Exploration assets OK')
