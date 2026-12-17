// Exercise the real lunar plan, clock and audio selection without a browser.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=file=>fs.readFileSync(__dirname+'/../'+file,'utf8')
function section(file,from,to){
 const js=read(file)
 return js.slice(js.indexOf(from),js.indexOf(to))
}
const clamp=x=>Math.min(1,Math.max(0,x))
const button={setAttribute(){}}
const api={assert,clamp,smooth:x=>clamp(x)**2*(3-2*clamp(x)),T:require('../assets/three.js'),
 icon:()=>"",index:11,missions:[],missionSite:()=>['Kennedy'],isMoon:()=>true,isSaturn:()=>true,
 suborbital:()=>false,document:{createElement:()=>button},$:()=>({before(){}}),
 exists:file=>fs.existsSync(__dirname+'/../'+file),tr:(ru,en)=>en}
vm.runInNewContext([
 'let events,lunarData={},speed=1,fixedRate=0,paused=false,modal={},approach=1;',
 read('assets/lunar-11.js'),'const itinerary=lunarData[11]',
 read('apollo-radio.js'),read('playback.js'),
 section('celestial.js','function lunarPlan','function samples'),
 section('flight.js','function plan','function apex'),
 `
 plan()
 buildStory()
 let prev=-1
 for(let n=0;n<=(events.length-1)*100;n++){
  const t=missionSeconds(n/100)
  assert(t>prev)
  prev=t
 }
 assert.equal(radioSource(0,0),undefined)
 for(const [at,len] of apolloCues){
  const step=events.findIndex(row=>row[0]===at)
  assert(step>0)
  assert(exists(radioSource(at,0)[1]))
  for(let n=0;n<len;n++)assert(Math.abs(storyTime(cursorAt(at+n))-storyTime(step)-n)<1e-5)
 }
 const voice={paused:true,readyState:2,play(){this.paused=false;return Promise.resolve()},pause(){this.paused=true}}
 const update=setupRadio()
 update(201320)
 assert.equal(voice.currentTime,3)
 paused=true
 update(201321)
 assert(voice.paused)
 paused=false
 update(201337)
 assert.equal(voice.currentTime,20)
 update(201318)
 assert.equal(voice.currentTime,1)
 update(202148)
 assert.equal(voice.currentTime,6)
 fixedRate=1
 update(201320)
 assert(voice.src.includes('T708'))
 assert.equal(voice.currentTime,201320-171852)
 fixedRate=60
 update(201320)
 assert(voice.paused)
 `].join('\n'),api)
console.log('Apollo 13 radio cues, playback timing and tape offsets passed')
