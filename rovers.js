// Local coordinates in metres. +X points along the exit route.
function roverLanding(i,{scene,group,box,tube,ball,rod,ease,mix,clip,vehicle,exhaust,platform}){
 const luna=i===2,path=i===3,crane=i===4||i===5,yutu=i===8,vikram=i===9
 const foil=0xd6a042,steel=0xa8afb4,black=0x202431,white=0xe6e4da,cell=0x172d58
 const sides=[-1,1],pi=Math.PI
 const land=group(scene),car=group(scene),jets=[],cords=[],bags=[],petals=[]
 const [length,width,r,track,half,deck,start,edge,run]={
  2:[1.65,1.42,.255,.8,.85,1.32,0,1.25,3],
  3:[.65,.45,.065,.205,.235,.24,.89,1.38,.95],
  4:[2.15,1.48,.25,1.1,1.1,0,0,0,1],
  5:[2.25,1.52,.263,1.1,1.1,0,0,0,1],
  8:[1.32,.85,.15,.43,.57,platform?1.92:1.55,0,platform?1.36:1.1,1.7],
  9:[.87,.58,.075,.36,.33,.79,.53,1.02,2.1]
 }[i]
 const solar=(parent,x,y,z,w,d)=>{
  const panel=group(parent,x,y,z)
  box(panel,steel,0,0,0,w,.026,d)
  for(let j=0;j<8;j++)for(let k=0;k<4;k++)
   box(panel,cell,w*((j+.5)/8-.5),.016,d*((k+.5)/4-.5),w*.119,.009,d*.235)
  return panel
 }
 function engine(parent,x,y,z,size){
  const mount=group(parent,x,y,z)
  mount.scale.setScalar(size)
  tube(mount,black,0,0,0,.09,.28,.18)
  tube(mount,steel,0,-.13,0,.185,.03)
  if(exhaust){jets.push(exhaust(mount,-.14,.18));return mount}
  const jet=tube(mount,0xffcf82,0,-.73,0,.145,1.2,.012)
  jet.material.emissive.setHex(0xf57521)
  jets.push(jet)
  return mount
 }
 const ramp=group(land,edge,deck),tip=group(ramp),lift=group(land,edge,deck)
 const slope=Math.atan2(deck,run),span=Math.hypot(deck,run)
 if(crane){
  box(land,foil,0,0,0,2.35,.48,1.55)
  for(const s of sides){
   box(land,steel,0,.1,s*.87,2.95,.15,.16)
   for(const d of sides){
    ball(land,white,s*.72,.19,d*.55,.39)
    box(land,foil,s*1.25,0,d*.95,.55,.3,.85)
    for(const n of sides)engine(land,s*1.25,-.23,d*.99+n*.21,1).rotation.x=-d*.43
   }
  }
  for(const [x,z] of [[-.74,-.55],[-.74,.55],[.8,0],[.21,.62]])
   cords.push(tube(scene,z===.62?foil:white,x,0,z,z===.62?.021:.011,1))
 }else if(path){
  // The rover rides on the inside face of a hinged petal.
  for(let j=0;j<3;j++){
   const pivot=group(land);pivot.rotation.y=j*2*pi/3
   const leaf=group(pivot,.4,deck)
   petals.push(leaf)
   for(let k=0;k<12;k++){
    const width=1.36-k*.086
    box(leaf,steel,.045+k*.09,-.045,0,.091,.072,width)
    box(leaf,cell,.045+k*.09,-.004,0,.083,.01,width-.024)
   }
   for(const s of sides)bags.push(ball(pivot,0xdec7a4,.57,.45,s*.34,.68))
   bags.push(ball(pivot,white,.28,1.05,0,.63))
  }
  tube(land,foil,0,.12,0,.51,.22)
  box(land,white,-.1,.38,0,.38,.28,.47)
 }else if(platform){
  land.add(platform)
  if(yutu)jets.push(exhaust(land,.33,.32))
  else for(const s of sides)for(const d of sides){
   const bell=group(land,s*.68,.18,d*.68)
   jets.push(exhaust(bell,0,.14))
  }
 }else{
  const body=group(land)
  if(luna){
   tube(body,foil,0,.84,0,.93,.8)
   for(let j=0;j<8;j++)ball(body,steel,Math.cos(j*pi/4)*.85,.78,Math.sin(j*pi/4)*.85,.35)
   box(body,steel,0,deck-.05,0,2.5,.1,1.96)
   engine(body,0,.39,0,1.45)
  }else{
   box(body,foil,vikram?-.46:0,.74,0,vikram?1.06:2.18,1.36,1.82)
   box(body,steel,.51,deck-.05,0,1.02,.1,1.64)
   for(const s of sides){
    box(body,foil,.53,.88,s*.81,1,.95,.25)
    solar(body,-.14,.92,s*.96,1.55,.8).rotation.x=s*pi/2
    for(const d of sides)engine(body,d*.64,.22,s*.56,.75)
   }
   rod(body,white,[-.72,1.34,.65],[-.72,1.96,.65])
   tube(body,white,-.72,1.97,.65,.27,.12,.04).rotation.z=.62
  }
  for(const s of sides)for(const d of sides){
   const foot=[s*1.57,.08,d*1.57]
   tube(land,foil,...foot,.15,.1,.25)
   rod(land,steel,[s*.83,1.13,d*.79],foot,.058)
   rod(land,white,[s*.42,.51,d*.85],foot,.031)
  }
 }
 if(!crane){
  const segment=vikram?span/2:yutu?run:span
  tip.position.x=segment
  for(const part of vikram?[ramp,tip]:[yutu?lift:ramp]){
   for(const s of sides){
    box(part,steel,segment/2,-.024,s*track,segment,.048,r*1.5)
    for(let j=0;j<16;j++)box(part,white,segment*(j+.5)/16,.002,s*track,.014,.006,r*1.4)
   }
   for(const k of [.06,.5,.94])box(part,black,segment*k,-.045,0,.04,.04,track*2)
  }
 }
 const arms=yutu?sides.map(s=>rod(land,steel,[edge,deck,s*track],[edge+1,deck,s*track],.034)):[]
 const h=luna?1.46:path?.29:crane?1.07:yutu?.73:.45
 const wheels=[]
 let mast,lid,wings=[]
 if(vehicle){
  car.add(vehicle)
 }else{
  mast=group(car,length*.32,h,-width*.26);lid=group(car,-.84,h)
  if(luna){
   tube(car,white,0,.99,0,.97,.89,.66)
   for(const y of [.64,1.21,1.41])tube(car,steel,0,y,0,.7+(y-.64)*.39,.045)
   tube(lid,cell,.91,0,0,.94,.045)
   for(let k=-6;k<=6;k++)box(lid,steel,.91+k*.135,-.025,0,.009,.009,2*Math.sqrt(.86-(k*.135)**2))
   for(const s of sides){
    box(car,steel,.89,1.17,s*.21,.18,.17,.19)
    tube(car,black,1,1.17,s*.21,.062,.1).rotation.z=pi/2
   }
   rod(car,white,[.42,h,.54],[.42,2.15,.54],.024)
   tube(car,white,.42,2.17,.54,.27,.15,.034).rotation.z=-.9
  }else{
   box(car,crane?white:foil,0,(h+r*2)/2,0,length,h-r*2,width)
   if(path){
    solar(car,0,h,0,.65,.48)
    rod(car,steel,[-.18,h,.19],[-.18,.52,.19],.008)
    for(const s of sides)ball(car,black,-.328,.23,s*.145,.03)
    tube(car,steel,.35,.17,0,.052,.09).rotation.z=pi/2
   }else{
    const scale=crane?1:yutu?.58:.36
    mast.scale.setScalar(scale)
    tube(mast,white,0,.47,0,.065,.94)
    box(mast,white,0,.93,0,.27,.22,.62)
    for(const s of sides)tube(mast,black,.15,.93,s*.21,.076,.1).rotation.z=pi/2
    if(crane){
     box(car,foil,0,h,0,length,.04,width)
     const power=group(car,-1.34,1.03)
     power.rotation.z=-1.24
     tube(power,steel,0,0,0,.19,.82)
     for(let j=0;j<8;j++)box(power,black,0,0,0,.56,.76,.019).rotation.y=j*pi/8
     box(mast,white,0,1.16,0,.34,.29,.34)
     tube(mast,black,.19,1.16,0,.116,.08).rotation.z=pi/2
     tube(car,white,-.58,1.31,.41,.22,.14,.08).rotation.z=.45
     rod(car,white,[1,.86,-.61],[1.34,.63,.54],.083)
     rod(car,steel,[1.34,.63,.54],[1.4,.89,-.29],.072)
     tube(car,black,1.43,.88,-.36,.19,.31).rotation.z=pi/2
     if(i===5)box(car,white,.38,1.19,.57,.47,.21,.23)
    }else for(const s of yutu?sides:[-1]){
     const hinge=group(car,0,h,s*width/2)
     solar(hinge,0,0,s*width*.45,length,width*.9)
     wings.push({hinge,s})
    }
   }
  }
  for(const s of sides)for(const a of luna?[-1,-1/3,1/3,1]:[-1,0,1]){
   const x=a*half,z=s*track,w=group(car,x,r,z)
   const axle=rod(car,steel,[0,h*.64,s*width*.42],[x,r,z],r*.14)
   const count=i===5?48:crane?24:16
   tube(w,luna?steel:black,0,0,0,r*.94,r*.86).rotation.x=pi/2
   tube(w,steel,0,0,s*r*.44,r*.45,r*.1).rotation.x=pi/2
   for(let j=0;j<count;j++){
    const tread=group(w);tread.rotation.z=j*2*pi/count
    const rib=box(tread,luna?white:0x49505a,0,r*.96,0,r*.08,r*.08,r*.91)
    rib.rotation.y=crane?.28*Math.sin(j*pi/2):0
    if(j%2===0&&j<16)box(tread,black,0,r*.24,s*r*.51,r*.055,r*.39,r*.04)
   }
   wheels.push({w,x,z,axle,s})
  }
 }
 const shadow=tube(scene,0x423634,0,.005,0,length*.68,.008)
 const height=x=>deck*(1-clip((x-edge)/run))
 return (t,pose)=>{
  const down=ease(t),open=ease(t-1),exit=ease(t-2),drive=ease(t-3)
  const bounce=path?Math.abs(Math.cos(t*9.5))*2.6*(1-down)+.24*(1-open):0
  land.position.set(crane?-12*exit:0,crane?8.6+5*(1-down)-.75*open+7*exit:path?bounce:4*(1-down),0)
  land.rotation.z=crane?.52*exit:0
  jets.forEach(j=>{
   if(exhaust)return j(crane?1:1-ease((t-.97)*25),t*10)
   j.visible=crane||t<1
   j.scale.y=.85+.15*Math.sin(t*82)
  })
  cords.forEach(c=>{
   c.visible=t<=2
   c.scale.y=.67+6.11*open
   c.position.y=land.position.y-c.scale.y/2
  })
  const petalAngle=1.88*(1-ease((t-1.23)*2))
  petals.forEach(p=>p.rotation.z=petalAngle)
  bags.forEach(b=>{b.scale.setScalar(1-ease((t-1)*3));b.visible=t<1.34})
  ramp.visible=!path||t>1.7
  ramp.rotation.z=path?-slope:mix(1.47,-slope,open)
  if(path)ramp.scale.x=Math.max(.001,ease((t-1.7)/.3))
  tip.rotation.z=-pi*(1-ease((t-1.34)/.66))
  if(lid)lid.rotation.z=1.73*open
  if(mast)mast.rotation.z=pi/2*(1-(crane?ease((t-2.37)/.63):open))
  wings.forEach(({hinge,s})=>hinge.rotation.x=-s*(vikram?1.27*open:1.55*(1-open)))
  const lower=ease((t-1.64)/.36)
  lift.position.y=deck*(1-lower)

  lift.scale.x=yutu?Math.max(.001,ease((t-1)*4)):1
  arms.forEach(arm=>{
   arm.position.set(edge+.5*lift.scale.x,deck*(1-lower/2),arm.position.z)
   arm.scale.y=Math.hypot(lift.scale.x,deck*lower)
   arm.rotation.z=-pi/2-Math.atan2(deck*lower,lift.scale.x)
  })
  const origin=yutu?(edge+run/2)*ease((t-1.25)/.39):start
  const x=crane?6*drive:mix(origin,edge+run+half+r*2,exit)+length*3*drive
  const onLeaf=path&&t<1.74
  const pitch=onLeaf?petalAngle:crane||yutu?0:Math.atan2(height(x+half)-height(x-half),2*half)
  const floor=crane?land.position.y-1.74-6.11*open-7*exit:
   land.position.y+(yutu?lift.position.y:onLeaf?deck+.49*Math.sin(pitch):(height(x-half)+height(x+half))/2)
  car.position.set(onLeaf?.4+.49*Math.cos(pitch):x,floor,0)
  car.rotation.z=pitch
  for(const {w,x:dx,z,axle,s} of wheels){
   const offset=crane?1.1*r*(1-open):yutu||onLeaf?0:
    (height(x+dx*Math.cos(pitch))-floor+land.position.y-dx*Math.sin(pitch))/Math.cos(pitch)
   w.position.y=r+offset
   w.rotation.z=-(x-start)/r
   const anchor=new T.Vector3(dx*.34,h*.7,s*width*.42)
   const v=w.position.clone().sub(anchor)
   axle.position.copy(anchor).addScaledVector(v,.5)
   axle.scale.y=v.length()/axle.geometry.parameters.height
   axle.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
  }
  shadow.visible=!vehicle&&floor<.04
  shadow.position.x=x
  if(pose)Object.assign(pose,{land,car,open,drive,exit,floor})
  const follow=ease((t-1.65)/.85)
  const wide=crane?mix(7,12,open)*(1-.55*ease((t-2.08)/.63)):path?3.9:luna?5.7:4.7
  return [mix(path?.35:0,car.position.x,follow),
   crane?mix((land.position.y+floor)/2,1,ease((t-2.08)/.63)):
    mix(land.position.y+(path?.64:1.34),floor+h*(luna?.86:.64),follow),
   mix(wide,length*(luna?3.12:2.25),crane?ease(t-2):follow)]
 }
}
