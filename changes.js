import {letters,names,colors,detectors,rs,fmt,H,dose} from './model.js'
import {ref} from './ui.js'

export const why=(d,i)=>[
  'При сгорании органического вещества в пламени образуются ионы.',
  'Пары меняют теплоотдачу нити по сравнению с чистым гелием.',
  i===1?'В пиридине есть азот, поэтому ТИД даёт сильный отклик.':'В молекуле нет азота и фосфора, поэтому отклик ТИД очень мал.',
  i===2?'Хлорбензол в этой смеси эффективнее других захватывает электроны.':'Компонент захватывает электроны слабее хлорбензола.',
  'Энергии выбранной УФ-лампы достаточно для ионизации этого вещества.',
  'Молекулы дают характерный набор ионов. Откройте пик, чтобы увидеть спектр.',
  'В молекуле нет S и P. В выбранных полосах ПФД нет излучения продуктов этих элементов.',
  i===2?'В хлорбензоле есть Cl. Продукты реакции повышают проводимость раствора.':'В молекуле нет галогенов. В галогенном режиме ELCD её вклад принят равным нулю.'
][d]

export function explainPeaks(run,prev,time,compare){
 const {s,peaks}=run,old=prev?.s
 const changed=key=>old&&old[key]!==s[key]
 const reasons=[]
 if(changed('temp'))reasons.push(s.temp>old.temp?'При более высокой температуре вещества меньше времени проводят в неподвижной фазе. Это ускоряет выход зон.':'При охлаждении удерживание усиливается, зоны движутся медленнее.')
 if(changed('program'))reasons.push(s.program?'При нагреве k уменьшается прямо во время прогона. Поздние зоны успевают сильнее прогреться и обычно заметнее сдвигаются влево.':'Без нагрева k остаётся постоянным. Поздние зоны дольше удерживаются в колонке.')
 if(changed('u'))reasons.push(`Газ движется ${s.u>old.u?'быстрее':'медленнее'}, t₀ = L/u меняется с ${fmt(prev.t0)} до ${fmt(run.t0)} мин. ВЭТТ ${fmt(H(old.u),3)} → ${fmt(H(s.u),3)} мм. На ширину в минутах влияют и время в колонке, и эффективность.`)
 if(changed('phase'))reasons.push('На новой фазе меняется сродство каждого компонента к '+(s.phase===3?'поверхности адсорбента':'жидкой плёнке')+'. Поэтому меняются промежутки между пиками и может измениться порядок выхода.')
 if(changed('sample')||changed('ratio'))reasons.push(`${dose(s)===dose(old)?'В этой модели в колонку поступает та же доза.':'Доза на входе в колонку составляет '+fmt(dose(s)/dose(old)*100,1)+' % от предыдущей. С дозой меняется площадь.'} Способ ввода сам по себе здесь не влияет на удерживание.`)
 if(changed('det'))reasons.push(`${detectors[old.det][0]} → ${detectors[s.det][0]}. Детектор меняет отклик на вещество после колонки. Само время выхода от него не зависит.`)
 if(!reasons.length&&!s.det&&!s.phase&&!s.program&&s.temp===100&&s.u===30&&!s.sample&&!s.ratio)return ''
 const max=Math.max(0,...peaks.map(p=>p.height),...(compare?prev.peaks.map(p=>p.height):[]))
 const rows=peaks.map((p,i)=>{
  const q=prev?.peaks[i]
  const near=peaks.filter(z=>z!==p&&z.area&&rs(z,p)<1.5).sort((a,b)=>rs(a,p)-rs(b,p))[0]
  let out=[]
  if(!p.area)out.push((q?.area?'Пик исчез. ':'Сигнала нет. ')+why(s.det,i))
  else{
   if(q&&!q.area)out.push('Сигнал появился.')
   if(q&&Math.abs(q.t-p.t)>.0005)out.push((p.t<q.t?'Раньше':'Позже')+' на '+fmt(Math.abs(q.t-p.t),3)+' мин.'+(changed('phase')&&!changed('temp')&&!changed('u')&&!changed('program')?(p.t<q.t?' Сродство слабее.':' Сродство сильнее.'):''))
   if(near)out.push((rs(near,p)<.5?'Сливается':'Есть перекрытие')+' с '+letters[near.i]+' (Rₛ = '+fmt(rs(near,p))+').')
   else if(q&&q.area&&prev.peaks.some(z=>z!==q&&z.area&&rs(z,q)<1.5))out.push('Теперь отделён от соседнего пика.')
   if(p.height<max*.025)out.push('Едва виден на общей шкале ('+fmt(100*p.height/max,1)+' % максимума).')
   if(changed('det')||p.height<max*.025||!q&&s.det)out.push(why(s.det,i))
   if(q&&q.area&&Math.abs(p.height/q.height-1)>.0001){
    const same=Math.abs(q.area-p.area)<.00001
    out.push(`Высота ${fmt(q.height)} → ${fmt(p.height)}${same?(p.w<q.w?' при меньшей ширине':' при большей ширине')+', площадь та же':', площадь '+fmt(q.area)+' → '+fmt(p.area)}.`)
   }
  }
  return `<div class="reason"><button class="plain" data-peak="${i}" aria-label="Разбор пика ${letters[i]}"><span class="dot" style="background:${colors[i]}">${letters[i]}</span></button><div><b>${names[i]}</b> · ${q&&q.t!==p.t?fmt(q.t,3)+' → ':''}${fmt(p.t,3)} мин. ${out.join(' ')||'Зона выходит отдельно.'}</div></div>`
 }).join('')
 return `<section class="peakNote"><b>${reasons.length?'Почему изменились пики':'Что видно на графике'}</b><small>${compare?'Сравнение с пунктирной кривой':'Учебная модель'} · ${time===null?'прогноз':'за весь прогон'}</small><p>${reasons.join(' ')}</p>${rows}<details><summary>Как читать эти значения</summary>Время указано для центра зоны, даже если детектор её не видит. Высота дана в условных единицах, площадь в ед.·мин. Масштаб осей автоматический. Слабым здесь назван отклик ниже 2,5 % наибольшей высоты, это условный порог видимости на экране. ${ref(2,45)} ${ref(6,detectors[s.det][5])}</details></section>`
}
