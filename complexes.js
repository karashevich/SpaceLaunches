// Local coordinates in metres. Batch repeated structural members by geometry.
const padShapes={
 cone:new T.ConeGeometry(1,1,24),beam:new T.BoxGeometry(),tank:new T.CylinderGeometry(1,1,1,24),
 dome:new T.SphereGeometry(1,24,16),ring:new T.TorusGeometry(1,.025,8,64),
 hill:new T.DodecahedronGeometry(1,1)
}
const padPaint=new T.MeshStandardMaterial({roughness:.74})
function structure(parent,build){
 const batches={}
 function part(shape,color,x,y,z,a,b,c,rotation){
  const matrix=new T.Matrix4().compose(new V(x,y,z),rotation||new T.Quaternion(),new V(a,b,c))
  ;(batches[shape]??=[]).push([matrix,new T.Color(color)])
 }
 function beam(color,x,y,z,X,Y,Z,width){
  const d=new V(X-x,Y-y,Z-z),len=d.length()
  part('beam',color,(x+X)/2,(y+Y)/2,(z+Z)/2,width,len,width,new T.Quaternion().setFromUnitVectors(new V(0,1,0),d.normalize()))
 }
 build(part,beam)
 for(const [shape,items] of Object.entries(batches)){
  const mesh=new T.InstancedMesh(padShapes[shape],padPaint,items.length)
  items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
  parent.add(mesh)
 }
}
function clearStructure(group){
 group.traverse(o=>{if(o.isInstancedMesh)o.dispose()})
 group.clear()
}
const arms=[],feet=[]
function buildComplex(group,id,type,L){
 const terrain=complexes[id][2],r7=type==='r7',small=id==='Blandine'
 const grey=0x69757c,light=0xd4d8d6,dark=0x283237,red=0xb43b23,gold=0xf5ad36,green=0x596759
 const base=r7?0:small?.5:type==='saturn'||type==='shuttle'?8:4
 const span=small?1:L*.15
 const signs=[-1,1]
 structure(group,(part,beam)=>{
  const box=(...args)=>part('beam',...args)
  function tower(x,z,h,w,color,levels,closed=false){
   const step=h/levels,a=w/2,b=w*.052
   for(const s of signs)for(const t of signs)box(color,x+s*a,h/2,z+t*a,b,h,b)
   for(let i=0;i<levels;i++){
    const y=step*i
    box(grey,x,y+step,z,w*1.14,b,w*1.14)
    if(closed)box(i%4===0?0x628593:light,x,y+step*.5,z,w*.85,step*.94,w*.87)
    for(const s of signs){
     beam(color,x-s*a,y,z+a,x+s*a,y+step,z+a,b*.66)
     beam(color,x+s*a,y,z-a,x+s*a,y+step,z+a,b*.66)
     box(gold,x,y+step+b*2,z+s*w*.56,w*1.14,b*.34,b*.34)
    }
   }
   box(light,x,h+w*.48,z,b*.5,w,b*.5)
   box(0xff4116,x,h+w,z,b,b,b)
  }
  function tank(x,z,r,h){
   part('tank',light,x,h/2,z,r,h,r)
   part('dome',light,x,h,z,r,r*.48,r)
   for(const y of [.12,.78,.96])part('tank',grey,x,h*y,z,r*1.02,.16,r*1.02)
   box(dark,x+r*.8,h*.5,z+r*.64,.22,h,.22)
  }
  // Sunken flame channel, concrete retaining walls and approach apron.
  const gap=r7?6:span*.5
  for(const s of signs){
   box(0x696b69,s*(gap+span),-.36,0,span*2,.7,span*6)
   box(grey,s*gap,-3,-span,.45,6,span*5)
   box(gold,s*(gap+.5),.03,0,.12,.05,span*5)
   if(base)box(dark,s*gap,base/2,0,gap*.65,base,gap*2.7)
   box(grey,0,base-.22,s*gap,gap*2.7,.44,gap*.45)
  }
  box(dark,0,-6,-span,gap*2,.3,span*5)
  // Maintenance walkways, safety rails, hold-down pedestals and utility lines.
  for(const s of signs){
   if(base){
    box(grey,s*gap,base-.25,0,gap*.92,.5,gap*2.7)
    for(let i=-5;i<=5;i++){
     box(gold,s*gap*1.45,base+.5,i*gap*.26,.055,1,.055)
     box(light,s*gap*1.9,.05,i*gap*.46,gap*.45,.05,.11)
    }
    box(gold,s*gap*1.45,base+1,0,.07,.07,gap*2.6)
    for(const t of signs){
     box(dark,s*gap*.59,base-.31,t*gap*.44,gap*.78,.62,gap*.24)
     box(gold,s*gap*.52,base+.16,t*gap*.44,.34,.32,.34)
    }
   }
   for(let j=0;j<4;j++){
    const x=s*(gap*1.7+.42*j)
    box(j===0?red:light,x,.43,-gap*3,.22,.22,gap*5)
    box(grey,x,base*.5+.24,-gap*.5,.21,base+.26,.21)
   }
  }
  if(r7||type==='proton'){
   for(let i=0;i<120;i++)box(dark,0,.07,8+i*.72,3.8,.15,.25)
   for(const s of signs)box(grey,s*.76,.2,51,.12,.17,87)
  }
  if(r7){
   // Four hinged support trusses around the launch ring.
   part('ring',green,0,.35,0,6,6,6,new T.Quaternion().setFromAxisAngle(new V(1,0,0),Math.PI/2))
   for(let j=0;j<4;j++){
    const pivot=new T.Group(),arm=new T.Group()
    pivot.rotation.y=j*Math.PI/2+.24
    arm.position.x=6.7;pivot.add(arm);group.add(pivot);arms.push(arm)
    structure(arm,(piece,strut)=>{
     const h=L*.49,dx=L*.065-6.7
     for(const s of signs){
      strut(green,0,0,s,dx,h,s*.45,.42)
      strut(green,3,0,s,dx,h,s*.45,.3)
      for(let i=0;i<7;i++){
       const u=i/7,v=(i+1)/7
       strut(green,dx*u,u*h,s*(1-.55*u),dx*v+3*(1-v),v*h,s*(1-.55*v),.18)
      }
     }
     piece('beam',gold,dx,h,0,.72,.56,1.3)
     piece('beam',green,2,.65,0,4,1.3,2.4)
    })
   }
   tower(-7,-5,L*.76,2.3,green,9)
   for(const s of signs){
    tower(s*13,-10,11,4,green,4)
    for(let i=0;i<2;i++)beam(green,s*(11+i*3),10,-10,s*(18+i*3),16,-13,.48)
   }
  }else if(type==='saturn'){
   tower(-13,-5,121,11,red,18)
   box(red,-8,122,-5,32,1.6,2)
   box(light,-15,125,-5,.5,9,.5)
   box(dark,-13,60,-6,4,120,4)
   beam(red,-15,129,-5,7,123,-5,.34)
   for(const y of [20,32,43,54,67,78,89,99,109]){
    box(red,-7,y,-3,10,.88,3)
    box(light,-4.5,y+.7,-3,3,1.1,2)
   }
  }else if(type==='shuttle'){
   tower(-12,-7,81,10,grey,12)
   tower(-26,-13,52,13,grey,7,true)
   box(light,-17,32,-14,17,32,9)
   for(const y of [19,40,52,61])box(grey,-7,y,-4,11,1.4,4)
   beam(light,-12,81,-7,-12,105,-7,.6)
  }else if(type==='falcon'){
   tower(0,-5,51,3.8,dark,14)
   for(const s of signs){
    box(light,s*1.5,26,-3,.4,50,.4)
    box(dark,s*2.5,49,-1,.42,.8,4)
   }
  }else if(small||id==='LC-5'){
   tower(-span,-span*.4,L*.91,span*.42,red,8)
   box(grey,-span*.6,L*.78,-span*.4,span*.72,.26,.4)
   if(!small){
    tower(-26,-18,28,7,red,7)
    part('dome',0x989585,34,0,-36,12,5,12)
    box(dark,34,2,-25,7,.6,.35)
   }
  }else{
   const enclosed=['921','101','LC-2','SLP','M-V'].includes(id)
   const height=L*({'M-V':1.26,'921':1.58,'101':1.82,'LC-2':1.35,SLP:1.75,'ELA-3':1.11,'LC-17B':1.04,'LC-41':1.28}[id]||.92)
   const paint=enclosed?0x387494:id==='LC-17B'?red:grey
   tower(-span*1.32,-span*.6,height,span*(enclosed?1.32:.78),paint,12,enclosed)
   for(let i=1;i<=5;i++)box(paint,-span*.81,base+L*i*.16,-span*.42,span*.94,.65,span*.38)
   if(type==='proton'||id==='LC-41'||id==='LC-17B')tower(span*3,-span*3,L*1.18,span*1.2,grey,10)
   if(id==='ELA-3')for(const s of signs)beam(light,0,47,-8,s*4,43,-2,.53)
  }
  if(id==='31/6')tower(7,-6,25,2.4,green,8)
  if(id==='LC-39B')tank(68,-19,7,23)
  if(id==='LC-39A'||id==='LC-39B'){
   // Crawlerway and elevated water supply.
   for(const s of signs)box(0x958880,s*8,.04,165,11,.16,280)
   part('dome',light,-82,70,-38,11,7,11)
   for(const s of signs)for(const t of signs)box(light,-82+s*4,34,-38+t*4,1.25,68,1.25)
  }
  const radius=Math.max(24,span*4)
  for(const s of signs){
   if(!small&&!['saturn','shuttle','red'].includes(type))for(const t of signs){
    const x=s*radius,z=t*radius*.82,h=L*(id==='SLC-41'?1.75:1.24)
    tower(x,z,h,Math.max(1.2,L*.032),light,9)
    beam(grey,x,h*.8,z,x*1.65,0,z*1.36,.085)
   }
   for(let i=0;i<4;i++){
    const x=s*(radius+16+i*13),z=-radius-32
    tank(x,z,4,7+i%2*4)
    box(grey,x,.8,z/2,.36,.34,-z)
   }
   for(let j=0;j<6;j++){
    const x=s*(radius+50+j*36),z=-120-j%3*35
    box(light,x,6,z,30,12,25)
    box(grey,x,12,z,31,.6,26)
    box(dark,x,8,z+12.6,26,1.4,.2)
   }
  }
  if(terrain==='ridge'||terrain==='forest'||terrain==='island'){
   for(let i=0;i<180;i++){
    const a=i*2.4,r=380+i*4
    if(id!=='LC-2'&&Math.sin(a)>.42)continue
    part('hill',i%2?0x314d39:0x3e5942,r*Math.sin(a),-12,r*Math.cos(a),116,(terrain==='ridge'?125:21)*(1+.45*Math.sin(i)),125)
   }
  }
 })
 return base
}

function buildRecovery(barge,booster){
 structure(barge,(part,beam)=>{
  const box=(...args)=>part('beam',...args)
  box(0x892c21,0,-3.3,0,38,2,91)
  box(0x202830,0,-1.3,0,38,2.5,91)
  box(0x394147,0,-.08,0,51,.16,68)
  for(const s of [-1,1]){
   box(0xe4ac42,s*24,.02,0,.24,.05,68)
   for(const t of [-1,1]){
    box(0xb8c3c6,s*13,1.4,t*39,7,3,8)
    box(0x212a32,s*13,3,t*39,6,.35,7)
    beam(0xaaaaaa,s*17,0,t*41,s*17,8,t*41,.18)
   }
  }
  for(const r of [6,16])part('ring',r===6?0xffba39:0xe8e5d6,0,.035,0,r,r,.8,new T.Quaternion().setFromAxisAngle(new V(1,0,0),Math.PI/2))
  for(const s of [-1,1])beam(0xffffff,s*2,.07,-3,-s*2,.07,3,.32)
 })
 booster.add(ship.children[0].clone())
 if(!ship.userData?.launcher)structure(booster,(part,beam)=>{
  for(let i=0;i<8;i++){
   const a=i*TAU/8
   part('tank',0x222526,1.7*Math.cos(a),.25,1.7*Math.sin(a),.57,1.2,.57)
  }
  part('tank',0x272d32,0,60,0,3.04,8,3.04)
  for(const s of [-1,1])for(const t of [-1,1]){
   for(let i=0;i<=6;i++){
    beam(0x343b42,s*(2+i*.34),54,t*1,s*(2+i*.34),54,t*3,.11)
    beam(0x343b42,s*2,54,t*(1+i*.33),s*4,54,t*(1+i*.33),.11)
   }
  }
 })
 for(let j=0;j<4;j++){
  const pivot=new T.Group(),leg=new T.Group()
  pivot.rotation.y=j*Math.PI/2+.68
  leg.position.set(2.6,1,0);pivot.add(leg);booster.add(pivot);feet.push(leg)
  structure(leg,(part,beam)=>{
   for(const s of [-1,1])beam(0x242931,0,0,s*1.35,10,-4,0,.52)
   beam(0x636e76,0,10,0,10,-4,0,.55)
   part('beam',0x171d24,10,-4,0,1.8,.5,1.25)
  })
 }
}

// Last metres of atmospheric recovery. The pilot and descent module of
// Vostok came down separately. Follow the pilot after ejection.
const recoverySites={
 31:['sea','Тихий океан · «Аполлон-15»','Pacific Ocean · Apollo 15'],
 2:['steppe','Степь · район Орска','Steppe near Orsk'],
 3:['sea','Атлантический океан','Atlantic Ocean'],
 5:['steppe','Под Энгельсом · Юрий Гагарин','Near Engels · Yuri Gagarin'],
 6:['sea','Атлантический океан','Atlantic Ocean'],
 7:['steppe','Алтай · Валентина Терешкова','Altai · Valentina Tereshkova'],
 8:['desert','Сахара','Sahara'],
 9:['forest','Пермская тайга','Perm region · Taiga'],
 19:['steppe','Внутренняя Монголия','Inner Mongolia']
}
function buildDescent(id,groundGroup,cargo,chute){
 const [zone]=recoverySites[id]
 const pilot=id===5||id===7
 structure(groundGroup,(part,beam)=>{
  if(zone==='sea')return
  for(let i=0;i<260;i++){
   const angle=i*2.4,r=13+(i*137%101)
   const x=r*Math.sin(angle),z=r*Math.cos(angle)
   if(zone==='forest'){
    const h=4+i%9
    part('tank',0x463c32,x,h*.4,z,.18,h*.8,.18)
    for(let j=0;j<3;j++)part('cone',0x2a4639,x,h*(.45+j*.19),z,2-j*.43,h*.53,2-j*.43)
   }else part('hill',zone==='desert'?0xc1936c:0x807342,x,.02,z,1,.25+i%4*.11,.82)
  }
 })
 structure(cargo,(part,beam)=>{
  const white=0xe6e1d4,black=0x2e3336,suit=0xe86521
  if(pilot){
   part('dome',white,0,1.67,0,.2,.22,.21)
   part('dome',black,.03,1.67,.13,.16,.135,.11)
   part('dome',suit,0,1.17,0,.28,.44,.2)
   part('beam',0x887662,0,1.2,-.18,.45,.61,.22)
   for(const s of [-1,1]){
    beam(suit,.12*s,.93,0,.15*s,.12,.17,.19)
    beam(suit,.22*s,1.38,0,.44*s,1.72,.1,.14)
    part('beam',black,.15*s,.08,.23,.2,.16,.34)
   }
  }else if(id===31){
   part('cone',0x878888,0,1.9,0,1.95,3.8,1.95)
   part('tank',0x3f3936,0,.19,0,1.96,.28,1.96)
   part('tank',0xc8cacb,0,2.7,0,.66,.48,.66)
   part('tank',black,0,2.98,0,.57,.13,.57)
   for(let i=0;i<5;i++){
    const a=TAU*i/5
    part('dome',0x172636,Math.sin(a),1.81,Math.cos(a),.21,.22,.21)
   }
  }else if(zone==='sea'||id===19){
   part('cone',black,0,1.67,0,1.14,3.3,1.14)
   part('tank',black,0,.46,0,.95,.8,.95)
   part('tank',white,0,2.1,0,.43,.65,.43)
   part('tank',0x545353,0,.13,0,1,.22,1)
  }else{
   const r=id===8?.35:id===2?.62:1.15
   part('dome',0x726f62,0,r,0,r,r,r)
   part('tank',black,0,r*1.72,0,r*.61,r*.21,r*.61)
  }
 })
 if(id===31){
  for(let i=0;i<3;i++){
   const rig=new T.Group()
   buildApolloCanopy(rig);chute.add(rig)
  }
  return
 }
 buildCanopy(chute)
 chute.userData.attach=pilot?1.43:id===8?.6:id===2?1:2.25
}
// A single curved fabric panel, repeated around a vented crown. Shared
// geometry is retained with the other pad shapes between mission changes.
function buildApolloCanopy(parent){
 const count=32
 if(!padShapes.gore){
  const fabric=new T.PlaneGeometry(1,1,6,16),p=fabric.attributes.position
  for(let i=0;i<p.count;i++){
   const angle=p.getX(i)*TAU/count,e=(.5+p.getY(i))*1.485
   const billow=Math.cos(p.getX(i)*Math.PI)
   const r=(4+.12*billow)*Math.cos(e)
   p.setXYZ(i,r*Math.sin(angle),9+2.6*Math.sin(e)+.086*billow,r*Math.cos(angle))
  }
  fabric.computeVertexNormals()
  padShapes.gore=fabric
 }
 structure(parent,(part,beam)=>{
  for(let i=0;i<count;i++){
   const a=i*TAU/count,q=new T.Quaternion().setFromAxisAngle(new V(0,1,0),a)
   part('gore',i%8<4?0xf9f4e3:0xeb4818,0,0,0,1,1,1,q)
   const x=Math.sin(a-TAU/(2*count)),z=Math.cos(a-TAU/(2*count))
   beam(0xfaf2d4,x*.08,0,z*.08,x*4,9,z*4,.014)
  }
 })
}
function buildCanopy(chute){
 structure(chute,(part,beam)=>{
  for(let i=0;i<24;i++){
   const a=i*TAU/24,x=Math.sin(a),z=Math.cos(a)
   const paint=i%6<3?0xf0ede2:0xd95423
   beam(0xe4dacc,x*.35,0,z*.35,x*4,9,z*4,.024)
   for(let j=0;j<8;j++){
    const u=j*Math.PI/16,v=(j+1)*Math.PI/16
    beam(paint,4*x*Math.cos(u),9+2.6*Math.sin(u),4*z*Math.cos(u),4*x*Math.cos(v),9+2.6*Math.sin(v),4*z*Math.cos(v),1.06*Math.cos(u))
   }
  }
 })
}

// Vostok's return sphere is 2.3 m across. The hatch faces the tracking camera.
function buildVostokReturn(field){
 const sphere=new T.Group(),lid=new T.Group(),seat=new T.Group(),canopy=new T.Group()
 field.add(sphere,lid,seat)
 structure(sphere,part=>{
  part('dome',0x554a40,0,1.15,0,1.15,1.15,1.15)
  const front=new T.Quaternion().setFromAxisAngle(new V(1,0,0),Math.PI/2)
  part('tank',0x171719,0,1.15,1,.59,.32,.59,front)
  part('ring',0xb7aa94,0,1.15,1.17,.61,.61,.61)
  part('tank',0x746e64,0,2.24,0,.37,.14,.37)
  for(let i=0;i<16;i++){
   const a=TAU*i/16
   part('dome',0xe4ded3,.61*Math.cos(a),1.15+.61*Math.sin(a),1.18,.024,.024,.024)
  }
 })
 structure(lid,part=>{
  part('dome',0x918574,0,0,0,.61,.61,.14)
  part('dome',0x212933,0,0,.12,.19,.19,.05)
 })
 structure(seat,part=>{
  part('beam',0x454947,0,1.18,-.34,.66,1.45,.18)
  part('beam',0x34383a,0,.66,0,.68,.14,.78)
  for(const x of [-.32,.32])part('tank',0xbdb6a9,x,1.18,-.39,.06,1.58,.06)
 })
 buildCanopy(canopy)
 sphere.add(canopy)
 return {sphere,lid,seat,canopy}
}
