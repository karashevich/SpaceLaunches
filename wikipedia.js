// Article titles, local photo, source width, face centre and frame size.
const portraits={
 31:[
  ['Скотт,_Дэвид_Рэндольф','David_Scott','apollo15',1280,287,295,202],
  ['Уорден,_Альфред_Меррилл','Alfred_Worden','apollo15',1280,606,501,198],
  ['Ирвин,_Джеймс_Бенсон','James_Irwin','apollo15',1280,889,347,197]
 ],
 2:[
  ['Белка_и_Стрелка','Belka_and_Strelka','dogs',331,75,382,62],
  ['Белка_и_Стрелка','Belka_and_Strelka','dogs',331,163,411,51]
 ],
 5:[
  ['Гагарин,_Юрий_Алексеевич', 'Yuri_Gagarin', 'gagarin',960,450,260,500],
 ],
 6:[
  ['Шепард,_Алан', 'Alan_Shepard', 'shepard',960,550,505,900],
 ],
 7:[
  ['Терешкова,_Валентина_Владимировна', 'Valentina_Tereshkova', 'tereshkova',960,470,465,910],
 ],
 9:[
  ['Беляев,_Павел_Иванович', 'Pavel_Belyayev', 'voskhod',960,635,270,390],
  ['Леонов,_Алексей_Архипович', 'Alexei_Leonov', 'voskhod',960,290,332,380],
 ],
 10:[
  ['Армстронг,_Нил', 'Neil_Armstrong', 'armstrong',250,151,82,92],
  ['Коллинз,_Майкл_(астронавт)', 'Michael_Collins_(astronaut)', 'collins',250,126,78,91],
  ['Олдрин,_Базз', 'Buzz_Aldrin', 'aldrin',250,143,96,94],
 ],
 11:[
  ['Ловелл,_Джим', 'Jim_Lovell', 'lovell',250,132,55,88],
  ['Суайгерт,_Джон_Леонард', 'Jack_Swigert', 'swigert',250,123,99,90],
  ['Хейз,_Фред_Уоллес', 'Fred_Haise', 'haise',250,140,79,92],
 ],
 16:[
  ['Шрайвер,_Лорен_Джеймс', 'Loren_Shriver', 'sts31',960,480,266,180],
  ['Болден,_Чарльз_Фрэнк', 'Charles_Bolden', 'sts31',960,223,280,173],
  ['Маккэндлесс,_Брюс', 'Bruce_McCandless_II', 'sts31',960,632,204,171],
  ['Хоули,_Стивен_Алан', 'Steven_Hawley', 'sts31',960,350,185,170],
  ['Салливан,_Кэтрин', 'Kathryn_D._Sullivan', 'sts31',960,739,320,178],
 ],
 19:[
  ['Ян_Ливэй', 'Yang_Liwei', 'yang',234,117,120,234],
 ],
 29:[
  ['Кабана,_Роберт_Доналд', 'Robert_D._Cabana', 'sts88',960,398,204,152],
  ['Стеркоу,_Фредерик_Уилфорд', 'Frederick_W._Sturckow', 'sts88',960,589,207,149],
  ['Кэрри,_Нэнси_Джейн', 'Nancy_J._Currie-Gregg', 'sts88',960,794,376,154],
  ['Росс,_Джерри_Линн', 'Jerry_L._Ross', 'sts88',960,206,205,151],
  ['Ньюман,_Джеймс_Хансен', 'James_H._Newman', 'sts88',960,745,155,150],
  ['Крикалёв,_Сергей_Константинович', 'Sergei_Krikalev', 'sts88',960,155,350,166],
 ],
}
// Article titles follow the rocket IDs in data.js. Use English when no Russian article is available.
const vehicleArticles=[
 ['Спутник_(ракета-носитель)','Sputnik_(rocket)'],
 ['Восток_(ракета-носитель)','Vostok-L'],
 ['Меркурий-Редстоун','Mercury-Redstone_Launch_Vehicle'],
 ['Молния_(ракета-носитель)','Molniya_(rocket)'],
 ['Восток_(ракета-носитель)','Vostok-K'],
 [null,'Véronique_(rocket)'],
 ['Восход_(ракета-носитель)','Voskhod_(rocket)'],
 ['Сатурн-5','Saturn_V'],
 ['Протон_(ракета-носитель)','Proton-K'],
 ['Titan_IIIE','Titan_IIIE'],
 ['Дискавери_(шаттл)','Space_Shuttle_Discovery'],
 ['Дельта-2','Delta_II'],
 ['M-V','M-V'],
 ['Атлас-5','Atlas_V'],
 ['Чанчжэн-3B','Long_March_3B'],
 ['Falcon_9','Falcon_9'],
 ['Ариан-5','Ariane_5'],
 ['LVM-3','LVM3'],
 ['Чанчжэн-2F','Long_March_2F'],
 ['Атлас-5','Atlas_V'],
 ['Спутник_(ракета-носитель)','Sputnik_(rocket)'],
 ['Индевор_(шаттл)','Space_Shuttle_Endeavour'],
 ['Чанчжэн-5','Long_March_5']
]
function wikiUrl([ru,english]){
 return en||!ru?'https://en.wikipedia.org/wiki/'+english:'https://ru.wikipedia.org/wiki/'+ru
}
function vehicleUrl(i){return wikiUrl(vehicleArticles[missions[i][3]])}
function vehicleLink(i,label){
 return `<a href="${vehicleUrl(i)}" target="_blank" rel="noopener noreferrer" title="${tr('Википедия','Wikipedia')}">${label}</a>`
}
function crewLinks(i,expanded=false){
 if(!portraits[i])return complement(i)
 const dogs=i===2
 const names=dogs?tr('Белка, Стрелка','Belka, Strelka').split(', '):crews[i][+en].split(', ')
 const links=portraits[i].map(([ru,english,file,width,x,y,size],j)=>{
  const name=names[j]
  const style=`width:${100*width/size}%;left:${50-100*x/size}%;top:${50-100*y/size}%`
  const showName=expanded||dogs||names.length===1
  const hint=showName?'':`<span class="crew-name" aria-hidden="true">${name}</span>`
  return `<a href="${wikiUrl([ru,english])}" target="_blank" rel="noopener noreferrer" aria-label="${name}"><span class="avatar"><span class="portrait"><img src="assets/crew/${file}.jpg" style="${style}" alt=""></span>${hint}</span>${showName?name:''}</a>`
 }).join('')
 const label=dogs?'':`<strong>${tr('Экипаж','Crew')} · ${names.length}</strong>`
 return `<div class="crew${expanded?' expanded':''}">${label}${links}</div>`
}
