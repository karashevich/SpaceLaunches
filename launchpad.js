// The pad uses metres and a perspective camera to avoid globe-sized depth errors.
const siteScene=new T.Scene(),lens=new T.PerspectiveCamera(36,1,.1,140000)
const deck=new T.Group(),vehicle=new T.Group(),exhaust=plume.clone()
siteScene.add(deck,vehicle,exhaust,new T.HemisphereLight(0xe4edff,0x939090,1.35))
const keyLight=new T.DirectionalLight(0xfff9ec,2.7);keyLight.position.set(-80,35,30);siteScene.add(keyLight)
const barge=new T.Group(),booster=new T.Group()
const field=new T.Group(),cargo=new T.Group(),chute=new T.Group()
siteScene.add(barge,booster,field,cargo)
const localCaption=document.createElement('div')
localCaption.hidden=true
localCaption.id='localCaption'
document.querySelector('main').append(localCaption)
const localWhite=new T.MeshStandardMaterial({color:0xe6e3db})
// Roll markings remain in the launch vehicle's local 0–100 height system.
function markedBody(pattern){
 const paint=localWhite.clone()
 paint.customProgramCacheKey=()=>pattern
 paint.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 hull;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n hull=position;')
  shader.fragmentShader='varying vec3 hull;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float y=hull.y;
   float stripe=sin(4.0*atan(hull.z,hull.x));
   if(${pattern})diffuseColor.rgb=vec3(.025,.028,.032);`)
 }
 return paint
}
const saturnBody=markedBody('y<4. || (stripe>0. && (y<11. || (y>34. && y<41.) || (y>64. && y<69.))) || (y>40. && y<43.) || (y>68. && y<70.)')
const falconBody=markedBody('y<4. || (y>56. && y<64.)')
const localGreen=new T.MeshStandardMaterial({color:0x778385})
const localSeam=new T.LineBasicMaterial({color:0x222933,transparent:true,opacity:.12,depthWrite:false})
function finishVehicle(group,paint){
 group.traverse(o=>{
  if(o.material===bodyMat)o.material=paint
  if(o.material===lineMat)o.material=localSeam
 })
}
let padFloor,region,trench
const landscape={sea:0,steppe:1,desert:2,cape:3,island:4,forest:5,ridge:6}
const terrainUniforms={region:{value:1},clock:{value:0},gap:{value:6}}
const ground=new T.Mesh(new T.PlaneGeometry(150000,150000,96,96),new T.ShaderMaterial({
 uniforms:terrainUniforms,
 vertexShader:`varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`varying vec3 p;uniform float region,clock,gap;
 float hash(vec2 p){return fract(sin(dot(mod(p,1000.),vec2(23.432,78.239)))*3234.487);}
 float noise(vec2 p){vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
 void main(){vec2 v=p.xz;float d=length(cameraPosition-p);
 // Fade frequencies finer than a pixel before they alias during ascent.
 float footprint=length(fwidth(v));
 float n=.46*noise(v*.008)+.27;
 n+=.26*(noise(v*.12)-.5)*(1.-smoothstep(2.,8.,footprint));
 n+=.18*(noise(v*.54)-.5)*(1.-smoothstep(.45,1.8,footprint));
 n+=.10*(noise(v*4.)-.5)*(1.-smoothstep(.06,.25,footprint));
 float patchiness=noise(v*.00085)+.3*noise(v*.007);
 vec3 col=mix(vec3(.052,.09,.047),vec3(.17,.21,.115),patchiness)*(.6+n);
 if(region==1.)col=vec3(.27,.205,.128)*(.42+n*.48+patchiness*.48);
 if(region==2.)col=vec3(.45,.295,.15)*(.53+n*.55+patchiness*.28);
 if(gap>0.&&length(v)<104.)col=vec3(.21,.22,.23)*(.58+n);
 if(gap>0.&&(abs(v.x-31.)<4.||abs(v.y+42.)<3.))col=vec3(.089+.05*n);
 if(region>0.&&abs(v.x)<gap&&v.y<gap&&v.y>-gap*5.)discard;
 if(region==0.||((region==3.||region==4.)&&v.x>620.+patchiness*470.)||
 (region==3.&&length(v)>250.&&patchiness<.35)){
 float wave=mix(noise(v*vec2(.17,.84)+vec2(clock*.36,clock*.52)),.5,smoothstep(.35,2.,footprint));
 col=vec3(.019,.084,.144)*(.54+wave*.72+n*.32)+vec3(.35)*pow(wave,9.);
 }
 if(gap>0.)col*=.58+.42*smoothstep(0.,gap*5.,length(v));
 gl_FragColor=vec4(mix(col,vec3(.32,.39,.47),1.-exp(-.00046*d)),1.);}`}
))
ground.rotation.x=-Math.PI/2;siteScene.add(ground)
const particles=[]
const spriteMap=document.createElement('canvas');spriteMap.width=spriteMap.height=96
const painter=spriteMap.getContext('2d'),grad=painter.createRadialGradient(48,48,1,48,48,48)
grad.addColorStop(0,'#fff');grad.addColorStop(.48,'#ccc9');grad.addColorStop(1,'#aaa0')
painter.fillStyle=grad;painter.fillRect(0,0,96,96)
const mist=new T.CanvasTexture(spriteMap)
for(let i=0;i<86;i++){
 const puff=new T.Sprite(new T.SpriteMaterial({map:mist,transparent:true,depthWrite:false,color:i%3===0?0x929498:0xe5e3dd}))
 particles.push(puff);siteScene.add(puff)
}
// Distant sky prevents the full-size globe from showing through the local horizon.
const sky=new T.Mesh(new T.SphereGeometry(90000,48,32),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 v;void main(){
 vec3 n=normalize(v);

 gl_FragColor=vec4(mix(vec3(.33,.405,.49),vec3(.035,.112,.235),smoothstep(0.,.68,n.y)),1.);}`
}))
sky.renderOrder=-5;siteScene.add(sky)
const flare=new T.Sprite(new T.SpriteMaterial({map:mist,color:0xff7c28,transparent:true,opacity:.77,blending:T.AdditiveBlending,depthWrite:false}))
siteScene.add(flare)
// The main canvas antialias option does not apply to offscreen targets.
const rt=new T.WebGLRenderTarget(1,1,{depthBuffer:true,samples:Math.min(4,renderer.capabilities.maxSamples||0)})
const overlay=new T.Scene(),screenCam=new T.OrthographicCamera(-1,1,1,-1,.1,3)
screenCam.position.z=1
const blend=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{picture:{value:rt.texture},fade:{value:0}},vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`varying vec2 v;uniform sampler2D picture;uniform float fade;
void main(){vec4 c=texture2D(picture,v);gl_FragColor=vec4(pow(c.rgb,vec3(.58)),c.a*fade);}`})
overlay.add(new T.Mesh(new T.PlaneGeometry(2,2),blend))
let vostokReturn
function setupPad(){
 vehicle.clear()
 chute.scale.setScalar(1);chute.position.setScalar(0)
 clearStructure(chute);clearStructure(cargo);clearStructure(field)
 clearStructure(deck);clearStructure(barge);clearStructure(booster)
 arms.length=feet.length=0
 const id=missionPads[index],[,L,,type]=rockets[missions[index][3]]
 region=landscape[complexes[id][2]]
 padFloor=buildComplex(deck,id,type,L)
 trench=type==='r7'?6:id==='Blandine'?.5:L*.075
 if(index===23)buildRecovery(barge,booster)
 vostokReturn=index===5||index===7?buildVostokReturn(field):null
 if(recoverySites[index]){
  buildDescent(index,field,cargo,chute)
  cargo.add(chute)
 }
 for(const o of ship.children)vehicle.add(o.clone())
 if(index===16)vehicle.add(discoveryExhaust)
 finishVehicle(vehicle,({r7:localGreen,saturn:saturnBody,falcon:falconBody})[type]||localWhite)
 finishVehicle(booster,localWhite)
}
function usePad(){return (!isMoon()||lunarMode===0)&&approach>.71&&cursor<.81&&!closeup}
function drawPad(){
 const t=missionSeconds(cursor)
 const recovery=index===23&&t>398&&t<539&&!closeup&&!following
 const site=recoverySites[index],end=events.length-1
 const windowSize=index===31?1:vostokReturn ? .82 : .38
 const landing=site&&(!isMoon()||!lunarMode)&&cursor>end-windowSize&&!closeup&&!following
 localCaption.hidden=mobile||!recovery&&!landing
 if(!usePad()&&!recovery&&!landing)return
 field.visible=cargo.visible=!!landing
 if(recovery||landing){
  $('#marker').style.opacity=0
  const sequence=$('#sequence')
  if(sequence)sequence.hidden=true
  localCaption.textContent=recovery?'Falcon 9 · Of Course I Still Love You':tr(site[1],site[2])
  $('#hud>small').firstChild.textContent=mobile?localCaption.textContent:tr('Посадка · реконструкция','Landing · reconstruction')
 }
 deck.visible=vehicle.visible=!recovery&&!landing
 booster.visible=barge.visible=recovery
 terrainUniforms.gap.value=landing?0:trench
 terrainUniforms.region.value=landing?landscape[site[0]]:recovery?0:region
 terrainUniforms.clock.value=t
 ground.position.y=recovery?-2.8:-.12
 for(const arm of arms)arm.rotation.z=-1.05*smooth(t/3)
 const altitude=recovery||landing?0:itinerary.motion(t,cursor).height*1000
 const L=rockets[missions[index][3]][1],k=L/29.17
 const tilt=.84*smooth((cursor-.32)/.5)

 vehicle.scale.setScalar(L/100);vehicle.position.set(0,padFloor+altitude,0);vehicle.rotation.set(0,.32,-tilt,'ZXY')
 exhaust.visible=t>.01;exhaust.position.set(-Math.sin(tilt)*L*.16,vehicle.position.y-L*.16*Math.cos(tilt),0)
 exhaust.rotation.z=Math.PI-tilt;exhaust.scale.setScalar(L*(.98+.07*Math.sin(t*20)))
 flare.visible=exhaust.visible;flare.position.copy(vehicle.position);flare.position.z+=L*.12;flare.scale.setScalar(L*.54)
 if(index===16){
  jetClock.value=t;discoveryExhaust.visible=exhaust.visible
  exhaust.visible=false
 }
 for(let i=0;i<particles.length;i++){
 const p=particles[i],age=t-(i%21)*.14
 p.visible=age>0&&age<14
 if(!p.visible)continue
 p.position.set(k*(i%2?1:-1)*age*(1.9+i%8),padFloor+k*age*(.35+i%7*.25),k*((i%13-6)*age*.55))
 p.scale.setScalar(k*(2+age*(2+i%4))*(index===16?1.52:1))
 if(index===16){
  p.position.x+=Math.sign(p.position.x)*5
  p.position.y+=Math.min(14,age*age*.65)
 }
 p.material.opacity=.85*smooth(age*3)*(1-smooth(age/14))
 }
 const dist=k*(mobile?139:86)*(1+.42*smooth((cursor-.53)/.28))/viewZoom
 const rise=altitude+padFloor
 lens.aspect=w/h
 const angle=(recovery||landing?.43:-.43)+yaw,elevation=Math.max(.07,Math.min(1.38,.29+pitch))
 lens.position.set(dist*Math.sin(angle)*Math.cos(elevation),rise+dist*Math.sin(elevation),dist*Math.cos(angle)*Math.cos(elevation))
 // Follow the centre of the stack as it pitches over.
 const aimX=.49*L*Math.sin(tilt),aimY=rise+.49*L*Math.cos(tilt)
 lens.position.x+=aimX
 lens.lookAt(aimX,aimY,0)
 if(recovery){
  const remaining=Math.max(0,497-t),height=.016*remaining**2+.32*remaining
  $('#tele').textContent=tr('Ступень ≈ ','Booster ≈ ')+Math.round(height)+tr(' м',' m')
  booster.scale.setScalar(.7)
  booster.position.set(0,height+2.275,0)
  for(const leg of feet)leg.rotation.z=1.86*smooth((remaining-3)/25)
  exhaust.visible=flare.visible=remaining>0
  exhaust.position.set(0,height-3,0);exhaust.rotation.z=Math.PI;exhaust.scale.setScalar(32)
  flare.position.set(0,height+1,2);flare.scale.setScalar(12)
  for(const p of particles)p.visible=false
  const range=((mobile?248:159)+height*.92)/viewZoom
  lens.position.set(range*Math.sin(angle),height*.66+range*elevation,range*Math.cos(angle))
  lens.lookAt(0,height*.78+22,0)
 }
 if(landing){
  if(index===31){
   drawApolloReturn(end-cursor,angle,elevation)
  }else if(vostokReturn){
   ground.position.y=0
   drawVostokReturn(t-events[end][0]+600,angle,elevation,site)
  }else{
   const u=clamp((end-cursor)/.38),alt=36*u*u+8*u
   $('#tele').textContent=tr('Высота ≈ ','Altitude ≈ ')+Math.round(alt)+tr(' м',' m')
   ground.position.y=site[0]==='sea'?.34:0
   cargo.position.set(1.6*u*Math.sin(u*8),alt,0)
   chute.scale.y=.035+.965*smooth(u/.15)
   chute.position.y=ground.position.y+chute.userData.attach*smooth(u/.15)
   chute.position.x=5.5*(1-smooth(u/.15))
   const range=(mobile?65:35)/viewZoom
   lens.position.set(range*Math.sin(angle),alt+range*elevation,range*Math.cos(angle))
   lens.lookAt(0,alt+2+3*smooth(u/.25),0)
  }
  flare.visible=exhaust.visible=false
  if(index!==31)for(const p of particles)p.visible=false
 }
 // Keep useful depth precision even when the horizon is kilometres away.
 lens.near=Math.max(.35,Math.min(12,(recovery||landing?lens.position.length():dist)*.045))
 const shift=recovery||landing?0:(mobile?h-389:h-178)*.09*smooth((cursor-.54)/.28)
 lens.setViewOffset(w,h,w*(mobile?.01:-.195),(mobile?h*.5-(64+(h-389)*.5):0)+shift,w,h)
 lens.updateProjectionMatrix()
 sky.position.copy(lens.position)
 // Bound multisample memory on large and high-DPI displays.
 const scale=Math.min(1.6,Math.max(1.15,renderer.getPixelRatio()),Math.sqrt(4e6/(w*h)))
 rt.setSize(Math.round(w*scale),Math.round(h*scale))
 renderer.setRenderTarget(rt);renderer.render(siteScene,lens);renderer.setRenderTarget(null)
 blend.uniforms.fade.value=landing?smooth((cursor-end+windowSize)/.08):recovery?smooth((t-398)/15)*smooth((539-t)/12):smooth((approach-.71)/.22)
 renderer.autoClear=false;renderer.render(overlay,screenCam);renderer.autoClear=true
}

// Approximate descent profile, in seconds relative to ejection. All transforms
// derive from mission time so scrubbing backwards also reassembles the seat.
function drawVostokReturn(s,angle,elevation,site){
 const {sphere,lid,seat,canopy}=vostokReturn
 const exit=smooth(s/1.5),free=smooth((s-3)/2)
 const height=index===7?6500:7000
 const rate=(height-2500)/60
 const pilotAlt=s<6?height-rate*s:(height-rate*6)*(600-s)/594
 const ballAlt=s<60?height-rate*s:Math.max(0,2500*(300-s)/240)
 const bounce=s>300&&s<302?.55*Math.sin(Math.PI*(s-300)/2):0
 sphere.position.set(-80*smooth((s-8)/100),ballAlt+bounce,0)
 sphere.rotation.z=.12*Math.sin(s*.64)*(1-smooth((s-55)/6))
 lid.visible=s<2
 lid.position.set(3*smooth((s+2)/3),ballAlt+1.15+5*smooth((s+2)/3),1.34+5*smooth((s+2)/3))
 lid.rotation.x=4*smooth((s+2)/3)
 cargo.visible=s>0
 cargo.position.set(4*exit+2*Math.sin(s*.1)*free,pilotAlt,1+3*exit)
 seat.visible=s>0&&s<9
 seat.position.copy(cargo.position)
 seat.position.y-=Math.max(0,s-3)**2
 seat.rotation.x=-free*1.7
 function rig(group,open,down,attach,size){
  const spread=size*open
  group.visible=spread>0
  group.scale.set(spread,spread*(1-.98*down),spread)
  group.position.set(size*5*down,attach*(1-down),0)
 }
 rig(chute,smooth((s-4)/3),smooth(s-599),1.43,1)
 rig(canopy,smooth((s-58)/4),smooth((s-300)/5),2.3,1.65)
 const ball=s<0||s>=55&&s<308
 const target=ball?sphere:cargo
 const wide=ball?smooth((s-54)/6)*(1-smooth((s-300)/6)):smooth(s/6)*(1-smooth((s-598)/2))
 const range=(9+wide*(ball?38:23))*(mobile?1.65:1)/viewZoom
 const {x,y,z}=target.position
 lens.position.set(x+range*Math.sin(angle),y+range*elevation+1,z+range*Math.cos(angle))
 lens.lookAt(x,y+1+wide*(ball?9:5),z)
 const label=s < -2?tr('Спускаемый аппарат','Descent capsule'):s<0?tr('Сброс люка','Hatch release'):
 s<4?tr('Катапультирование','Ejection'):s<55?tr('Личный парашют','Personal parachute'):
 s<300?tr('Спуск аппарата','Capsule descent'):s<308?tr('Посадка аппарата','Capsule touchdown'):tr(site[1],site[2])
 localCaption.textContent=label
 if(mobile)$('#hud>small').firstChild.textContent=label
 $('#tele').textContent=tr('Высота ≈ ','Altitude ≈ ')+Math.round(y)+tr(' м',' m')
}

// Local ocean view, compressed vertical scale. The third main canopy lost
// inflation before splashdown. Keep the rig reversible on the flight clock.
function drawApolloReturn(left,angle,elevation){
 const open=smooth((1-left)/.14),lost=smooth((.51-left)/.14),close=1-smooth(left/.32)
 const alt=1950*left**3+68*left
 ground.position.y=.35
 cargo.position.set(1.7*left*Math.sin(13*left),alt,0)
 chute.position.set(0,2.94,0)
 chute.children.forEach((rig,i)=>{
  const failure=i===2?lost:0,az=.02+i*TAU/3
  const spread=.55*open+failure*.71+close*.18
  rig.rotation.set(-spread*Math.sin(az),0,spread*Math.cos(az),'ZXY')
  const width=3.15*open*(1-.89*failure)
  rig.scale.set(width,3.15*(.58+.42*open),width)
 })
 const impact=1-smooth(left/.029)
 if(index===16){
  jetClock.value=t;discoveryExhaust.visible=exhaust.visible
  exhaust.visible=false
 }
 for(let i=0;i<particles.length;i++){
  const p=particles[i],a=i*2.4,r=1.84+impact*(.22+i%7*.42)
  p.visible=impact>0
  p.scale.setScalar(.24+.14*(i%6)+impact*.31)
  p.position.set(r*Math.cos(a),.39+impact*(1.35-impact)*(.46+i%9*.23),r*Math.sin(a))
  p.material.opacity=impact*(1.45-impact)
 }
 $('#hud .modelInfo').textContent=!left?tr('Тихий океан','Pacific Ocean'):lost>.5?tr('Снижение на двух куполах','Descent under two canopies'):tr('Раскрытие трёх парашютов','Three main parachutes')

 const range=(mobile?1.47:1)*(119-96*close)/viewZoom
 const targetY=alt+19-17*close
 lens.position.set(range*Math.sin(angle),targetY+range*(elevation-.23),range*Math.cos(angle))
 lens.lookAt(0,targetY,0)
 $('#tele').textContent=left>0?tr('Высота ≈ ','Altitude ≈ ')+Math.round(alt)+tr(' м',' m'):tr('Приводнение','Splashdown')
}

// Two solid boosters and three smaller hydrogen engines in the Discovery
// stack frame. The widening shear layer travels down the exhaust.
const discoveryExhaust=new T.Group()
const jetClock={value:0}
for(const [x,z,solid] of [[-10.96,0,true],[10.96,0,true],[-2.55,11.35,false],[2.55,11.35,false],[0,15.3,false]]){
 const length=solid?88:32
 const jet=new T.Mesh(new T.CylinderGeometry(solid?3.2:1.55,solid?10:3.2,length,32,1,true),new T.ShaderMaterial({
  uniforms:{time:jetClock,solid:{value:solid},offset:{value:x+z}},
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`varying vec3 n,v; varying vec2 st;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    n=normalMatrix*normal;v=-p.xyz;st=uv;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`varying vec3 n,v; varying vec2 st; uniform float time,offset; uniform bool solid;
   void main(){
    float d=1.-st.y;
    float rim=max(0.,dot(normalize(n),normalize(v)));
    float a=st.x*6.2831853;
    float wave=sin(7.*a+sin(11.*a+offset)+32.*d-time*19.);
    float streak=sin(29.*a+wave+52.*d-time*28.);
    float f=clamp(1.-d+.08*wave+.07*streak,0.,1.);
    vec3 hot=solid?vec3(1.,.32,.055):vec3(.23,.41,1.);
    vec3 c=mix(hot,vec3(1.,.97,.85),smoothstep(.15,.83,rim*f));
    gl_FragColor=vec4(c,pow(rim,1.3)*f*(solid?2.7:1.3)*(1.-smoothstep(.76,1.,d)));
   }`
 }))
 jet.position.set(x,-length/2,z)
 discoveryExhaust.add(jet)
}
