export const $=selector=>document.querySelector(selector)
const icons={
 pulse:'M2 12h5l3-9 4 18 3-9h5',book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 cap:'M1 9l11-5 11 5-11 5zM5 11v6q7 5 14 0v-6m3 0v6',
 info:'M12 21a9 9 0 1 1 .01 0M12 11v5m0-9v.4',
 flask:'M9 3h6m-5 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',
 down:'M6 9l6 6 6-6',play:'M6 4l13 8-13 8z',pause:'M8 5v14m8-14v14',step:'M5 5l10 7-10 7zM19 5v14',
 reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',clock:'M12 22a10 10 0 1 1 .01 0M12 6v6l4 2',
 layers:'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
 expand:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
 tune:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M7 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 zoom:'M10 17a7 7 0 1 1 .01 0m5-2 6 6M7 10h6m-3-3v6',
 close:'M5 5l14 14M19 5 5 19',check:'M4 12l5 5L20 6',
 search:'M10 17a7 7 0 1 1 .01 0m5-2 6 6',waves:'M2 12h3l3-8 5 16 4-11 2 3h3'
}
export function icon(name){
 return `<svg width="20" height="20" viewBox="0 0 24 24" fill="${name==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="${name==='pause'?4:1.85}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`
}
export function decorate(){
 document.querySelectorAll('i[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i))
}
export function show(title,html,dialog=$('#modal')){
 dialog.innerHTML=`<div class="row modalhead"><h2>${title}</h2><button class="plain" aria-label="Закрыть" data-close>${icon('close')}</button></div><div class="body">${html}</div>`
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
export function ref(n,page){
 return `<button class="ref" data-source="${n},${parseInt(page)}">${icon('book')}Лекция ${n} · ${n==13?'с.':'сл.'} ${page}</button>`
}
let counts=await fetch('counts.json').then(r=>r.json())
function slides(n,p){
 show(`Лекция ${n} · ${p} из ${counts[n]}`,`<a href="slides/${n}-${p}.webp" target="_blank"><img src="slides/${n}-${p}.webp" alt="Лекция ${n}, слайд ${p}"></a>
 <div class="row"><button data-source="${n},${p-1}" ${p===1?'disabled':''}>Назад</button>
 <select id="pagen" aria-label="Слайд">${Array.from({length:counts[n]},(_,i)=>`<option ${i+1===p?'selected':''}>${i+1}</option>`).join('')}</select>
 <button data-source="${n},${p+1}" ${p===counts[n]?'disabled':''}>Далее</button></div>`,$('#source'))
 $('#pagen').onchange=e=>slides(n,+e.target.value)
}
document.addEventListener('click',e=>{
 const t=e.target.closest('button')
 if(t?.dataset.source)slides(...t.dataset.source.split(',').map(Number))
 if(t?.hasAttribute('data-close'))t.closest('dialog').close()
 if(e.target.matches('dialog')&&e.clientX<e.target.getBoundingClientRect().left)e.target.close()
})
export function tabs(id){
 document.querySelectorAll('main>section').forEach(el=>el.hidden=id!==el.id)
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.tab===id))
 window.scrollTo(0,0)
}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>tabs(b.dataset.tab))
export const select=(key,values,selected)=>`<select id="${key}">${values.map((v,i)=>`<option value="${i}" ${i===selected?'selected':''}>${v}</option>`).join('')}</select>`
export const switcher=(key,values,selected)=>`<div class="switch">${values.map((v,i)=>`<button class="${selected===i?'on':''}" data-key="${key}" data-val="${i}" aria-pressed="${selected===i}">${v}</button>`).join('')}</div>`
export function range(key,label,v,min,max,unit){
 return `<label class="row" for="${key}">${label}<output id="${key}Out">${v} ${unit}</output></label><input id="${key}" type="range" min="${min}" max="${max}" value="${v}" data-unit="${unit}" style="--pct:${100*(v-min)/(max-min)}%">`
}
document.addEventListener('input',e=>{
 const t=e.target
 if(t.type==='range'){
  t.style.setProperty('--pct',100*(t.value-t.min)/(t.max-t.min)+'%')
  $('#'+t.id+'Out').textContent=t.value+' '+t.dataset.unit
 }
},true)
