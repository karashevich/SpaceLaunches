// All mechanisms are evaluated at mission time. No timers or accumulating
// transforms: scrubbing in either direction reconstructs the same assembly.
const isShuttle=()=>index===16||index===29
const Zaxis=new V(0,0,1)
const sequenceGroup=new T.Group()
flightObjects.add(sequenceGroup)
const workLight=new T.DirectionalLight(0xe4eeff,0)
workLight.position.set(2,4,8)
const clampMetal=new T.MeshPhongMaterial({color:0xe6b96c,specular:0xffe6c6,shininess:38})
const cells=blue.clone()
cells.emissive.setHex(0x102548)
const run=(t,start,duration)=>smooth((t-start)/duration)
let rig
function part(parent,geometry,material,x=0,y=0,z=0){
 const o=new T.Mesh(geometry,material)
 parent.add(o);o.position.set(x,y,z)
 return o
}
function bar(parent,material,radius){
 const beam=part(parent,new T.CylinderGeometry(radius,radius,1,10),material)
 return (a,b)=>{
 const d=b.clone().sub(a)
 beam.position.copy(a).lerp(b,.5)
 beam.scale.y=d.length()
 beam.quaternion.setFromUnitVectors(up,d.normalize())
 }
}
function ring(parent,radius,y,mat,thickness=.016){
 const o=part(parent,new T.TorusGeometry(radius,thickness,8,36),mat,0,y,0)
 o.rotation.x=Math.PI/2
 return o
}
// Rigid leaves have constant dimensions. Their hinges sweep opposite arcs
// as the two arrays unfold. Hubble's flexible blankets unroll from reels.
function arrayWing(side,y,len,width,count,roll=false,root=.33,surface=cells){
 const leaves=[],w=len/count
 const axle=bar(craft,steel,.025)
 for(let i=0;i<count;i++){
 const leaf=part(craft,new T.BoxGeometry(w,width,.016),surface)
 const edge=part(craft,new T.CylinderGeometry(.013,.013,width+.042,10),i?steel:clampMetal)
 for(const j of [-1,1])part(leaf,new T.BoxGeometry(w,.012,.024),ivory,0,j*width/2,0)
 part(leaf,new T.BoxGeometry(.008,width,.022),metal)
 leaves.push({leaf,edge})
 }
 const tip=part(craft,new T.CylinderGeometry(roll?.038:.013,roll?.038:.013,width+.036,10),steel)
 rig.drives.push((t,age)=>{
 const lag=side===1?0:3
 const u=roll?run(age,-1250+lag*144,580):index===25?run(age,69,55):run(age,14+lag,34)
 const lift=roll?run(age,-1460,70):index===25?run(age,69,12):run(age,9+lag,11)
 const hinge=new V(side*(root+.14*lift),y,0)
 axleStart.set(side*(root-.09),y,0)
 axle(axleStart,hinge)
 for(let i=0;i<count;i++){
 const {leaf,edge}=leaves[i]
 const f=roll?u:run(u,i*.055,1-(count-1)*.055)
 const angle=roll?0:(i%2?-1:1)*(1-f)*1.51
 const chord=new V(side*Math.cos(angle),0,Math.sin(angle))
 const length=roll?w*(.017+.983*f):w
 edge.position.copy(hinge)
 leaf.position.copy(hinge).addScaledVector(chord,length*.5)
 leaf.rotation.y=-side*angle
 if(roll)leaf.scale.x=length/w
 hinge.addScaledVector(chord,length)
 }
 tip.position.copy(hinge)
 })
}
const axleStart=new V()
function wings(y,len,width,count,roll=false,root=.33,surface=cells){
 for(const s of [-1,1])arrayWing(s,y,len,width,count,roll,root,surface)
}
function boom(a,b,to,radius,m,delay,duration){
 const rod=bar(craft,m,radius)
 const extended=b.clone().sub(a)
 const fold=new T.Quaternion().setFromUnitVectors(extended.clone().normalize(),to.normalize())
 const end=a.clone()
 rig.drives.push((t,age)=>{
 end.copy(extended).applyQuaternion(new T.Quaternion().slerp(fold,1-run(age,delay,duration))).add(a)
 rod(a,end)
 })
 return end
}
function busDetails(){
 ring(craft,.294,-.58,clampMetal)
 ring(craft,.266,.32,steel)
 for(let j=0;j<6;j++){
 const a=j*TAU/6
 const plate=part(craft,new T.BoxGeometry(.19,.62,.045),j%2?ivory:gold,.266*Math.sin(a),-.14,.266*Math.cos(a))
 plate.rotation.y=a
 }
 part(craft,new T.CylinderGeometry(.09,.15,.13,20),dark,0,-.72)
}
function satelliteHardware(){
 if(index===0){
 for(let i=3;i<craft.children.length;i+=3){
 const mast=craft.children[i],joint=craft.children[i-1].position,brace=craft.children[i+1]
 const open=up.clone().applyQuaternion(mast.quaternion)
 const stowed=new V(open.x*.07,-1,open.z*.07).normalize()
 rig.drives.push((t,age)=>{
 const q=run(age,1+(i%2)*.5,8)
 const dir=stowed.clone().lerp(open,q).normalize()
 for(const o of [mast,brace]){
 const len=o.geometry.parameters.height
 o.quaternion.setFromUnitVectors(up,dir)
 o.position.copy(joint).addScaledVector(dir,len/2)
 }
 })
 }
 }else if(index===16){
 wings(.15,1.14,.46,4,true,.34,telescopeFinish().blanket)
 for(const s of [-1,1]){
 const tip=boom(new V(.3*s,-.52,0),new V(.78*s,-.7,.28),new V(0,-1,0),.018,steel,-1450,190)
 const dish=part(craft,new T.SphereGeometry(.142,18,8,0,TAU,0,1.3),ivory)
 rig.drives.push(()=>{dish.position.copy(tip);dish.rotation.z=-s*1.16})
 }
 }else if(index===14||index===15){
 const a=new V(0,-.2,0)
 attachVoyager()
 const cameraTip=boom(a,new V(1.55,-.56,0),new V(.16,-1,0),.025,metal,12,25)
 const cameraBox=part(craft,new T.BoxGeometry(.28,.25,.22),dark)
 const rtg=boom(a,new V(-1.54,-.54,0),new V(-.14,-1,0),.026,metal,6,26)
 const generator=bar(craft,dark,.106)
 boom(a,new V(-1.84,.85,-.8),new V(-.14,-1,.11),.014,ivory,34,32)
 rig.drives.push(()=>{
 cameraBox.position.copy(cameraTip)
 generator(a.clone().lerp(rtg,.58),rtg)
 })
 }else if(index===25){
 // The mirror and sunshield are still stowed at the end of the launch film.
 arrayWing(1,-.52,1.62,.35,5,false,.44)
 }else if(station()){
 if(index!==29)wings(.26,1.34,.46,4,false,.29)
 }else if(index===23){
 starlinkStack()
 }else if(index===12){
 const bus=rig.bus=new T.Group()
 sequenceGroup.add(bus)
 part(bus,new T.CylinderGeometry(.28,.35,.81,12),gold,0,-.17)
 ring(bus,.32,.2,steel)
 const original=craft.children.length
 wings(-.26,1.05,.44,4,false,.37)
 bus.add(...craft.children.slice(original))
 rig.canopy=part(craft,new T.SphereGeometry(.68,24,12,0,TAU,0,Math.PI/2),gold)
 rig.lines=Array.from({length:8},()=>bar(craft,ivory,.007))
 }else if([4,18,19,21,22,26].includes(index)){
 if([4,18,22].includes(index))busDetails()
 wings(-.19,index===19?1.64:1.12,.46,4,false,index===19?.51:.38)
 }else if([17,20,24].includes(index)){
 // Mars cruise stages carry fixed cells on a circular carrier.
 part(craft,new T.CylinderGeometry(.72,.72,.084,48),cells,0,.26)
 ring(craft,.72,.3,ivory)
 part(craft,new T.CylinderGeometry(.34,.7,.35,36),gold,0,.06)
 }else if(isSaturn()){
 ring(craft,.31,.34,steel)
 for(let i=0;i<4;i++){
 const a=i*TAU/4
 const x=.316*Math.sin(a),z=.316*Math.cos(a)
 part(craft,new T.BoxGeometry(.065,.092,.063),ivory,x,.17,z)
 }
 part(craft,new T.CylinderGeometry(.042,.065,.09,18),clampMetal,0,.866)
 }
}
function starlinkStack(){
 const body=part(craft,new T.BoxGeometry(.94,.06,.47),steel)
 const deck=part(craft,new T.BoxGeometry(.91,.02,.45),cells,0,.042)
 const leaf=part(craft,new T.BoxGeometry(.91,.018,.48),cells)
 const bus=part(craft,new T.BoxGeometry(.91,.018,.48),cells)
 const train=rig.train=[]
 for(let i=1;i<60;i++){
 const o=part(craft,body.geometry,i%2?metal:steel)
 train.push(o)
 }
 rig.drives.push((t,age)=>{
 const peel=run(age,0,32),open=run(age,40,36)
 for(const [k,o] of train.entries()){
 const i=k+1
 const spread=run(age,.2*i,32)
 o.visible=age<130
 o.position.set(-spread*(1+.05*i),-i*(.063+spread*.18)-peel*3.2-Math.max(0,age-30)*.22,spread*.38*Math.sin(i))
 o.rotation.z=spread*.3*Math.sin(i*.44)
 }
 const angle=(1-open)*Math.PI
 const outer=angle-Math.PI*(1-run(age,54,22))
 leaf.rotation.x=-angle;bus.rotation.x=-outer
 const hinge=new V(0,.068,.24)
 const half=new V(0,.24*Math.sin(angle),.24*Math.cos(angle))
 leaf.position.copy(hinge).add(half)
 bus.position.copy(leaf.position).add(half).add(new V(0,.022*(1-open)+.24*Math.sin(outer),.24*Math.cos(outer)))
 })
}

// Carrier coordinates use a 100-unit launch vehicle with its axis along +Y.
// The latch plane is shared by the adapter and the packed payload.
function prepareDeployment(){
 sequenceGroup.traverse(o=>o.geometry?.dispose())
 sequenceGroup.clear();sequenceGroup.add(workLight)
 const {mount,radius}=ship.userData
 const carrier=new T.Group()
 sequenceGroup.add(carrier)
 const scale=isSaturn()?5.4:isShuttle()?8:index===0?13:index===23?4.2:[14,15].includes(index)?5.6:index===25?5:7
 const depth=station()?1.28:isSaturn()?.655:index===0?.29:index===23?3.75:[14,15].includes(index)?2.13:index===25?.87:[17,20,24].includes(index)?.71:[4,18,22].includes(index)?.785:index===12?.575:1
 const base=isSaturn()?86.2:mount+1.25
 rig={carrier,scale,mount:new V(0,base+depth*scale,0),drives:[],locks:[]}
 if(index===9)rig.spacewalk=buildVoskhod()
 satelliteHardware()
 if(isShuttle()){
 prepareBay(carrier)
 return
 }
 const rim=radius*(isSaturn()?.83:.71)
 // Tripod supports bridge the clearance reserved for the folded Voyager booms.
 if(index===14||index===15){
 for(let i=0;i<3;i++){
 const a=i*TAU/3+.4
 bar(carrier,steel,.14)(new V(Math.cos(a)*rim,base,Math.sin(a)*rim),new V(Math.cos(a)*1.6,rig.mount.y-1.6,Math.sin(a)*1.6))
 }
 ring(carrier,1.6,rig.mount.y-1.6,clampMetal,.18)
 }
 part(carrier,new T.CylinderGeometry(rim,radius,1.08,32),steel,0,mount+.54)
 ring(carrier,rim,mount+1.1,clampMetal,.14)
 for(let i=0;i<12;i++){
 const a=i*TAU/12
 const joint=new T.Group()
 joint.rotation.y=a
 joint.position.set(rim*Math.sin(a),mount+1,rim*Math.cos(a))
 carrier.add(joint)
 part(joint,new T.BoxGeometry(.37,.84,.21),ivory,0,.24,0)
 part(joint,new T.CylinderGeometry(.13,.13,.52,8),clampMetal).rotation.z=Math.PI/2
 rig.locks.push(joint)
 }
 if(isSaturn()){
 const lm=rig.lm=lander.clone()
 rig.legs=[]
 // Fold landing struts against the descent stage inside the adapter.
 for(let i=5;i<13;i+=2){
 const leg=lm.children[i],foot=lm.children[i+1]
 leg.position.setLength(.4);leg.position.y=.07;leg.quaternion.identity()
 foot.position.copy(leg.position);foot.position.y=.46
 rig.legs.push({i,leg,foot,fold:leg.position.clone()})
 }
 part(lm,new T.CylinderGeometry(.11,.11,.14,18),ivory,0,.62)
 ring(lm,.11,.69,clampMetal)
 sequenceGroup.add(lm)
 }
}
// Fixed-length, two-link IK in the Blender stack frame (+Y nose, +Z dorsal).
// Each pose is reconstructed from mission time, including the wrist attitude.
function discoveryPose(age){
 const open=run(age,-2750,220),deploy=run(age,-2510,205)
 const reach=run(age,-2320,275),dock=run(age,-2045,145)
 const rise=run(age,-1849,370),roll=-.93*run(age,-1710,235)
 const withdraw=run(age,0,13),park=run(age,12,39)
 const mount=new V(0,32+5*rise,13+15.8*rise)
 const shoulder=new V(-3.54,46,13.19)
 const normal=new V(-.28,0,.96).applyAxisAngle(up,roll)
 const fixture=mount.clone().addScaledVector(normal,3.04)
 fixture.y-=2
 const grip=fixture.clone().addScaledVector(normal,(1-dock)*2+withdraw*2.35)
 grip.lerp(new V(-6,27,19),park)
 const direction=new V(0,-1,0).lerp(normal.clone().negate(),run(age,-2460,285)).normalize()
 direction.lerp(new V(0,-1,0),park).normalize()
 const wrist=new V(-3.54,22.1+2*deploy,13.19+6.6*deploy)
 wrist.lerp(grip.addScaledVector(direction,-2.55),reach)
 const axis=wrist.clone().sub(shoulder)
 const distance=axis.length()
 axis.normalize()
 const along=(11.8**2-12.1**2+distance**2)/(2*distance)
 const bend=new V(-.45,0,1)
 bend.addScaledVector(axis,-bend.dot(axis)).normalize()
 const elbow=shoulder.clone().addScaledVector(axis,along)
 elbow.addScaledVector(bend,Math.sqrt(Math.max(0,11.8**2-along**2)))
 return {open,doorAngle:open*2.49,mount,roll,shoulder,elbow,wrist,direction,fixture}
}
function prepareDiscovery(orbiter){
 const [port,starboard,upper,fore,snare]=['portDoor','starboardDoor','upperBoom','foreBoom','snare'].map(name=>orbiter.getObjectByName(name))
 const aft=new V(0,-1,0),rest=new T.Quaternion(0,0,1,0)
 function point(link,start,dir){
  link.position.copy(start)
  link.quaternion.setFromUnitVectors(aft,dir).multiply(rest)
 }
 rig.lift=(t,age)=>{
  const p=discoveryPose(age)
  rig.mount.copy(p.mount)
  rig.roll=p.roll
  port.rotation.y=-p.doorAngle
  starboard.rotation.y=p.doorAngle
  point(upper,p.shoulder,p.elbow.clone().sub(p.shoulder).normalize())
  point(fore,p.elbow,p.wrist.clone().sub(p.elbow).normalize())
  point(snare,p.wrist,p.direction)
 }
}
function prepareBay(carrier){
 const shuttle=index===16&&ship.getObjectByName('orbiter')
 if(shuttle?.getObjectByName('snare'))return prepareDiscovery(shuttle)
 // The orbital model has an open cargo bay. The launch model retains
 // its closed fuselage until the external tank has cleared.
 const orbiter=rig.orbiter=new T.Group()
 carrier.add(orbiter)
 function skin(profile,material,angle=0,arc=TAU){
 return part(orbiter,new T.LatheGeometry(profile.map(([y,r])=>new T.Vector2(r,y)),32,angle,arc),material,0,0,8)
 }
 skin([[2,0],[2,4.7],[10,4.6],[19,4.1]],ivory)
 skin([[19,4.1],[45,4.1]],ivory,Math.PI/2,Math.PI)
 skin([[45,4.1],[49,4.5],[53,3.8],[60,2.1],[62,1]],ivory)
 skin([[61,1.5],[62,1.1],[63,.1]],dark)
 part(orbiter,new T.BoxGeometry(5,2.7,.7),dark,0,51.4,12.1)
 part(orbiter,new T.BoxGeometry(8,26,.36),steel,0,32,8)
 for(let j=0;j<=8;j++)part(orbiter,new T.BoxGeometry(7.9,.15,.25),ivory,0,19+j*3.23,8.2)
 for(const x of [-2.4,0,2.4])part(orbiter,new T.CylinderGeometry(.8,1.54,3.8,16),dark,x,1,x===0?10:6.7)
 for(const side of [-1,1]){
 const shape=new T.Shape()
 shape.moveTo(3*side,7);shape.lineTo(22*side,7);shape.lineTo(21*side,11);shape.lineTo(8*side,27);shape.lineTo(3*side,41)
 const wing=part(orbiter,new T.ExtrudeGeometry(shape,{depth:.45,bevelEnabled:false}),ivory,0,0,6)
 part(wing,new T.BoxGeometry(14,1.1,.62),dark,12*side,8,.21)
 }
 const fin=new T.Shape()
 fin.moveTo(1,0);fin.lineTo(3,10);fin.lineTo(5,10);fin.lineTo(17,0)
 const rudder=part(orbiter,new T.ExtrudeGeometry(fin,{depth:.45,bevelEnabled:false}),ivory,0,0,11)
 rudder.rotation.set(Math.PI/2,0,Math.PI/2,'ZXY')
 const doors=[]
 for(const s of [-1,1]){
 const hinge=new T.Group()
 orbiter.add(hinge);hinge.position.set(s*4,32,8)
 const skin=part(hinge,new T.CylinderGeometry(4.2,4.2,26,18,1,true,0,Math.PI/2),ivory,-s*4)
 skin.rotation.y=s===1?0:-Math.PI/2
 doors.push(hinge)
 }
 const links=[bar(orbiter,ivory,.31),bar(orbiter,ivory,.31),bar(orbiter,steel,.22)]
 const joints=[0,1,2,3].map(()=>part(orbiter,new T.SphereGeometry(.52,16,10),steel))
 rig.lift=(t,age)=>{
 orbiter.visible=t>events[2][0]+35
 if(orbiter.visible)for(const o of ship.children)if(!o.userData.drop)o.visible=false
 const start=index===16?-1849:-340
 const rise=run(age,start,index===16?370:215)
 const opened=run(age,start-180,150)
 doors.forEach((door,i)=>door.rotation.y=(i?-1:1)*opened*2.15)
 const mount=rig.mount.set(0,32+rise*3,9+rise*20)
 const a=new V(3.2,44,10),target=mount.clone().add(new V(2.6,-2,0))
 const wrist=target.clone().add(new V(0,2,1.5))
 const retract=run(age,0,24)
 wrist.lerp(new V(3,27,13),retract)
 const delta=wrist.clone().sub(a)
 const normal=new V(0,delta.z,-delta.y).normalize()
 const elbow=a.clone().lerp(wrist,.5).addScaledVector(normal,Math.sqrt(Math.max(0,12.5**2-delta.lengthSq()/4)))
 const points=[a,elbow,wrist,target.lerp(new V(3,24.5,13),retract)]
 joints.forEach((o,j)=>o.position.copy(points[j]))
 links.forEach((link,j)=>link(points[j],points[j+1]))
 }
}
function fairingTime(){
 if(index===23)return events[2][0]
 if(isSaturn())return events[7][0]
 if(index<2)return events[2][0]+2
 if(suborbital())return events[1][0]-13
 return events[1][0]+6
}
function moveShell(o,t){
 if(o.userData.crown){
 const dt=t-(o.userData.escape?fairingTime()-6:198)
 o.visible=dt<14
 if(dt>0)o.position.set(dt*.85,dt*(1+.68*dt),0)
 return
 }
 const dt=t-fairingTime()
 o.visible=dt<42
 if(dt<=0||!o.visible)return
 const angle=o.userData.shell
 const out=new V(Math.sin(angle),0,Math.cos(angle))
 const hinge=out.clone().multiplyScalar(ship.userData.radius)
 hinge.y=ship.userData.mount
 o.quaternion.setFromAxisAngle(new V(out.z,0,-out.x),dt*(isSaturn()?.161:.088))
 o.position.copy(hinge).sub(hinge.clone().applyQuaternion(o.quaternion))
 o.position.addScaledVector(out,dt*(isSaturn()?1.4:2.1))
 o.position.y-=dt*(isSaturn()?.33:.9)
}
function apolloMotion(t,age){
 const dock=index===31?682.3:index===10?520.7:749.8
 const extract=t-events[8][0]
 const turn=run(age,85,157)
 const approach=run(age,242,dock-242)
 const distance=23*run(age,0,85)*(1-approach)
 // At contact the CSM nose is flush with the LM docking collar.
 const lmY=82+1.08+.31*4.35
 const contact=lmY+.69*4.35+.911*rig.scale
 const offset=distance+(contact-rig.mount.y)*approach
 return {dock,turn,offset,lmY,extract,retreat:Math.max(0,extract)*.91*run(extract,-6,26)}
}
function poseAssembly({t,age,shot,length,hidden,mid,inspect,pos,focus,trackMix,size,large,radial,body}){
 const sat=isSaturn(),shuttle=isShuttle(),attached=index===1
 const ap=sat?apolloMotion(t,age):null
 const after=ap?ap.extract:age
 const ended=cursor===events.length-1&&index<2
 const free=live?1:attached?0:run(after,shuttle?12:9,sat?72:shuttle?32:25)
 const depart=Math.max(0,after)
 ship.visible=!live&&!hidden&&!ended&&(attached||after<95)
 sequenceGroup.visible=!live&&!hidden&&!ended
 rig.carrier.visible=ship.visible
 for(const drive of rig.drives)drive(t,age)
 if(shuttle){
 rig.lift(t,age)
 ship.rotateY(-.83*run(t,545,90))
 if(index===16&&rig.roll!==undefined){
  // Track the port side while Canadarm lifts the telescope into sunlight.
  const pan=run(age,-2480,1030)
  const view=new T.Quaternion().setFromEuler(new T.Euler(.24,.86+.22*pan,-.86+.26*pan,'ZXY'))
  ship.quaternion.slerp(view,run(age,-2940,220)*(1-focus))
 }
 }
 for(const joint of rig.locks)joint.rotation.x=attached?0:run(after,-1.7,2.4)*1.3
 workLight.intensity=.82*shot.deploy+.28*shot.stage
 const frame=ship.quaternion.clone()
 const shift=mid*100*smooth((cursor-.64)/.22)
 const unit=attached&&age>0?mix(length/100,(.32+size*.014),1-shot.deploy):length/100
 const aim=new V(0,shift,0).lerp(rig.mount,attached&&age>0?1:shot.deploy)
 const mounted=rig.mount.clone().sub(aim).multiplyScalar(unit).applyQuaternion(frame).add(pos)
 if(age>0&&!attached)mounted.lerp(pos,free)
 const drift=ap?ap.retreat+ap.offset:attached?0:depart*(shuttle?1.36:index===0?3.25:1.65)
 const axis=shuttle?Zaxis:up
 const seat=mounted.clone().addScaledVector(axis.clone().applyQuaternion(frame),-drift*unit)
 if(!attached&&after>0)ship.rotateZ(.18*run(depart,6,46))
 ship.scale.setScalar(unit)
 ship.position.copy(seat).sub(rig.mount.clone().multiplyScalar(unit).applyQuaternion(ship.quaternion))
 if(ship.visible){
 // Keep the entire joined assembly above the horizon, never move the payload alone.
 const gap=ship.position.clone().sub(body.position).dot(radial)-body.scale.x
 let margin=clearanceUnits(ship,radial)*unit-gap
 if(attached){
 craft.quaternion.copy(frame)
 const available=mounted.clone().sub(body.position).dot(radial)-body.scale.x
 margin=Math.max(margin,clearanceUnits(craft,radial)*unit*rig.scale-available)
 }
 if(margin>-2){
 const lift=margin+2
 ship.position.addScaledVector(radial,lift)
 mounted.addScaledVector(radial,lift*(1-free))
 }
 }
 rig.carrier.position.copy(ship.position)
 rig.carrier.quaternion.copy(ship.quaternion)
 rig.carrier.scale.copy(ship.scale)
 // In the detailed stack the outer spacecraft and closed fairing already
 // include the visible exterior. Reveal deployment hardware at shell opening.
 const enclosed=ship.userData.launcher&&!shuttle&&t<fairingTime()
 if(enclosed)rig.carrier.visible=false
 craft.visible=!hidden&&!ended&&!enclosed&&(index!==16||age>-2750)
 craft.position.copy(mounted)
 craft.quaternion.copy(frame)
 if(shuttle)craft.rotateY(rig.roll??.93*run(Math.min(age,0),index===16?-1849:-340,index===16?370:215))
 // Apollo turns deliberately to dock with the lunar module.
 if(ap)craft.rotateZ(Math.PI*ap.turn)
 if(index===14||index===15){
 const presentation=new T.Quaternion().setFromEuler(new T.Euler(.95,-.42,-.22))
 craft.quaternion.slerp(presentation,free*shot.deploy)
 }
 if(live||focus>0)craft.quaternion.slerp(inspect,live?1:focus*free)
 const target=mix(size,large*(index===0?1.14:shuttle?1:index===23?.65:.84),shot.deploy)
 craft.scale.setScalar(mix(unit*rig.scale,target,free))
 if(ap){
 const lm=rig.lm
 lm.visible=!enclosed&&t<(itinerary.undock??itinerary.end-6500)
 if(itinerary.undock){
 const extend=run(t,itinerary.undock-513,260)
 for(const {i,leg,foot,fold} of rig.legs){
 leg.position.copy(fold).lerp(lander.children[i].position,extend)
 leg.quaternion.identity().slerp(lander.children[i].quaternion,extend)
 foot.position.copy(fold).setY(.46).lerp(lander.children[i+1].position,extend)
 }
 }
 lm.scale.setScalar(craft.scale.x*4.35/rig.scale)
 lm.quaternion.copy(craft.quaternion).multiply(new T.Quaternion().setFromAxisAngle(Zaxis,-Math.PI*ap.turn))
 // Follow the stack until contact, then constrain both collars to one point.
 // Blend the residual clearance correction while the CSM is still approaching.
 lm.position.set(0,ap.lmY,0).multiplyScalar(unit).applyQuaternion(frame).add(ship.position)
 const joined=craft.position.clone().addScaledVector(up.clone().applyQuaternion(craft.quaternion),craft.scale.x*.911+lm.scale.x*.69)
 lm.position.lerp(joined,run(age,ap.dock-45,45))
 fitVehicle(lm,body)
 }
 describeSequence(t,age,shot)
}
function sequenceText(t,age,shot){
 if(live||stageMix>.1)return ''
 if(shot.eva>.6)return t<5691?tr('Шлюз «Волга»','Volga airlock'):t<6280?tr('Алексей Леонов · «Беркут»','Alexei Leonov · Berkut'):tr('Возвращение в шлюз','Return to airlock')
 if(shot.undock>.55)return t<itinerary.undock?tr('Подготовка к расстыковке','Preparing to undock'):index===31?tr('Отделение Falcon','Falcon undocking'):tr('Отделение «Орла»','Eagle undocking')
 if(index===12){
 const left=events.at(-1)[0]-t
 if(left<2140&&left>1800)return tr('Отделение спускаемого аппарата','Descent capsule separation')
 if(left<=1800&&left>1630)return tr('Наполнение парашюта','Parachute inflation')
 }
 if(shot.deploy<.65){
 if(shot.stage>.87){
 const first=Math.abs(t-events[1][0])<35
 if(t>=fairingTime()&&t<fairingTime()+15&&!isShuttle())return tr('Сброс обтекателя','Fairing jettison')
 return events[first?1:2][en?2:1]
 }
 return ''
 }
 if(isShuttle()){
 if(index===29)return age<0?tr('Манипулятор поднимает Unity','Arm lifts Unity'):tr('Перенос к стыковочному узлу','Transfer to docking port')
 if(age<-2510)return tr('Открытие грузового отсека','Payload bay doors opening')
 if(age<-2045)return tr('Подвод манипулятора Canadarm','Canadarm approaches Hubble')
 if(age<-1849)return tr('Захват телескопа','Grappling Hubble')
 if(age<-1460)return tr('Подъём телескопа','Lifting the telescope')
 if(age<-1250)return tr('Разворот антенн','Antenna deployment')
 if(age<-230)return tr('Развёртывание солнечных батарей','Solar arrays unrolling')
 return age<0?tr('Подготовка к отделению','Preparing for release'):age<20?tr('Освобождение захвата','Arm releases telescope'):tr('Свободный полёт','Free flight')
 }
 if(isSaturn()){
 const dock=index===31?682.3:index===10?520.7:749.8
 if(age<0)return tr('Подготовка к разделению','Preparing for separation')
 if(age<85)return tr('Сброс панелей адаптера','Adapter panels jettisoned')
 if(age<242)return tr('Разворот корабля на 180°','CSM turnaround · 180°')
 if(age<dock)return tr('Сближение с лунным модулем','Approaching lunar module')
 return t<events[8][0]?tr('Стыковка с лунным модулем','Docked to lunar module'):tr('Извлечение лунного модуля','Lunar module extraction')
 }
 if(index===1)return tr('Спутник остаётся на ступени','Spacecraft stays attached to core')
 if(t<fairingTime())return tr('Завершение разгона','End of powered flight')
 if(t<fairingTime()+10)return tr('Сброс обтекателя','Fairing jettison')
 if(age<-2)return tr('Подготовка к отделению','Preparing for separation')
 if(age<1)return tr('Размыкание замков','Release latches opening')
 if(index===0&&age<11)return tr('Раскрытие четырёх антенн','Four antennas deploying')
 if(index===23&&age<40)return tr('Разделение спутников','Satellite stack dispersal')
 if([14,15].includes(index)&&age>=6&&age<73)return voyagerPhase(age)
 if([4,12,18,19,21,22,23,25,26,27,28,30].includes(index)){
 if(age<(index===25?69:9))return tr('Отход от ступени','Clearing the upper stage')
 if(age<(index===25?124:index===23?76:51))return tr('Развёртывание солнечных батарей','Solar arrays deploying')
 return tr('Батареи развёрнуты','Solar arrays deployed')
 }
 return age<14?tr('Отход от ступени','Clearing the stage'):tr('Самостоятельный полёт','Free flight')
}
function describeSequence(t,age,shot){
 const label=$('#sequence'),text=sequenceText(t,age,shot)
 label.hidden=!text
 if(text&&label.textContent!==text)label.textContent=text
}

// Hand off tracking from Columbia to Eagle without moving either docking port
// on the undocking frame. The active lander takes the attached model's pose.
function undockEagle(age,pos,body){
 const radial=pos.clone().sub(body.position).normalize()
 const axis=up.clone().applyQuaternion(craft.quaternion)
 const away=run(age,0,175)
 const port=craft.scale.x*.911+rig.lm.scale.x*.69
 lander.scale.lerp(rig.lm.scale,1-run(age,190,360))
 lander.quaternion.slerp(rig.lm.quaternion,1-run(age,20,255))
 lander.position.copy(pos).addScaledVector(axis,port*(1-away))
 craft.visible=age<235
 // Inspection changes the model orientation, not its orbital plane.
 const departure=axis.clone().projectOnPlane(radial).normalize()
 craft.position.addScaledVector(departure,-away*(port+craft.scale.x*age*.046))
 fitVehicle(craft,body)
}
function venusDescent(t,body,radial,focus,inspect){
 const age=t-events.at(-1)[0]+2100
 const {bus,lines,canopy}=rig
 const axis=up.clone().applyQuaternion(craft.quaternion)
 const detach=run(age,0,145)
 bus.visible=age<340
 bus.scale.copy(craft.scale)
 bus.position.copy(craft.position).addScaledVector(axis,-Math.max(0,age)*.043*craft.scale.x)
 bus.quaternion.copy(craft.quaternion)
 bus.rotateX(detach*.42)
 fitVehicle(bus,body)
 craft.position.addScaledVector(axis,.49*(1-detach)*craft.scale.x)
 const q=new T.Quaternion().setFromUnitVectors(up,radial)
 q.multiply(new T.Quaternion().setFromAxisAngle(Zaxis,1.24*run(age,2091,9)))
 craft.quaternion.slerp(q.slerp(inspect,focus),detach)
 craft.scale.multiplyScalar(mix(1,.72,detach*(1-focus)))
 const stretch=run(age,300,46)*(1-run(age,1920,15))
 const inflate=run(age,310,65)*(1-run(age,1910,23))
 canopy.visible=stretch>0
 canopy.scale.set(inflate,.61*stretch,inflate)
 canopy.position.y=.27+1.15*stretch
 lines.forEach((cable,i)=>{
 const a=i*TAU/lines.length
 cable(new V(0,.27,0),new V(.68*inflate*Math.cos(a),canopy.position.y,.68*inflate*Math.sin(a)))
 })
}

// Voskhod 2. Local +X points through Volga's outer hatch.
function buildVoskhod(){
 const ball=(parent,m,x,y,z,a,b=a,c=a)=>{
  const o=part(parent,new T.SphereGeometry(1,24,16),m,x,y,z)
  o.scale.set(a,b,c)
  return o
 }
 ball(craft,steel,0,0,0,.46)
 part(craft,new T.CylinderGeometry(.31,.48,.52,32),dark,0,-.55)
 for(let i=0;i<6;i++)ring(craft,.32+i*.033,-.31-i*.098,metal,.012)
 ring(craft,.46,0,clampMetal)
 for(const side of [-1,1]){
  ball(craft,ivory,side*.34,-.43,0,.115,.18,.115)
  bar(craft,metal,.009)(new V(side*.27,-.6,0),new V(side*.57,-.99,0))
 }
 ball(craft,metal,-.13,.14,.407,.155,.155,.057)
 ball(craft,dark,-.13,.14,.43,.119,.119,.048)
 ball(craft,blue,-.13,.14,.446,.09,.09,.038)
 const lock=new T.Group()
 craft.add(lock)
 lock.position.x=.39
 lock.rotation.z=-Math.PI/2
 part(lock,new T.CylinderGeometry(.225,.225,.94,36,1,true),ivory,0,.47)
 for(let i=0;i<=12;i++)ring(lock,.226,i*.078,i%6?metal:steel,i%6?.008:.019)
 for(const side of [-1,1])part(lock,new T.BoxGeometry(.025,.92,.026),clampMetal,side*.16,.47,.16)
 const hinge=new T.Group()
 hinge.name="Volga hatch"
 lock.add(hinge)
 hinge.position.set(-.23,.95,0)
 part(hinge,new T.CylinderGeometry(.232,.232,.038,36),steel,.23)
 part(hinge,new T.CylinderGeometry(.18,.18,.04,36),ivory,.23,.015)
 const suit=new T.Group()
 craft.add(suit)
 ball(suit,ivory,0,0,0,.115,.17,.092)
 part(suit,new T.BoxGeometry(.18,.255,.105),metal,0,.02,-.102)
 ring(suit,.092,.133,steel,.016)
 ball(suit,ivory,0,.226,0,.117,.127,.117)
 ball(suit,clampMetal,0,.228,.045,.108,.096,.092)
 ball(suit,dark,0,.228,.06,.098,.085,.089)
 ball(suit,metal,-.035,.26,.139,.032,.009,.006)
 part(suit,new T.BoxGeometry(.127,.072,.036),steel,0,.044,.091)
 part(suit,new T.BoxGeometry(.048,.019,.01),clampMetal,0,.05,.111)
 const limbs=[-1,1].map(side=>{
  const arm=new T.Group(),leg=new T.Group()
  suit.add(arm,leg)
  arm.position.set(side*.108,.095,0)
  leg.position.set(side*.054,-.11,0)
  ball(arm,ivory,0,-.064,0,.049,.107,.05)
  ball(arm,ivory,0,-.192,.02,.044,.093,.045)
  ring(arm,.039,-.251,steel,.009).position.z=.02
  ball(arm,metal,0,-.293,.03,.044,.054,.04)
  ball(leg,ivory,0,-.078,0,.06,.122,.061)
  ball(leg,ivory,0,-.23,-.025,.052,.11,.053)
  ball(leg,steel,0,-.324,0,.054,.047,.09)
  return {side,arm,leg}
 })
 suit.name='Leonov'
 const tether=new T.Group()
 craft.add(tether)
 const line=Array.from({length:26},()=>bar(tether,clampMetal,.009))
 return (t,weight,span,pose)=>{
  const extend=run(t,570,180)
  lock.scale.y=.09+.91*extend
  lock.visible=t<6900
  lock.position.x=.39+4*run(t,6580,320)
  hinge.rotation.z=2.36*run(t,5293,280)*(1-run(t,6420,125))
  const out=run(t,5620,290),back=run(t,6180,240)
  const drift=out*(1-back),phase=(t-5691)*.009
  suit.visible=t>5620&&t<6420
  tether.visible=suit.visible&&drift>.25
  suit.position.set(.91+1.54*drift,.32*Math.sin(phase)*drift,.055*drift)
  suit.rotation.set(.16*drift,-.21*drift,-Math.PI/2+Math.PI*run(t,5880,375)+.27*Math.sin(phase)*drift)
  for(const {side,arm,leg} of limbs){
   arm.rotation.z=side*drift*(1.12+side*.4+.24*Math.cos(phase))
   leg.rotation.z=side*drift*(.23+side*.12*Math.sin(phase))
   leg.rotation.x=side*drift*.29
  }
  const end=new V(0,-.085,.09).applyQuaternion(suit.quaternion).add(suit.position)
  const start=new V(1.33,-.18,.08)
  let prev=start
  line.forEach((segment,i)=>{
   const u=(i+1)/line.length
   const next=start.clone().lerp(end,u)
   next.y-=Math.sin(Math.PI*u)*(.48+.13*Math.cos(phase))*drift
   next.z+=.13*Math.sin(2*Math.PI*u)*drift
   segment(prev,next)
   prev=next
  })
  craft.quaternion.slerp(pose,weight)
  craft.scale.setScalar(mix(craft.scale.x,span*.265*Math.sqrt(viewZoom),weight))
  craft.position.x-=craft.scale.x*(.52+.58*drift)*weight
  workLight.intensity+=weight*1.35
 }
}
