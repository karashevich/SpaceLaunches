// Map story seconds to mission seconds. Each event keeps its timestamp, including
// when seeking, switching rate, or going backwards over a separation.
let story=[]
function releaseStep(){
 return isSaturn()?7:suborbital()?1:venusFlight()||index===16?4:3
}
function buildStory(){
 const list=[]
 const add=(c,t,s,slope)=>list.push({c,t,s,slope})
 const release=releaseStep()
 // Use a common rate on either side of a staging event. In particular,
 // the length of the *next* coast must not stretch the separation itself.
 const stagingRate=10
 function duration(k,gap){
 if(events[k].seconds)return events[k].seconds
 if((index===5||index===7)&&k===events.length-2)return 32
 if(!k)return 12
 if(index===16&&k===2)return 20
 if(index===16&&k===3)return 20
 if(isSaturn()&&k===8)return 16
 if((index===10||index===31)&&k>=10&&k<13)return 4.5
 if(isSaturn()&&k===7)return 24
 if(k<=2)return Math.min(10,gap/stagingRate)
 if(index===12&&k===5)return 21
 if((index===10||index===31)&&(k===14||k===15))return 14
 if(k===3&&isSaturn())return 25
 if(k===4&&isSaturn())return 22
 if(k===release)return [14,15].includes(index)?24:16
 return isMoon()&&events[k+1]?.[0]===itinerary.capture?13:10
 }
 let elapsed=0
 for(let i=0;i<events.length;i++){
 const a=events[i][0],b=events[i+1]?.[0]
 const radio=events[i][4]
 add(i,a,elapsed,radio?1:undefined)
 if(b===undefined)break
 const gap=b-a,seconds=radio?radio+5:duration(i,gap)
 const key=(u,s,rate)=>add(i+u,a+s,elapsed+seconds*u,rate)
 const fromStart=s=>key(s/(seconds*stagingRate),s,stagingRate)
 const beforeEnd=s=>key(1-s/(seconds*stagingRate),gap-s,stagingRate)
 if(radio){
 // Play each archive excerpt at its recorded cadence, then compress the coast.
 key(radio/seconds,radio,1)
 }else if(index===10&&a===369939.9){
 // Allow the descent engine to shut down before fast-forwarding to the EVA.
 key(.27,2);key(.48,24)
 }else if(index===31&&i===events.landing.first+8){
 key(.34,710);key(.58,4516);key(.94,6533)
 }else if(index===31&&i===events.landing.first+13){
 key(.84,586)
 }else if(index===31&&i===events.landing.first+11){
 // Resolve the scoop before skipping the intervening sampling stops.
 key(.08,5);key(.83,64)
 }else if(events[i].seconds){
 // Local shots sample a continuous fraction between adjacent log marks.
 }else if(!i){
 key(.31,4);key(.58,.21*gap);key(.78,.70*gap)
 beforeEnd(15)
 }else if((index===5||index===7)&&i===events.length-2){
 // Give the hatch, ejection and each touchdown time on screen.
 for(const [u,left] of [[.18,660],[.31,602],[.35,600],[.49,592],[.58,540],[.68,310],[.74,300],[.78,292],[.89,40]])
 key(u,gap-left)
 }else if((index===14||index===15)&&i>=5){
 // Resolve hours around a flyby before accelerating to months or years.
 const flyby=k=>k>=7&&k<events.length-3
 if(flyby(i)||i===5){
  key(.10,10800);key(.21,86400);key(.30,4*86400);key(.42,20*86400)
 }
 if(flyby(i+1)){
  key(.58,gap-20*86400);key(.70,gap-4*86400);key(.79,gap-86400);key(.90,gap-10800)
 }
 }else if(index===16&&i===3){
 key(.25,280);key(.66,1280);beforeEnd(15)
 }else if(isSaturn()&&i===8){
 fromStart(15);key(.43,85);key(.63,490)
 }else if(isSaturn()&&i===7){
 fromStart(15);key(.2,85);key(.42,242);key(.71,index===31?682.3:index===10?520.7:749.8);key(.86,gap-110);beforeEnd(15)
 }else if(!suborbital()&&(i<=3||i===release)){
 if(gap>50){
 fromStart(15)
 if(gap>1000){
 if(i===3&&isSaturn()){key(.19,90);key(.36,450);key(.65,2000)}
 else if(i===release&&[14,15].includes(index)){key(.27,32);key(.56,73);key(.71,170)}
 else if(i===release&&index!==1){key(.29,54);key(.53,155);key(.72,Math.min(390,gap*.4))}
 else {
 key(.26,65);key(.44,Math.min(290,gap*.19))
 if(index===16&&i===2){key(.55,gap-940);key(.70,gap-660);key(.9,gap-170)}
 else if(index===29&&i===2)key(.63,gap-920)
 else if(i+1===release)key(.64,gap-85)
 }
 }
 if(i<3||i+1===release){beforeEnd(15)}
 }
 }else if(isSaturn()&&i===4){
 key(.85,gap-95);beforeEnd(12)
 }else if(itinerary.undock&&b===itinerary.undock){
 key(.5,gap-900);key(.81,gap-90);beforeEnd(15)
 }else if(itinerary.undock&&a===itinerary.undock){
 fromStart(15);key(.42,270);key(.65,880)
 }else if(isMoon()&&b===itinerary.capture&&gap>2500){
 key(.77,gap-540)
 }else if(isMoon()&&((index===10&&b===369939.9)||(!isSaturn()&&b===itinerary.end))){
 key(.62,gap-230);key(.84,gap-33)
 }else if(isSaturn()&&i===5){
 key(.9,gap-14)
 }else if(isSaturn()&&i===6){
 key(.65,gap-130);beforeEnd(15)
 }else if(index===12&&i===5){
 key(.28,gap-2900);key(.46,gap-2100);key(.68,gap-1740);key(.88,gap-310)
 }
 elapsed+=seconds
 }
 for(let j=1;j<list.length;j++){
 const row=list[j],prev=list[j-1]
 row.rate=(row.t-prev.t)/(row.s-prev.s)
 }
 list.forEach((v,j)=>{
 const next=list[j+1]
 v.slope??=j&&next?2/(1/v.rate+1/next.rate):0
 })
 story=list
}
function segmentFor(value,axis){
 let i=0
 while(i<story.length-2&&story[i+1][axis]<=value)i++
 return i
}
function storyTime(c){
 const j=segmentFor(c,'c'),a=story[j],b=story[j+1]
 return T.MathUtils.lerp(a.s,b.s,clamp((c-a.c)/(b.c-a.c)))
}
function missionSeconds(c){
 const j=segmentFor(c,'c'),a=story[j],b=story[j+1]
 const u=clamp((c-a.c)/(b.c-a.c))
 return a.t+(b.t-a.t)*smooth(u)+(b.s-a.s)*u*(1-u)*((1-u)*a.slope-u*b.slope)
}
function cursorAt(t){
 const j=segmentFor(t,'t')
 let lo=story[j].c,hi=story[j+1].c
 if(t>=story.at(-1).t)return story.at(-1).c
 for(let i=0;i<46;i++){
 const mid=(lo+hi)*.5
 if(missionSeconds(mid)>t)hi=mid;else lo=mid
 }
 return (lo+hi)*.5
}
function advancePlayback(dt){
 if(fixedRate)return cursorAt(missionSeconds(cursor)+dt*fixedRate)
 const target=storyTime(cursor)+dt*speed
 const j=segmentFor(target,'s'),a=story[j],b=story[j+1]
 return T.MathUtils.lerp(a.c,b.c,clamp((target-a.s)/(b.s-a.s)))
}
