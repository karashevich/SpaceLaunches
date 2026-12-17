const fs=require('node:fs')
const vm=require('node:vm')
const assert=require('node:assert/strict')
const code=['data','instruments','wikipedia'].map(file=>fs.readFileSync(require.resolve('../'+file+'.js'),'utf8').split('function vehicleIcon')[0]).join('\n')
for(const en of [true,false]){
 const {missions,crews,crewLinks,vehicleUrl}=vm.runInNewContext(code+'\n;({missions,crews,crewLinks,vehicleUrl})',{en,tr:(ru,english)=>en?english:ru})
 missions.forEach((_,i)=>{
  assert.match(vehicleUrl(i),/^https:\/\/(en|ru)\.wikipedia\.org\/wiki\/(?!undefined).+/)
  const names=i===2?(en?['Belka','Strelka']:['Белка','Стрелка']):crews[i]?.[+en].split(', ')||[]
  for(const expanded of [true,false]){
   const html=crewLinks(i,expanded)
   assert.doesNotMatch(html,/class="flag/)
   const hints=Array.from(html.matchAll(/class="crew-name" aria-hidden="true">([^<]+)/g),m=>m[1])
   assert.deepEqual(hints,!expanded&&i!==2&&names.length>1?names:[])
   for(const [,src] of html.matchAll(/<img src="([^"]+)/g))assert.ok(fs.existsSync(require.resolve('../'+src)))
   assert.equal((html.match(/<img /g)||[]).length,names.length)
   assert.equal((html.match(/<a href=/g)||[]).length,names.length)
   names.forEach(name=>assert.ok(html.includes('aria-label="'+name+'"')))
  }
 })
}
