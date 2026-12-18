// All shots, including separated hardware, are functions of the mission clock.
// This keeps a reverse seek or a paused close-up reproducible.
const mix=T.MathUtils.lerp
function shotAt(t){
 const release=events[releaseStep()][0]
 const insertion=itinerary.insertion
 const window=(start,peak,hold,end)=>smooth((t-start)/(peak-start))*(1-smooth((t-hold)/(end-hold)))
 const first=events[1][0],second=events[2][0]
 const staging=!suborbital()&&!live
 const one=staging?window(first*.39,first-15,first+19,first+65):0
 const two=staging&&index!==0?window(second-84,second-14,second+18,second+72):0
 const lead=index===16?3660:index===29?910:suborbital()?35:84
 const hold=isSaturn()?events[8][0]-release+70:index===25?157:suborbital()?33:85
 const deploy=live?0:window(release-lead,release-lead*(index===16?.755:.59),release+hold,release+hold+(isSaturn()?460:suborbital()?44:180))
 const stage=Math.max(one,two)
 const ascent=live?0:1-smooth((t-insertion*.78)/(insertion*.22+135))
 const orbit=staging?window(insertion-42,insertion+12,insertion+150,insertion+620):0
 const eva=index===9&&!live?window(4850,5293,6420,7100):0
 const follow=Math.max(ascent,orbit,deploy,eva)
 // Leave the preview path intact and clear the frame during close manoeuvres.
 const ink=live?1:1-smooth(Math.max(smooth(approach*2)*ascent,stage,orbit,deploy)*2)
 const zoom=Math.max(mix(1,8,ascent),mix(1,104,one),mix(1,44,two),mix(1,10,orbit),mix(1,isSaturn()?2:index===0?36:26,deploy))
 // Pan past the vehicle during separation. Orbit about the local vertical
 // so the apparent motion comes from parallax, without rolling the horizon.
 const pass=one>=two?first:second
 const azimuth=-.82*(smooth((t-pass+29)/58)-.5)
 const grapple=index===16?window(release-2580,release-2310,release-1849,release-1470):0
 return {stage,azimuth,grapple,deploy,eva,ink:ink*(1-eva),ascent,orbit,releaseView:deploy,follow,zoom:Math.max(zoom,1+eva*25),release}
}
// Orbit the tracked stack toward the viewer. Both the Earth and the flight
// vector use this same rotation, so surface features move with the trajectory.
function frameAscent(plane,point,shot,weight=1){
 const amount=shot.stage*weight
 if(amount<=0)return
 const radial=point.clone().normalize().applyQuaternion(plane)
 plane.premultiply(new T.Quaternion().setFromAxisAngle(radial,shot.azimuth*amount))
 const altitude=Math.max(0,point.length()-1)
 const depression=Math.acos(1/(1+altitude))+.029
 const tilt=Math.asin(T.MathUtils.clamp(radial.z,-1,1))
 const right=new V(radial.y,-radial.x,0).normalize()
 if(right.lengthSq()>.5)plane.premultiply(new T.Quaternion().setFromAxisAngle(right,(depression-tilt)*amount))
 plane.premultiply(new T.Quaternion().setFromAxisAngle(new V(0,0,1),.19*amount))
}
function rocketLength(shot,span,preview,intro,focus){
 const body=mix(isSaturn()?.135:.075,.355,shot.ascent)
 const size=Math.max(body,mix(body,isSaturn()?.66:.62,shot.stage),(isSaturn()?.29:.112)*shot.orbit)
 const detail=isSaturn()?1.64:index===16?1.25+.54*shot.grapple:isShuttle()?1.03:index<2?.84:suborbital()?.63:1.27
 return mix(mix(mix(preview,span*size,intro),span*.52,focus),span*detail,shot.deploy)*Math.sqrt(viewZoom)
}
function restoreSection(o){
 o.position.copy(o.userData.base)
 o.quaternion.copy(o.userData.rest)
 o.scale.setScalar(1)
 o.visible=true
}
function burning(t){
 if(isSaturn()){
 if(index===31)return t<159.56||t>=163&&t<549.06||t>=553.2&&t<694.67||t>=itinerary.burn&&t<itinerary.cutoff
 const a=index===10
 return t<(a?161.63:163.6)||t>=(a?164:166)&&t<(a?548.22:592.64)||
 t>=(a?552.2:596.9)&&t<itinerary.insertion-10||t>=itinerary.burn&&t<itinerary.cutoff
 }
 if(t<=0||t>=itinerary.insertion||index===1&&t>=events[2][0])return false
 // Cut thrust for axial staging. Side booster separation leaves the core burning.
 return !ship.children.some(o=>o.userData.drop&&!o.userData.side&&
 t>=events[o.userData.drop][0]-.7&&t<events[o.userData.drop][0]+2)
}
// Find the lowest projected corner of every mesh, in unscaled model units.
// A supporting plane at the sub-spacecraft point bounds the entire sphere.
function bottomOf(o,axis){
 if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
 const {min,max}=o.geometry.boundingBox
 const v=axis.clone().applyQuaternion(o.quaternion.clone().invert()).multiply(o.scale)
 return o.position.dot(axis)+v.x*(v.x<0?max.x:min.x)+v.y*(v.y<0?max.y:min.y)+v.z*(v.z<0?max.z:min.z)
}
function clearanceUnits(group,radial){
 const axis=radial.clone().applyQuaternion(group.quaternion.clone().invert())
 let low=Infinity
 for(const o of group.children){
 if(o.visible&&o.geometry)low=Math.min(low,bottomOf(o,axis))
 }
 return isFinite(low)?-low:0
}
// A dropped booster must clear the limb independently of the active stack.
// The enlarged model can exhaust its drawing space before the ballistic arc
// is visible. Reduce that fragment about its centroid, keeping its inertia.
function fitFragment(o,body,radial,stage=0){
 if(!o.visible||ship.scale.x<=0)return
 const axis=radial.clone().applyQuaternion(ship.quaternion.clone().invert())
 const offset=ship.position.clone().sub(body.position).dot(radial)-body.scale.x
 const min=(2-offset)/ship.scale.x
 let bottom=bottomOf(o,axis)
 if(bottom>=min)return
 // Orthographic close shot: reserve depth for the enlarged hardware without
 // changing its projected path or shrinking it into the surface.
 if(stage>.5&&radial.z>.035){
  const toward=new V(0,0,1).applyQuaternion(ship.quaternion.clone().invert())
  const lift=(min-bottom)/radial.z
  const keep=smooth((stage-.5)*2)*smooth((radial.z-.035)/.05)
  o.position.addScaledVector(toward,lift*keep)
  if(keep===1)return
  bottom=bottomOf(o,axis)
 }
 const pivot=o.userData.mid.clone().applyQuaternion(o.quaternion).multiplyScalar(o.scale.x)
 const center=o.position.dot(axis)+pivot.dot(axis)
 const extent=center-bottom
 const fraction=clamp((center-min)/Math.max(extent,.001))
 o.position.addScaledVector(pivot,1-fraction)
 o.scale.multiplyScalar(fraction)
 if(fraction<.01)o.visible=false
}
function fitVehicle(group,body,landed=false){
 if(!group.visible)return
 const radial=group.position.clone().sub(body.position)
 const gap=radial.length()-body.scale.x
 radial.normalize()
 const extent=clearanceUnits(group,radial)
 if(landed){
 // A lander's reference point is its footpads, not the centre of its cabin.
 group.position.addScaledVector(radial,Math.max(0,extent*group.scale.x)+Math.max(0,-gap))
 }else if(extent>0){
 group.scale.setScalar(Math.min(group.scale.x,Math.max(0,gap)*.87/extent))
 }
}
function engineBase(t){
 let bottom=100
 for(const o of ship.children){
 const {drop}=o.userData
 if(o.userData.shell!==undefined||o.userData.crown||drop&&t>=events[drop][0])continue
 bottom=Math.min(bottom,o.geometry.boundingBox.min.y)
 }
 return bottom
}
function drawVehicle({t,dir,pos,length,focus,trackMix=0,base,area,H,normal,shot,body=globe,landed=false}){
 const age=t-shot.release,span=Math.min(area,H)
 globe.material.uniforms.staging.value=shot.stage
 const hidden=usePad()
 const pose=new T.Quaternion().setFromEuler(new T.Euler(modelPitch,modelYaw,0))
 const radial=pos.clone().sub(body.position).normalize()
 ship.quaternion.setFromUnitVectors(up,approach<1?normal:dir).slerp(pose,focus)
 const bottom=engineBase(t)
 let mid=.5
 for(const o of ship.children){
 const {drop,side}=o.userData
 if(drop&&!side&&!isShuttle()){
 const box=o.geometry.boundingBox
 mid+=(box.max.y-box.min.y)*.005*smooth((t-events[drop][0])/16)
 }
 }
 const discarded=[],shells=[]
 for(const o of ship.children){
 restoreSection(o)
 if(o.userData.capsule)o.visible=t<fairingTime()
 if(o.userData.drop&&t>=events[o.userData.drop][0]){o.visible=false;discarded.push(o)}
 if(o.userData.shell!==undefined||o.userData.crown){o.visible=false;shells.push(o)}
 }
 const inspect=new T.Quaternion().setFromEuler(new T.Euler(.30+modelPitch,modelYaw-.45,.22))
 const small=Math.min(index===0?9:11,base*(index===0?.047:.038))*(station()?.67:1)*Math.min(viewZoom,Math.sqrt(viewZoom))
 const large=span*(index===0?.148:station()||[14,15,16,25].includes(index)?.184:.26)*Math.sqrt(viewZoom)
 const detail=mix(small,large*.47,shot.releaseView)
 const size=mix(mix(detail,large,focus),large*.53,trackMix)
 poseAssembly({t,age,shot,length,hidden,mid,inspect,pos,focus,trackMix,size,large,radial,body})
 const axis=up.clone().applyQuaternion(ship.quaternion)
 plume.visible=ship.visible&&burning(t)&&age<0
 plume.scale.setScalar(length*(1+.055*Math.sin(t*8))*(bottom>0?.6:1))
 plume.position.copy(ship.position).addScaledVector(axis,length*bottom/100-plume.scale.x*.154)
 plume.quaternion.setFromUnitVectors(new V(0,-1,0),axis)
 if(ship.visible){
 for(const o of discarded){
 separatePart(o,t,radial)
 fitFragment(o,body,radial,shot.stage)
 }
 for(const o of shells){
 moveShell(o,t)
 fitFragment(o,body,radial,shot.stage)
 }
 }
 if(index===9)rig.spacewalk(t,shot.eva,span,pose)
 if(index===12)venusDescent(t,body,radial,focus,inspect)
 // An individual satellite can clear the horizon independently of the train.
 if(rig.train)for(const o of rig.train)o.visible=false
 fitVehicle(craft,body,landed)
 if(rig.train&&age<130){
 const local=radial.clone().applyQuaternion(craft.quaternion.clone().invert())
 const gap=craft.position.clone().sub(body.position).dot(radial)-body.scale.x
 for(const o of rig.train)o.visible=gap+bottomOf(o,local)*craft.scale.x>0
 }
}
function separatePart(o,t,radial){
 const {drop,side,base,mid}=o.userData
 const a=t-events[drop][0]
 if(a>27||isSaturn()&&stageMix>.04&&stageView===spent[drop-1])return
 const outward=side?new V(base.x,0,base.z).normalize():new V(1,0,0)
 const down=radial.clone().applyQuaternion(ship.quaternion.clone().invert()).negate()
 const gap=a*(side?1.25:1.55)+.13*a*a
 o.visible=true
 const pivot=mid.clone().applyQuaternion(o.quaternion)
 o.position.add(pivot)
 o.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(new V(-outward.z,0,outward.x),a*(side?.046:.017)))
 o.scale.setScalar(1-smooth((a-17)/10))
 o.position.sub(mid.clone().applyQuaternion(o.quaternion).multiplyScalar(o.scale.x))
 o.position.y-=gap
 o.position.addScaledVector(outward,side?1.6*a+.024*a*a:.35*a)
 o.position.addScaledVector(down,.032*a*a)
}
