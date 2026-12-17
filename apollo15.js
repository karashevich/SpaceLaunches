// The rover and suits come from the existing surface exhibits. Everything,
// including loose equipment, is posed from the fractional flight log index.
import {wheelDust} from './explorer-stage.js'
const T=globalThis.THREE,V=T.Vector3,pi=Math.PI,lerp=T.MathUtils.lerp
const ease=x=>T.MathUtils.smoothstep(x,0,1)
const between=(s,a,b)=>ease((s-a)/(b-a))
const yaw=-pi/4,vertical=new V(0,1,0)
const world=(x,y,z)=>new V(x,y,z).applyAxisAngle(vertical,yaw)
const shot=(x,y,z,size,a,e)=>[...world(x,y,z).toArray(),size,a+yaw,e]
const blend=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t))

function roverRig(root,group,separate){
 const [unused,car]=root.children,[pilot]=car.children
 unused.visible=pilot.visible=false
 car.position.setScalar(0);car.rotation.set(0,0,0)
 const wheels=car.children.filter(o=>/^LRV_[FR][LR]/.test(o.name))
 car.remove(pilot,...wheels)
 // The export combines triangles by material, except for the four hubs.
 const seat=separate(car,p=>p.y>.77&&p.z>-.72&&p.z<.24)
 const equipment=separate(car,p=>p.y>1.08)
 // The centre rails span ±.76 m. Keep their full length on the centre frame.
 const front=separate(car,p=>p.z>.78)
 const rear=separate(car,p=>p.z<-.78)
 const hinge=(parent,y,z,part)=>{
  const joint=group(parent,0,y,z),offset=group(joint,0,-y,-z)
  offset.add(part)
  return [joint,offset]
 }
 const [nose,f]=hinge(car,.49,.78,front),[tail,r]=hinge(car,.49,-.78,rear)
 const [backs]=hinge(car,.77,-.44,seat),[mast]=hinge(f,1.08,.96,equipment)
 car.add(pilot)
 const hubs=wheels.map(w=>{
  const pivot=group(w.position.z>0?f:r,...w.position.toArray())
  pivot.add(w);w.position.setScalar(0)
  return pivot
 })
 return {car,pilot,pose(s,distance){
  tail.rotation.x=-2.62*(1-between(s,4.05,4.52))
  nose.rotation.x=2.62*(1-between(s,4.42,4.91))
  backs.rotation.x=1.36*(1-between(s,5,5.51))
  mast.scale.y=.035+.965*between(s,5.32,5.95)
  for(const hub of hubs)hub.rotation.x=distance/.409
 }}
}

function suit(actor,pilot){
 const joints=[],seated={}
 function scan(model,visit){
  model.traverse(o=>{
   const m=/^(Hip|Knee|Ankle|Shoulder|Elbow|PLSS_•_spine)(\d+)$/.exec(o.name)
   if(m)visit(o,m[1],m[1].startsWith('PLSS')?0:+m[2]%2)
  })
 }
 scan(pilot,(o,k,i)=>seated[k+i]=o.quaternion.clone())
 scan(actor,(o,k,i)=>joints.push([o,k,i]))
 return (p,heading,step,seat,reach,bend)=>{
  actor.position.copy(p);actor.quaternion.setFromAxisAngle(vertical,heading)
  const swing=Math.sin(step*pi)
  for(const [joint,k,i] of joints){
   const side=i?1:-1,stride=swing*side,knee=.13+.43*Math.max(0,stride)
   const x={Hip:-knee*.48-stride*.49,Knee:knee,Ankle:-knee*.52,
    Shoulder:-.18-.97*reach+.26*stride,Elbow:-.4-.26*reach}[k]??bend
   joint.rotation.set(x,0,k==='Shoulder'?side*.14:k==='Hip'?side*.085:0)
   joint.quaternion.slerp(seated[k+i],seat)
  }
  actor.position.y+=.045*swing*swing*(1-seat)
 }
}

function mesh(parent,geometry,color,metalness=0){
 const o=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.54,metalness,side:T.DoubleSide}))
 o.castShadow=o.receiveShadow=true;parent.add(o)
 return o
}
function line(parent,r,color){
 const o=mesh(parent,new T.CylinderGeometry(r,r,1,10),color,.36)
 return (a,b)=>{
  const v=b.clone().sub(a)
  o.scale.y=v.length();o.position.lerpVectors(a,b,.5)
  o.quaternion.setFromUnitVectors(vertical,v.normalize())
 }
}
function hand(actor,side){
 let elbow
 actor.traverse(o=>{if(/^Elbow\d+$/.test(o.name)&&+o.name.slice(-1)%2===side)elbow=o})
 return ()=>elbow.localToWorld(new V(0,-.37,.04)).applyAxisAngle(vertical,-yaw)
}

// Station 6. The collector leans into the cut, lifts, then tips the scoop
// over an open sample bag held by the second suit.
function geology(frame,actors,car,group){
 const tools=group(frame),tray=group(tools),bag=group(frame)
 const grip=hand(actors[0],0),hold=hand(actors[1],1),retrieve=hand(actors[1],0)
 const shaft=line(tools,.016,0xe2dfd3)
 mesh(tray,new T.BoxGeometry(.265,.018,.155),0xd7d9de,.66)
 for(const side of [-1,1])mesh(tray,new T.BoxGeometry(.26,.061,.012),0xd7d9de,.65).position.set(0,.026,side*.075)
 const load=mesh(tray,new T.SphereGeometry(.094,12,8),0x554f49)
 load.scale.set(1,.46,.74);load.position.y=.018
 const paper=mesh(bag,new T.CylinderGeometry(.132,.082,.29,8,1,true),0xe5e0cd)
 paper.position.y=-.145
 const label=document.createElement('canvas');label.width=label.height=128
 const ctx=label.getContext('2d')
 ctx.fillStyle='#eee9d9';ctx.fillRect(0,0,128,128);ctx.fillStyle='#25262a'
 ctx.font='bold 62px monospace';ctx.fillText('167',8,86)
 const tag=mesh(bag,new T.PlaneGeometry(.156,.156),0xffffff)
 tag.material.map=new T.CanvasTexture(label);tag.position.set(0,-.115,.126)
 const soil=mesh(bag,new T.CircleGeometry(.122,16),0x49413b)
 soil.rotation.x=-pi/2
 const grains=new T.InstancedMesh(new T.IcosahedronGeometry(.009),load.material,90)
 grains.frustumCulled=false;tools.add(grains)
 const scar=mesh(frame,new T.CircleGeometry(1,20),0x413c36)
 scar.rotation.x=-pi/2;scar.position.set(-.15,.011,27.8)
 return (s,cycle,dig)=>{
  tools.visible=s>=11&&s<11.9
  bag.visible=s>=11&&s<14
  scar.visible=s>=11.1
  scar.scale.set(.19*between(s,11.1,11.18)+.08*between(s,11.54,11.63),.086,1)
  if(!bag.visible)return
  const stow=between(s,11.86,12.16),unload=between(s,13.28,13.45)
  const rack=car.localToWorld(new V(.64,1.11,-1.23)).applyAxisAngle(vertical,-yaw)
  const glove=s<13?hold():retrieve()
  bag.position.copy(glove).add(new V(s<13?-.105:.08,-.043,0)).lerp(rack,stow-unload)
  bag.position.lerp(new V(2.18,.29,7.89),between(s,13.55,13.76))
  bag.rotation.y=0
  soil.position.y=-.267+.095*(between(s,11.3,11.38)+between(s,11.74,11.82))
  if(!tools.visible)return
  const lift=between(cycle,.34,.61),tip=between(cycle,.62,.79),reset=between(cycle,.79,1)
  const handPos=grip()
  const target=bag.position.clone().add(new V(-.04,.264,0))
  tray.position.set(-.31+.37*between(s,11.19,11.35),.034+.53*(1-dig),handPos.z)
  tray.position.lerp(target,lift-reset)
  tray.rotation.z=-1.26*(tip-reset)
  const socket=tray.localToWorld(new V(-.12,0,0)).applyAxisAngle(vertical,-yaw)
  const handle=handPos.clone().sub(socket)
  shaft(socket,handle.setLength(Math.max(.79,handle.length())).add(socket))
  load.visible=cycle>.26&&tip<.72
  grains.visible=tip>0&&tip<1
  const matrix=new T.Matrix4()
  for(let i=0;i<grains.count;i++){
   const u=T.MathUtils.clamp(tip*2-i/90,0,1)
   const p=tray.position.clone().lerp(bag.position,u*u)
   p.x+=.052*(1-u)+.031*Math.sin(i);p.y-=.027+.08*u;p.z+=.04*Math.cos(i)
   grains.setMatrixAt(i,matrix.makeTranslation(p.x,p.y,p.z))
  }
  grains.instanceMatrix.needsUpdate=true
 }
}

export function createTraverse({scene,ship,lower,ascent,moon,actors,people,rover,command,group,separate,impressions}){
 const frame=group(scene)
 frame.add(rover)
 const rig=roverRig(rover,group,separate),{car}=rig
 frame.rotation.y=yaw
 const crew=actors.map(actor=>suit(actor,rig.pilot))
 const sample=geology(frame,actors,car,group)
 const strapGroup=group(frame)
 const straps=actors.map((actor,i)=>({top:line(strapGroup,.013,0xf5ebca),end:line(strapGroup,.013,0xe4dab9),grip:hand(actor,1-i)}))
 const paths=[]
 for(const dx of [-.9,.9]){
  const radius=2-dx
  paths.push([dx,6,0,19,0],[0,0,0,pi*radius,0,(stamp,u)=>{
   stamp.rotation.y=pi*u
   stamp.position.set(2-radius*Math.cos(pi*u),.009,25+radius*Math.sin(pi*u))
  }],[4-dx,25,0,-19,0])
 }
 const trail=impressions(frame,paths,.19,.205,.216)
 const dustRoot=group(car),spray=wheelDust(dustRoot)
 const csm=group(scene)
 csm.quaternion.setFromUnitVectors(new V(-8.35,2.27,5.68).normalize(),new V(0,-1,0))
 command.position.set(4.82,-1.67,-2.36);csm.add(command)
 return s=>{
  const docking=s>=19
  csm.visible=docking;lower.visible=!docking
  frame.visible=!docking
  frame.position.copy(ship.position)
  frame.quaternion.copy(ship.quaternion)
  frame.rotateY(yaw)
  for(const actor of actors)actor.visible=false
  if(docking){
   const gap=13*(1-between(s,19,20))+3*between(s,20.86,21)
   ship.position.set(0,500,0);ascent.position.y=0
   csm.position.set(0,506.6+gap,0)
   moon.visible=true
   return {altitude:110000,shot:[0,509+gap*.5,0,21+gap,-.55+.58*(s-19),.08]}
  }
  // One compressed loop per EVA. At the day cuts, start again at Falcon.
  const day=s<9?1:s<14?2:3
  const out=day===1?between(s,7,8):day===2?between(s,9,10):between(s,14,14.43)
  const turn=day===1?between(s,8.34,8.58):day===2?between(s,12.2,12.45):between(s,14.43,14.61)
  const home=day===1?between(s,8.58,9):day===2?between(s,12.45,13):between(s,14.61,15)
  const deploy=between(s,4,5),tilt=1-between(s,4.15,4.92)
  const angle=turn*pi,x=2-2*Math.cos(angle),z=2.24+3.76*deploy+19*(out-home)+2*Math.sin(angle)
  const distance=19*(out+home)+2*angle
  car.position.set(x,1.56*(1-deploy)+.55*Math.sin(pi*deploy),z)
  car.rotation.set(tilt*1.52,angle,0,'YXZ')
  rig.pose(s,distance)
  const speed=Math.min(1,9*(out*(1-out)+turn*(1-turn)+home*(1-home)))
  dustRoot.position.z=5-distance;spray(distance/2,speed)
  for(let i=0;i<6;i++)trail(i,[out,turn,home][i%3])
  // Two loads into sample bag 167. Resolve each scoop from log time.
  const cycle=(s-11-(s>=11.44?.44:0))/.44
  const dig=between(cycle,0,.2)-between(cycle,.34,.61)
  strapGroup.visible=s>=4&&s<5
  for(let j=0;j<2;j++){
   const actor=actors[j],side=j?1:-1
   const walk=between(s,3.31+j*.39,3.6+j*.39)
   const board=between(s,6+j*.18,6.76+j*.18)
   const away=between(s,10+j*.12,10.36+j*.12)-between(s,12.02,12.2)
   const collect=between(s,10.38+j*.06,10.98)-between(s,11.84,12.02)
   const unload=between(s,13,13.3)-between(s,13.72,14)
   const park=between(s,15,15.23+j*.045)
   const seat=board-away-unload-park
   const back=between(s,15.24+j*.16,15.48+j*.19)
   const ladder=s<4?(s-3-j*.39)*.54/.31:.54-(s-15.48-j*.19)*.67/.33
   actor.visible=ladder>=-.13&&s<16
   if(!actor.visible)continue
   if(s<4&&!walk||back===1){
    people[j](ladder,side,1,back>0)
    actor.position.add(new V(2.2,0,7.76))
    continue
   }
   const shift=1.42-.21*between(s,5,5.4)+.24*Math.sin(pi*collect)
   const a=side*lerp(shift,.39,seat),b=lerp(1.65*(1-deploy),-.19,seat)
   let pos=new V(a,.91-.088*seat+.23*Math.sin(pi*seat),b).applyAxisAngle(vertical,angle)
   pos.add(new V(x,0,z))
   pos.lerp(new V(.99*side,.91,27.49),collect)
   pos.x+=.22*side*Math.sin(pi*collect)
   pos.z+=1.49*unload
   pos.x-=side*(.36*unload+.39*Math.sin(pi*unload))
   const base=world(pos.x,pos.y,pos.z),foot=new V(0,.91,4.48)
   if(walk<1)base.lerp(foot,1-walk)
   if(back>0)base.lerp(foot,back)
   const heading=yaw+angle-side*(pi/2)*(1-seat)-side*.98*Math.sin(pi*collect)
   const stride=walk*8+deploy*4+board*2+away*2+collect*6+park*2+back*6
   const reach=s<6?.94*walk:collect*(j?.94:.29+.54*(1-dig))+.55*unload
   crew[j](base,lerp(heading,pi,back),stride,seat,reach,.1+(j?.06:.62*dig)*collect)
   if(strapGroup.visible){
    const mount=car.localToWorld(new V(side*.85,.5,-.55)).applyAxisAngle(vertical,-yaw)
    straps[j].top(new V(side*.8,2.96,2.1),mount)
    straps[j].end(mount,straps[j].grip())
   }
  }
  sample(s,cycle,dig)
  if(s<2.35||s>=17)return
  const wide=[0,3.36,0,12.4,-.54,.08]
  const ladder=[0,2.4,3.96,6.4,-1.03,.12]
  const bay=shot(0,1.57-.47*deploy,3.15+2.65*deploy,5.94,.55-.92*deploy,.21)
  let camera=blend(wide,ladder,between(s,2.35,2.94))
  camera=blend(camera,bay,between(s,3.49,4))
  camera=blend(camera,shot(0,1.04,6,4.28,-.85,.29),between(s,5,5.97))
  if(s>=7){
   const az=day===1?-.85+1.62*out:day===2?.71-.54*out:-1.26
   camera=shot(x,1.06,z,4.35+1.8*speed,az+turn*.75,.18+.14*speed)
   const survey=between(s,8,8.22)-between(s,8.34,8.6)
   camera=blend(camera,shot(0,.84,27,7.8,2.84,.49),survey)
   camera=blend(camera,shot(0,1.14,27.49,3.4,-.23,.22),between(s,10.3,11)-between(s,11.82,12))
   camera=blend(camera,shot(0,.98,27.7,2.33,-.23,.23),between(s,11.02,11.29)-between(s,11.78,11.9))
   const unload=between(s,12.9,13.24)-between(s,13.79,14)
   camera=blend(camera,shot(3.52,1.05,7.6,3.38,-.16,.27),unload)
   const rille=between(s,14.22,14.42)-between(s,14.58,14.83)
   camera=blend(camera,shot(x+2,1.14,z,9.3,-1.58,.53),rille)
   camera=blend(camera,ladder,between(s,15.14,15.59))
   camera=blend(camera,wide,between(s,15.94,16.9))
  }
  return {altitude:0,shot:camera}
 }
}
