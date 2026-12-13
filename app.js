import {gasSample,splitSample} from './model.js'
import {explainPeaks} from './changes.js'
import {detectorLab,gasDiagram} from './detector.js'
import {$,icon,decorate,ref,range,select,switcher,show} from './ui.js'
import {defaults,simulate,phases,samples,names,letters,colors,detectors,atTemp,rs,fmt,describe} from './model.js'
import {chart,spectrum} from './plot.js'
import {instrument} from './instrument.js'
import {introduction} from './inlet.js'
import {study,efficiencyLab} from './study.js'

const s={...defaults}
let run=simulate(s),previous=null,compare=false,time=null,running=false,zoom=false
let experiment=null
const closed=()=>$('#modal').close()
const dot=i=>`<span class="dot" style="background:${colors[i]}">${letters[i]}</span>`
$('#apparatus').innerHTML=instrument()
$('#explainJump').onclick=()=>$('#changes').scrollIntoView({block:'center'})
$('#modal').addEventListener('close',()=>$('#modal video')?.pause())
decorate()
function settings(){
 $('#settings').innerHTML=`
 <div class="group"><label for="sample">Способ ввода</label>${select('sample',samples,s.sample)}
 ${splitSample(s.sample)?'<label for="ratio">Режим ввода</label>'+select('ratio',['Split · 10:1','Split · 46:1','Splitless'],s.ratio):''}</div>
 <div class="group"><label>Режим термостата</label>
 ${switcher('program',['Изотерма','Программа'],s.program)}
 ${range('temp',s.program?'Начальная температура':'Температура',s.temp,60,180,'°C')}
 ${s.program?'<small>Нагрев 15 °C/мин до 220 °C</small>':''}
 ${range('u','Скорость газа',s.u,10,70,'см/с')}</div>
 <div class="group"><label for="phase">Неподвижная фаза</label>${select('phase',phases,s.phase)}
 <label for="det">Детектор</label>${select('det',detectors.map(d=>d[0]+' · '+d[1].toLowerCase()),s.det)}
 </div>
 <div class="detLinks"><button id="watchDet" class="plain purple">${icon("play")}Анимация детектора</button><button id="detTable" class="plain purple">${icon('book')}Сравнить детекторы</button></div>`
 $('#watchDet').onclick=()=>node(3)
 $('#detTable').onclick=detTable
}
let editingRange=false
$('#settings').addEventListener('pointerdown',e=>{
 if(e.target.type==='range'){
  editingRange=true
  if(!compare)previous=run
 }
})
window.addEventListener('pointerup',()=>editingRange=false)
window.addEventListener('pointercancel',()=>editingRange=false)
function change(key,value){
 if(s[key]===value)return
 if(experiment!==null&&experiments[experiment][2]!==key)endExperiment()
 if(!editingRange&&!compare)previous=run
 s[key]=value
 run=simulate(s)
 running=false
 time=null
 if(!['u','temp'].includes(key))settings()
 draw()
}
$('#settings').oninput=e=>{if(e.target.id)change(e.target.id,+e.target.value)}
$('#settings').onclick=e=>{
 const b=e.target.closest('button[data-key]')
 if(b)change(b.dataset.key,+b.dataset.val)
}
function graph(){
 $('#plot').innerHTML=chart(run,compare?previous:null,time,$('#plot').clientWidth,zoom)
}
function clock(t){
 const v=Math.floor(t*60)
 return Math.floor(v/60)+':'+String(v%60).padStart(2,'0')
}
function progress(){
 $('#timer').textContent=clock(time||0)
 $('#ovenT').textContent=Math.round(atTemp(s,time||0))+'°'
 graph()
 if(time!==null){
  $('#zones').innerHTML=`<div class="track">${run.peaks.map(p=>time<p.t?`<span style="left:${p.position(time)*100}%;background:${colors[p.i]};width:${2+6*p.position(time)}%"></span>`:'').join('')}</div>`
  document.querySelectorAll('#legend [data-peak]').forEach((el,i)=>el.disabled=run.peaks[i].t>time)
  if($('#modal').open&&$('#micro'))micro()
 }
}
function draw(){
 const ended=time!==null&&time>=run.end
 const started=time!==null&&!ended
 $('#start').innerHTML=icon(running?'pause':'play')+(running?'Пауза':started?'Продолжить':'Ввести пробу')
 $('#status').textContent=running?'Идёт анализ':ended?'Анализ завершён':started?'На паузе':'Готов к вводу'
 $('#status').classList.toggle('active',running)
 $('#compare').classList.toggle('purple',compare)
 $('#compare').setAttribute('aria-pressed',compare)
 $('#comparison').innerHTML=compare?`<small>┄ Предыдущий · ${describe(previous.s)}</small>`:''
 $('#legend').innerHTML=names.map((n,i)=>`<button class="plain" data-peak="${i}">${dot(i)}${n}</button>`).join('')+`<button class="plain purple" id="resolution">Rₛ · Разрешение</button>`
 $('#resolution').onclick=()=>peak(0,true)
 $('#zones').innerHTML=''
 $('#changes').innerHTML=explainPeaks(run,previous,time,compare)
 $('#explainJump').hidden=!$('#changes').innerHTML
 const vial=[2,11,12,13,14,15,16].includes(s.sample)
 $('#needle').style.display=vial||gasSample(s.sample)?'none':''
 $('#gasInlet').style.display=gasSample(s.sample)?'':'none'
 $('#vialInlet').style.display=vial?'':'none'
 if($('#microPlay'))$('#microPlay').textContent=running?'Пауза':'Показать разделение'
 $('#fire').innerHTML=[0,2,6].includes(s.det)?flame:`<text x="780" y="115" style="stroke:none;font-size:13px;font-weight:bold">${detectors[s.det][0]}</text>`
 $('#apparatus').classList.toggle('running',running)
 progress()
 if(experiment!==null)experimentResult()
}
const flame=$('#fire').innerHTML
function launch(){
 if(time===null||time>=run.end)time=0
 running=true
 draw()
}
$('#start').onclick=()=>{
 if(running){running=false;draw()}
 else if(time!==null&&time<run.end)launch()
 else introduction(s,()=>{time=0;launch()},change)
}
$('#step').onclick=()=>{
 running=false
 const points=[0,run.t0,...run.peaks.map(p=>p.t),run.end].sort((a,b)=>a-b)
 time=points.find(t=>t>(time??-1)+.0001)??0
 draw()
}
function reset(){
 running=false
 time=null
 draw()
}
$('#reset').onclick=reset
$('#defaults').onclick=()=>{
 Object.assign(s,defaults)
 previous=null
 compare=false
 run=simulate(s)
 endExperiment()
 settings()
 reset()
}
let last=0
function animate(now){
 if(now-last>40){
  if(running){
   time=Math.min(run.end,time+Math.min(now-last,100)*parseFloat($('#speed').value)*run.end/17500)
   if(time>=run.end){running=false;draw()}
   else progress()
  }
  last=now
 }
 requestAnimationFrame(animate)
}
$('#compare').onclick=()=>{
 if(!previous){
  previous=run
  compare=true
  draw()
  $('#comparison').innerHTML='<small>Зафиксировали текущую кривую. Измените любой параметр для сравнения.</small>'
 }else{
  compare=!compare
  if(!compare)endExperiment()
  draw()
 }
}
function expand(){
 zoom=!zoom
 $('#chartCard').classList.toggle('large',zoom)
 $('#expand').innerHTML=icon(zoom?'close':'expand')
 $('#expand').setAttribute('aria-label',zoom?'Свернуть':'На весь экран')
 graph()
}
$('#expand').onclick=expand
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&zoom&&!document.querySelector('dialog[open]'))expand()})
$('#chartCard').addEventListener('click',e=>{
 const btn=e.target.closest('[data-peak]')
 if(btn)peak(+btn.dataset.peak)
})
function peak(i,measure=false){
 if(running){running=false;draw()}
 const p=run.peaks[i]
 const other=run.peaks.filter(q=>q.i!==i)
 show(measure?'Разрешение пиков':letters[i]+' · '+names[i],`
 <div class="row">${switcher('pick',letters,i)}${ref(2,'45–52')}</div>
 ${time===null?'':time<p.t?'<p>Прогноз до выхода зоны</p>':''}
 <div class="metrics">${[['Время tᵣ',fmt(p.t,3)+' мин'],['Ширина у основания Wᵦ',fmt(p.w,3)+' мин'],['Высота',fmt(p.height)+' усл. ед.'],['Площадь',fmt(p.area)+' ед.·мин']].map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>
 ${p.area?'':'<p>Для этого вещества у детектора нулевой отклик. Время и ширина рассчитаны по зоне в колонке.</p>'}
 <p>Мёртвое время t₀ = ${fmt(run.t0)} мин. Приведённое время t′ᵣ = tᵣ − t₀ = ${fmt(p.t-run.t0,3)} мин. ${s.program?'При нагреве коэффициент удерживания меняется во времени.':'Коэффициент удерживания k = t′ᵣ/t₀ = '+fmt(p.t/run.t0-1)+'.'}</p>
 <label for="pair">Сравнить ${letters[i]} с пиком</label>${select('pair',other.map(q=>letters[q.i]+' · '+names[q.i]),0)}
 <div class="note" id="result"></div>
 <p>Показаны модельные параметры отдельных компонентов. При перекрывании расстояние между наблюдаемыми максимумами может отличаться.</p>
 ${s.det===5?spectrum(i)+ref(13,21):''}
 <button id="integrate">Как найти концентрацию по площади?</button>`)
 const resolve=()=>{
  const q=other[+$('#pair').value],r=rs(p,q)
  $('#result').innerHTML=`Rₛ = 2 |tᵣ₂ − tᵣ₁| / (Wᵦ₁ + Wᵦ₂) = <b>${fmt(r)}</b><br>2 × ${fmt(Math.abs(q.t-p.t),3)} / (${fmt(p.w,3)} + ${fmt(q.w,3)})<br>${r>=1.5?'Для симметричных пиков близкой высоты ожидается разделение до базовой линии.':'Зоны перекрываются. Попробуйте сменить неподвижную фазу.'}`
 }
 $('#pair').onchange=resolve
 resolve()
 document.querySelectorAll('[data-key="pick"]').forEach(b=>b.onclick=()=>peak(+b.dataset.val))
 $('#integrate').onclick=()=>{if(zoom)expand();study(58)}
}
function detTable(){
 show('Выбор детектора',`<div class="table"><table><thead><tr><th>Детектор</th><th>Что регистрирует</th><th>К каким веществам чувствителен</th><th>Когда выбрать</th></tr></thead><tbody>${detectors.map((d,i)=>`<tr><td><button data-d="${i}">${d[0]}</button>${ref(6,d[5])}</td><td>${d[2]}</td><td>${d[3]}</td><td>${d[4]}</td></tr>`).join('')}</tbody></table></div><p>Нажмите обозначение, чтобы сменить детектор. Для ПФД в данной смеси отсутствуют соединения серы и фосфора.</p>`)
 document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{change('det',+b.dataset.d);closed()})
}
function micro(){
 const t=time??0
 const ads=s.phase===3
 $('#micro').innerHTML=`<svg viewBox="0 0 450 175" class="diagram">
 <text x="14" y="20">Ввод</text><text x="362" y="20">Детектор</text>
 <rect x="15" y="27" width="420" height="32" fill="#dbe4ff" rx="8"/>
 ${run.peaks.map(p=>p.position(t)>=1?'':`<ellipse cx="${19+412*p.position(t)}" cy="43" rx="${5+12*p.position(t)}" ry="14" fill="${colors[p.i]}" opacity=".85"/>`).join('')}
 <text x="15" y="87">Увеличенный участок · поток газа</text>
 <path d="M325 81h98l-8 -5m8 5-8 5" stroke="#516790" stroke-width="2" fill="none"/>
 <rect x="15" y="98" width="420" height="64" fill="#e1e9fa"/>
 ${ads?Array.from({length:28},(_,i)=>`<circle cx="${22+i*15}" cy="154" r="7" fill="#8a94b2"/>`).join(''):'<rect x="15" y="139" width="420" height="23" fill="#b9a2ff"/>'}
 ${Array.from({length:15},(_,j)=>{
  const k=j%3
  const cycle=(t*(2-k*.4)+j*.17)%1
  const stop=.45-k*.09
  const dx=Math.floor(t*(2-k*.4)+j*.17)*stop+Math.min(cycle,stop)
  const py=cycle<stop?111+10*Math.sin(20*cycle):ads?142:151
  const px=22+(j*73+dx*90)%405
  return [`<circle cx="${px}" cy="${py}" r="5" fill="${colors[0]}"/>`,`<rect x="${px-5}" y="${py-5}" width="10" height="10" fill="${colors[1]}"/>`,`<path d="M${px} ${py-6}l6 11h-12z" fill="${colors[2]}"/>`][k]
 }).join('')}</svg>`
 $('#microTime').textContent=clock(t)
}
function node(i){
 if(i===3){detectorLab(s,change,detTable);return}
 if(i===2){
  show('Колонка в термостате',`<div id="micro"></div><div class="row"><button id="microPlay"></button><b id="microTime"></b>${ref(3,7)}</div>
  <p>A ● толуол · B ■ пиридин · C ▲ хлорбензол</p><p>Сверху показано положение трёх зон вдоль колонки. Внизу — отдельные акты обмена молекул между фазами в замедленном масштабе.</p>
  ${switcher('material',['ГЖХ','ГАХ'],+(s.phase===3))}
  <p>${s.phase===3?'Молекулы адсорбируются на поверхности твёрдого сорбента, а после десорбции снова движутся с газом.':'Молекулы растворяются в плёнке неподвижной жидкости на стенке капилляра и вновь переходят в газ.'} Чем дольше молекула находится в неподвижной фазе, тем позже выходит её зона.</p>
  <button id="eff">ВЭТТ и скорость газа</button>`)
  const play=$('#microPlay')
  const sync=()=>play.textContent=running?'Пауза':'Показать разделение'
  sync()
  micro()
  play.onclick=()=>{if(running){running=false;draw()}else launch();sync()}
  document.querySelectorAll('[data-key="material"]').forEach(b=>b.onclick=()=>{change('phase',+b.dataset.val?3:s.phase===3?0:s.phase);node(2)})
  $('#eff').onclick=efficiencyLab
  return
 }
 if(i===1){if(running){running=false;draw()}introduction(s,()=>{time=0;launch()},change);return}
 show('Газ-носитель · He',gasDiagram(s.u)+`<p>Гелий несёт пары пробы через колонку. Редуктор снижает давление, фильтры задерживают влагу, кислород и органические примеси. Регулятор задаёт поток. Средняя линейная скорость u определяет мёртвое время t₀ = L/u. Для 18 м и ${s.u} см/с это ${fmt(run.t0)} мин.</p><div class="row">${ref(1,58)}<button id="more">Выбор газа</button></div>`)
 $('#more').onclick=()=>study(5)
}
$('#apparatus').onclick=e=>{
 const b=e.target.closest('[data-node]')
 if(b)node(+b.dataset.node)
}
$('#info').onclick=()=>show('Учебная модель',`<p>До ввода показан прогноз хроматограммы. Нажмите на узел для разбора, на букву пика для расчётов. После ввода сигнал строится по времени. Один шаг ведёт к следующей контрольной точке.</p>
<p>Длина капилляра 18 м. Для смеси заданы условные коэффициенты удерживания при 100 °C и коэффициенты отклика. При нагреве пересчитываем k по зависимости ln k от 1/T и суммируем путь u Δt/(1 + k). Выход зоны соответствует достижению конца колонки.</p>
<p>Для графика используем гауссовы пики с поправкой на ширину ввода. Размывание увеличено для наглядности. Площади пропорциональны дозе и относительному отклику. Для сравнения способов ввода условные дозы заданы относительно split 10:1. Газовые способы дают 0,71 дозы, ввод без деления в колонку, PTV и splitless — 11, остальные способы подготовки — 0,55. Извлечение, термические реакции и состав продуктов не рассчитываются. Состав тестовой смеси у входа в колонку фиксирован. Расчёты и спектры служат для тренировки, экспериментальные данные для смеси не измерялись.</p>${ref(3,'2–9')} ${ref(4,'67–71')}`)
const experiments=[
 ['Температура и удерживание','Поднимите температуру со 100 до 130 °C. Куда сместится пик C?','temp',130,['Раньше','Позже'],0,'С ростом температуры уменьшается доля времени в неподвижной фазе.'],
 ['Разделение близких пиков','Замените неполярную фазу на среднеполярную. Что произойдёт с A и B?','phase',0,['Сблизятся','Разделятся'],1,'Различие в сродстве пиридина и толуола к фазе меняет селективность.'],
 ['Скорость и ширина','Увеличьте скорость с 10 до 30 см/с. Что произойдёт с шириной B в минутах?','u',30,['Станет меньше','Станет больше'],0,'Сокращается время миграции и уменьшается вклад продольной диффузии.']
]
function endExperiment(){
 experiment=null
 $('#experiment').innerHTML=''
}
function experimentResult(){
 const e=experiments[experiment]
 const value=a=>[fmt(a.peaks[2].t)+' мин',fmt(rs(...a.peaks)),fmt(a.peaks[1].w,3)+' мин'][experiment]
 $('#experiment').innerHTML=`<div class="note"><button class="plain right" id="finish" aria-label="Завершить">${icon('close')}</button><b>${e[0]}</b><p>${e[1]}</p>
 ${s[e[2]]===e[3]?`<b>${['tᵣ(C)','Rₛ(A, B)','Wᵦ(B)'][experiment]} · ${value(previous)} → ${value(run)}</b> ${e[6]}`:''}</div>`
 $('#finish').onclick=endExperiment
}
$('#experiments').onclick=()=>{
 show('Эксперименты',experiments.map((e,i)=>`<button class="wide" data-exp="${i}">${icon('flask')}${e[0]}</button>`).join('')+'<button class="wide" id="eff">'+icon('waves')+'График Ван-Деемтера и Голея</button>')
 $('#eff').onclick=efficiencyLab
 document.querySelectorAll('[data-exp]').forEach(b=>b.onclick=()=>{
  const idx=+b.dataset.exp,e=experiments[idx]
  show(e[0],`<p>${e[1]}</p>${e[4].map((t,j)=>`<button class="wide" data-guess="${j}">${t}</button>`).join('')}${[ref(3,4),ref(3,14),ref(3,44)][idx]}`)
  document.querySelectorAll('[data-guess]').forEach(g=>g.onclick=()=>{
   experiment=idx
   Object.assign(s,defaults,[{},{phase:1},{u:10}][idx])
   previous=simulate(s)
   compare=true
   s[e[2]]=e[3]
   run=simulate(s)
   settings()
   reset()
   closed()
   $('#experiment .note b').prepend(+g.dataset.guess===e[5]?'Верно. ':'Проверьте прогноз. ')
  })
 })
}
settings()
draw()
new ResizeObserver(graph).observe($('#plot'))
requestAnimationFrame(animate)
