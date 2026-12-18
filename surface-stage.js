import {loadAssets,release,reflection,terrain} from './explorer-stage.js'

import {createTraverse} from './apollo15.js'

const T=globalThis.THREE,pi=Math.PI,lerp=T.MathUtils.lerp
const clip=x=>T.MathUtils.clamp(x,0,1),ease=x=>T.MathUtils.smoothstep(x,0,1)
function group(parent,x=0,y=0,z=0){
 const node=new T.Group()
 parent.add(node);node.position.set(x,y,z)
 return node
}

// The static site meshes converge at a seam behind their fixed camera.
// Use continuous terrain for a moving camera, with denser samples near the ship.
function lunarGround(drive){
 const geometry=new T.PlaneGeometry(2,2,288,288)
 const pos=geometry.attributes.position
 const distance=u=>24*u+120*u**7+410*u**25
 const rims=[[13,-11,5],[-10,-14,5.5],[1,-18,8],[16,8,5],[-15,5,4],[32,-14,12],[-4,27,9]]
 const hash=(x,y)=>{
  const v=Math.sin(x*109.3+y*203.1)*42351.78
  return v-Math.floor(v)-.5
 }
 function noise(x,z){
  const u=Math.floor(x),v=Math.floor(z),a=ease(x-u),b=ease(z-v)
  return lerp(lerp(hash(u,v),hash(u+1,v),a),lerp(hash(u,v+1),hash(u+1,v+1),a),b)
 }
 for(let i=0;i<pos.count;i++){
  const x=distance(pos.getX(i)),z=-distance(pos.getY(i)),r=Math.hypot(x,z)
  const edge=ease((r-11)/8),far=ease((r-19)/63)
  let y=.006*noise(x*3,z*3)+(.008+.14*edge)*noise(x,z)
  y+=edge*(.52*noise(.32*x,.32*z)+.27*noise(.54*x,.54*z))
  y+=far*(6*noise(.042*x,.042*z)+3*noise(.103*x,.103*z)+1.3*noise(.24*x,.24*z)+1.4)
  y=lerp(y,7*noise(.012*x,.012*z),ease((r-82)/120))
  for(const [a,b,size] of rims){
   const d=Math.hypot(x-a,z-b)/size
   if(d<1.6)y+=edge*size*(.077*Math.exp(-21*(d-1)**2)-.18*Math.max(0,1-d*d))
  }
  if(drive){
   const u=(x+z)*Math.SQRT1_2,v=(z-x)*Math.SQRT1_2
   // Leave a level traverse between the crater rim and a winding rille.
   const crater=Math.hypot(u-1,v-39)/7.8
   const channel=(u-16-2*Math.sin(.17*v))/5.3
   y+=.26*Math.exp(-32*(crater-1)**2)-3.4*Math.max(0,1-crater**2)
   y-=4.6*Math.max(0,1-channel**2)**2
   y+=11*Math.exp(-((u+34)**2+(v-47)**2)/850)*(.74+noise(.08*x,.08*z))
   y*=Math.max(ease((Math.abs(u-2)-5)/5),ease((v-31)/5),ease((-v-7)/9))
  }
  pos.setXYZ(i,x,y,z)
 }
 return new T.Mesh(geometry)
}

// Expanding, translucent exhaust. The bright core is confined to the nozzle.
function exhaust(parent,y,r){
 const mount=group(parent,0,y,0)
 const shader=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
  uniforms:{power:{value:0},phase:{value:0}},
  vertexShader:`varying vec2 v;varying float soft;
   void main(){v=uv;soft=abs(dot(normalize(normalMatrix*normal),normalize((modelViewMatrix*vec4(position,1.)).xyz)));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;varying float soft;uniform float power,phase;
   void main(){
    float d=1.-v.y;
    float ripple=.92+.08*sin(phase+d*38.+sin(31.416*v.x));
    float glow=exp(-d*6.)+.23*pow(1.-d,2.);
    gl_FragColor=vec4(mix(vec3(1.,.75,.48),vec3(.46,.64,1.),smoothstep(0.,.48,d)),power*glow*ripple*.53*smoothstep(.04,.77,soft));
   }`
 })
 const cone=new T.Mesh(new T.CylinderGeometry(r*.88,r*3.1,r*7,48,1,true),shader)
 cone.position.y=-r*3.5;mount.add(cone)
 const core=new T.Mesh(new T.CircleGeometry(r*.89,48),new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,depthWrite:false}))
 core.rotation.x=pi/2;mount.add(core)
 return (power,time)=>{
  mount.visible=power>.001
  shader.uniforms.power.value=power;shader.uniforms.phase.value=time*41
  core.material.opacity=power
  mount.scale.y=.5+power*(.5+.05*Math.sin(time*71))
 }
}

// Shallow ballistic sheets of regolith. No persistent smoke in vacuum.
// Each particle's age is reconstructed from the clock, even on reverse seek.
function spray(scene,mars){
 const n=7000,positions=new Float32Array(n*3)
 let seed=127
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<positions.length;i++)positions[i]=random()
 const geometry=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(positions,3))
 const uniforms={time:{value:0},power:{value:0},tint:{value:new T.Color(mars?0xefaa78:0xcac6bd)}}
 const material=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
  vertexShader:`uniform float time,power;varying float alpha;
   void main(){
    float a=position.x*6.2831853;
    float age=fract(position.y+time*(.8+position.z));
    float r=.45+age*(4.+12.*position.z);
    float h=.025+age*(1.-age)*(.35+1.4*position.z*position.z);
    vec4 p=modelViewMatrix*vec4(cos(a)*r,h,sin(a)*r,1.);
    gl_Position=projectionMatrix*p;
    gl_PointSize=clamp((115.+440.*age)/-p.z,1.,86.);
    alpha=power*(.14+.24*position.z)*(1.-age);
   }`,
  fragmentShader:`varying float alpha;uniform vec3 tint;
   void main(){vec2 q=gl_PointCoord*2.-1.;gl_FragColor=vec4(tint,alpha*pow(max(0.,1.-dot(q,q)),2.));}`
 })
 const cloud=new T.Points(geometry,material)
 cloud.frustumCulled=false;scene.add(cloud)
 return (time,power,x=0,z=0)=>{
  cloud.visible=power>.001;cloud.position.set(x,0,z)
  uniforms.time.value=time;uniforms.power.value=power
 }
}

// The exports batch triangles by material. Partition their indices once,
// retaining the original quantized attributes, UVs and thermal foil textures.
function separate(root,select){
 const part=new T.Group()
 root.updateMatrixWorld(true)
 const point=new T.Vector3()
 const meshes=[]
 root.traverse(o=>{if(o.isMesh)meshes.push(o)})
 for(const mesh of meshes){
  const g=mesh.geometry,p=g.attributes.position,idx=g.index.array
  const keep=[],move=[]
  for(let i=0;i<idx.length;i+=3){
   point.fromBufferAttribute(p,idx[i]).applyMatrix4(mesh.matrixWorld)
   const target=select(point,mesh.material)?move:keep
   target.push(idx[i],idx[i+1],idx[i+2])
  }
  if(!move.length)continue
  const copy=mesh.clone(false)
  mesh.matrixWorld.decompose(copy.position,copy.quaternion,copy.scale)
  copy.geometry=new T.BufferGeometry()
  for(const [name,attr] of Object.entries(g.attributes))copy.geometry.setAttribute(name,attr)
  copy.geometry.setIndex(move);part.add(copy)
  g.setIndex(keep);mesh.visible=keep.length>0
 }
 return part
}

// The exported cabin is one mesh. A recessed black opening masks its fixed
// hatch, with the moving panel hinged on the right of the porch.
function cabinHatch(ascent){
 const porch=group(ascent)
 porch.rotation.y=-ascent.parent.rotation.y
 const rim=group(porch,0,4.07,2.035)
 rim.rotation.x=.12
 function panel(parent,x,y,z,w,h,d,color){
  const o=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,roughness:.48,metalness:.43}))
  o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o)
 }
 panel(rim,0,0,0,.91,.92,.032,0x939599)
 panel(rim,0,0,.023,.84,.85,.025,0x020204)
 const hinge=group(rim,.414,0,.05)
 panel(hinge,-.41,0,0,.82,.83,.045,0x303236)
 for(const side of [-1,1]){
  panel(hinge,-.41+side*.35,0,.03,.021,.73,.02,0xc0c3c4)
  panel(hinge,-.41,.35*side,.03,.71,.021,.02,0xc0c3c4)
  panel(hinge,0,.28*side,.02,.055,.12,.06,0xaaa9a1)
 }
 panel(hinge,-.55,0,.06,.24,.046,.054,0xc93b20)
 return open=>hinge.rotation.y=1.77*open
}

// Short ballistic sprays. Recompute from the stride phase on every seek.
function bootDust(scene,actor){
 const g=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(72*3),3)
 g.setAttribute('position',points)
 const grains=new T.Points(g,new T.PointsMaterial({color:0xcac5b9,size:.028,transparent:true,opacity:.74,depthWrite:false}))
 grains.frustumCulled=false;scene.add(grains)
 return (step,weight=1)=>{
  grains.visible=weight>0
  if(!grains.visible)return
  actor.getWorldPosition(grains.position);grains.position.y=.016
  actor.getWorldQuaternion(grains.quaternion)
  const age=step-Math.floor(step),side=Math.floor(step)%2?1:-1
  for(let i=0;i<points.count;i++){
   const t=age*.78-i%7*.009,v=.24+.44*(i*37%71)/71
   const y=t*(v-.81*t)
   points.setXYZ(i,side*(.14+.15*t)+Math.cos(i*17)*.41*t,y>0&&t>0?y*weight:-1,
    .08-age*.48+t*(.22+.56*Math.sin(i*13)))
  }
  points.needsUpdate=true
 }
}

function astronaut(actor){
 const joints={}
 actor.traverse(o=>{
  const match=/^(Hip|Knee|Ankle|Shoulder|Elbow|PLSS_•_spine)(\d+)$/.exec(o.name)
  if(match)(joints[match[1]]??=[]).push(o)
 })
 const end=actor.position.clone(),rest=actor.quaternion.clone()
 const q=new T.Quaternion(),e=new T.Euler()
 return (progress,side,blend,carry=0)=>{
  const porch=ease((progress+.13)/.13),climb=clip(progress/.54),walk=clip((progress-.54)/.46)
  const rung=10*clip(climb/.82),hop=clip((climb-.82)/.18)
  const step=walk*(side===1?8:7),stride=rung+step
  const support=Math.cos(pi*stride),lift=Math.sin(pi*stride)**2
  const moving=ease(progress*20)*(1-ease((progress-.94)/.06))
  const reach=1-ease((climb-.77)/.22),turn=ease(walk/.21)
  const bound=.088*4*(step%1)*(1-step%1)
  const height=2.98-.217*rung-.81*hop*hop-.08*lift*reach+bound-.25*(1-porch)
  const pos=new T.Vector3(-2.2+walk*(2.2+end.x)+side*.45*Math.sin(pi*walk),
   .91+height,-4.8-1.6*(1-porch)+1.2*rung/10+.32*hop+walk*(3.28+end.z))
  actor.position.lerp(pos,blend)
  const yaw=lerp(pi,side===1?.59:.48,turn)
  const pose=new T.Quaternion().setFromEuler(e.set(.98*(1-porch),yaw,0,'YXZ'))
  pose.slerp(rest,ease((walk-.71)/.29))
  actor.quaternion.copy(rest).slerp(pose,blend)
  function rotate(name,j,x,z=0,y=0){
   const limb=joints[name]?.[j]
   if(limb)limb.quaternion.slerp(q.setFromEuler(e.set(x,y,z)),blend)
  }
  rotate('PLSS_•_spine',0,.1+.16*reach+.055*lift,.046*support*moving,.1*support*moving)
  for(let j=0;j<2;j++){
   const sign=j?1:-1,phase=sign*support*moving
   // Keep one boot on a rung while the other clears it. Solve the two
   // suit segments (0.401 and 0.365 m) for the desired ankle offset.
   const swing=(Math.floor(stride)+j)%2===1?lift:0
   const fixed=2*Math.floor((rung+j)/2)-j
   const travel=(Math.floor(rung)+j)%2?2*ease(rung%1):0
   const delta=(fixed+travel-rung+.4)*moving
   const z=lerp(.22*phase,.22-.11*delta-.14*swing,reach)
   const down=lerp(.762-.04*moving-.15*swing,.67+.19*delta-.09*lift-.13*swing,reach)
   const knee=Math.acos(T.MathUtils.clamp((down*down+z*z-.401**2-.365**2)/(2*.401*.365),-1,1))
   const hip=-Math.atan2(z,down)-Math.atan2(.365*Math.sin(knee),.401+.365*Math.cos(knee))
   rotate('Hip',j,hip-.7*(1-porch),sign*.055)
   rotate('Knee',j,knee+.74*(1-porch))
   rotate('Ankle',j,-hip-knee+.17*swing)
   const grip=j===1?carry:0
   rotate('Shoulder',j,lerp(-.22-1.03*reach+phase*(.29+.17*reach),-.62,grip),sign*.16)
   rotate('Elbow',j,lerp(-.53-.36*reach-.17*swing,-.92,grip))
  }
 }
}
// A tread consists of short grooves and a softer compressed patch. Draw
// only the impressions already made at this instant of mission time.
function impressions(scene,paths,spacing,width,length){
 const geometry=new T.PlaneGeometry(width,length).rotateX(-pi/2)
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
  vertexShader:`varying vec2 v;void main(){
   v=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
  }`,
  fragmentShader:`varying vec2 v;void main(){
   float mask=1.-smoothstep(.64,1.,length(pow(abs(v*2.-1.),vec2(2.))));
   float groove=step(.49,fract(v.y*7.+abs(v.x-.5)*.8));
   gl_FragColor=vec4(.042,.035,.03,mask*(.16+.25*groove));
  }`
 })
 const stamps=paths.map(([x,z,dx,dz,side,curve])=>{
  const n=Math.floor(Math.hypot(dx,dz)/spacing)
  const strip=new T.InstancedMesh(geometry,material,n)
  const stamp=new T.Object3D()
  stamp.rotation.y=Math.atan2(dx,dz)
  for(let j=0;j<n;j++){
   const k=(j+.5)/n
   stamp.position.set(x+dx*k+(j%2?side:-side),.009,z+dz*k)
   if(curve)curve(stamp,k)
   stamp.updateMatrix();strip.setMatrixAt(j,stamp.matrix)
  }
  strip.frustumCulled=false;scene.add(strip)
  return [strip,n]
 })
 return (i,progress)=>{
  const [strip,n]=stamps[i]
  strip.count=Math.floor(n*clip(progress))
 }
}

function apolloScene(scene,asset,dust,lunarMap,grain,data){
 const [module,one,two,flag]=asset.scene.children
 const upper=separate(module,(p,m)=>p.y>3.18&&!m.name.includes('Black thermal blanket'))
 const ship=group(scene),body=group(ship),ascent=group(body)
 body.rotation.y=-.706
 const lower=group(body,8.7,.045,14),upperMount=group(ascent,8.7,.045,14)
 lower.add(module);upperMount.add(upper)
 const descentJet=exhaust(ship,.43,.66),liftJet=exhaust(ascent,3.18,.38)
 const light=new T.PointLight(0xffbb83,0,7)
 ship.add(light)
 const surface=asset.scene
 surface.position.set(2.2,0,7.76)
 scene.add(surface)
 // Sample the authored poses before blending in the ladder motion.
 // AnimationMixer caches unchanged values, which would retain a pose on seek.
 const tracks=asset.animations.flatMap(clip=>clip.tracks).map(track=>{
  const [name,channel]=track.name.split('.')
  const property=surface.getObjectByName(name)[channel],curve=track.createInterpolant()
  return time=>property.fromArray(curve.evaluate(time))
 })
 const people=[astronaut(one),astronaut(two)],flagRest=flag.quaternion.clone()
 const hatch=cabinHatch(ascent),kicks=[one,two].map(actor=>bootDust(scene,actor))
 const prints=impressions(scene,[one,two].map((actor,j)=>[0,4.48,2.2+actor.position.x,3.28+actor.position.z,.14,
  (stamp,u)=>stamp.position.x+=(j?-1:1)*.45*Math.sin(pi*u)]),.53,.145,.29)
 const plantedAt=flag.position.clone()
 let forearm
 two.traverse(o=>{if(/^Elbow\d+$/.test(o.name)&&+o.name.slice(-1)%2)forearm=o})
 const cloth=flag.children.at(-1),crossbar=flag.children[1],barWidth=crossbar.scale.y
 const moon=new T.Mesh(new T.SphereGeometry(160,160,96),new T.MeshStandardMaterial({color:0x98989b,roughness:1}))
 moon.material.map=lunarMap
 moon.material.map.colorSpace=T.SRGBColorSpace
 moon.material.map.anisotropy=4
 moon.material.onBeforeCompile=shader=>{
  shader.uniforms.regolith={value:grain}
  shader.fragmentShader='uniform sampler2D regolith;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec2 p=vMapUv*vec2(96.,48.);
   float detail=texture2D(regolith,p).r+texture2D(regolith,p*5.09).r;
   diffuseColor.rgb*=.45+.53*detail;
  `)
 }
 scene.add(moon)
 const csm=group(scene),command=data.command.scene
 csm.quaternion.setFromUnitVectors(new T.Vector3(-8.35,2.27,5.68).normalize(),new T.Vector3(0,-1,0))
 command.position.set(4.82,-1.67,-2.36);csm.add(command)
 const traverse=data.rover&&createTraverse({scene,ship,actors:[one,two],people,kicks,
  rover:data.rover.scene,group,separate,impressions})
 if(traverse){surface.position.setScalar(0);flag.visible=false}
 return (s,t,contact)=>{
  const orbit=s<1,drop=clip(2-s),rise=clip(s-(traverse?17:8)),air=1-ease((s-1)*1.6)
  const startHeight=traverse?10740:15000
  const altitude=s<0?lerp(110000,startHeight,ease(s+1))+3000000*clip(-1-s)**3:
   orbit?lerp(startHeight,38,ease(s)):drop*(6+32*drop)
  const burn=traverse?1-ease((t-contact+1)/.4):1-ease((t-contact-.15)/1.35)
  const lift=ease(rise*30)
  ship.position.set(orbit?-5:-5*drop*drop,orbit?500:altitude,orbit?0:-3*drop)
  const depart=ease((s+1)/.42),turn=ease((s+.58)/1.53)
  ship.rotation.set(0,2*pi*turn,orbit?-.89*ease((s+.93)/.49)+.72*ease(s):-.17*drop*drop,'ZXY')
  csm.visible=s<-.58
  if(csm.visible)csm.position.set(-5,506.34+42*depart,0)
  lower.visible=true
  moon.visible=orbit
  moon.position.set(-5,345,-85-205*clip(-1-s)**2);moon.rotation.set(.25,1.6+s*.29,1.1)
  ascent.position.y=rise*rise*52
  descentJet(burn*ease(s*6),s*12);liftJet(lift,s*7)
  light.position.y=rise?3.04+ascent.position.y:.23
  light.intensity=10*burn*ease(s*6)+6*lift
  dust(s*10,(1-ease(altitude/15))*(1-ease((t-contact-1)/2))+.6*lift*(1-ease(rise*3)),ship.position.x,ship.position.z)
  surface.visible=s>=2.75
  for(const kick of kicks)kick(0,0)
  hatch(ease((s-2.42)/.28)*(1-ease((s-(traverse?15.96:6.96))/.04)))
  if(s<0){
   if(traverse)traverse(s)
   const follow=ease((s+1)/.53)
   return {altitude,shot:[-5,509-7*follow,0,23-10*follow,-.32+.20*s,.04]}
  }
  // Track only the ascent stage on the return to the command module.
  const rendezvous=s-(traverse?18:9)
  if(rendezvous>=0){
   if(traverse)traverse(s)
   const gap=13*(1-ease(rendezvous-1))+15*(1-ease(rendezvous))+(traverse?3*ease((rendezvous-2.86)/.14):0)
   lower.visible=surface.visible=false
   moon.visible=csm.visible=true
   ship.position.set(0,500,0);ascent.position.y=0
   csm.position.set(0,506.34+gap,0)
   liftJet(0,0);light.intensity=0
   return {altitude:lerp(52,110000,ease(rendezvous)),shot:[0,509+gap*.5,0,21+gap,-1.13+.58*rendezvous,.08]}
  }
  if(traverse){
   for(const sample of tracks)sample(0)
   prints(0,0);prints(1,0)
   const frame=traverse(s)
   if(frame)return frame
  }
  if(!traverse)for(let j=0;j<2;j++)prints(j,(s-4-j)/.58)
  if(surface.visible&&!traverse){
   for(const sample of tracks)sample(4*ease((s-5.62)/.51))
   const blend=1-ease((s-5.52)/.13)+ease((s-6.2)/.08)
   people.forEach((move,j)=>{
    const actor=j?two:one
    const back=ease((s-6.26-(1-j)*.26)/.44)
    const start=j?4.28:3,duration=j?.72:1
    const progress=s<start+duration?(s-start)*.54/duration:.54+.46*clip((s-start-duration)/.58)
    actor.visible=progress>-.13&&back<1
    const u=lerp(progress,-.13,back)
    move(u,j?-1:1,blend,j?ease((s-4.9)/.22)*(1-ease((s-6.12)/.12)):0)
    const walk=clip((u-.54)/.46)
    if(u>=.54&&walk<1)kicks[j](walk*(j?7:8))
   })
   // Carry a compact assembly from the porch, then extend the mast
   // and the top support as the authored two-handed pose takes over.
   flag.visible=two.visible||s>=5.56
   const place=ease((s-5.43)/.23),open=ease((s-5.68)/.34)
   const grip=surface.worldToLocal(forearm.localToWorld(new T.Vector3(0,-.37,.04)))
   flag.quaternion.copy(flagRest)
   flag.rotateX(-.32*(1-place))
   flag.scale.y=lerp(.37,1,place)
   flag.position.copy(grip).sub(new T.Vector3(0,1.16*flag.scale.y,0).applyQuaternion(flag.quaternion)).lerp(plantedAt,place)
   cloth.scale.x=lerp(.044,1,open)
   crossbar.position.x=.72*cloth.scale.x
   crossbar.scale.y=barWidth*cloth.scale.x
  }
  // [target x,y,z, visible height in metres, azimuth, elevation]
  if(orbit)return {altitude,shot:[-5,502,0,13-2*s,-.32+.8*s,.04+.23*s]}
  const cabin=rise?ascent.position.y:0
  const shot=[ship.position.x,altitude+3.36+cabin,ship.position.z,12.4+3*air+rise*4,-.54+.96*air,.08+.24*air]
  const ladder=ease((s-2.3)/.65)*(1-ease((s-4.9)/.65))
  const close=ease((s-4.87)/.92)*(1-ease((s-6.1)/.82))
  const down=ease((s-3)*1.04)*(1-ease((s-4.04)*2.56))+ease((s-4.43)*1.8)
  const follow=[0,3.86-2.62*down,3.05+1.51*down,4.8+.68*down,-1.03+.49*down,.08]
  const planted=[2.09,1.29,7.76,4.08,-.13,.052]
  return {altitude:altitude+cabin,shot:shot.map((v,i)=>lerp(lerp(v,follow[i],ladder),planted[i],close))}
 }
}

export async function createLanding(id,signal){
 const catalogue=await fetch('assets/exploration/scenes.json',{signal}).then(r=>r.json())
 const entry=catalogue.find(v=>v.id===id)
 const drive=id==='drive'
 const data=await loadAssets({...entry,model:drive?'flag':entry.model,track:null},signal,true)
 if(!data)return
 const {asset,floor,texture,horizon,mars}=data
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.04,850)
 scene.background=new T.Color(mars?0xe8b68e:0x010103)
 scene.environment=reflection(mars,false)
 terrain(scene,floor?.scene||lunarGround(drive),texture,null,mars,1337,horizon,entry,true)
 const sun=new T.DirectionalLight(mars?0xffead4:0xfff9f1,mars?3.2:5.2)
 const span=drive?16:id==='flag'?11:8
 sun.castShadow=true;sun.shadow.mapSize.setScalar(innerWidth<640?1024:2048)
 Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:.1,far:90})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.009;sun.shadow.bias=-.000035
 scene.add(sun,sun.target,new T.HemisphereLight(mars?0xffddbe:0xc9d8ed,mars?0xa35b37:0x716963,mars?.89:.32))
 for(const model of [asset,data.rover,data.command])model?.scene.traverse(o=>{
  if(!o.isMesh)return
  o.castShadow=o.receiveShadow=true;o.material.envMapIntensity=.67
 })
 const dust=spray(scene,mars)
 const sample=drive||id==='flag'?apolloScene(scene,asset,dust,data.lunarMap,texture,data):roverScene(scene,asset,dust,id)
 const target=new T.Vector3()
 let previous,reading
 return {invalidate(){previous=null},draw(renderer,{step,t,contact,w,h,mobile,angle,elevation,zoom}){
  const key=[step,w,h,angle,elevation,zoom,renderer.getPixelRatio()]
  if(previous&&key.every((v,i)=>previous[i]===v))return reading
  const {altitude,shot}=sample(step,t,contact)
  const [x,y,z,size,az,el]=shot
  target.set(x,y,z)
  sun.target.position.copy(target)
  sun.position.copy(target).add(new T.Vector3(-28,mars?22:12,16))
  const area=mobile?w*.86:w*.53,available=mobile?h-435:h-222
  const span=Math.max(160,Math.min(area*.91,available))
  const distance=size/(2*Math.tan(19*pi/180)*zoom)
  const a=az+angle,b=T.MathUtils.clamp(el+elevation,-.4,1.32)
  camera.position.set(x+distance*Math.cos(b)*Math.sin(a),Math.max(.22,y+distance*Math.sin(b)),z+distance*Math.cos(b)*Math.cos(a))
  camera.lookAt(target)
  camera.setViewOffset(w,h,mobile?0:-w*.18,mobile?h/2-(101+available/2):3,w,h)
  camera.zoom=span/h
  camera.updateProjectionMatrix()
  const tone=renderer.toneMapping,{enabled,type}=renderer.shadowMap
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.toneMapping=T.ACESFilmicToneMapping
  try{renderer.render(scene,camera)}finally{
   renderer.shadowMap.enabled=enabled;renderer.shadowMap.type=type;renderer.toneMapping=tone
  }
  previous=key;reading=altitude
  return altitude
 },dispose(){scene.environment.dispose();release(scene)}}
}

// Match the +Z-forward scan to the +X exit path of the platform rig.
function roverScene(scene,asset,dust,id){
 const i={'lunokhod-1':2,sojourner:3,curiosity:4,perseverance:5,yutu:8,pragyan:9}[id]
 const crane=i===4||i===5,path=i===3
 const vehicle=asset.scene
 let platform
 if(i>=8){
  // Separate Vikram and Chang’e from the rovers. Their exported ramps are
  // already deployed, so replace those sections with hinged rails.
  const yutu=i===8,dx=yutu?.09:.21,dz=yutu?6.12:4.73
  const body=separate(vehicle,p=>p.z<-1.2)
  const rails=separate(body,p=>p.z>(yutu?-4.72:-3.67)&&p.y<1.08&&Math.abs(p.x-dx)<(yutu?1.12:.72))
  rails.visible=false;scene.add(rails)
  platform=new T.Group()
  platform.rotation.y=pi/2
  body.position.set(-dx,.016,dz);platform.add(body)
 }else if(i===5||path){
  // The comparison scenes also contain a neighbouring rock or helicopter.
  const background=separate(vehicle,(p,mat)=>path?mat.name.includes('Basalt'):p.x<-2)
  background.visible=false;scene.add(background)
 }
 const wheels=wheelRig(vehicle,i)
 vehicle.rotation.y=pi/2
 const paints=new Map()
 function part(parent,geometry,c,x,y,z){
  const foil=c===0xd6a042,metal=c===0xa8afb4
  if(!paints.has(c))paints.set(c,new T.MeshStandardMaterial({
   color:c,metalness:foil?.74:metal?.6:.15,roughness:foil?.34:metal?.43:.68
  }))
  const mesh=new T.Mesh(geometry,paints.get(c))
  mesh.castShadow=mesh.receiveShadow=true
  mesh.position.set(x,y,z);parent.add(mesh)
  return mesh
 }
 const box=(p,c,x,y,z,a,b,d)=>part(p,new T.BoxGeometry(a,b,d),c,x,y,z)
 const ball=(p,c,x,y,z,r)=>part(p,new T.SphereGeometry(r,28,20),c,x,y,z)
 const tube=(p,c,x,y,z,r,h,b=r)=>part(p,new T.CylinderGeometry(r,b,h,28),c,x,y,z)
 function rod(p,c,a,b,r=.04){
  const v=new T.Vector3(...b).sub(new T.Vector3(...a)),o=tube(p,c,...a,r,v.length())
  o.position.addScaledVector(v,.5)
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
  return o
 }
 const [start,track,width]={
  2:[4.25,.78,.2],3:[2.33,.205,.065],4:[0,1.17,.35],5:[0,1.17,.34],
  8:[2.2,.43,.13],9:[3.12,.34,.085]
 }[i]
 const trail=impressions(scene,[-track,track].map(z=>[start,z,7,0,0]),width*1.1,width,width*1.22)
 const pose={}
 const animate=roverLanding(i,{scene,group,box,tube,ball,rod,ease,mix:lerp,clip,vehicle,exhaust,platform})
 return s=>{
  const [x,y,size]=animate(s,pose)
  const {land,car,floor,exit}=pose
  wheels(car.position.x)
  for(let j=0;j<2;j++)trail(j,(car.position.x-start)/7)
  const power=path?0:crane?(1-ease(exit*1.6))*.68:ease((s-.25)/.72)*(1-ease((s-1)*3))
  dust(s*8,power,land.position.x)
  const drive=ease((s-2.1)*.86)
  const height=crane?lerp(8,12,ease(s-1))*(1-drive)+5.4*drive:
   size*(i===2?1.18:1.04)+(i===8?1.3*(1-drive):0)
  return {altitude:Math.max(0,crane?floor:land.position.y),shot:[
   x,y+(crane?.28:i===2?.18:path?0:.07),0,height,.53+.3*drive,.32-.17*drive
  ]}
 }
}

function wheelRig(vehicle,i){
 const [radius,track,centres]={
  2:[.25,.78,[-.84,-.28,.28,.84]],3:[.065,.205,[-.235,0,.235]],
  4:[.25,1.2,[-1.16,-.1,1.09]],5:[.265,1.18,[-1.16,-.1,1.1]],
  8:[.15,.42,[-.57,0,.57]],9:[.075,.34,[-.37,0,.37]]
 }[i]
 const axles=[]
 // Each pair shares an axis through the wheel hubs.
 for(const z of centres){
  const tires=separate(vehicle,p=>Math.abs(p.x)>track-radius*.74&&Math.hypot(p.y-radius,p.z-z)<radius*1.07)
  const hub=group(vehicle,0,radius,z)
  tires.position.set(0,-radius,-z)
  hub.add(tires);axles.push(hub)
 }
 return distance=>{for(const hub of axles)hub.rotation.x=distance/radius}
}
