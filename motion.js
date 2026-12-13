export const violet='#6947e6',orange='#d66725',teal='#008b85',red='#b44934'
export const line=(d,c='#475975',w=2)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`
export const box=(x,y,w,h,fill='#dce6f6',r=5,stroke='#7186a8')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`
export const label=(x,y,t,c='#273550',align='middle')=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="${align}">${t}</text>`
export const dot=(x,y,c,r=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
export const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
export const flow=(path,c=violet,n=6,dur=2.3,r=3.6)=>many(n,i=>`<circle r="${r}" fill="${c}"><animateMotion path="${path}" dur="${dur}s" begin="-${i*dur/n}s" repeatCount="indefinite"/></circle>`)
export const move=(shape,dx,dy)=>`<g>${shape}<animateTransform attributeName="transform" type="translate" from="${dx} ${dy}" to="0 0" dur=".85s" fill="freeze"/></g>`
export const frame=body=>`<svg viewBox="0 0 420 240" class="diagram lab">${body}</svg>`
export function pause(btn){
 const svg=btn.closest('.body').querySelector('.lab')
 if(svg.animationsPaused()){svg.classList.remove('freeze');svg.unpauseAnimations();btn.textContent='Пауза'}
 else{svg.classList.add('freeze');svg.pauseAnimations();btn.textContent='Продолжить'}
}
