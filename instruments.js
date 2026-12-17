const crews={
 31:['Дэвид Скотт, Альфред Уорден, Джеймс Ирвин','David Scott, Alfred Worden, James Irwin'],
 5:['Юрий Гагарин','Yuri Gagarin'],
 6:['Алан Шепард','Alan Shepard'],
 7:['Валентина Терешкова','Valentina Tereshkova'],
 9:['Павел Беляев, Алексей Леонов','Pavel Belyayev, Alexei Leonov'],
 10:['Нил Армстронг, Майкл Коллинз, Базз Олдрин','Neil Armstrong, Michael Collins, Buzz Aldrin'],
 11:['Джим Ловелл, Джек Суайгерт, Фред Хейз','Jim Lovell, Jack Swigert, Fred Haise'],
 16:['Лорен Шрайвер, Чарльз Болден, Брюс Маккэндлесс, Стивен Хоули, Кэтрин Салливан','Loren Shriver, Charles Bolden, Bruce McCandless, Steven Hawley, Kathryn Sullivan'],
 19:['Ян Ливэй','Yang Liwei'],
 29:['Роберт Кабана, Фредерик Стеркоу, Нэнси Карри, Джерри Росс, Джеймс Ньюман, Сергей Крикалёв','Robert Cabana, Frederick Sturckow, Nancy Currie, Jerry Ross, James Newman, Sergei Krikalev']
}
function complement(i){
 const team=crews[i]
 const animals={1:['Лайка','Laika'],2:['Белка и Стрелка','Belka and Strelka'],3:['Хэм','Ham'],8:['Фелисетт','Félicette']}[i]
 if(team)return tr('Экипаж','Crew')+' · '+team[0].split(',').length+'<br>'+team[+en]
 return tr('Без экипажа','Uncrewed')+(animals?' · '+animals[+en]:'')
}
function vehicleName(i){
 return (i===0?tr('Р-7 · ','R-7 · '):'')+rockets[missions[i][3]][0]
}
function vehicleIcon(i){
 const drawings={
 ball:'<circle cx="12" cy="8" r="5"/><path d="M8 11 3 22m7-9-2 8m6-8 2 8m0-10 5 11M8 6q4 3 8 0"/>',
 capsule:'<path d="M10 3h4l5 11H5zM6 17h12l-1 4H7zM11 9h2"/>',
 telescope:'<path d="M9 3h6v18H9zM9 6h6M2 9h7v6H2zM15 9h7v6h-7zM5 9v6m14-6v6M9 18h6"/>',
 rover:'<circle cx="5" cy="18" r="2"/><circle cx="12" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="M5 16v-5h14v5M3 11h18M8 11V4H5v3h6V4H8m7 7 3-5"/>',
 probe:'<path d="M5 4q-3 15 13 14ZM12 11 18 5m-2 0h2v2M6 14l-4 5m7-3-3 6M3 10l10 10"/>',
 station:'<path d="M2 4h3v16H2zM19 4h3v16h-3zM5 11h14M5 14h14M11 4h2v15h-2zM7 6h10M7 18h10"/>',
 lunar:'<path d="M8 10V6l4-3 4 3v4M5 10h14v5H5zM7 15l-4 6m14-6 4 6M1 21h5m12 0h5M12 15v4"/>',
 orb:'<circle cx="12" cy="12" r="6"/><ellipse cx="12" cy="12" rx="11" ry="3" transform="rotate(-38 12 12)"/>'
 }
 const type=isStation(i)?'station':i===0?'ball':[10,11,21,26,31].includes(i)?'lunar':[13,17,20,24].includes(i)?'rover':[14,15,4,12,18,22].includes(i)?'probe':[16,23,25].includes(i)?'telescope':crews[i]||i<10?'capsule':'orb'
 return '<svg class="vehicle" aria-hidden="true" viewBox="0 0 24 24">'+drawings[type]+'</svg>'
}
let music,analyser,frequencies
const playlist=[
 ['electricdreams','Electric Dreams','Scott Buckley','https://www.scottbuckley.com.au/library/electric-dreams/'],
 ['twilight-echo','Twilight Echo','Scott Buckley','https://www.scottbuckley.com.au/library/twilight-echo/'],
 ['neon','Neon','Scott Buckley','https://www.scottbuckley.com.au/library/neon/']
]
const savedMusic=localStorage.getItem('musicTrack')
let musicIndex=Math.max(0,playlist.findIndex(([id])=>id===savedMusic))
const soundtrack=new Audio()
soundtrack.loop=true;soundtrack.preload='none';soundtrack.volume=.31
function loadMusic(){
 const [id,title,artist,url]=playlist[musicIndex]
 soundtrack.src='assets/'+id+'.mp3'
 $('#musicSource').href=url
 $('#musicSource').textContent=title+' · '+artist
}
loadMusic()
const meter=$('#meter'),ctx=meter.getContext('2d')
let meterFrame
function spectrum(){
 cancelAnimationFrame(meterFrame)
 const playing=!soundtrack.paused
 if(playing)analyser.getByteFrequencyData(frequencies)
 ctx.clearRect(0,0,44,24);ctx.fillStyle=playing?'#ff814f':'#ddd'
 for(let i=0;i<11;i++){
 const j=Math.round(1.63**i),value=playing?Math.max(1,Math.round((frequencies[j]/255)**1.5*8)):[2,4,3,6,4,8,2,6,4,3,2][i]
 for(let y=0;y<value;y++)ctx.fillRect(i*4,22-y*3,3,2)
 }
 if(playing)meterFrame=requestAnimationFrame(spectrum)
}
spectrum()
$('#sound').onclick=async()=>{
 if(!music){
 music=new AudioContext()
 analyser=music.createAnalyser();analyser.fftSize=1024;analyser.smoothingTimeConstant=.65
 frequencies=new Uint8Array(analyser.frequencyBinCount)
 music.createMediaElementSource(soundtrack).connect(analyser).connect(music.destination)
 }
 if(soundtrack.paused)await playMusic()
 else soundtrack.pause()
}
async function playMusic(){
 try{
 await Promise.all([music.resume(),soundtrack.play()])
 }catch(error){
 if(error.name==='AbortError')return
 soundtrack.pause()
 console.warn('Music playback failed',error)
 updateMusic()
 }
}
function updateMusic(){
 const on=!soundtrack.paused
 $('#sound').classList.toggle('on',on)
 $('#sound').setAttribute('aria-pressed',String(on))
 $('#sound span').textContent=soundLabel(on)
 $('#credit').hidden=!on
 showTracks(on)
 spectrum()
}
soundtrack.onplay=soundtrack.onpause=updateMusic
function changeMusic(step){
 musicIndex=(musicIndex+step+playlist.length)%playlist.length
 loadMusic()
 playMusic()
 localStorage.setItem('musicTrack',playlist[musicIndex][0])
}
$('#musicPrev').onclick=()=>changeMusic(-1)
$('#musicNext').onclick=()=>changeMusic(1)

// Keep playback independent of the mobile track selector.
const tracks=$('#tracks'),credit=$('#credit')
let trackTimeout
function showTracks(open){
 clearTimeout(trackTimeout)
 tracks.setAttribute('aria-expanded',String(open))
 if(open)trackTimeout=setTimeout(()=>{
  if(!credit.matches(':focus-within')||!credit.querySelector(':focus-visible'))showTracks(false)
 },4000)
}
tracks.onclick=()=>showTracks(tracks.getAttribute('aria-expanded')!=='true')
credit.addEventListener('pointerdown',()=>showTracks(true))
document.addEventListener('pointerdown',e=>{
 if(!credit.contains(e.target)&&!tracks.contains(e.target))showTracks(false)
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')showTracks(false)
})
