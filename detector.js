import {$,ref,select,show,switcher} from './ui.js'
import {letters,names,colors,detectors,fmt} from './model.js'
import {why} from './changes.js'
import {line,box,flow,label,dot,many,frame,pause,orange,teal,violet,red} from './motion.js'
const demos=[
 [[25,'Устройство'],[24,'Образование ионов']],
 [[18,'Мост'],[19,'Одна ячейка']],
 [[30,'Щелочной элемент']],[[20,'Электронный захват']],[[32,'УФ-лампа']],[[21,'Квадруполь']],[[26,'Светофильтр']],[]]
const physics=[
 'Пары смешиваются с водородом. В пламени образуются заряженные частицы. Ионы и электроны движутся к электродам в электрическом поле. Чем больше органического углерода поступает в единицу времени, тем больше ток для данного соединения.',
 'В одной ячейке проходит чистый гелий, в другой — газ из колонки. Примесь с меньшей теплопроводностью ослабляет отвод тепла. Нить нагревается, её сопротивление растёт, баланс моста нарушается. Есть и конструкции с попеременной подачей потоков к одной нити.',
 'Продукты превращения азот- и фосфорсодержащих молекул вблизи нагретого щелочного элемента облегчают образование отрицательных ионов. Коллектор собирает заряд. Углеводороды дают слабый фон.',
 'Излучение ⁶³Ni ионизирует газ, создавая фоновый поток электронов. Молекулы-акцепторы связывают электроны. Ток в ячейке уменьшается. На графике рост потери тока показан вверх. В импульсном режиме прибор может измерять частоту импульсов, нужную для поддержания тока.',
 'УФ-фотон выбивает электрон при достаточной энергии. Электроды собирают заряды, а молекулы с энергией ионизации выше энергии фотона проходят через ячейку без такого отклика.',
 'Электроны ионизируют молекулы, часть ионов распадается. Поле четырёх стержней пропускает к умножителю ионы заданного m/z. Меняя параметры поля, получают спектр. На хроматограмме выберите A, B или C для просмотра спектра.',
 'В пламени образуются возбуждённые частицы. Фильтр пропускает полосу излучения S₂* около 394 нм или HPO* около 526 нм. Фотоэлектронный умножитель превращает свет в электрический сигнал. Для серы зависимость сигнала от расхода часто нелинейна.',
 'В галогенном режиме продукты из реактора, включая HCl, попадают в поток растворителя. Подвижные ионы повышают электропроводность между электродами. Для серы и азота используют другие условия превращения.'
]
const examples=['Углеводород','Примесь в He','Амин','Галогенорганика','Ароматика','Ионы аналита','Сера','Хлорорганика']
const flame=`<path fill="#42aeef" d="M142 155 Q106 134 144 68 Q146 94 158 109 Q177 145 142 155"><animate attributeName="opacity" values=".65;1;.7" dur=".5s" repeatCount="indefinite"/></path>`+line('M143 152Q130 138 144 113','#fff',9)
function scheme(d,c,a){
 const active=a>.04, quiet='#b6bed2',wire='#98a6bf'
 const inlet=line('M16 195H145V157',wire,11)+flow('M16 195H145V151',c,7,2)+label(16,222,'Из колонки',undefined,'start')
 const signal=line('M294 102V166H401',wire)+label(350,91,d===3?'Ток ячейки':'Сигнал')+
 line(Array.from({length:104},(_,n)=>(n?'L':'M')+(295+n)+' '+((d===3?115:155)+(d===3?1:-1)*36*a*Math.exp(-.5*((n-50)/8)**2))).join(''),violet,2.7)+label(350,189,'Время →')+
 `<rect x="295" y="104" width="104" height="58" fill="#f6f7fc"><animate attributeName="width" values="104;0;0" dur="3.3s" repeatCount="indefinite"/><animate attributeName="x" values="295;399;399" dur="3.3s" repeatCount="indefinite"/></rect>`
 const chamber=box(82,36,128,132,'#e2e8f4',12)+box(101,38,88,122,'white',9)
 let g=''
 if([0,2,6].includes(d)){
  g=chamber+inlet+line('M12 135H117',wire,8)+flow('M12 135H132',teal,4)+label(39,118,'Воздух')+line('M236 196H155V164',wire,6)+flow('M234 196H155V166',teal,4)+label(231,219,'H₂')+flame
  if(d===6)g+=box(186,61,24,46,'#ffecaf')+box(237,60,44,48,'#d7e8f6')+label(259,89,'ФЭУ')+label(202,23,'Фильтр · 394 нм')+(active?flow('M144 99L192 83H251',orange,5,1.3):'')
  else g+=label(145,23,'Коллектор')+box(110,43,70,12,'#8293b1')+line('M181 49H345V71',wire)+flow('M145 110Q123 74 142 54',orange,active?6:1,active?1.4:5,3)+label(163,81,d===2?'−':'+')
  if(d===2)g+=dot(144,104,orange,10)+label(256,126,'Rb')+line('M155 103L234 120')
 }else if(d===1){
  g=many(2,j=>`<g transform="translate(${j*124} 0)">`+box(31,41,97,135)+box(46,45,68,124,'white')+label(80,26,j?'Сравнение':'Проба')+label(80,216,j?'Чистый He':'Из колонки')+line('M80 194V171M114 65H140',wire,7)+flow('M80 194V152L61 131V69L77 65H138',j?teal:c,8)+line('M83 47V80l14 7-25 9 25 9-25 9 25 9-14 8V158',j||!active?orange:red,4)+'</g>')+label(336,46,'Мост')+line('M337 52l18 13-18 13-18-13z')
 }else if(d===3){
  g=chamber+inlet+box(90,76,15,68,'#ffa96a')+label(42,112,'⁶³Ni')+label(144,23,'Анод (+)')+box(120,39,50,12,'#687993')+flow('M102 97L141 127',orange,4)+flow('M139 151L133 100',c,4)+flow('M114 94L145 51',teal,active?1:7,1.4)+label(173,78,'e⁻')+(active?flow('M129 103L181 82',c,3,3,6)+label(229,78,'M⁻'):'')
 }else if(d===4){
  g=chamber+inlet+box(201,74,72,48,'#deccff')+label(237,103,'УФ')+label(145,25,'Электроды')+line('M111 56H180M111 140H180',wire,6)+flow('M135 152V95L40 95',c,6)+flow('M204 94l-13 -6-12 12-10-12-17 8',violet,6,1.3)+flow('M147 94L127 57',orange,3)+flow('M146 99L159 140',teal,3)+label(172,127,'+')
 }else if(d===5){
  g=box(20,66,79,98)+label(59,47,'Источник')+line('M51 18V29',wire,4)+flow('M58 67V154',teal,5)+line('M9 115H35',wire,9)+flow('M8 115H68',c,4)+label(54,191,'Из колонки')+label(188,47,'Квадруполь')+box(119,80,138,20)+box(119,133,138,20)+flow('M65 115Q93 100 118 115T166 115T216 115H274',c,9)+flow('M65 115L147 133',orange,3)+box(269,89,13,57,'#98a7be')+label(192,190,'Отбор m/z')+label(341,65,'Умножитель')
 }else{
  g=inlet+box(109,93,72,67,'#ffdfbf')+label(145,83,'Реактор')+line('M145 151V44H244V98',wire,9)+flow('M145 151V44H244V100',active?orange:c,8)+box(208,93,70,59,'#cbf0f3')+line('M220 88v41M265 88v41',wire,5)+label(241,179,'Ячейка')+label(240,26,'Раствор')+(active?flow('M249 125H221',violet,3)+flow('M235 109H263',teal,3):'')
 }
 return frame(g+signal)
}
export function detectorLab(s,change,table){
 let i=[0,0,1,2,0,0,3,2][s.det],mode=0
 function render(){
  const d=s.det,det=detectors[d],videos=demos[d],v=videos[mode-1],a=i===3?1:det[6][i]
  show('Как работает детектор',`<label for="viewDet">Детектор в симуляторе</label>${select('viewDet',detectors.map(x=>x[0]+' · '+x[1]),d)}
  ${videos.length?switcher('media',['Схема',...videos.map(([n,t],j)=>'Видео'+(videos.length>1?' '+(j+1):''))],mode):''}
  ${v?`<video class="film" controls muted loop autoplay playsinline src="motion/${v[0]}.webm"></video><b>${v[1]}</b> · ${det[0]}`:
  scheme(d,colors[i]||'#b13e73',a)+switcher('chem',[...letters,'Контроль'],i)+`<div class="row substance"><b>${names[i]||examples[d]} · ${fmt(a)} отн. ед.</b><button id="still">Пауза</button></div><div class="note">${i===3?'Учебная модель. Контрольный образец даёт отклик. Он не добавляется к смеси на графике.':why(d,i)} </div>`}
  <p>${physics[d]}</p><div class="row">${ref(6,det[5])}<button id="detList">Сравнить детекторы</button></div>`)
  $('#viewDet').onchange=e=>{change('det',+e.target.value);mode=0;render()}
  $('#detList').onclick=table
  if($('#still'))$('#still').onclick=e=>pause(e.currentTarget)
  $('#modal').querySelectorAll('[data-key]').forEach(b=>b.onclick=()=>{
   if(b.dataset.key==='chem')i=+b.dataset.val
   else mode=+b.dataset.val
   render()
  })
 }
 render()
}
export function gasDiagram(u){
 return frame(box(22,56,60,151,'#bbe7ee',18)+box(40,39,24,20)+label(52,137,'He')+line('M52 39V27H123V120H397', '#94a6bb',10)+box(96,44,54,30)+label(188,64,'Редуктор',undefined,'start')+box(171,93,89,54,'#dae9ff')+many(18,i=>dot(179+i%6*14,102+Math.floor(i/6)*18,'#8e9dc0',5))+box(296,97,52,47,'#d6cef9')+label(211,175,'Фильтр')+label(338,79,'Регулятор')+label(214,211,'В колонку  →  '+u+' см/с')+flow('M52 39V27H123V120H397',violet,18,120/u)+flow('M120 79V120H171',orange,3,2))
}
