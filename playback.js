// Map story seconds to mission seconds. Each event keeps its timestamp, including
// when seeking, switching rate, or going backwards over a separation.
let story=[]
function releaseStep(){
 return isSaturn()?7:suborbital()?1:venusFlight()?4:index===29?2:3
}
function buildStory(){
 const list=[]
 const add=(c,t,s,slope)=>list.push({c,t,s,slope})
 const release=releaseStep()
 // Use a common rate on either side of a staging event. In particular,
 // the length of the *next* coast must not stretch the separation itself.
 const stagingRate=10
 function duration(k,gap){
 if(!k)return 12
 if(k<=2)return Math.min(10,gap/stagingRate)
 if(index===12&&k===5)return 18
 if(k===3&&isSaturn())return 25
 if(k===4&&isSaturn())return 22
 if(k===release)return 16
 return isMoon()&&events[k+1]?.[0]===itinerary.capture?13:10
 }
 let elapsed=0
 for(let i=0;i<events.length;i++){
 const a=events[i][0],b=events[i+1]?.[0]
 add(i,a,elapsed)
 if(b===undefined)break
 const gap=b-a,seconds=duration(i,gap)
 const key=(u,s,rate)=>add(i+u,a+s,elapsed+seconds*u,rate)
 const fromStart=s=>key(s/(seconds*stagingRate),s,stagingRate)
 const beforeEnd=s=>key(1-s/(seconds*stagingRate),gap-s,stagingRate)
 if(!i){
 key(.31,4);key(.58,.21*gap);key(.78,.70*gap)
 beforeEnd(15)
 }else if(!suborbital()&&(i<=3||i===release)){
 if(gap>50){
 fromStart(15)
 if(gap>1000){
 if(i===3&&isSaturn()){key(.19,90);key(.36,450);key(.65,2000)}
 else {key(.26,65);key(.44,Math.min(290,gap*.19))}
 }
 if(i<3||i+1===release){beforeEnd(15)}
 }
 }else if(isSaturn()&&i===4){
 key(.85,gap-95);beforeEnd(12)
 }else if(isMoon()&&b===itinerary.capture&&gap>2500){
 key(.77,gap-540)
 }else if(isMoon()&&((index===10&&b===369939.9)||(!isSaturn()&&b===itinerary.end))){
 key(.62,gap-230);key(.84,gap-33)
 }else if(isSaturn()&&i===5){
 key(.9,gap-14)
 }else if(isSaturn()&&i===6){
 key(.65,gap-130);beforeEnd(15)
 }else if(index===12&&i===5){
 key(.49,gap-2100);key(.63,gap-1740);key(.88,gap-310)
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
