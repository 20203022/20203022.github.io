import { writeFileSync } from 'node:fs'
const ink='#132f40', white='#fffdf0', red='#f35235'
const line=(d,stroke=ink,width=4,fill='none')=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>'
const circle=(x,y,r,fill,stroke='none',sw=0)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>'
const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const motion=(kind,values,dur=1.6)=>`<animateTransform attributeName="transform" type="${kind}" values="${values}" dur="${dur}s" repeatCount="indefinite"/>`
const pathMotion=(values,dur=1.6)=>`<animate attributeName="d" values="${values}" dur="${dur}s" repeatCount="indefinite"/>`
const cycle=(x,y,dur=1.6)=>motion('rotate',`0 ${x} ${y};360 ${x} ${y}`,dur)
const round=x=>+x.toFixed(2)
const frames=fn=>Array.from({length:49},(_,i)=>fn(i*Math.PI/24)).join(';')
const slide=(dx,t)=>motion('translate','0 0;'+(-dx)+' 0',t)
const feather=(d)=>line(d,ink,4,white)
function wheel(cx){
 return `<g transform="translate(${cx} 458)">
   ${circle(0,0,119,'none',ink,14)}${circle(0,0,111,'none','#fff4da',5)}${circle(0,0,106,'none',ink,3)}
   <g>${cycle(0,0,.8)}
    ${rep(20,i=>`<path transform="rotate(${i*18})" d="M0 -105L-5 0 M0 -105L9 0" stroke="#203e50" stroke-width="1.25" opacity=".61"/>`)}
    ${line('M-54 -99 A111 111 0 0 1 -5 -113','#f7b94c',4)}${line('M-80 70 A106 106 0 0 0 -32 101','#5c9ba2',3)}
    ${circle(0,-92,5,'#f8bc45',ink,1.5)}
   </g>${circle(0,0,13,ink)}${circle(0,0,7,'#d2dedd')}
 </g>`
}
// Solve two links of a fixed length from hip to ankle for each pedal angle.
function foot(t,side){
 const a=t+side*Math.PI,px=538+40*Math.cos(a),py=458+40*Math.sin(a)
 const x=px-21,y=py-24,hx=468+side*8,hy=267+3*Math.sin(2*t)
 const dx=x-hx,dy=y-hy,d=Math.hypot(dx,dy),l=128
 const s=Math.sqrt(l*l-d*d*.25)/d
 const kx=(hx+x)/2+dy*s,ky=(hy+y)/2-dx*s
 return {leg:`M${hx} ${round(hy)} L${round(kx)} ${round(ky)} L${round(x)} ${round(y)}`,point:round(px)+' '+round(py)}
}
function leg(side){
 const orange=side?'#ce672d':'#ffa735',pose=foot(0,side)
 const stroke=(color,width)=>`<path d="${pose.leg}" stroke="${color}" stroke-width="${width}" fill="none">${pathMotion(frames(t=>foot(t,side).leg))}</path>`
 return `<g>${stroke(ink,18)}${stroke(orange,10)}
 <g>${motion('translate',frames(t=>foot(t,side).point))}
 ${line('M-27 3H29',ink,12)}${line('M-21 3H23','#7d99a0',3)}
 ${line('M-27 -24Q-13 -31 -11 -20L19 -19Q33 -17 44 -5Q25 -8 20 -3Q10 -7 2 -3L-25 -5Q-34 -8 -27 -24Z',ink,4,orange)}
 ${line('M-10 -16Q13 -14 20 -8 M-12 -11L6 -7','#b95324',2)}
 </g></g>`
}
const bar=(d,col=red,thick=12)=>line(d,ink,thick+6)+line(d,col,thick)
const waves=(y,n,c)=>`<g stroke="${c}" fill="none" stroke-width="3" stroke-linecap="round">${slide(1100,n)}${rep(2,j=>`<g transform="translate(${j*1100} 0)">${rep(50,i=>`<path opacity="${.35+(i%5)*.11}" d="M${(i*281)%1100} ${y+(i*31)%106}h${8+i%7*5}"/>`)}</g>`)}</g>`
const cloud=(x,y,k)=>`<path transform="translate(${x} ${y}) scale(${k})" d="M0 0Q7 -21 42 -18C40 -63 115 -76 127 -27Q166 -37 179 -10Q213 -9 224 0Z" fill="#fffced"/>`
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 650" role="img" aria-labelledby="title" stroke-linecap="round" stroke-linejoin="round">
<title id="title">Pelican cycling along the coast · Yang Feng</title>
<defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#71cfdb"/><stop offset="1" stop-color="#fff0ca"/></linearGradient>
 <linearGradient id="sea" x2="0" y2="1"><stop stop-color="#37959e"/><stop offset="1" stop-color="#74d6cb"/></linearGradient>
 <linearGradient id="bill" x2=".2" y2="1"><stop stop-color="#ffce56"/><stop offset="1" stop-color="#ff8051"/></linearGradient>
 <pattern id="grain" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".8" fill="#002e39" opacity=".12"/></pattern>
</defs>
<rect width="1100" height="380" fill="url(#sky)"/>
${circle(892,160,97,'#ffe18a')}
<g opacity=".8">${cloud(18,158,1.2)}${cloud(285,106,.55)}${cloud(840,214,1.2)}${cloud(1015,98,.83)}</g>
<path d="M0 266 Q78 241 191 310 L275 286 Q347 269 448 312 L670 338 Q768 302 830 315 L981 251L1100 246V380H0Z" fill="#88bbb4"/>
<path d="M0 316 Q120 292 215 349 L418 337 L795 358 L930 335L1100 278V380H0Z" fill="#579b9d"/>
<g>${slide(1310,26)}
${rep(2,j=>`<g transform="translate(${j*1310+107} 0)"><path fill="#326678" d="M-134 367l46-21 46-5 15-20 65 9 25 20 66 17z"/>
<path fill="#fffbdd" d="M-21 329l8-93h23l11 93z"/><path fill="#db5237" d="M-16 266h30l3 22h-35zM-19 309h38l2 20h-42z"/>
<path d="M-16 235h28v-18h-28z" fill="#264657"/><path d="M-21 217l19-16 20 16z" fill="#ed6041"/>
${line('M-21 236H18M-3 202v-9','#264657',4)}${line('M-5 226H2','#ffe396',11)}
</g>`)}
</g>
<g opacity=".8">
${slide(1270,35)}
${rep(2,j=>`<g transform="translate(${j*1270} 0)">${rep(7,i=>`<g transform="translate(${70+i*178} ${53+i*43%104}) scale(${.45+.14*(i%4)})">
<path d="M-25 1Q-10 -9 0 4Q13 -9 25 1" fill="none" stroke="#285c71" stroke-width="3.4" stroke-linecap="round">
<animate attributeName="d" values="M-25 1Q-10 -9 0 4Q13 -9 25 1;M-25 -10Q-10 -6 0 4Q12 -6 25 -10;M-25 1Q-10 -9 0 4Q13 -9 25 1" dur="${1.94+i*.19}s" repeatCount="indefinite"/></path></g>`)}</g>`)}
</g>
<rect y="365" width="1100" height="118" fill="url(#sea)"/>
<path fill="#fff5bb" opacity=".6" d="M854 367h79l26 8-69 3 40 4-15 4 58 7-102 3-38-9 48-4-63-4 51-5z"/>
${waves(373,9,'#fffae4')}
<g>${slide(1300,17)}${rep(2,j=>`<g transform="translate(${j*1300+942} 409)"><path d="M-31 -4h65l-11 9h-44Z" fill="#1b6374"/><path fill="#fffaeb" d="M-28-9L-1-61v52Z"/><path fill="#ec6447" d="M4-9v-37l23 37Z"/></g>`)}
</g>
<path d="M0 478Q94 435 175 472Q310 447 422 483Q640 427 795 475Q957 459 1100 447V525H0Z" fill="#618c59"/>
<path d="M0 497Q94 460 176 499T354 492T514 493T747 502T906 482T1100 486V525H0Z" fill="#b5c765"/>
<g>${slide(1160,6.4)}${rep(2,j=>`<g transform="translate(${j*1160} 0)">${rep(43,i=>`<g transform="translate(${i*27} ${499+(i*13)%6})">
<path fill="${i%3?'#568558':'#497f53'}" d="M0 3q-4 -9 -12 -11q10 -1 13 7q1 -14 10 -18q-2 12 -6 22Z"/>
${i%3?'':line('M2 2L1 -13','#417a50',2)+circle(1,-14,5,'#fff3cb')+circle(1,-14,2,'#f47d3c')}</g>`)}</g>`)}</g>
<rect y="505" width="1100" height="145" fill="#dfac72"/><rect y="511" width="1100" height="139" fill="#f4d79e"/>
<g>${slide(374,374*.8/(2*Math.PI*126))}${rep(5,i=>line('M'+(i*374-103)+' 621h186','#fff7d5',9))}</g>
<g>${slide(935,2)}${rep(3,j=>`<g transform="translate(${j*935} 0)">${rep(18,i=>line('M'+(i*201%935)+' '+(527+i*17%80)+'h'+(12+i%5*14),'#e3b982',3))}</g>`)}</g>
<rect width="1100" height="650" fill="url(#grain)"/>
<ellipse cx="543" cy="584" rx="340" ry="14" fill="#a36948" opacity=".34"/>
${line('M201 220h60 M219 244h37 M163 260h66 M258 318h65',white,4)}
${wheel(335)}${wheel(754)}
${leg(1)}
${line('M335 441L538 418A40 40 0 0 1 538 498L335 475A17 17 0 0 1 335 441Z',ink,5,'#36627655')}
<path d="M335 441L538 418A40 40 0 0 1 538 498L335 475A17 17 0 0 1 335 441Z" stroke="#d9d2b5" fill="none" stroke-width="2.6" stroke-dasharray="2 6"><animate attributeName="stroke-dashoffset" from="0" to="-248" dur="1.6s" repeatCount="indefinite"/></path>
${bar('M335 458L457 313L538 458H335M457 313L677 313L538 458')}
${bar('M754 458Q726 438 716 400L650 244', '#eb5432',13)}
${bar('M452 305L440 275','#c1d1cc',9)}
${line('M398 292Q392 277 411 275L494 282Q504 293 492 298L445 304Q415 308 398 292Z',ink,6,'#874329')}
${line('M465 310L655 310 M535 448L475 340','#ffb24e',3)}
${line('M480 325L523 325M638 323L661 323',white,3)}
${line('M712 392L675 278',white,3)}
${circle(335,458,10,'#d79141',ink,5)}${circle(754,458,9,'#d2e3db',ink,5)}
${bar('M650 244L680 225H719Q745 225 745 246T722 269H695','#b2cad0',9)}
${line('M714 225Q745 225 745 246T722 269H704',ink,15)}
${line('M651 247C774 251 659 352 714 381',ink,3)}
<g>${cycle(538,458)}${circle(538,458,39,ink)}${circle(538,458,31,'#abc5c4')}
${rep(5,i=>`<g transform="rotate(${72*i} 538 458)">${circle(538,438,9,ink)}</g>`)}
${bar('M498 458H578','#d3e3db',8)}${circle(538,458,8,'#fdcf50',ink,4)}</g>
${leg(0)}
<!-- Feathers, neck and scarf -->
<g>${motion('translate','0 0;0 3;0 0;0 -3;0 0',.8)}
${line('M496 209Q534 184 561 201Q613 231 689 210Q704 215 685 226Q571 267 509 230Z',ink,5,'#afc3c8')}
${line('M524 171Q458 124 343 151L239 148Q253 183 296 197L249 195Q268 224 324 238Q330 276 407 281Q477 317 545 279Q589 254 575 203Q559 146 617 129L598 80Q514 74 524 171Z',ink,6,white)}
<path d="M305 193Q344 255 424 259Q501 290 548 257Q573 249 572 219Q589 288 477 292Q434 291 407 278Q343 272 323 235Q271 222 256 199Z" fill="#a6c4c7"/>
${line('M335 214Q414 179 495 203L527 221Q450 261 340 243L273 201Q296 198 326 204Z',ink,5,'#203d4c')}
${line('M294 160L236 124Q243 163 305 188L254 165Q267 205 333 217Q398 244 480 224L514 193Q478 144 411 150Z',ink,5,white)}
${line('M273 172Q344 206 409 190M335 183Q377 198 422 177M361 216Q396 223 432 208','#81a9b3',4)}
${line('M523 157Q564 110 513 90Q510 63 535 56Q583 5 631 64Q649 100 620 125L581 141',ink,6,white)}
${line('M540 56L491 50Q498 72 524 76L486 78Q498 98 530 99',ink,5,white)}
<path d="M546 131Q548 108 576 104L603 120Q569 149 561 179L528 171Z" fill="#b8d1cf"/>
${line('M523 138Q551 147 577 148L573 167Q542 175 519 156Z',ink,5,red)}
${line('M526 145Q482 126 453 135Q397 155 356 118Q411 135 453 108Q481 95 527 136Z',ink,4,red).replace('/>', '>'+pathMotion('M526 145Q482 126 453 135Q397 155 356 118Q411 135 453 108Q481 95 527 136Z;M526 145Q482 109 453 116Q397 122 356 99Q411 145 453 102Q481 95 527 136Z;M526 145Q482 126 453 135Q397 155 356 118Q411 135 453 108Q481 95 527 136Z',.8)+'</path>')}
${line('M522 146Q485 151 460 171L460 147Q481 126 522 141Z',ink,4,'#cc402b')}
${circle(521,145,13,red,ink,4)}
<!-- Oversized pelican pouch and upper mandible -->
${line('M588 97Q657 85 708 98L816 127L865 134Q830 156 751 172C667 188 624 174 588 97Z',ink,6,'url(#bill)')}
${line('M606 123Q649 165 713 162Q773 158 819 142Q665 210 606 123Z','#f67c41',1,'#f67943')}
${line('M589 92Q615 73 674 85Q782 99 859 118Q885 127 864 150L853 132Q706 129 589 106Z',ink,5,'#ffc63a')}
${line('M622 90Q677 86 824 116','#fff18c',5)}
${line('M648 98l15 2','#9b4a28',4)}
${circle(580,84,19,'#fcd275',ink,4)}${circle(585,83,11,ink)}${circle(589,79,3.5,'white')}
${line('M562 60Q575 56 590 64',ink,4)}
${line('M456 177Q495 158 536 192Q581 220 630 211L674 205Q706 206 703 223L690 226Q685 242 667 234Q652 247 635 234C545 268 470 243 440 209',ink,6,white)}
${line('M453 218Q512 270 635 230Q653 241 667 231Q687 239 689 223Q605 235 560 230Q501 232 453 218Z','#acc7c8',1,'#acc7c8')}
${line('M662 217L667 231M682 215L689 225M487 193Q510 194 522 206','#587c89',3)}
</g>
</svg>`
writeFileSync(new URL('../frontend/public/showcase/pelican.svg',import.meta.url),svg)
