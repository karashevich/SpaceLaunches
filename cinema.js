// All shots, including separated hardware, are functions of the mission clock.
// This keeps a reverse seek or a paused close-up reproducible.
const mix=T.MathUtils.lerp
function shotAt(t){
 const release=events[releaseStep()][0]
 const insertion=itinerary.insertion
 const window=(start,peak,hold,end)=>smooth((t-start)/(peak-start))*(1-smooth((t-hold)/(end-hold)))
 const first=events[1][0],second=events[2][0]
 const staging=!suborbital()&&!live
 const one=staging?window(first*.53,first-8,first+11,first+60):0
 const two=staging&&index!==0?window(second-76,second-9,second+12,second+66):0
 const separation=live?0:window(release-55,release-5,release+18,release+114)
 const stage=Math.max(one,two)
 const ascent=live?0:1-smooth((t-insertion*.78)/(insertion*.22+135))
 const orbit=staging?window(insertion-42,insertion+12,insertion+150,insertion+620):0
 const releaseView=staging?Math.max(separation,window(release-35,release,release+70,release+380)):0
 const follow=Math.max(ascent,orbit,releaseView)
 // Magnify the horizon as well as the vehicle, keeping true orbital heights.
 const zoom=Math.max(mix(1,8,ascent),mix(1,index===0?44:31,one),mix(1,14,two),mix(1,10,orbit),mix(1,isSaturn()?3:12,releaseView))
 return {stage,separation,ascent,orbit,releaseView,follow,zoom,release}
}
function rocketLength(shot,span,preview,intro,focus){
 const body=mix(isSaturn()?.135:.058,.136,shot.ascent)
 const size=Math.max(body,(isSaturn()?.32:.254)*shot.stage,(isSaturn()?.42:.195)*shot.separation,(isSaturn()?.29:.112)*shot.orbit)
 return mix(mix(preview,span*size,intro),span*.43,focus)*Math.sqrt(viewZoom)
}
function restoreSection(o){
 o.position.copy(o.userData.base)
 o.quaternion.copy(o.userData.rest)
 o.scale.setScalar(1)
 o.visible=true
}
function burning(t){
 if(isSaturn()){
 const a=index===10
 return t<(a?161.63:163.6)||t>=(a?164:166)&&t<(a?548.22:592.64)||
 t>=(a?552.2:596.9)&&t<itinerary.insertion-10||t>=itinerary.burn&&t<itinerary.cutoff
 }
 return t>0&&t<itinerary.insertion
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
function fitFragment(o,body,radial){
 if(!o.visible||ship.scale.x<=0)return
 const axis=radial.clone().applyQuaternion(ship.quaternion.clone().invert())
 const offset=ship.position.clone().sub(body.position).dot(radial)-body.scale.x
 const min=(2-offset)/ship.scale.x
 const bottom=bottomOf(o,axis)
 if(bottom>=min)return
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
 if(drop&&t>=events[drop][0])continue
 bottom=Math.min(bottom,o.geometry.boundingBox.min.y)
 }
 return bottom
}
function drawVehicle({t,dir,pos,length,focus,trackMix=0,base,area,H,normal,shot,body=globe,landed=false}){
 const age=t-shot.release,span=Math.min(area,H)
 const separation=smooth(age/18)
 const hidden=usePad()&&cursor<.76
 ship.visible=!live&&age<32&&!hidden
 const pose=new T.Quaternion().setFromEuler(new T.Euler(modelPitch,modelYaw,0))
 const radial=pos.clone().sub(body.position).normalize()
 ship.quaternion.setFromUnitVectors(up,approach<1?normal:dir).slerp(pose,focus)
 const axis=up.clone().applyQuaternion(ship.quaternion)
 const bottom=engineBase(t)
 // Gradually reframe the surviving section. No recenter on the cutoff frame.
 let mid=.5
 for(const o of ship.children){
 const {drop,side}=o.userData
 if(drop&&!side&&index!==29){
 const box=o.geometry.boundingBox
 mid+=(box.max.y-box.min.y)*.005*smooth((t-events[drop][0])/16)
 }
 }
 const shift=mid*smooth((cursor-.64)/.22)
 ship.position.copy(pos).addScaledVector(axis,-length*(shift+separation*.85))
 ship.scale.setScalar(length/100)
 const discarded=[]
 for(const o of ship.children){
 restoreSection(o)
 if(o.userData.drop&&t>=events[o.userData.drop][0]){o.visible=false;discarded.push(o)}
 }
 if(age>=0&&ship.visible){
 ship.rotateZ(.24*separation)
 ship.position.addScaledVector(radial,-length*.12*separation)
 ship.scale.multiplyScalar(1-smooth((age-18)/14))
 }
 if(ship.visible){
 // Measure in the same tangent plane as the meshes rather than at the
 // translated model origin (which can be well outside the remaining stage).
 const gap=ship.position.clone().sub(body.position).dot(radial)-body.scale.x
 const margin=clearanceUnits(ship,radial)*ship.scale.x-gap
 if(margin>-2)ship.position.addScaledVector(radial,margin+2)
 }
 plume.visible=ship.visible&&burning(t)&&age<0
 plume.scale.setScalar(length*(1+.055*Math.sin(t*8))*(bottom>0?.6:1))
 plume.position.copy(ship.position).addScaledVector(axis,length*bottom/100-plume.scale.x*.154)
 plume.quaternion.setFromUnitVectors(new V(0,-1,0),axis)
 if(ship.visible)for(const o of discarded){
 separatePart(o,t,radial)
 fitFragment(o,body,radial)
 }
 craft.visible=(live||age>=0)&&!(cursor===events.length-1&&index<2)
 craft.position.copy(pos)
 const inspect=new T.Quaternion().setFromEuler(new T.Euler(.30+modelPitch,modelYaw-.45,.22))
 if(station()||[14,15,16,25].includes(index))craft.quaternion.setFromEuler(new T.Euler(.38,-.24,.26))
 else craft.quaternion.setFromUnitVectors(up,dir)
 craft.quaternion.slerp(inspect,focus).slerp(inspect,trackMix*.62)
 const small=Math.min(index===0?9:11,base*(index===0?.047:.038))*(station()?.67:1)*Math.min(viewZoom,Math.sqrt(viewZoom))
 const large=span*(index===0?.148:station()||[14,15,16,25].includes(index)?.184:.26)*Math.sqrt(viewZoom)
 const detail=mix(small,large*.47,shot.releaseView)
 const size=mix(mix(detail,large,focus),large*.53,trackMix)
 // Keep the payload aligned with the nose until the spring push has cleared it.
 const reveal=live?1:smooth(age/14)
 craft.scale.setScalar(mix(Math.min(length*.052,small),size,reveal))
 craft.position.addScaledVector(axis,length*(1-mid+.035)*(1-separation))
 if(index===0&&craft.visible){
 // Let the aerials deploy as the sphere clears the nose.
 const extend=.01+.99*smooth((age-3)/12)
 for(let i=3;i<craft.children.length;i+=3){
 const aerial=craft.children[i]
 const joint=craft.children[i-1].position
 if(!aerial.userData.extended)aerial.userData.extended=aerial.position.clone()
 aerial.position.copy(joint).lerp(aerial.userData.extended,extend)
 aerial.scale.y=extend
 }
 }
 if(index===12){
 const left=events.at(-1)[0]-t
 const descending=left<=2100
 const open=descending&&left<1800&&left>165
 craft.children.forEach((o,j)=>o.visible=j<4?!descending:j<8?descending:open)
 if(descending){
 const q=new T.Quaternion().setFromUnitVectors(up,radial)
 q.multiply(new T.Quaternion().setFromAxisAngle(new V(0,0,1),1.24*smooth((9-left)/9)))
 craft.quaternion.copy(q).slerp(inspect,focus)
 craft.scale.multiplyScalar(mix(.72,1,focus))
 }
 }
 fitVehicle(craft,body,landed)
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
