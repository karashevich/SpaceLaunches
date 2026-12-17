// Lightweight entry points. Load the catalogue and WebGL tools only on demand.
const exploration=(()=>{
 const panel=$('#explorer'),menu=$('#open3d')
 let current,previous,resume=false,viewer,session=0
 function update(){
  current=events.landing?.id
  menu.title=menu.ariaLabel=panel.ariaLabel=tr('Сцены в 3D','3D scenes')
  menu.onclick=()=>open(current||previous)
 }
 panel.onkeydown=e=>e.stopPropagation()
 panel.onclose=()=>{
  session++
  if(viewer){previous=viewer.current;viewer.dispose();viewer=null}
  panel.replaceChildren()
  if(resume&&start){paused=false;if(approach===1)syncAudio()}
  resume=false
 }
 async function open(id){
  if(panel.open)return
  const token=++session
  resume=start&&!paused
  if(resume){paused=true;syncAudio()}
  panel.innerHTML='<button class="dismiss" autofocus>×</button><div role="status">'+tr('Загрузка сцен…','Loading scenes…')+'</div>'
  panel.firstChild.onclick=()=>panel.close()
  panel.firstChild.ariaLabel=tr('Закрыть','Close')
  panel.showModal()
  try{
   const {createViewer}=await import('./explorer-ui.js')
   if(panel.open&&session===token)viewer=createViewer(panel,id||current||'flag',tr)
  }catch(err){
   console.error(err)
   if(panel.open&&session===token)panel.lastChild.textContent=tr('Не удалось открыть каталог. Проверьте подключение и повторите попытку.','Unable to open the catalogue. Check the connection and try again.')
  }
 }
 return {get active(){return panel.open},update,open}
})()
