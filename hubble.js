// NASA STS-31 footage and contemporaneous stills. Times refer to the local edit.
const hubble=(()=>{
 const chapters=[
  [0,'S90-44867','Старт Discovery','Discovery lifts off'],
  [28.1,'S31-S-074','Набор высоты','Ascent'],
  [48.2,'s31-04-027','Грузовой отсек','Payload bay'],
  [68.2,'s31-10-018','Подъём телескопа','Lifting Hubble'],
  [105.2,'s31-76-016','Манипулятор','Robotic arm'],
  [112.3,'S31-76-026','Солнечные батареи','Solar arrays'],
  [133.3,'s31-76-034','Отделение','Release'],
  [148.3,'s31-76-039','Свободный полёт','Free flight']
 ]
 const images=[
  ['1501a','Столпы Творения','Pillars of Creation','Излучение молодых звёзд размывает края колонн газа и пыли в туманности Орёл.','Radiation from young stars erodes these towers of gas and dust in the Eagle Nebula.','Hubble Heritage Team'],
  ['0506a','Галактика Водоворот','Whirlpool Galaxy','Проследите за спиральным рукавом M51 до маленькой галактики-спутника. Розовые пятна отмечают области рождения звёзд.','Trace a spiral arm of M51 to its smaller companion. Pink knots mark regions of star formation.','S. Beckwith (STScI), Hubble Heritage Team (STScI/AURA)'],
  ['0910h','Туманность Бабочка','Butterfly Nebula','Два крыла NGC 6302 состоят из газа, который сбросила умирающая звезда. Плотная полоса пыли скрывает её в центре.','A dying star expelled the gas that forms the two wings of NGC 6302. A dense dust lane hides the star at the centre.','Hubble SM4 ERO Team'],
  ['0601a','Туманность Ориона','Orion Nebula','В ярком центре туманности видна Трапеция Ориона. Ультрафиолет её звёзд заставляет окружающий газ светиться.','Look for the Trapezium in the bright core. Ultraviolet light from its stars makes the surrounding gas glow.','M. Robberto (STScI/ESA), Hubble Space Telescope Orion Treasury Project Team'],
  ['1007a','Мистическая гора','Mystic Mountain','Из верхушек пылевых столбов в туманности Киля бьют тонкие струи газа. Их выбрасывают скрытые внутри молодые звёзды.','Young stars hidden inside these dusty pillars in the Carina Nebula shoot thin jets of gas from the peaks.','M. Livio, Hubble 20th Anniversary Team (STScI)'],
  ['1502a','Галактика Андромеды','Andromeda Galaxy','Мозаика охватывает часть диска соседней галактики. В оригинале можно различить отдельные звёзды и скопления.','This mosaic spans part of our neighbouring galaxy’s disc. Explore the original to resolve individual stars and clusters.','J. Dalcanton, B. F. Williams, L. C. Johnson (University of Washington), PHAT team, R. Gendler'],
  ['0406a','Сверхглубокое поле Хаббла','Hubble Ultra Deep Field','Почти каждая светлая точка здесь — целая галактика. В крошечном участке неба в созвездии Печи их около 10 000.','Almost every speck of light is a galaxy. This tiny patch of sky in Fornax contains about 10,000 of them.','S. Beckwith (STScI), HUDF Team']
 ]
 const link=(href,label)=>`<a href="${href}" target="_blank" rel="noopener">${label} ↗</a>`
 const src=id=>['1501a','0601a','0406a'].includes(id)?`assets/heic${id}-screen.jpg`:`assets/hubble/heic${id}.jpg`
 function gallery(){
  const root=$('#gallery')
  root.innerHTML=`<div class="hstLinks"><button>▶ STS-31 · NASA</button>${link('https://science.nasa.gov/mission/hubble/',tr('О телескопе','About Hubble'))}${link('https://esahubble.org/images/archive/top100/',tr('100 лучших снимков','Top 100 images'))}</div>
   <div class="hstStrip">${images.map(([id,ru,en])=>`<button aria-label="${tr(ru,en)}"><img alt="" src="${src(id)}"></button>`).join('')}</div>
   <div class="hstView" aria-live="polite"></div>`
  root.querySelector('button').onclick=()=>film()
  const buttons=root.querySelectorAll('.hstStrip button')
  function view(i){
   const [id,ru,en,desc,description,credit]=images[i],title=tr(ru,en)
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
   const page='https://esahubble.org/images/heic'+id+'/'
   const v=root.querySelector('.hstView')
   v.innerHTML=`<div class="gallery"><button aria-label="${tr('Назад','Previous')}">←</button>${title}<button aria-label="${tr('Далее','Next')}">→</button></div>
    <a href="${page}" target="_blank" rel="noopener"><img alt="${title}" src="${src(id)}"></a>
    <p>${tr(desc,description)}</p>${link(page,tr('Оригинал и описание ESA','Original and details at ESA'))}<br><small>NASA, ESA, ${credit}</small>`
   v.querySelectorAll('button').forEach((b,k)=>b.onclick=()=>view((i+(k?1:-1)+images.length)%images.length))
  }
  buttons.forEach((b,i)=>b.onclick=()=>view(i))
  view(0)
 }
 function photos(){
  show(`<div class="kicker">NASA / ESA</div><h2>${tr('Снимки Хаббла','Hubble images')}</h2><div id="gallery"></div>`)
  gallery()
 }
 function film(chapter=0){
  show(`<div class="hstArchive"><div class="kicker">NASA &nbsp; / &nbsp; STS-31 &nbsp; / &nbsp; 24–25.04.1990</div>
   <h2>Discovery · Hubble</h2>
   <div class="hstScreen"><video playsinline controls src="assets/hubble/sts31.mp4" poster="assets/hubble/S90-44867.jpg" aria-label="NASA · STS-31"></video>
   <div class="hstChapters">${chapters.map(([time,id,ru,en])=>`<div><button><small>${Math.floor(time/60)}:${pad(Math.floor(time%60))}</small> ${tr(ru,en)}</button><a href="assets/hubble/${id}.jpg" target="_blank" rel="noopener" title="${tr('Открыть фотографию NASA','Open NASA photo')}"><img alt="NASA · ${tr(ru,en)}" src="assets/hubble/${id}.jpg"></a></div>`).join('')}</div></div>
   <div class="hstLinks"><button>${tr('Снимки Хаббла','Hubble images')} →</button>${link('https://svs.gsfc.nasa.gov/13081/',tr('Полная запись NASA','Full NASA footage'))}${link('https://www.nasa.gov/mission/sts-31/','STS-31')}</div></div>`)
  const video=content.querySelector('video')
  const rows=content.querySelectorAll('.hstChapters div')
  function play(){video.play().catch(()=>{})}
  // Simple static servers may ignore Range requests. In that case a local
  // blob makes the whole film seekable, including in the README preview.
  let localCopy,requested
  async function jump(time){
   requested=time
   if(time>0&&!video.src.startsWith('blob:')&&(!video.seekable.length||video.seekable.end(0)<time)){
    localCopy??=fetch(video.src+'?seek').then(r=>r.blob())
    try{
     const blob=await localCopy
     if(!video.isConnected||!modal.open||requested!==time)return
     if(!video.src.startsWith('blob:')){
      video.src=URL.createObjectURL(blob)
      video.onloadedmetadata=()=>{
       if(requested!==null)video.currentTime=requested
      }
      play()
      return
     }
    }catch{localCopy=null}
   }
   video.currentTime=time
   play()
  }
  function stop(){
   requested=null;video.pause()
   if(video.src.startsWith('blob:'))URL.revokeObjectURL(video.src)
   modal.removeEventListener('close',stop)
  }
  modal.addEventListener('close',stop)
  rows.forEach((row,i)=>row.querySelector('button').onclick=()=>jump(chapters[i][0]))
  video.ontimeupdate=()=>rows.forEach((row,i)=>row.classList.toggle('current',video.currentTime>=chapters[i][0]&&video.currentTime<(chapters[i+1]?.[0]??Infinity)))
  content.querySelector('.hstLinks button').onclick=()=>{stop();photos()}
  if(chapter)jump(chapters[chapter][0])
  else play()
 }
 function flightFilm(){
  const age=missionSeconds(cursor)-events[4][0]
  const chapter=cursor<.6?0:cursor<2?1:age<-1849?2:age<-1460?3:age<-1250?4:age<-20?5:age<20?6:7
  film(chapter)
 }
 function update(i){
  $('#hstFilm').hidden=$('#hstPhotos').hidden=i!==16
  $('#hstFilm').textContent=tr('▶ Видео NASA','▶ NASA film')
  $('#hstPhotos').textContent=tr('Снимки','Images')
  $('#hstFilm').onclick=()=>film()
  $('#hstPhotos').onclick=photos
 }
 return {update,gallery,film,photos,flightFilm}
})()
