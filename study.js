import {$,tabs,show,ref,range,switcher,icon} from './ui.js'
import {efficiency,chart} from './plot.js'
import {simulate,defaults} from './model.js'
import {fmt,rs} from './model.js'
const topics=await fetch('topics.json').then(r=>r.json())
const titles={1:'Основы и устройство ГХ',2:'Ввод и колонки',3:'Параметры разделения',4:'Оптимизация',5:'ГАХ и ГЖХ',6:'Детекторы',7:'Анализ смеси',8:'Сравнение с ВЭЖХ',9:'Элюирование в ВЭЖХ',12:'Сравнение с ТСХ',13:'ГХ–МС'}
const extraRef=i=>topics[i][6]?'<span class="refExtra">Дополнительное чтение · '+(topics[i][6].startsWith('Secrets')?'':'CHROMacademy · PDF ')+topics[i][6]+'</span>':''
const topicRef=i=>ref(...topics[i].slice(0,2))+extraRef(i)
export function efficiencyLab(){
 let packed=false,u=30
 function render(){
  show('ВЭТТ и линейная скорость',`${switcher('type',['Голей','Ван-Деемтер'],+packed)}
  <p>${packed?'Насадочная колонка. H = A + B/u + (Cᵍ + Cˡ)u. Разные пути вокруг частиц дают постоянное слагаемое A.':'Открытый капилляр. H = B/u + (Cᵍ + Cˡ)u. В отсутствие насадки нет вихревой диффузии.'}</p>
  <div id="effGraph"></div>${range('effU','Скорость газа',u,5,80,'см/с')}
  <p>При низкой скорости зона дольше размывается из-за продольной диффузии. При высокой скорости равновесие между фазами не успевает установиться. Минимум H соответствует наибольшему числу тарелок при данной длине.</p>
  <div class="note">Учебная модель · uₒₚₜ = √(B/C) ≈ 27,4 см/с. Приняты B = 6 мм·см/с и C = 0,008 мм·с/см. Положение минимума зависит от системы.</div>
  ${ref(3,'44–50')} ${ref(4,'2–6')}`)
  const plot=()=>$('#effGraph').innerHTML=efficiency(u,packed)
  plot()
  $('#effU').oninput=e=>{u=+e.target.value;plot()}
  document.querySelectorAll('[data-key="type"]').forEach(b=>b.onclick=()=>{packed=!!+b.dataset.val;render()})
 }
 render()
}
let chapter=0
$('#theory').innerHTML=`<div class="row heading"><h1>Теория</h1><button id="openEff">${icon('waves')}График ВЭТТ</button></div>
<div class="find">${icon('search')}<input id="query" type="search" placeholder="Поиск по конспекту" aria-label="Поиск по конспекту"></div>
<div class="layout"><div id="chapters" class="card"></div><div id="list"></div></div>`
$('#openEff').onclick=efficiencyLab
const norm=s=>s.toLowerCase().replaceAll('ё','е').replace(/[^a-zа-я0-9]/g,'')
function list(){
 const q=norm($('#query').value)
 $('#chapters').innerHTML=Object.entries({0:'Все лекции',...titles}).map(([n,name])=>`<button class="${+n===chapter?'on':''}" data-ch="${n}">${+n?n+'. ':''}${name}</button>`).join('')
 $('#list').innerHTML=Object.keys(titles).map(n=>{
  if(chapter&&chapter!==+n)return ''
  const body=topics.map(([lecture,page,question,short,detail,example],i)=>{
   if(lecture!==+n||!norm(topics[i].join(' ')).includes(q))return ''
   return `<details id="q${i}"><summary>${question}${icon('down')}</summary>
   <div class="answer"><b>Короткий ответ</b><p>${short}</p><p>${detail}</p><div class="note">${example}</div>
   ${[21,24,25].includes(i)?'<button class="efficiency">Изменить скорость на графике</button>':''}
   ${topicRef(i)}</div></details>`
  }).join('')
  return body?`<article class="card"><div class="row"><h2>${titles[n]}</h2>${ref(n,1)}</div>${body}</article>`:''
 }).join('')||'<p>Совпадений нет. Измените запрос или выберите «Все лекции».</p>'
}
$('#query').oninput=list
$('#chapters').onclick=e=>{if(e.target.dataset.ch){chapter=+e.target.dataset.ch;list()}}
$('#list').onclick=e=>{if(e.target.closest('.efficiency'))efficiencyLab()}
list()
export function study(i){
 $('#modal').close()

 tabs('theory')
 chapter=topics[i][0]
 $('#query').value=''
 list()
 const target=$('#q'+i)
 target.open=true
 target.scrollIntoView({block:'start'})
}
const model=simulate(defaults)
const [a,b]=model.peaks
const tasks=[
 [17,'Пик A вышел через 2,15 мин, t₀ = 1,00 мин. Найдите k.',['2,15','1,15','0,47'],1,'Из полного времени вычитаем мёртвое, затем делим на него. k = (2,15 − 1)/1.'],
 [15,`У пиков A и B времена ${fmt(a.t)} и ${fmt(b.t)} мин. Ширины у основания ${fmt(a.w,3)} и ${fmt(b.w,3)} мин. Определите Rₛ.`,['1,90',fmt(rs(a,b)),fmt(rs(a,b)/2)],1,'Нужно удвоить разность времён и разделить на сумму ширин у основания.'],
 [18,'Чему равна селективность для A и B при t₀ = 1 мин, tᵣ(A) = 2,15 мин и tᵣ(B) = 4,05 мин?',['1,88','0,38','2,65'],2,'α = (4,05 − 1)/(2,15 − 1). Используют приведённые времена и ставят больший коэффициент в числитель.'],
 [56,'Пик B стал вдвое шире при прежней площади и гауссовой форме. Что произошло с высотой?',['Уменьшилась вдвое','Удвоилась','Сохранилась'],0,'Площадь пропорциональна произведению высоты на ширину.'],
 [58,'Для толуола S = 2c + 0,4. Площадь A равна 10,4 ед.·мин. Найдите c в мг/л.',['5,2','5,0','5,4'],1,'Сначала вычитаем свободный член. c = (10,4 − 0,4)/2 = 5 мг/л.'],
 [57,'У всех компонентов одинаковые массовые отклики. Все вещества вышли и зарегистрированы. Какова доля A при площадях 10,4, 22 и 10,7?',['10,4 %','50,0 %','24,1 %'],2,'100 × 10,4 / (10,4 + 22 + 10,7) ≈ 24,1 %.'],
 [61,'Матрица сильно меняет отклик. Образца такой матрицы без аналита нет. Как провести градуировку?',['Эталонные добавки','Нормировка','Внешний стандарт в растворителе'],0,'В несколько порций той же пробы вносят разные количества стандарта при одинаковом конечном объёме.'],
 [62,'Объём инжекции меняется от ввода к вводу. Чем можно компенсировать эту ошибку?',['Увеличить температуру','Ввести внутренний стандарт','Сменить газ-носитель'],1,'При общем изменении дозы отношение площадей аналита и стандарта сохраняется.'],
 [59,'Для градуировки доступен чистый экстракт того же продукта. В растворителе отклик существенно ниже. Что выбрать?',['Чистый растворитель','Нормировку','Калибровку на матрице'],2,'Добавление стандарта в холостой экстракт воспроизводит влияние матрицы на отклик.'],
 [45,'Нужно найти следы хлорорганических примесей на фоне углеводородов. Какой детектор предпочтителен?',['ДТП','ДЭЗ','ПИД'],1,'Галогенсодержащие вещества способны захватывать электроны. ДЭЗ даёт селективный отклик.'],
 [44,'Как выделить пиридин на фоне углеводородов?',['ТИД','ПИД','ДТП'],0,'ТИД чувствителен к азотсодержащим веществам. Пиридин содержит атом азота.'],
 [8,'Как ввести сильно разбавленный раствор следового аналита с минимальной потерей на сбросе?',['Split 46:1','Split 10:1','Splitless'],2,'В начале ввода без деления потока клапан сброса закрыт.'],
 [53,'Время удерживания совпало со стандартом. Чем укрепить вывод об идентичности?',['Увеличить дозу','Сопоставить масс-спектры','Сравнить высоты'],1,'Разные вещества могут выходить одновременно. Спектр даёт дополнительный признак.'],
 [64,'Компонент нелетуч и разлагается при нагреве. Какой метод проверить первым?',['ВЭЖХ','ГХ с повышением температуры','ГХ с делением потока'],0,'В жидкостной хроматографии аналит переносится раствором.']
]
let mistakes=JSON.parse(localStorage.getItem('gc-errors')||'[]')
let mode=0,index=0,deck=[],score=0,answered=false
const modes=['Устно','Хроматограммы','Выбор метода','Мои ошибки']
function startQuiz(m){
 mode=m
 index=0
 score=0
 deck=m===3?[...mistakes]:m===0?topics.map((_,i)=>i):tasks.map((_,i)=>100+i).filter(i=>m===1?i<106:i>=106)
 renderQuiz()
}
function renderQuiz(){
 answered=false
 const id=deck[index]
 const task=tasks[id-100]
 const i=task?task[0]:id
 $('#quiz').innerHTML=`<h1>Зачёт</h1>${switcher('mode',modes.map((t,j)=>j===3?t+' ('+mistakes.length+')':t),mode)}
 <article class="card" id="exercise">${id===undefined?`<h2>${deck.length?'Верно '+score+' из '+deck.length:'Пока нет ошибок'}</h2><button class="primary" id="again">${deck.length?'Повторить':'К вопросам'}</button>`:`
 <div class="row muted"><span>Вопрос ${index+1} из ${deck.length}</span><span>Верно · ${score}</span></div>
 <progress max="${deck.length}" value="${index}"></progress>
 ${task?'<small>Учебная модель</small>':''}
 <h2>${task?task[1]:topics[i][2]}</h2>${task&&id<106?'<div id="taskPlot"></div>':''}
 <div id="attempt">${task?task[2].map((t,j)=>`<button class="wide" data-option="${j}">${t}</button>`).join(''):'<textarea placeholder="Сформулируйте ответ своими словами" aria-label="Ваш ответ"></textarea><div class="row"><button id="said">Ответил устно</button><button class="primary" disabled id="reveal">Сверить ответ</button></div>'}</div>
 <div id="feedback"></div>`}</article>`
 document.querySelectorAll('[data-key="mode"]').forEach(b=>b.onclick=()=>startQuiz(+b.dataset.val))
 if(id===undefined){$('#again').onclick=()=>startQuiz(deck.length?mode:0);return}
 if($('#taskPlot'))$('#taskPlot').innerHTML=chart(model,null,null,$('#taskPlot').clientWidth,false,'exercise-')
 function record(ok){
  if(answered)return
  answered=true
  if(ok)score++
  mistakes=mistakes.filter(v=>v!==id)
  if(!ok)mistakes.push(id)
  localStorage.setItem('gc-errors',JSON.stringify(mistakes))
  $('#quiz [data-val="3"]').textContent='Мои ошибки ('+mistakes.length+')'
  $('#feedback').innerHTML=`<div class="note"><b>${ok?'Верно':'Повторите тему'}</b>${task?'':'<p>'+topics[i][3]+'</p>'}<p>${task?task[4]:topics[i][4]}</p>${topicRef(i)}</div><div class="row"><button id="review">К теории</button><button id="nextQ" class="primary">${index+1===deck.length?'Результат':'Далее'}</button></div>`
  $('#review').onclick=()=>study(i)
  $('#nextQ').onclick=()=>{index++;renderQuiz();window.scrollTo(0,0)}
 }
 if(task){
  const buttons=document.querySelectorAll('[data-option]')
  buttons.forEach((b,j)=>b.onclick=()=>{
   buttons.forEach(btn=>btn.disabled=true)
   b.classList.add('wrong')
   buttons[task[3]].className='wide correct'
   buttons[task[3]].prepend('✓ ')
   record(j===task[3])
  })
 }else{
  $('textarea').oninput=e=>$('#reveal').disabled=!e.target.value.trim()
  $('#said').onclick=$('#reveal').onclick=()=>{
   $('textarea').readOnly=true
   $('#attempt .row').innerHTML='<b>Эталонный ответ</b>'
   $('#feedback').innerHTML=`<p>${topics[i][3]}</p><div class="row"><button id="miss">Были ошибки</button><button class="primary" id="ok">Ответил верно</button></div>`
   $('#miss').onclick=()=>record(false)
   $('#ok').onclick=()=>record(true)
  }
 }
}
startQuiz(0)
