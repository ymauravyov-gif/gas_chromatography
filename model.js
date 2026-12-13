export const defaults={sample:0,ratio:0,phase:0,temp:100,program:0,u:30,det:0}
export const phases=['Среднеполярная · ГЖХ','Неполярная · ГЖХ','Полярная · ГЖХ','Твёрдый адсорбент · ГАХ']
export const samples=['Жидкая · микрошприц','Газовая · кран с петлёй','Парофазная · статика','Газовый шприц','Газовый кран','Газовый шток','Петля с мембраной','Автосамплер','Холодный ввод в колонку','Прямой ввод в насадку','PTV · испаритель','Динамический парофазный','Продувка и ловушка','ТФМЭ · волокно','Микроэкстракция каплей','Термодесорбция','Пиролиз','Твёрдая проба · шприц']
export const gasSample=i=>[1,3,4,5,6].includes(i)
export const splitSample=i=>i===0||i===7
export const dose=s=>splitSample(s.sample)?[1,11/47,11][s.ratio]:gasSample(s.sample)?.71:[8,9,10].includes(s.sample)?11:.55
export const names=['Толуол','Пиридин','Хлорбензол']
export const colors=['#6547e7','#089d99','#e48224']
export const letters=['A','B','C']
export const detectors=[
 ['ПИД','Пламенно-ионизационный','Ионный ток в водородном пламени','Многие органические соединения','Углеводороды и растворители',34,[1,1,1]],
 ['ДТП','По теплопроводности','Изменение теплоотдачи нагретой нити','Вещества с теплопроводностью, отличной от газа-носителя','Постоянные газы',10,[.48,.46,.61]],
 ['ТИД','Термоионный','Ток у нагретого щелочного элемента','Соединения азота и фосфора','Следовые количества аминов',60,[.006,1.1,.008]],
 ['ДЭЗ','Электронного захвата','Захват электронов и снижение тока','Электроноакцепторные молекулы','Галогенсодержащие примеси',66,[.006,.02,.85]],
 ['ФИД','Фотоионизационный','Ионы, образованные УФ-фотонами','Молекулы с энергией ионизации ниже энергии фотона','Ароматические соединения при подходящей лампе',82,[1.15,.42,.74]],
 ['МСД','Масс-спектрометрический','Ток ионов в зависимости от m/z','Ионы молекул и их фрагменты','Подтверждение структуры по спектру',86,[.81,.66,.94]],
 ['ПФД','Пламенно-фотометрический','Излучение возбуждённых продуктов горения','Серо- и фосфорсодержащие вещества','Примеси серы в топливе',79,[0,0,0]],
 ['ELCD','Электролитической проводимости','Проводимость раствора продуктов превращения','Галогены, сера или азот в выбранном режиме','Хлорорганика в режиме галогенов',84,[0,0,1.12]]
]
export const fmt=(n,d=2)=>Number(n).toFixed(d).replace('.',',')
export const atTemp=(s,t)=>s.temp+(s.program?Math.min(15*t,220-s.temp):0)
export function terms(u,packed=false){
 return [packed?.24:0,6/u,.006*u,.002*u]
}
export const H=(u,packed)=>terms(u,packed).reduce((a,b)=>a+b,0)
export function simulate(s){
 const t0=30/s.u
 const ks=[[1.15,3.05,5.25],[1.22,1.29,4.2],[1,6.1,3.5],[1.6,4.6,3.2]][s.phase]
 const transfer=dose(s)
 const peaks=ks.map((k,i)=>{
  const progress=[0]
  const dt=.005
  let t=0,x=0
  while(x<1){
   const retention=k*Math.exp([3250,4100,3700][i]*(1/(273.15+atTemp(s,t))-1/373.15))
   x+=dt/(t0*(1+retention))
   progress.push(x)
   t+=dt
  }
  t-=(x-1)*dt/(x-progress.at(-2))
  const sigma=Math.hypot(.046*t0,t*Math.sqrt(H(s.u)/1800))
  const area=[10.4,22,10.7][i]*transfer*detectors[s.det][6][i]
  const height=area/(Math.sqrt(2*Math.PI)*sigma)
  return {i,t,sigma,area,height,w:sigma*4,position:time=>Math.min(1,progress[Math.floor(time/dt)]??1)}
 })
 const end=Math.ceil(Math.max(...peaks.map(p=>p.t+6*p.sigma))*1.07)
 return {s:{...s},peaks,t0,end}
}
export const signal=(p,t)=>p.height*Math.exp(-.5*((t-p.t)/p.sigma)**2)
export const rs=(p,q)=>2*Math.abs(p.t-q.t)/(p.w+q.w)
export const describe=s=>[samples[s.sample],s.temp+' °C'+(s.program?' + нагрев':''),s.u+' см/с',phases[s.phase],detectors[s.det][0],splitSample(s)?['Split 10:1','Split 46:1','Splitless'][s.ratio]:''].filter(Boolean).join(' · ')

