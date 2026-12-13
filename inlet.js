import {$,ref,show,switcher,select} from './ui.js'
import {samples,splitSample} from './model.js'
function valve(inject){
 const red='#d85837',blue='#6446df'
 const ports=[[212,54],[276,90],[276,164],[212,200],[148,164],[148,90]]
 const paths=inject?[[0,1,red],[3,2,blue],[5,4,blue]]:[[0,5,red],[2,1,red],[3,4,blue]]
 const segment=(d,c)=>`<path d="${d}" stroke="${c}" stroke-width="6" fill="none"/><path class="flow" d="${d}" stroke="white" stroke-width="2" stroke-dasharray="4 9" fill="none"/>`
 return `<circle cx="212" cy="127" r="85" fill="#e1e4f2" stroke="#71819c"/>
 ${segment('M212 31V54M276 90H390',red)}
 ${segment('M212 229V200M148 164H18',blue)}
 ${segment(inject?'M276 164H312V33H226Q212 15 198 33H97V90H148':'M148 90H97V33H198Q212 15 226 33H312V164H276',inject?blue:red)}
 ${paths.map(([a,b,c])=>segment('M'+ports[a]+'Q212 127 '+ports[b],c)).join('')}
 ${ports.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="11" fill="white" stroke="#354464"/><text x="${x}" y="${y+5}" text-anchor="middle">${i+1}</text>`).join('')}
 <text x="191" y="14">Проба</text><text x="22" y="76">Петля</text><text x="330" y="78">Сброс</text><text x="10" y="151">В колонку</text><text x="227" y="225">Гелий</text>
 <text x="212" y="133" text-anchor="middle" font-weight="bold">${inject?'Ввод':'Набор'}</text>`
}
function syringe(step,ratio){
 const split=ratio!==2
 return `<rect x="174" y="88" width="72" height="116" rx="6" fill="#ffc996" stroke="#9e684c"/>
 <rect x="195" y="89" width="30" height="121" fill="#fafcff" stroke="#7685a9"/>
 <path d="M56 115H204V229M215 163H370" stroke="#8eb6e2" stroke-width="9" fill="none"/>
 <rect x="178" y="78" width="64" height="15" rx="2" fill="#a96357"/>
 <g transform="translate(0 ${step?36:0})">${step===1?'<animateTransform attributeName="transform" type="translate" from="0 0" to="0 36" dur=".8s" fill="freeze"/>':''}<path d="M210 40V76" stroke="#333f65" stroke-width="2"/>
 <rect x="200" y="-2" width="20" height="43" fill="#d2dfed" stroke="#7685a9"/><rect x="204" y="${step===2?39:9}" width="12" height="${step===2?1:30}" fill="#7254d8">${step===2?'<animate attributeName="height" from="30" to="1" dur=".8s"/><animate attributeName="y" from="9" to="39" dur=".8s"/>':'<animate attributeName="height" from="1" to="30" dur=".8s"/><animate attributeName="y" from="39" to="9" dur=".8s"/>'}</rect></g>
 ${step===2?'<path class="flow" d="M210 119V230'+(split?'M210 163H370':'')+'" stroke="#6846e9" stroke-width="6" stroke-dasharray="4 9" fill="none"/>':''}
 <text x="65" y="32">Микрошприц</text><text x="258" y="90">Септа</text><text x="26" y="102">Газ-носитель</text><text x="55" y="184">Испаритель</text>
 <text x="261" y="145">Сброс</text><text x="250" y="188">${split?(ratio?'46 частей':'10 частей'):'Закрыт'}</text>
 <circle cx="295" cy="163" r="8" fill="${split?'#fff':'#c44c3d'}" stroke="#354465"/>
 <text x="216" y="227">В колонку</text>`
}
function vial(step){
 return `<path d="M161 57V87Q127 102 127 119V211Q127 222 140 222H280Q293 222 293 211V119Q293 102 259 87V57Z" fill="#e8f4fe" stroke="#6984aa" stroke-width="3"/>
 <rect x="130" y="156" width="160" height="63" rx="6" fill="#a291f8"/><rect x="151" y="45" width="118" height="20" rx="3" fill="#62708f"/>
 ${Array.from({length:24},(_,j)=>`<circle cx="${143+j*29%132}" cy="${j<10&&step?112+j*17%38:167+j*11%46}" r="3.5" fill="${j%2?'#126687':'#6546b6'}"/>`).join('')}
 ${step?flow('M166 182Q155 98 180 130T202 177',orange,4,3)+flow('M246 178L220 119',teal,3,3):flow('M143 178Q199 206 272 182',teal,6)}
 ${step===2?'<path d="M212 130V22H365" fill="none" stroke="#53668d" stroke-width="6"/><path class="flow" d="M212 130V22H365" fill="none" stroke="#bcafff" stroke-width="4" stroke-dasharray="6 7"/><text x="283" y="47">К дозатору</text>':''}
 <text x="16" y="137">Пар</text><text x="16" y="190">Раствор</text><text x="300" y="125">${step?'Равновесие':''}</text>`
}

import {methods,sources} from './methods.js'
import {line,box,flow,label,dot,many,frame,pause,move,violet,teal,orange,red} from './motion.js'
const pipe=d=>line(d,'#a5b6d2',10)
const glass=(x=38,liquid=true)=>box(x,95,119,120,'#e3f2ff',12)+box(x+9,84,101,15,'#566682')+(liquid?box(x+3,156,113,56,'#b3a5f8',8,'none'):'')
function gas(k,j){
 const upper='M22 74H396',lower='M22 176H396'
 const c=orange
 let g=pipe(upper)+pipe(lower)+label(45,53,'Проба')+label(45,155,'Гелий')+label(378,53,'Сброс')+label(359,205,'В колонку')
 if(k===6){
  const loop='M119 74V23H301V74'
  g+=box(98,54,224,142)+pipe(loop)+pipe(upper)+pipe(lower)+line(j?'M119 176V74M301 74V176':'M119 74V107H301V74', '#a5b6d2',10)+box(133,j?107:126,154,12,'#8e7eca')+label(211,j?146:115,'Мембрана')+flow(j?upper:'M22 74H119V23H301V74H396',c,15)+flow(j?'M22 176H119V23H301V176H396':lower,violet,17,3)
  if(j)g+=flow('M301 89V176H396',c,5,3)
  return g
 }
 if(k===5){
  const stem=box(174,-61,72,329,'#b9c9de')+many(3,a=>box(163,64+102*(a-1),94,20,a===1?'#ffdab0':'#e6f4ff'))
  g+=j?move('<g transform="translate(0 102)">'+stem+'</g>',0,-102):stem
  g+=label(265,119,'Шток',undefined,'start')
 }else{
  g+=dot(210,125,'#c7d4e7',81)+pipe('M146 74H274M146 176H274')+line('M210 125A36 36 0 0 1 246 161l5-8m-5 8-7-8',violet,3)
  g+=`<g>${dot(210,125,'#78869f',10)+line('M202 125H218','white',2)}<animateTransform attributeName="transform" type="rotate" from="0 210 125" to="${j?90:0} 210 125" dur=".8s" fill="freeze"/></g>`
  if(j)g+=move(line('M160 176H260','#ffddaa',10),0,-102)
 }
 return g+flow(upper,c,13)+flow(lower,violet,14)+(j?flow('M180 176H396',c,7,2.1):'')
}
function needle(x,y,filled=true){
 return line(`M${x} ${y-55}v55`,'#354362',2)+box(x-11,y-106,22,53,'#f8fcff',3)+box(x-6,y-99,12,filled?42:7,filled?violet:'#98a8c6',1)+line(`M${x} ${y-110}v10m-9 -10h18`,'#374f72',4)
}
function automatic(j){
 const x=[85,208,334][j]
 return line('M53 19H365','#a3b2cc',10)+glass(25)+glass(149)+box(298,114,74,101,'#ffd3ab')+box(317,114,36,101,'#fff')+box(294,100,82,16,'#967570')+
 label(85,234,'Промывка')+label(210,234,'Проба')+label(333,234,'Дозатор')+
 move(needle(x,j===2?156:176),j?-120:0,-40)+flow(`M${x} 176V119`,j?violet:teal,5)
}
function direct(k,j){
 const ptv=k===10,cold=k===8,solid=k===17,packed=k===9,isGas=k===3,hot=!cold&&(!ptv||j>1)||cold&&j===2
 if(isGas&&j<2)return glass(150,false)+label(96,139,'Газ')+many(25,i=>dot(160+i*23%100,120+i*13%81,teal,3))+move(needle(209,147,j>0),0,-26)+flow(j?'M210 148V54':'M210 148V54M210 54V148',teal,6)
 const x=210
 let g=box(164,96,92,107,hot?'#ffcfa7':'#bddefd')+box(cold?202:189,96,cold?16:42,110,'#fff')+box(160,85,100,14,'#91655b')+
 label(98,147,hot?'Нагрев':'Охлаждение')+label(302,70,cold?'Капилляр':'Вкладыш')+
 pipe('M22 114H200M210 201V234')+flow('M22 114H205V235',teal,12,3,2.5)+label(68,99,'Носитель')+label(276,231,'В колонку')
 if(!j||isGas||solid&&j===1)g+=move(needle(x,137,!isGas),0,-42)
 if(packed)g+=many(15,i=>dot(198+i%3*12,154+Math.floor(i/3)*11,'#899abc',5))
 if(ptv){
  g+=pipe('M226 156H392')+label(331,140,j<2?'Сброс открыт':'Закрыто')+dot(313,156,j<2?teal:red,7)
  if(j===1)g+=flow('M214 177V156H392',orange,10)
 }
 if(solid&&j<2)g+=move(box(204,j?171:130,12,12,red,2),0,j?-42:0)
 else if(j===0)g+=flow('M210 137V174',violet,4,1.3)
 else if(j===1&&cold)g+=move(line('M206 135V187',violet,4),0,-27)
 else if(j===1&&ptv)g+=many(6,i=>dot(i%2?194:225,128+i*10,violet))
 else if(j===1&&packed||ptv&&j===2)g+=many(5,i=>flow('M210 147L'+(195+i*7)+' 111',orange,2,1.7))
 else g+=flow('M210 131V237',violet,8)
 return g
}
function extract(k,j,dip){
 const fiber=k===13,x=j===3?307:97,y=j===3?155:dip?184:140
 let g=glass()+label(95,235,'Виала')+box(255,97,103,112,'#ffd4af')+box(284,97,46,117,'#fff')+box(249,84,115,16,'#996a65')+label(307,233,'Дозатор')
 g+=move(needle(x,y-20,false),j===3?-208:0,j===3?-80:j===0?-37:0)
 g+=many(16,i=>dot(49+i*27%94,109+i*13%97,i%2?teal:violet,3))
 if(j===1||j===3){
  const head=fiber?line('M'+x+' '+(y-20)+'v36',violet,7):dot(x,y-10,violet,10)
  g+=move(head,0,-12)
  if(j===1)g+=many(4,i=>flow(`M${i%2?56:136} ${y-27+i*12}L97 ${y-10+i*3}`,orange,2,1.8))
  else g+=flow('M307 157Q288 176 307 215',orange,7,1.9)
 }else if(j===2)g+=move(dot(x,y-32,orange,4),0,29)
 return g+label(201,51,fiber?'Волокно':'Капля')
}
function trap(k,j){
 const pyro=k===16,td=k===15,hot=pyro?j>0:j>=2,purge=k===12,through=td||pyro||purge&&j>0||j===2
 const before=pyro?'Чашечка':td?'Трубка':'Ловушка'
 const end=pyro?j===2:j===2||td&&j===3
 let g=through?label(78,83,td&&j===0?'Проба воздуха':'Газ-носитель'):glass()+label(85,235,'Проба')
 const start=through?'M25 121H192':purge?'M15 46H70V194Q90 166 100 130V54H175V121H192':'M15 46H70V120H110V54H175V121H192'
 const out=end?'M291 121H363V203':'M291 121H363V47'
 g+=pipe(start)+pipe(out)+flow(start,teal,through?7:15,2.8)+flow(out,teal,7)+label(364,end?225:34,end?'В колонку':'Сброс')
 if(!through)g+=flow(purge?'M70 194Q90 166 100 130V54H175V121H192':'M70 181L110 122V54H175V121H192',orange,9,3)
 g+=box(191,83,101,76,hot?'#ffc693':'#dceafa')+label(243,68,before)+label(242,186,hot?'Нагрев':'')
 if(!pyro)g+=many(20,i=>dot(201+i%5*20,94+Math.floor(i/5)*17,'#8391af',7))
 if(pyro)g+=j?many(4,i=>flow('M242 125L'+(200+24*i)+' 100',i%2?orange:violet,2,1.2)):box(221,103,42,37,violet)
 else if(!hot)g+=many(j?14:7,i=>dot(199+i*17%83,101+i*11%41,orange))
 return g+(end?flow('M242 119H363V203',orange,9):'')
}
function scene(k,j,dip,ratio){
 if(!k||k===7&&j===3)return syringe(k?2:j,ratio)
 if(k===1)return valve(j)+(j?flow('M312 90V33H226Q212 15 198 33H97V90H148Q212 127 148 164H18',orange,10,5):'')
 if(k===2)return vial(j)
 if(k===7)return automatic(j)
 if([4,5,6].includes(k))return gas(k,j)
 if([13,14].includes(k))return extract(k,j,dip)
 if([11,12,15,16].includes(k))return trap(k,j)
 return direct(k,j)
}
export function introduction(settings,launch,change){
 let step=0,dip=0
 function render(){
  const k=settings.sample,r=settings.ratio
  const [page,stages,...pages]=methods[k]
  const parts=stages.split('|'),last=step===parts.length-1
  const split=['В колонку переходит 1/11 дозы (9,09 %). Остальные 10 частей уходят в сброс.','В колонку переходит 1/47 дозы (2,13 %). Остальные 46 частей уходят в сброс.','В начале переноса сброс закрыт. В идеальной модели поступает вся доза. Затем клапан открывают и удаляют остатки паров.'][r]
  show('Ввод пробы',`<label for="viewMethod">Способ ввода · ${k+1} из ${methods.length}</label>${select('viewMethod',samples,k)}
   <div class="stages">${parts.map((p,j)=>`<button data-stage="${j}" class="${j===step?'present':''}" aria-pressed="${j===step}">${j+1}. ${p}</button>`).join('')}</div>
   ${frame(scene(k,step,dip,r))}
   ${splitSample(k)?switcher('ratio',['Split 10:1','Split 46:1','Splitless'],r):[13,14].includes(k)?switcher('dip',['Над пробой','Погружение'],dip):''}
   <div class="row substance"><b>${parts[step]}</b><button id="still">Пауза</button></div>
   <p>${pages[step]||split}</p>
   <div class="row"><button id="back" ${step?'':'disabled'}>Назад</button><button class="primary" id="next">${last?'Запустить анализ':parts[step+1]}</button></div>
   <div class="foot">${[7,8,9].includes(k)?"Об устройстве ввода":""}${ref(2,page)}<small>Учебная модель${sources[k]?' · '+(sources[k].startsWith('10')?'Sample Introduction':'Sampling Techniques')+', с. '+sources[k].split(' / ')[1]:''}</small></div>`)
  $('#still').onclick=e=>pause(e.currentTarget)
  $('#viewMethod').onchange=e=>{change('sample',+e.target.value);step=dip=0;render()}
  $('#back').onclick=()=>{step--;render()}
  $('#next').onclick=()=>{
   if(last){$('#modal').close();launch()}
   else{step++;render()}
  }
  $('#modal').querySelectorAll('[data-stage]').forEach(b=>b.onclick=()=>{step=+b.dataset.stage;render()})
  $('#modal').querySelectorAll('[data-key]').forEach(b=>b.onclick=()=>{
   if(b.dataset.key==='dip')dip=+b.dataset.val
   else change('ratio',+b.dataset.val)
   render()
  })
 }
 render()
}
