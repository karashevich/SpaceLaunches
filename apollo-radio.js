// Mission elapsed seconds, excerpt length, event labels. Each MP3 starts
// at its filename's GET. Preserve a little carrier noise before each call.
const apolloCues=[
 [201176,14,'Команда включить вентиляторы баков','Cryogenic tank stir'],
 [201317,29,'Хьюстон, у нас проблема','Houston, we’ve had a problem'],
 [201368,17,'Хейз сообщает о хлопке','Haise reports a bang'],
 [202142,24,'Утечка за бортом','Oxygen venting'],
 [206648,17,'«Водолей» как спасательная шлюпка','Lunar module as lifeboat'],
 [221402,7,'Проверка «Водолея»','Aquarius status'],
 [279341,18,'Связь после облёта Луны','Contact after flyby'],
 [286385,20,'Подтверждение манёвра PC+2','PC+2 confirmed'],
 [497084,12,'Осмотр повреждений','Damage inspection'],
 [509401,13,'Прощание с «Водолеем»','Farewell to Aquarius'],
 [513961,15,'Связь после входа в атмосферу','Contact after reentry']
]
// Start of each NASA HR1 tape, from Apollo in Real Time's tape_ranges.csv.
const capcomTapes=[
 [-6920,'T916_HR1U'],[52032,'T914_HR1L'],[112062,'T912_HR1U'],
 [171852,'T708_HR1L'],[231822,'T926_HR1U'],[291671,'T924_HR1L'],
 [351629,'T921_HR1U'],[411196,'T716_HR1L'],[471180,'T927_HR1U']
]
function radioSource(t,rate){
 if(rate===1){
  const [start,tape]=capcomTapes.findLast(([at])=>at<=t)
  const name='DA13_'+tape
  return [start,'https://media.apolloinrealtime.org/A13/MOCR_audio/'+name+'_16khz_mp3_16/'+name+'_CH14.mp3']
 }
 if(rate)return
 const cue=apolloCues.find(([at,len])=>t>=at&&t<at+len)
 if(cue)return [cue[0],'assets/apollo13/'+cue[0]+'.mp3']
}
function setupRadio(){
 const button=document.createElement('button')
 button.id='capcom'
 $('#toggleComms').before(button)
 let enabled=true,source='',pending=false
 function label(){
  button.innerHTML=icon('wave')
  button.title=tr('Радио · фрагменты в сюжете, полный эфир на 1×','Radio · highlights in Story, full feed at 1×')
  button.setAttribute('aria-label',button.title)
  button.setAttribute('aria-pressed',String(enabled))
 }
 label()
 button.onclick=()=>{
  enabled=!enabled
  label()
  syncAudio()
 }
 function update(t){
  const clip=enabled&&!paused&&!modal.open&&approach===1&&radioSource(t,fixedRate)
  if(!clip){if(!voice.paused)voice.pause();return}
  const [start,url]=clip
  if(url!==source){
   source=url
   voice.src=url
   voice.currentTime=t-start
  }
  if(voice.readyState>=1&&!voice.seeking&&Math.abs(voice.currentTime-(t-start))>.45)voice.currentTime=t-start
  if(voice.playbackRate!==(fixedRate||speed))voice.playbackRate=fixedRate||speed
  if(voice.paused&&!pending&&!voice.ended){
   pending=true
   voice.play().catch(error=>{
    if(error.name==='AbortError')return
    enabled=false
    label()
    button.title=tr('Нажмите, чтобы повторить запуск радио','Tap to retry radio')
    source=''
   }).finally(()=>{pending=false})
  }
 }
 return update
}
