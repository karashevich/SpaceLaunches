Object.assign(orbitData,{27:[350,390,51.6],28:[400,425,51.63],29:[400,425,51.63],30:[375,400,41.47]})
const steel=new T.MeshPhongMaterial({color:0x848991,shininess:65})
const ivory=new T.MeshPhongMaterial({color:0xeeeae0,shininess:30})
function solarMaterial(copper){
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=1024
 const ctx=canvas.getContext('2d')
 ctx.fillStyle=copper?'#cf874c':'#95b8de';ctx.fillRect(0,0,256,1024)
 for(let j=0;j<64;j++)for(let i=0;i<8;i++){
 ctx.fillStyle=(copper?['#572b1c','#80431e','#5c332a']:['#162e54','#254477','#203861'])[(i+j*2)%3]
 ctx.fillRect(i*32+1,j*16+1,30,j%8===7?12:15)
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshPhongMaterial({map,specular:0x888899,shininess:18})
}
const blue=solarMaterial(false),bronze=solarMaterial(true)
let assembled=false
function buildVehicle(full){
 assembled=full
 craft.traverse(o=>o.geometry?.dispose());craft.clear()
 function mesh(g,m,p){const o=new T.Mesh(g,m);o.position.copy(p);craft.add(o);return o}
 function box(x,y,z,a,b,c,m=metal){return mesh(new T.BoxGeometry(a,b,c),m,new V(x,y,z))}
 function rod(a,b,r,m=metal,r2=r){
 const p=new V(...a),q=new V(...b)
 const o=mesh(new T.CylinderGeometry(r2,r,p.distanceTo(q),16),m,p.clone().lerp(q,.5))
 o.quaternion.setFromUnitVectors(new V(0,1,0),q.sub(p).normalize());return o
 }
 function module(x,y,z,len,r,side=false){
 const at=d=>side?[x+d,y,z]:[x,y+d,z]
 rod(at(-len/2),at(len/2),r,ivory)
 for(let sign of [-1,1]){
 const edge=len/2*sign
 rod(at(edge),at(edge+sign*r*.48),r,steel,r*.65)
 rod(at(edge+sign*r*.48),at(edge+sign*r*.7),r*.62,dark)
 for(let k of [.29,.45])rod(at(sign*k*len),at(sign*(k*len+.014)),r*1.04,metal)
 }
 for(let a=0;a<6;a++){
 const u=Math.sin(a*TAU/6)*r,v=Math.cos(a*TAU/6)*r
 if(side)box(x,y+u,z+v,len*.82,.009,.009,steel)
 else box(x+u,y,z+v,.009,len*.82,.009,steel)
 }
 }
 function wing(x,y,z,width,len,m=blue,horizontal=false){
 const panel=box(x,y,z,width,len,.014,m)
 if(horizontal)panel.rotation.z=Math.PI/2
 for(let k of [-.5,0,.5]){
 if(horizontal)box(x,y+k*width,z+.008,len,.008,.01,metal)
 else box(x+k*width,y,z+.008,.008,len,.01,metal)
 }
 }
 function pair(x,y,len,width){
 for(const sign of [-1,1]){
 rod([x,y,0],[x+sign*.4,y,0],.022,steel)
 wing(x+sign*(len/2+.24),y,0,width,len,blue,true)
 }
 }
 if(index===16){
 buildHubble()
 }else if(index===14||index===15){
 const dish=new T.LatheGeometry(Array.from({length:16},(_,i)=>new T.Vector2(i*.049,.28*(i/15)**2)),48)
 const bowl=mesh(dish,ivory,new V(0,.02,0));bowl.rotation.x=1.08;ivory.side=T.DoubleSide
 rod([0,-.3,0],[0,.12,0],.32,gold)
 for(let a=0;a<3;a++)rod([.64*Math.cos(a*TAU/3),.15+.54*Math.sin(a*TAU/3),.15],[0,.35,.72],.013)
 }else if(index===25){
 for(let q=-2;q<=2;q++)for(let r=-2;r<=2;r++){
 if(Math.abs(q+r)>2||!q&&!r)continue
 const tile=mesh(new T.CylinderGeometry(.206,.206,.055,6),gold,new V(q*.32,.4+(r+q/2)*.37,0));tile.rotation.x=Math.PI/2;tile.rotation.y=.524
 if(Math.abs(q)===2){
 const sign=Math.sign(q)
 tile.position.x=sign*.49;tile.position.z=.19
 tile.rotateOnWorldAxis(new V(0,1,0),-sign*1.52)
 }
 }
 for(let k=0;k<5;k++)box(0,-.65-k*.05,0,1.12,.02,.74,k%2?steel:metal).rotation.y=.12
 for(const x of [-.55,.55])rod([x,.72,0],[0,.4,1],.017,dark)
 rod([0,-.5,0],[0,.4,1],.016,dark)
 }else if(!full){
 module(0,0,0,index===29?.92:1.55,.27)
 if(index!==29){module(0,-.98,0,.34,.19)}
 else module(0,0,0,.92,.26,true)
 }else if(index===28||index===29){
 // Integrated truss, eight pairs of photovoltaic blankets and two radiator banks.
 for(let y of [-.07,.07])for(let z of [-.055,.055])rod([-1.81,y,z],[1.81,y,z],.012)
 for(let j=0;j<36;j++){let x=-1.8+j*.1;rod([x,-.07,.055],[x+.1,.07,.055],.007,steel)}
 for(let s of [-1,1]){
 for(let p of [1.12,1.59]){
 rod([p*s,-1.12,0],[p*s,1.12,0],.018)
 for(let d of [-1,1])for(let a of [-1,1])wing(s*p+a*.108,d*.682,0,.187,.99,bronze)
 }
 for(let i=0;i<3;i++){let x=s*(.48+i*.16);box(x,-.34,-.03,.14,.56,.03,ivory);for(let j=0;j<6;j++)box(x,-.13-j*.086,-.01,.14,.006,.007,steel)}
 module(s*.235,.5,.13,.25,.081,true)
 }
 module(0,.31,.14,.69,.102);module(0,-.235,.14,.27,.105)
 module(0,-.67,.14,.45,.096);pair(0,-.72,.44,.126)
 module(-.21,-.37,.14,.21,.08,true);module(.22,-.37,.14,.22,.077,true)
 rod([0,.75,.14],[0,.91,.14],.09,ivory,.036)
 }else if(index===30){
 module(0,-.48,0,1.08,.14);pair(0,-.76,.71,.24)
 for(let s of [-1,1]){
 module(.64*s,.18,0,.94,.13,true)
 rod([1.13*s,-1,0],[1.13*s,1.32,0],.021,metal)
 for(let d of [-1,1])wing(s*1.13,.18+d*.68,0,.33,1)
 }
 module(0,.49,0,.34,.098)
 }else{
 module(0,.32,0,1.18,.164);module(0,1.19,0,.35,.14);pair(0,.6,1.08,.31)
 module(0,-.85,0,.68,.125);pair(0,-.92,.8,.24)
 for(let s of [-1,1]){
 module(s*.61,-.35,0,.77,.13,true)
 wing(s*.91,-.77,0,.22,.53)
 }
 rod([0,-.35,0],[0,-.35,.76],.136,metal)
 }
}
const orbitCache=new Map()
async function loadOrbit(id){
 async function read(url){
 const response=await fetch(url,{signal:AbortSignal.timeout(6000)})
 const lines=(await response.text()).trim().split(/\r?\n/).slice(-2)
 if(!response.ok||!lines[0].startsWith('1 '+id)||!lines[1].startsWith('2 '+id))return
 const sat=satellite.twoline2satrec(...lines)
 const epoch=(sat.jdsatepoch-2440587.5)*86400000
 if(Number.isFinite(epoch)&&epoch>(orbitCache.get(id)?.epoch||0))orbitCache.set(id,{sat,epoch})
 }
 await read('assets/'+id+'.tle').catch(()=>{})
 await read('https://celestrak.org/NORAD/elements/gp.php?CATNR='+id+'&FORMAT=TLE').catch(()=>{})
}
function currentOrbit(id,now){
 const data=orbitCache.get(id)
 if(!data||Math.abs(+now-data.epoch)>7*day*1000)return null
 const state=satellite.propagate(data.sat,now)
 if(!state?.position||!state.velocity)return null
 const vector=p=>new V(p.x,p.z,-p.y)
 const r=vector(state.position),v=vector(state.velocity),y=r.clone().normalize(),z=v.clone().cross(y).normalize()
 const x=y.clone().cross(z)
 const geo=satellite.eciToGeodetic(state.position,satellite.gstime(now))
 return {lat:satellite.degreesLat(geo.latitude),lon:satellite.degreesLong(geo.longitude),speed:v.length(),height:geo.height,frame:new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z)).invert(),theta:satellite.gstime(now),epoch:data.epoch}
}

// Wrinkled insulation with longitudinal seams and a cool Earth reflection.
// Reuse the texture and materials when replaying the mission.
let hstFinish
function telescopeFinish(){
 if(hstFinish)return hstFinish
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=512
 const ctx=canvas.getContext('2d')
 let seed=31
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const gradient=ctx.createLinearGradient(0,0,1024,0)
 const tones=['#738296','#dde0de','#909ba2','#fff','#59616b','#b6c1cb','#fff','#798697','#455366','#bbc7cf','#738296']
 tones.forEach((c,i)=>gradient.addColorStop(i/10,c))
 ctx.fillStyle=gradient;ctx.fillRect(0,0,1024,512)
 for(let i=0;i<19000;i++){
  const x=random()*1024,y=random()*512,size=2+random()**3*45
  ctx.fillStyle=random()>.5?'#ffffff42':'#1a253636'
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+size*(random()-.5),y+size)
  ctx.lineTo(x+random()*5,y+random()*6);ctx.fill()
 }
 for(let x=0;x<1024;x+=64){
  ctx.fillStyle='#414750';ctx.fillRect(x,0,2,512)
  ctx.fillStyle='#eeeeed';ctx.fillRect(x+2,0,3,512)
  for(let y=4;y<512;y+=12)ctx.fillRect(x+6,y,3,3)
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const foil=new T.MeshPhongMaterial({map,bumpMap:map,bumpScale:.012,specular:0xdddddd,shininess:27})
 const blanket=bronze.clone()
 blanket.map=bronze.map.clone();blanket.map.rotation=Math.PI/2;blanket.map.center.set(.5,.5)
 blanket.map.wrapS=blanket.map.wrapT=T.RepeatWrapping
 blanket.map.repeat.set(2,.25);blanket.map.needsUpdate=true
 return hstFinish={foil,blanket}
}
function buildHubble(){
 const {foil}=telescopeFinish()
 const drum=(parent,r,y,h,m,rTop=r)=>part(parent,new T.CylinderGeometry(rTop,r,h,64),m,0,y,0)
 drum(craft,.32,-.465,.97,foil)
 drum(craft,.32,.08,.12,metal,.244)
 drum(craft,.244,.705,1.13,foil)
 for(const y of [-.95,-.89,-.59,-.18,.015,.14,.24,.68,1.18,1.27]){
  const r=y<.1?.323:.247
  ring(craft,r,y,steel,.009);ring(craft,r,y+.012,ivory,.004)
 }
 // Grapple pin and collar match the arm's contact point in stack units.
 const pin=new V(-.28,0,.96)
 for(const [lo,hi,r,m] of [[.32,.35,.069,metal],[.35,.38,.034,clampMetal]]){
  const collar=drum(craft,r,-.25,hi-lo,m)
  collar.position.addScaledVector(pin,(lo+hi)/2)
  collar.quaternion.setFromUnitVectors(up,pin)
 }
 // Equipment doors and handrails.
 for(let i=0;i<12;i++){
  const bay=new T.Group();craft.add(bay);bay.rotation.y=i*TAU/12
  part(bay,new T.BoxGeometry(.152,.34,.018),i%3?foil:metal,0,-.38,.321)
  part(bay,new T.BoxGeometry(.007,.31,.012),dark,.074,-.38,.332)
  for(const y of [-.26,-.5])part(bay,new T.BoxGeometry(.085,.012,.015),clampMetal,0,y,.344)
  if(i%3===0)part(bay,new T.BoxGeometry(.012,.93,.018),clampMetal,0,.68,.254)
 }
 drum(craft,.327,-.966,.033,steel);drum(craft,.24,-.99,.018,dark)
 ring(craft,.216,-1,metal)
 for(let i=0;i<5;i++)drum(craft,.235-i*.009,1.27-i*.025,.024,dark)
 ring(craft,.204,1.27,steel,.008)
 const lid=new T.Group();craft.add(lid);lid.position.set(0,1.29,-.25)
 drum(lid,.25,0,.026,foil).position.z=.25
 drum(lid,.226,-.016,.009,dark).position.z=.25
 part(lid,new T.BoxGeometry(.14,.047,.05),clampMetal)
 // The aperture stays closed throughout the release sequence.
}
