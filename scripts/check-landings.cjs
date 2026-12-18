// Exercise the real event log and both clock modes without a WebGL context.
const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const read=name=>fs.readFileSync(__dirname+'/../'+name+'.js','utf8')
const extract=(name,a,b)=>read(name).split('function '+a)[1].split('function '+b)[0]
const api={assert,T:require('../assets/three.js'),day:86400,speed:1,fixedRate:0,
 orbitData:{},station:()=>false,missionSite:()=>['Launch site'],suborbital:()=>false,venusFlight:()=>false,
 rockets:[['',0,0,'atlas']],missions:Array(32).fill(['','','',0]),original:Array(32).fill(['','','','','','Mars']),
 english:Array(32).fill('||Mars')}
vm.runInNewContext([
 'let events,index,itinerary,cursor;const lunarData={};',
 'const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));',
 'const isMoon=()=>[10,13,21,26,31].includes(index),isSaturn=()=>index===10||index===31;',
 ...[10,13,21,26,31].map(n=>read('assets/lunar-'+n)),
 read('landing'),read('playback'),
 'function plan'+extract('flight','plan','apex'),
 'function lunarPlan'+extract('celestial','lunarPlan','samples'),
 `
 for(index of [10,13,17,20,21,24,26,31]){
  itinerary=lunarData[index]||{}
  if(index===10||index===31)itinerary.undock=index===10?362393:362356.2
  plan();buildStory()
  const {first,last,contact}=events.landing
  assert(first>releaseStep())
  assert.equal(last-first,index===31?21:index===10?12:4)
  assert.equal(events[first+([10,20,24,31].includes(index)?2:1)][0],contact)
  if(index===31){
   assert.equal(events[first+11][0],144*3600+42*60+15)
   assert.equal(events[first+17][0],617843.2)
   assert.equal(events[first+20][0],624985.5)
   assert.equal(events.at(-1)[0],itinerary.end)
  }else if(index===10){
   assert.equal(events[first+4][0],393855)
   assert.equal(events[first+8][0],447720.79)
   assert.equal(events[first+11][0],461000)
   assert(storyTime(first+5)-storyTime(first+4)>=13)
   assert.equal(events.at(-1)[0],itinerary.end)
  }else assert.equal(last,events.length-1)
  let prev=-1
  for(let n=0;n<=(events.length-1)*100;n++){
   const c=n/100,t=missionSeconds(c)
   assert(t>prev,index+' clock reversal at '+c)
   assert(Math.abs(cursorAt(t)-c)<1e-6)
   if(n%100===0)assert.equal(t,events[c][0])
   prev=t
  }
  cursor=first-.01;fixedRate=0
  for(let j=0;j<2000&&cursor<last;j++)cursor=advancePlayback(.1)
  assert(cursor>=last)
  cursor=first;fixedRate=1
  assert(Math.abs(missionSeconds(advancePlayback(1))-events[first][0]-1)<.00001)
 }
 `
].join('\n'),api)
console.log('Landing clocks, checkpoints and return to orbit passed')
