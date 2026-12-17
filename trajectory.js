// One continuous itinerary per launch, shared by the preview, renderer and clock.
// Distances use Earth radii. The Venus overview remains a schematic.
const venusFlight=()=>index===4||index===12
const destinationFlight=()=>isMoon()||venusFlight()
// Two-body escape, with injection tangent to the parking orbit.
// A representative excess velocity is used where no state vector is available.
function departureArc(initial,tangent,duration){
 const mu=398600.4418,excess=3.2,a=mu/(excess*excess)
 const e=1+initial.length()*RE/a
 const normal=initial.clone().normalize(),along=tangent.clone().projectOnPlane(normal).normalize()
 return fraction=>{
 const mean=fraction*duration*Math.sqrt(mu/a**3)
 let H=Math.asinh(mean/e)
 for(let i=0;i<8;i++)H-=(e*Math.sinh(H)-H-mean)/(e*Math.cosh(H)-1)
 return normal.clone().multiplyScalar(a*(e-Math.cosh(H))/RE).addScaledVector(along,a*Math.sqrt(e*e-1)*Math.sinh(H)/RE)
 }
}
const venus=new T.Mesh(new T.SphereGeometry(1,80,54),new T.MeshPhongMaterial({map:loader.load('assets/2k_venus_atmosphere.jpg'),color:0xffe6c6}))
world.add(venus);world.add(moon)
const routeInk=new T.ShaderMaterial({
 uniforms:{progress:{value:0},pixels:{value:1},alpha:{value:1},laps:{value:0}},
 vertexShader:`attribute float distanceAlong;attribute float stepAlong;varying float d;varying float q;
 void main(){d=distanceAlong;q=stepAlong;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float progress,pixels,alpha,laps;varying float d;varying float q;
 void main(){bool future=q>progress;if(future && mod(d*pixels,12.)>6.8)discard;
 float age=q>1.?max(0.,laps-q):0.;
 gl_FragColor=vec4(future?vec3(1.,.77,.57):vec3(1.,.38,.11),alpha*(future?.98:max(.22,1.-age*.85)));}`,
 transparent:true,depthWrite:false
})
const routeLine=new T.Line(new T.BufferGeometry(),routeInk)
world.add(routeLine)
let itinerary
function prepareRoute(){
 hideCelestial()
 if(isMoon())return prepareLunar()
 const [lo,hi,inc]=orbitData[index]||[200,225,Math.max(51.6,missionSite(index)[1])]
 const sub=suborbital(),ven=venusFlight()
 const transfer=!sub&&!orbitData[index]
 const period=index===0?5772:TAU*Math.sqrt((6371+(lo+hi)/2)**3/398600.44)
 const insertion=index===0?294.6:isShuttle()?510:events[sub?2:3][0]
 // Match ascent angular velocity to periapsis velocity at insertion.
 const eccentricity=(hi-lo)/(2*6371+hi+lo)
 const offset=(insertion*.935/2.5)*TAU/period*Math.sqrt((1+eccentricity)/(1-eccentricity)**3)
 const target=new V(4.5,.84,0),radius=ven?.64:.36
 function climb(f){
 if(sub)return polar(.28*f*f,1+apex()/6371*(f<2/3?smooth(1.5*f):1-smooth((f-2/3)*3)))
 const sep=events[1][0]/insertion,alt=45
 let km
 if(f<=sep){
 const s=f/sep
 km=alt*s*s*(.62+.38*s)
 }else{
 const s=clamp((f-sep)/(1-sep))
 const slope=alt*2.38*(1-sep)/sep
 km=alt+(lo-alt)*smooth(s)+slope*s*(1-s)**2
 }
 return polar(offset*Math.pow(clamp((f-.065)/.935),2.5),1+km/6371)
 }
 const orbit=q=>orbitPoint(q*TAU,lo,hi,offset)
 const turn=transfer?(events[4][0]-insertion)/period:1
 const legs=[climb]
 if(!sub)legs.push(s=>orbit(s*turn))
 if(transfer){
 const initial=orbit(turn),direction=orbit(turn+.0001).sub(initial).normalize()
 if(ven){
 const finish=target.clone().add(new V(0,radius+(index===4?.48:0),0))
 const curve=new T.CubicBezierCurve3(initial,initial.clone().addScaledVector(direction,1.55),new V(index===12?4.5:3.2,2.54,0),finish)
 legs.push(s=>curve.getPoint(s))
 }else{
 const escape=departureArc(initial,direction,events[5][0]-events[4][0])
 legs.push(escape)
 target.copy(escape(1))
 }
 }
 // Store each Earth-bound sample in the frame of the rotating globe at
 // its passage time. Forecast vertices stay in the inertial orbital plane.
 const pts=[],dist=[],phase=[],epochs=[]
 const recurring=!sub&&!transfer
 const elapsedAt=[0]
 for(let j=1;j<events.length;j++){
 const gap=events[j][0]-events[j-1][0]
 elapsedAt.push(elapsedAt[j-1]+Math.min(gap,period*2))
 }
 const maxTurns=recurring?Math.ceil(elapsedAt.at(-1)/period)+2:1
 const returns=recurring&&[0,1,2,5,7,9,19].includes(index)
 const finalPhase=returns?1+(elapsedAt.at(-1)-insertion)/period:Infinity
 function lower(p,epoch,real=false){
 const times=real?[events.at(-2)[0],events.at(-1)[0]]:elapsedAt
 if(returns&&epoch>times.at(-2)){
 const u=clamp((epoch-times.at(-2))/(times.at(-1)-times.at(-2)))
 p.setLength(1+(p.length()-1)*(1-smooth(u**5)))
 }
 return p
 }
 let d=0
 function segment(leg,i,n){
 for(let j=i?1:0;j<=n;j++){
 const u=j/n,p=i&&recurring?lower(leg(u),insertion+(i-1+u)*period):leg(u)
 if(pts.length)d+=pts[pts.length-1].distanceTo(p)
 pts.push(p);dist.push(d);phase.push(i+u)
 if(sub){
 const part=Math.min(2,Math.floor(3*u))
 epochs.push(T.MathUtils.lerp(events[part][0],events[part+1][0],u*3-part))
 }else if(!i)epochs.push(u*insertion)
 else if(recurring)epochs.push(insertion+(i-1+u)*period)
 else if(i===1)epochs.push(T.MathUtils.lerp(insertion,events[4][0],u))
 else epochs.push(Infinity)
 }
 }
 legs.forEach((leg,i)=>segment(leg,i,i===1?768:256))
 if(recurring)for(let lap=2;lap<=maxTurns;lap++)segment(orbit,lap,768)
 routeLine.geometry.dispose()
 const g=routeLine.geometry=new T.BufferGeometry().setFromPoints(pts)
 g.setAttribute('distanceAlong',new T.Float32BufferAttribute(dist,1))
 g.setAttribute('stepAlong',new T.Float32BufferAttribute(phase,1))
 routeLine.frustumCulled=false
 const axis=new V(0,1,0).applyQuaternion(earthBasis(inc))
 const spin=new T.Quaternion(),tmp=new V()
 const fixed=pts.map((p,j)=>Number.isFinite(epochs[j])?p.clone().applyAxisAngle(axis,-epochs[j]*TAU/86164):p)
 let lastTime=-1,lastCount=0
 function trace(time,progress){
 // With a uniform clock, render one inertial revolution even years into
 // a mission. Only story playback uses the compressed ground-track history.
 if(recurring&&fixedRate&&progress>=2){
 const epoch=insertion+Math.floor(progress-1)*period
 const attr=g.attributes.position
 const limit=returns?clamp((events.at(-1)[0]-epoch)/period):1
 for(let j=256;j<=1024;j++){
 const u=(j-256)/768
 tmp.copy(pts[j])
 lower(tmp,epoch+u*period,true)
 attr.setXYZ(j,tmp.x,tmp.y,tmp.z)
 }
 attr.needsUpdate=true
 routeInk.uniforms.progress.value=1+progress%1
 routeInk.uniforms.laps.value=1
 g.setDrawRange(256,1+Math.ceil(limit*768))
 lastTime=-1
 return
 }
 // Reuse the last turn slots when a station continues past its timeline.
 const skip=recurring?Math.max(0,Math.floor(progress)-maxTurns+1):0
 progress-=skip
 routeInk.uniforms.progress.value=progress
 const lap=recurring?Math.max(1,Math.floor(progress)):1
 // Keep at least a fifth of a turn ahead visible across orbit boundaries.
 const ahead=Math.min(maxTurns,finalPhase-1,Math.max(lap,progress-1+.20))
 const count=recurring?257+Math.ceil(768*ahead):pts.length
 routeInk.uniforms.laps.value=recurring?lap:0
 g.setDrawRange(0,count)
 if(lastTime===time&&lastCount===count)return
 const attr=g.attributes.position
 spin.setFromAxisAngle(axis,time*TAU/86164)
 for(let j=0;j<count;j++){
 if(skip&&j>256){
 // Remap the omitted laps across one turn. The first point stays on the
 // original ascent; the most recent track still ends at the vehicle.
 const dt=skip*period*clamp((j-256)/768)
 if(epochs[j]+dt<=time)tmp.copy(fixed[j]).applyAxisAngle(axis,(time-dt)*TAU/86164)
 else tmp.copy(pts[j])
 }else if(epochs[j]<=time)tmp.copy(fixed[j]).applyQuaternion(spin)
 else tmp.copy(pts[j])
 attr.setXYZ(j,tmp.x,tmp.y,tmp.z)
 }
 attr.needsUpdate=true
 lastTime=time;lastCount=count
 }
 function motion(t,c){
 const step=Math.floor(c),elapsed=(t-events[step][0])/((events[step+1]?.[0]??t)-events[step][0]||1)
 let leg=0,q=sub?(step+clamp(elapsed))/3:clamp(t/insertion),spinTime=t
 const end=events.length-1
 if(!sub&&t>=insertion){
 leg=1
 if(transfer){
 q=clamp((t-insertion)/(events[4][0]-insertion))
 if(c>=4){
 leg=2
 if(!ven)q=c>=5?1:clamp(elapsed)
 else if(index===4)q=c<5?elapsed*.13:mix(.13,1,c>=6?1:elapsed)
 else if(c<5)q=elapsed*.91
 else {
 // Reserve the final part of the schematic Venus path for atmospheric descent.
 const left=events[end][0]-t
 q=left>2100?mix(.91,.957,(day-left)/(day-2100)):mix(.957,1,1-left/2100)
 }
 }
 }else{
 // Show representative revolutions across multi-day gaps without phase jumps.
 if(!fixedRate)spinTime=T.MathUtils.lerp(elapsedAt[Math.floor(c)],elapsedAt[Math.ceil(c)],clamp(elapsed))+stationTime
 q=(spinTime-insertion)/period
 }
 }
 let portion=leg===1&&!transfer?q%1:clamp(q)
 const sample=legs[leg]
 const point=lower(sample(portion),spinTime,!!fixedRate)
 const tangent=sample(clamp(portion+.00005)).sub(sample(clamp(portion-.00005))).normalize()
 let height=(point.length()-1)*6371
 if(leg===2&&ven)height=c===end&&index===12?0:null
 return {point,tangent,height,spinTime,progress:leg+(recurring?q:clamp(q)),outer:transfer?smooth((c-2.95)/1.05):0}
 }
 itinerary={inc,insertion,period,target,radius,motion,transfer,turn,trace,recurring}
}
function plotRoute(plane,origin,scale,progress,alpha,spinTime=0){
 if(!live&&alpha>.001)itinerary.trace(itinerary.transfer?Math.min(spinTime,events[4][0]):spinTime,progress)
 routeLine.visible=!live&&alpha>.001
 routeLine.position.copy(origin);routeLine.scale.setScalar(scale);routeLine.quaternion.copy(plane)
 routeInk.uniforms.pixels.value=scale
 routeInk.uniforms.alpha.value=alpha
 const dest=venus
 venus.visible=venusFlight();moon.visible=false
 const label=$('#destination')
 label.hidden=!destinationFlight()
 if(!destinationFlight())return
 dest.position.copy(itinerary.target).applyQuaternion(plane).multiplyScalar(scale).add(origin)
 dest.scale.setScalar(scale*itinerary.radius)
 const top=h-dest.position.y+scale*itinerary.radius+9
 label.textContent=venusFlight()?tr('Венера','Venus'):tr('Луна','Moon')
 label.hidden=top<55||top>h-65||dest.position.x>w-32||dest.position.x<w*(mobile?.12:.42)
 label.style.left=dest.position.x+'px';label.style.top=top+'px'
}
function turnGlobe(turn,origin){
 const t=smooth(turn.elapsed/turn.duration)
 const axis=new V(0,1,0)
 // Remove the axial turn from the destination before blending the remaining tilt.
 const tilt=globe.quaternion.clone().multiply(new T.Quaternion().setFromAxisAngle(axis,-turn.angle))
 globe.quaternion.copy(turn.rotation).slerp(tilt,t).multiply(new T.Quaternion().setFromAxisAngle(axis,turn.angle*t))
 origin.lerp(turn.position,1-t)
 R=turn.radius+(R-turn.radius)*t
 return smooth((turn.elapsed/turn.duration-.78)/.22)
}
function preview(){
 const transfer=itinerary.transfer&&!isMoon()
 R=zoom*(transfer?Math.min(w*(mobile?.125:.093),h*.17):Math.min(w*(mobile?.301:.202),h*(mobile?.178:.326)))
 const origin=new V(w*(transfer?(mobile?.185:.531):(mobile?.50:.706)),h*(transfer?.443:(mobile?.65:.467)),0)
 if(mobile&&transfer)origin.y=h*.637
 const basis=earthBasis(itinerary.inc)
 const tilt=transfer?-.12:.79
 const plane=new T.Quaternion().setFromEuler(new T.Euler(lat-missionSite(index)[1]*rad+.17,lon+.17+(90+missionSite(index)[2])*rad,tilt,'YXZ'))
 if(transfer&&!venusFlight()){
 const projected=itinerary.target.clone().applyQuaternion(plane).multiplyScalar(R*.5)
 origin.set(w*(mobile?.50:.692),h*(mobile?.637:.467),0).sub(projected)
 }
 globe.quaternion.copy(plane).multiply(basis)
 const reveal=globeTurn?turnGlobe(globeTurn,origin):1
 globe.scale.setScalar(R);globe.position.copy(origin)
 glow.position.copy(origin);glow.position.z=-2;glow.scale.setScalar(R)
 if(!reveal){
  routeLine.visible=moon.visible=venus.visible=false
  $('#destination').hidden=true
  sunlightAt(globe.quaternion,0,0)
 }else if(isMoon())lunarPreview(origin)
 else {sunlightAt(globe.quaternion,0,0);plotRoute(plane,origin,R,0,.98*reveal)}
 const normal=launchPoint.clone().applyQuaternion(globe.quaternion)
 const p=normal.clone().multiplyScalar(R).add(origin)
 const len=Math.min(R*(transfer?.72:.55),h*(mobile?.136:.20))
 ship.children.forEach(restoreSection)
 ship.scale.setScalar(len*reveal/100)
 ship.quaternion.setFromUnitVectors(new V(0,1,0),normal)
 ship.position.copy(p)
 ship.visible=reveal>0&&normal.z>-.01;plume.visible=false
 const hit=$('#ship'),pin=$('#pin')
 Object.assign(pin.style,{display:ship.visible&&reveal>.5?'block':'none',left:p.x+'px',top:h-p.y+'px'})
 const x=p.x+normal.x*len*.5,y=h-p.y-normal.y*len*.5
 Object.assign(hit.style,{display:ship.visible&&reveal>.5?'block':'none',left:x+'px',top:y+'px',height:len+'px',transform:'translate(-50%,-50%) rotate('+Math.atan2(normal.x,normal.y)+'rad)'})
 Object.assign($('#spec').style,{left:Math.max(10,Math.min(w-242,x+40))+'px',top:Math.max(60,y-40)+'px'})
}
function satelliteNote(height,focus){
 const note=$('#callout')
 note.hidden=index!==0||!craft.visible||cursor>=events.length-1||cursor<3
 if(note.hidden)return
 const x=craft.position.x,y=h-craft.position.y
 const left=x>w*.785&&!mobile||mobile&&x>w*.55
 const dx=craft.scale.x*.44+(mobile?7:13)
 const msg=cursor>=6?tr('Передатчик замолчал','Transmitter silent'):cursor>=4&&cursor<4.2?tr('Апогей · 947 км','Apogee · 947 km'):tr('83,6 кг · Ø 58 см','83.6 kg · Ø 58 cm')
 const text='<b>'+tr('Спутник-1','Sputnik 1')+'</b><br>'+msg+(focus>.55?'<br>'+tr('4 антенны · 20 и 40 МГц','4 antennas · 20 & 40 MHz'):'')
 if(note.dataset.caption!==text){note.innerHTML=text;note.dataset.caption=text}
 const width=note.offsetWidth
 note.style.left=Math.min(w-width-10,Math.max(mobile?6:w*.41,left?x-dx-width:x+dx))+'px'
 note.style.top=Math.min(mobile?h-430:h-172,Math.max(mobile?65:98,y-note.offsetHeight*(mobile&&focus>.5?1.12:.72)))+'px'
}
