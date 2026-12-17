// Spent Saturn stages share the mission clock. Apex and theoretical impact
// times are from NASA SP-4029. The intervening ballistic arcs are estimates.
const spentGroup=new T.Group()
flightObjects.add(spentGroup)
let spent=[],stageView=null,stageMix=0
function resetStages(){
 stageView=null;stageMix=0
 $('#stageView').hidden=true
 spentGroup.visible=false
}
function buildStages(){
 resetStages()
 for(const s of spent){
 s.trail.geometry.dispose();s.trail.material.dispose()
 }
 spent=[];spentGroup.clear()
 if(!isSaturn())return
 const a=index===10
 const impacts=index===31?[560.839,1183.912]:a?[543.7,1213.7]:[546.9,1258.1]
 for(const [i,impact] of impacts.entries()){
 const start=events[i+1][0],apex=index===31?(i?553.225:277.562):i?(a?589:632.2):(a?269.1:271.7)
 const initial=itinerary.path.at(start)
 const velocity=itinerary.path.at(start+1).sub(itinerary.path.at(start-1)).multiplyScalar(.5)
 const radial=initial.clone().normalize(),height=(initial.length()-1)*RE
 const rise=velocity.dot(radial)*RE
 const tangent=velocity.clone().projectOnPlane(radial)
 const rate=tangent.length()/initial.length()
 tangent.normalize()
 const peak=height+rise*(apex-start)/2
 function at(t){
 const elapsed=Math.max(0,Math.min(impact,t)-start)
 const u=clamp((t-apex)/(impact-apex))
 // Deceleration in denser air flattens the final altitude and range profiles.
 const alt=t<apex?peak-(peak-height)*(1-elapsed/(apex-start))**2:peak*(1-u*u*(2.45-1.45*u))
 const angle=rate*(elapsed-(impact-apex)*u**4*.22)
 return radial.clone().multiplyScalar(Math.cos(angle)).addScaledVector(tangent,Math.sin(angle)).multiplyScalar(1+alt/RE)
 }
 const original=ship.children[i],mesh=original.clone()
 mesh.position.copy(original.userData.mid).negate()
 const part=new T.Group()
 part.add(mesh)
 const trail=new T.Line(new T.BufferGeometry().setFromPoints(Array.from({length:161},(_,j)=>at(mix(start,impact,j/160)))),new T.LineDashedMaterial({color:0xffb978,transparent:true,opacity:.6,depthWrite:false}))
 trail.computeLineDistances()
 spentGroup.add(part,trail)
 spent.push({start,apex,impact,at,part,trail,name:i?'S-II':'S-IC',length:i?30:40})
 }
}
function selectStage(t,dt){
 const active=spent.find(s=>t>=s.start&&t<s.impact)
 if(stageView&&(t<stageView.start||lunarMode||closeup)){stageView=null;stageMix=0}
 // Ease back to the main vehicle on impact, without touching the clock.
 const returning=stageView&&t>=stageView.impact
 if(returning){
 stageMix*=Math.exp(-dt*11)
 if(stageMix<.01){stageView=null;stageMix=0}
 }
 const s=stageView||active
 const button=$('#stageView')
 button.hidden=!s||!!lunarMode||closeup
 if(!button.hidden){
 const label=stageView?tr('К кораблю','Spacecraft'):tr('Следить','Track')
 const status=t>=s.impact?tr('Расчётное падение','Estimated impact'):t<s.apex?tr('Подъём','Coasting'):tr('Снижение','Falling')
 const alt=Math.max(0,Math.round((s.at(t).length()-1)*RE))
 const content=s.name+' · '+status+' · '+alt+tr(' км',' km')+'   ↗ '+label
 if(button.textContent!==content)button.textContent=content
 button.setAttribute('aria-pressed',String(!!stageView))
 button.onclick=()=>{
 stageView=stageView?null:s
 viewZoom=1;yaw=pitch=0
 }
 }
 if(!s||lunarMode)stageMix=0
 else if(!returning)stageMix=mix(stageMix,stageView?1:0,1-Math.exp(-dt*5))
 return s
}
function drawSpent(t,plane,origin,radius,span){
 spentGroup.visible=!lunarMode
 const at=q=>q.applyQuaternion(plane).multiplyScalar(radius).add(origin)
 for(const s of spent){
 const age=t-s.start
 const tracking=s===stageView||!stageView&&t>=s.start&&t<=s.impact
 const strength=tracking?smooth(stageMix):0
 s.part.visible=age>=0&&t<=s.impact&&(strength>0||age>=17)
 s.trail.visible=s.part.visible&&strength>.01
 if(!s.part.visible)continue
 const p=s.at(t),alt=(p.length()-1)*RE
 const axis=s.at(t+1).sub(s.at(t-1)).normalize().applyQuaternion(plane)
 s.part.quaternion.setFromUnitVectors(up,axis)
 s.part.rotateZ(age*.023)
 s.part.rotateY(age*.035)
 s.part.position.copy(at(p))
 const reveal=Math.max(smooth(strength/.16),smooth((age-17)/12))
 const length=mix(Math.min(14,radius*.008),span*.19,strength)
 s.part.scale.setScalar(length*reveal/s.length)
 fitVehicle(s.part,globe)
 s.trail.position.copy(origin);s.trail.quaternion.copy(plane);s.trail.scale.setScalar(radius)
 s.trail.material.dashSize=6/radius;s.trail.material.gapSize=6/radius
 s.trail.material.opacity=strength*.54
 // Atmospheric glow is illustrative. Stage components can survive re-entry.
 const heat=t>s.apex?smooth((88-alt)/35)*smooth((alt-12)/32)*strength:0
 if(heat>0){
 streak.position.copy(s.part.position)
 streak.quaternion.setFromUnitVectors(up,axis.clone().negate())
 streak.scale.set(length*.46*heat,length*2.7*heat,1)
 streak.position.addScaledVector(axis,-length*heat*1.35)
 streak.visible=true
 }
 }
}
const streak=new T.Mesh(new T.ConeGeometry(.5,1,18),plume.material.clone())
streak.name='heat'
flightObjects.add(streak)
