import {fmt,signal,colors,names,letters,terms,H} from './model.js'
function nice(n){
 const power=10**Math.floor(Math.log10(n))
 return [1,2,2.5,4,5,8,10].find(v=>v*power>=n)*power
}
export function chart(run,prev,time,width,large=false,prefix=""){
 const w=Math.max(width,275),h=large?Math.max(260,innerHeight*.55):w<500?220:218
 const l=41,r=w-16,b=h-34,top=39
 const end=Math.max(run.end,prev?.end||0)
 const scale=nice(end/(w<500?5:9))
 const xmax=Math.ceil(end/scale)*scale
 const x=t=>l+t/xmax*(r-l)
 const runs=prev?[run,prev]:[run]
 const samples=Math.ceil(w*2)
 function trace(trial){
  return Array.from({length:samples+1},(_,i)=>trial.peaks.reduce((sum,p)=>sum+signal(p,i*xmax/samples),0))
 }
 const curves=runs.map(trace)
 const ymax=4*nice(Math.max(...curves.flat(),10)/4)
 const y=a=>b-(b-top)*a/ymax
 const line=(a,c,d,e,stroke='#e6e8f1',dash='')=>`<path d="M${a} ${c}L${d} ${e}" stroke="${stroke}" stroke-dasharray="${dash}"/>`
 const label=(a,c,txt,anchor='middle')=>`<text x="${a}" y="${c}" text-anchor="${anchor}">${txt}</text>`
 const path=curve=>curve.map((v,i)=>(i?'L':'M')+x(i*xmax/samples).toFixed(2)+' '+y(v).toFixed(2)).join('')
 let grid=''
 for(let i=0;i<=4;i++){
  const v=i*ymax/4
  grid+=line(l,y(v),r,y(v),'#dfe3ef','4 4')+label(l-9,y(v)+4,String(v).replace('.',','),'end')
 }
 for(let i=0;i<=Math.round(xmax/scale);i++){
  const t=i*scale
  grid+=line(x(t),top,x(t),b)+label(x(t),b+17,fmt(t,t%1?1:0))
 }
 const maxTime=time===null?xmax:time
 let fills='',markers=''
 const sorted=run.peaks.slice().sort((a,b)=>a.t-b.t)
 let last=-100
 for(const p of sorted){
  const px=x(p.t),i=p.i
  const py=y(run.peaks.reduce((a,q)=>a+signal(q,p.t),0))
  const color=colors[i]
  let d=''
  for(let j=-90;j<=90;j++){
   const t=p.t+p.sigma*j/15
   d+=(d?'L':'M')+x(t)+' '+y(signal(p,t))
  }
  fills+=`<defs><linearGradient id="${prefix}tint${i}" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".42"/><stop offset="1" stop-color="${color}" stop-opacity=".06"/></linearGradient></defs><path d="${d}" fill="url(#${prefix}tint${i})"/>`
  if(p.t<=maxTime&&p.area){
   const mx=Math.max(px,last+26)
   last=mx
   const my=Math.max(26,py-18)
   markers+=`<g data-peak="${i}" class="peak"><rect x="${px-10}" y="${py-6}" width="20" height="${b-py+9}" fill="transparent"/>${line(px,py-3,mx,my+10,color)}<circle cx="${mx}" cy="${my}" r="11" fill="${color}"/><text x="${mx}" y="${my+4.5}" style="fill:white;font-weight:600" text-anchor="middle">${letters[i]}</text></g>`
  }
 }
 const stops=sorted.map(p=>`<stop offset="${p.t/xmax}" stop-color="${colors[p.i]}"/>`).join('')
 return `<svg width="100%" viewBox="0 0 ${w} ${h}" class="graph" role="img" aria-label="Сигнал детектора во времени">
 <defs><clipPath id="${prefix}elapsed"><rect x="${l}" width="${x(maxTime)-l}" height="${h}"/></clipPath>
 <linearGradient id="${prefix}trace">${stops}</linearGradient></defs>
 ${grid}${label(0,14,'Сигнал, усл. ед.','start')}${label((l+r)/2,h-1,'Время, мин')}
 ${line(l,top,l,b,'#b4bccf')}${line(l,b,r,b,'#b4bccf')}
 ${line(x(run.t0),top,x(run.t0),b,'#858da5','5 4')}${label(x(run.t0)+5,top-6,'t₀','start')}
 ${prev?`<path d="${path(curves[1])}" stroke="#9094a9" fill="none" stroke-width="2" stroke-dasharray="5 4"/>`:''}
 <g clip-path="url(#${prefix}elapsed)">${fills}<path d="${path(curves[0])}" stroke="url(#${prefix}trace)" stroke-width="2.4" fill="none"/></g>
 ${time!==null&&time<run.end?line(x(time),top,x(time),b,'#6856d8'):''}${markers}</svg>`
}
export function spectrum(i){
 const values=[[[39,15],[51,17],[65,14],[91,100],[92,57]],[[26,22],[51,31],[52,50],[78,11],[79,100]],[[50,21],[51,25],[77,78],[112,100],[114,32]]][i]
 return `<h3>Масс-спектр · ${names[i]}</h3><svg class="graph" viewBox="0 0 430 170"><text x="5" y="13">Относительная интенсивность, %</text><path d="M35 32V132H419" fill="none" stroke="#abb4cb"/><text x="2" y="36">100</text><text x="295" y="164">m/z</text>${values.map(([m,v],j)=>`<path d="M${m*3+35} 132v-${v}" stroke="${colors[i]}" stroke-width="3"/><text x="${m*3+35}" y="${127-v}" text-anchor="middle">${m}</text>`).join('')}</svg>
 <p>Сравнивают набор ионов и их относительные интенсивности с эталонным спектром. ${['Ион m/z 91 характерен для ряда алкилбензолов. Молекулярный ион толуола имеет m/z 92.','Молекулярный ион m/z 79 и фрагмент m/z 52 помогают проверить отнесение пика к пиридину.','Пара 112 и 114 в отношении около 3 к 1 характерна для одного атома хлора.'][i]} При наложении пиков измеренный спектр может содержать ионы обоих веществ. Здесь показан отдельный компонент.</p>`
}
export function efficiency(u,packed){
 const data=terms(u,packed)
 const parts=['A · вихревая диффузия','B/u · продольная диффузия','Cᵍu · перенос в газе','Cˡu · перенос в плёнке','H · сумма']
 const palette=['#8c94ad','#158885','#dc7a22','#537dbc','#694ce1']
 const x=n=>38+n*4.8,y=v=>179-v*97
 const curves=parts.map((_,j)=>`<path d="${Array.from({length:76},(_,i)=>{const a=i+5;return (i?'L':'M')+x(a)+' '+y(j===4?H(a,packed):terms(a,packed)[j])}).join('')}" stroke="${palette[j]}" stroke-width="${j===4?3:2}" stroke-dasharray="${['4 4','8 3','2 3','6 2 2 2',''][j]}" fill="none"/>`).join('')
 return `<svg class="graph" viewBox="0 0 440 219"><path d="M38 15V179H425" stroke="#aab4ce" fill="none"/>
 <text x="4" y="11">H, мм</text><text x="354" y="215">u, см/с</text>
 ${[0,.5,1,1.5].map(v=>`<text x="5" y="${y(v)+4}">${fmt(v,1)}</text>`).join('')}
 ${[0,20,40,60,80].map(v=>`<text x="${x(v)-7}" y="197">${v}</text>`).join('')}
 ${curves}<path d="M${x(u)} 20V179" stroke="#6b7796" stroke-dasharray="4 4"/><circle cx="${x(u)}" cy="${y(H(u,packed))}" r="5" fill="#6044df"/></svg>
 ${parts.map((p,j)=>`<div class="row"><span style="color:${palette[j]}">${p}</span><b>${fmt([...data,H(u,packed)][j],3)} мм</b></div>`).join('')}`
}
