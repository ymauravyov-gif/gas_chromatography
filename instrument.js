const repeat=(n,make)=>Array.from({length:n},(_,i)=>make(i)).join('')
const gradient=(id,colors,vertical=false)=>`<linearGradient id="${id}" ${vertical?'x2="0" y2="1"':''}>
${colors.split(' ').map((color,i,arr)=>`<stop offset="${i/(arr.length-1)}" stop-color="#${color}"/>`).join('')}</linearGradient>`
const definitions=`
<defs>
${gradient('steel','8e9ab3 e7edfa ffffff cdd6e4 aeb9cc 77839f b2bac9')}
${gradient('metal','7686a2 cad3e5 f5f8ff 9eabc4 64728e',true)}
${gradient('tank','4a519d 8586e0 b5b5ff 9590f7 7168d9 4a45ad 6254bc')}
${gradient('face','ffffff f2f4fb d9e0ed',true)}
${gradient('case','c7d0e3 f6f9ff e6eaf5 c7d2e7')}
${gradient('glass','b8d7f0 ffffff f3fbff b6ceee 91aed1')}
${gradient('dark','232c45 4c5c7e 8995ac 45516b 25304d')}
${gradient('oven','a8b4cf d3dcee f6f7ff e3e6f4',true)}
${gradient('cu','92452d d48145 ffc17a aa522e f4a161 9b4524',true)}
${gradient('fire','ffb546 ff7852 8669ff 3166e2',true)}
<filter id="soft" x="-80%" y="-100%" width="260%" height="300%"><feGaussianBlur stdDeviation="3"/></filter>
<g id="gauge"><circle r="17" fill="url(#steel)"/><circle r="14" fill="#fafcff"/>${repeat(11,i=>`<path d="M0 -10v-2" transform="rotate(${-120+i*24})"/>`)}<path d="M-1 1L6 -7" stroke-width="2"/><circle r="2" fill="#42506c"/></g>
<g id="nut"><rect x="-7" y="-10" width="14" height="20" rx="2" fill="url(#metal)"/><path d="M-7 -5H7M-7 5H7" stroke-width=".8"/></g>
</defs>`
const shadow=(x,w)=>`<ellipse cx="${x}" cy="212" rx="${w}" ry="5" filter="url(#soft)" fill="#394978" opacity=".23" stroke="none"/>`
const cylinder=`
${shadow(90,51)}
<path d="M83 69V38H124V80" stroke-width="10" stroke="#525d76" fill="none"/>
<path d="M83 69V38H124V80" stroke-width="6" stroke="#c3ccde" fill="none"/>
<rect x="64" y="52" width="33" height="17" rx="3" fill="url(#steel)"/>
<rect x="61" y="49" width="39" height="9" rx="2" fill="url(#dark)"/>
<path d="M45 95Q45 74 69 69V63H92V69Q116 74 116 95V201Q116 211 81 211Q45 211 45 201Z" fill="url(#tank)"/>
<path d="M45 93Q80 99 116 93M45 197Q80 204 116 197" fill="none" stroke="#454394"/>
<path d="M57 89Q59 80 71 76" stroke="white" opacity=".55" fill="none" stroke-width="4" stroke-linecap="round"/>
<rect x="57" y="119" width="47" height="44" rx="5" fill="#fff" stroke="#5859a1"/>
<text x="80" y="148" font-weight="bold" font-size="21">He</text>
<use href="#gauge" x="83" y="34"/><use href="#gauge" x="122" y="34"/>
<use href="#nut" x="128" y="79"/>
`
const injector=`
${shadow(265,53)}
<rect x="238" y="196" width="54" height="14" rx="3" fill="url(#dark)"/>
<rect x="227" y="95" width="76" height="105" rx="6" fill="url(#steel)"/>
<rect x="221" y="99" width="88" height="14" rx="2" fill="url(#steel)"/>
<rect x="221" y="185" width="88" height="14" rx="2" fill="url(#steel)"/>
<rect x="237" y="113" width="56" height="72" fill="#667492"/>
<path d="M240 114H290V184H240Z" fill="#fad7b5" stroke="none"/>
${repeat(6,i=>`<path d="M241 ${120+i*11}h48" stroke="#d87437" stroke-width="5"/><path d="M241 ${119+i*11}h48" stroke="#ffba72" stroke-width="2"/>`)}
<rect x="252" y="102" width="26" height="89" rx="3" fill="url(#glass)"/>
<path d="M260 103V171L265 186 270 171V103" fill="#edeaff" stroke="#8879bf"/>
<rect x="243" y="84" width="44" height="16" rx="2" fill="url(#dark)"/>
<rect x="248" y="80" width="34" height="6" rx="2" fill="#ab696c"/>
<g id="gasInlet"><path d="M265 80V22H227V59H246" stroke="#6863bf" stroke-width="4" fill="none"/><circle cx="265" cy="50" r="25" fill="url(#steel)"/>
${repeat(6,i=>`<circle cx="265" cy="33" r="3" fill="#435581" transform="rotate(${i*60} 265 50)"/>`)}
<path d="M265 33l-15 9M280 42v16M265 67l-15-9" stroke="#6646e6" stroke-width="3"/></g>
<g id="vialInlet"><path d="M265 82V14H229V46" stroke="#52617e" stroke-width="3" fill="none"/>
<rect x="208" y="33" width="42" height="46" rx="8" fill="url(#glass)"/><rect x="211" y="57" width="36" height="19" rx="5" fill="#9576f1" stroke="none"/>
<rect x="210" y="26" width="38" height="10" rx="2" fill="url(#dark)"/><path d="M229 33v14"/></g>
<g id="needle"><path d="M265 66V131" stroke-width="2"/>
<rect x="259" y="58" width="12" height="13" fill="url(#steel)"/>
<rect x="255" y="19" width="20" height="42" rx="3" fill="url(#glass)"/>
<rect x="259" y="33" width="12" height="25" fill="#9b87f2" stroke="none"/>
${repeat(7,i=>`<path d="M255 ${25+i*5}h${i%2?5:9}" stroke-width="1"/>`)}
<path d="M265 4V30" stroke-width="5"/><rect x="248" y="16" width="34" height="5" rx="1" fill="url(#metal)"/>
<rect x="252" y="1" width="26" height="5" rx="1" fill="#64718a"/></g>
<use href="#nut" x="220" y="123"/><use href="#nut" x="311" y="173"/>
`
const oven=`
${shadow(509,148)}
<rect x="390" y="197" width="35" height="14" rx="3" fill="url(#dark)"/><rect x="593" y="197" width="35" height="14" rx="3" fill="url(#dark)"/>
<rect x="370" y="35" width="278" height="169" rx="12" fill="url(#case)"/>
<rect x="374" y="38" width="270" height="161" rx="9" fill="url(#face)" stroke="#fff"/>
<rect x="385" y="50" width="206" height="137" rx="9" fill="url(#dark)"/>
<rect x="390" y="55" width="196" height="127" rx="6" fill="url(#oven)"/>
<path d="M392 56L405 69H572L584 56M405 69V168L392 180M572 69V168L584 180M405 168H572" fill="none" stroke="#9baac0"/>
<path d="M390 173H418Q429 173 429 149M541 102Q541 72 561 72H586" stroke="#a2512f" stroke-width="4" fill="none"/>
<g transform="translate(487 118) rotate(-17)">
${repeat(10,i=>`<ellipse cx="${i*2-9}" cy="${i*1.6-7}" rx="59" ry="48" stroke="#793b29" stroke-width="4" fill="none"/><ellipse cx="${i*2-9}" cy="${i*1.6-7}" rx="59" ry="48" stroke="url(#cu)" stroke-width="2.7" fill="none"/>`)}
${[0,120,240].map(a=>`<rect transform="rotate(${a})" x="-6" y="-62" width="12" height="27" rx="2" fill="url(#steel)"/>`).join('')}</g>
<rect x="598" y="52" width="40" height="24" rx="3" fill="#27304a"/>
<text id="ovenT" x="618" y="68" style="fill:#b5edee;font: bold 13px monospace">100°</text>
<circle cx="618" cy="96" r="13" fill="url(#steel)"/><path d="M618 95l5 -9" stroke-width="2.8"/>
${repeat(8,i=>`<rect x="604" y="${125+i*7}" width="28" height="2.6" rx="1" fill="#7988a4" stroke="none"/>`)}
<use href="#nut" x="366" y="173"/><use href="#nut" x="652" y="105"/>
`
const detector=`
${shadow(780,62)}
<rect x="739" y="188" width="82" height="22" rx="4" fill="url(#dark)"/>
<rect x="729" y="167" width="102" height="30" rx="4" fill="url(#steel)"/>
<rect x="742" y="73" width="76" height="94" fill="url(#glass)"/>
<rect x="751" y="80" width="58" height="87" fill="#eff3ff"/>
<rect x="736" y="57" width="88" height="24" rx="4" fill="url(#steel)"/>
<rect x="752" y="44" width="56" height="13" rx="2" fill="url(#dark)"/>
<rect x="763" y="30" width="34" height="14" fill="url(#steel)"/>
<ellipse cx="780" cy="30" rx="17" ry="3" fill="#394967"/>
<path d="M761 81v49M799 81v49" stroke-width="7" stroke="#6b7896"/>
<path d="M771 167V151L777 143H783L789 151V167Z" fill="url(#steel)"/>
<g id="fire"><path d="M780 145C750 133 787 110 778 94C798 118 804 135 780 145" fill="url(#fire)" stroke="none"/><path d="M780 144Q768 132 783 117Q790 137 780 144" fill="#fffada" stroke="none"/></g>
<use href="#nut" x="738" y="105"/>
<path d="M819 106H840V141H850" fill="none" stroke-width="3"/><rect x="841" y="137" width="22" height="13" fill="url(#metal)"/>
`
export function instrument(){
 const pipe='M126 79H159Q175 79 175 95V108Q175 123 190 123H220M309 173H367M649 105H739'
 return `<svg viewBox="0 -6 872 234" class="machine" text-anchor="middle">${definitions}
 <g fill="none" stroke-linejoin="round"><path d="${pipe}" stroke="#51617c" stroke-width="9"/><path d="${pipe}" stroke="#ccd4ee" stroke-width="6"/>
 <path d="${pipe}" stroke="#7353ea" stroke-width="3" stroke-dasharray="6 6" class="flow"/></g>
 <path d="M192 115l13 8-13 8M333 165l13 8-13 8M690 97l13 8-13 8" fill="#684be4"/>
 <g stroke="#3b4863" stroke-width="1.7" stroke-linejoin="round" fill="#26314e" font-family="Arial">
 ${[cylinder,injector,oven,detector].map((s,i)=>`<g class="part" data-node="${i}">${s}</g>`).join('')}</g></svg>
 <div class="parts">${['Газ-носитель','Дозатор','Колонка','Детектор'].map((name,i)=>`<button data-node="${i}">${name}<i data-i="zoom"></i></button>`).join('')}</div>
 <div id="zones"></div>`
}
