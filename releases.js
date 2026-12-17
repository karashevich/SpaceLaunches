// Newest first. The first entry also supplies the public version number.
const releases=[
 {
  version:'1.0.0',date:'2026-12-17',
  changes:[
   ['На интерактивной шкале собраны 31 запуск с 1957 по 2023 год. Выберите миссию, чтобы увидеть её ракету и стартовую площадку на глобусе.',
    'Explore 31 launches from 1957 to 2023. Select a mission to see its rocket and launch site on the globe.'],
   ['На телефоне смахните по названию миссии. Земля повернётся к следующей площадке. Если место старта то же, Земля сделает полный оборот.',
    'Swipe the mission name on your phone to rotate Earth to the next launch site. For launches from the same pad, Earth makes a full turn.'],
   ['В полёте можно менять скорость и переходить к событиям, например к отделению ступеней или выходу на орбиту.',
    'Change playback speed or jump to events such as stage separation and orbital insertion.'],
   ['В «Востоке-1», «Аполлоне-11» и «Аполлоне-13» кнопка диалога открывает переговоры с отметками времени и ссылкой на источник.',
    'In Vostok 1, Apollo 11 and Apollo 13, tap the speech bubble for timestamped radio exchanges and a link to the source.']
  ]
 }
]
function updateVersion(){
 const button=$('#version')
 button.textContent='v'+releases[0].version
 button.title=tr('История изменений','Changelog')
 button.setAttribute('aria-label',button.title+' · '+button.textContent)
}
function showChangelog(){
 const format=new Intl.DateTimeFormat(en?'en-GB':'ru',{dateStyle:'long',timeZone:'UTC'})
 const entries=releases.map(({version,date,changes})=>`
  <div class="release">
   <h3>v${version} <time datetime="${date}">${format.format(new Date(date))}</time></h3>
   <ul>${changes.map(pair=>'<li>'+tr(...pair)+'</li>').join('')}</ul>
  </div>`).join('')
 show('<h2>'+tr('История изменений','Changelog')+'</h2>'+entries)
}
