// SVG coordinates are local to each scene. The extra bleed lets layers move without exposing an edge.
const layer=(x,y,art)=>`<g data-parallax="${x} ${y}">${art}</g>`;
const ink='#222326',lime='#c1ff39';
const path=(fill,d)=>`<path fill="${fill}" d="${d}"/>`;
const sky=`<circle cx="585" cy="87" r="65" fill="${lime}"/>
<path fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" d="M315 56h104m-52-12h24M625 76h93m-23-12h61M131 104h121"/>`;
const flock=`<path transform="translate(-28 -21)" d="M450 53q8-3 14 5 3-10 13-10m-54 25q7-2 12 4 3-8 10-8m25 7q5-1 8 3 2-6 7-6" fill="none" stroke="${ink}" stroke-width="3.2" stroke-linecap="round"/>`;
const peaks=path('#c7cbd0','M-80 80 125 145 263 67 327 105 360 97 458 141 532 102 590 129 716 73 812 116 930 53 1090 127V230H-80Z');
const fir=(x,y,k)=>`<path transform="translate(${x} ${y}) scale(${k})" fill="${ink}" d="M0 0 -9 18h4l-9 15h6l-10 15h15v8h6v-8h15L8 33h6L5 18h4Z"/>`;
function summit(){
  const pillars=path('#80858d','M-60 50 122 83 186 137 229 115 241 49 253 48 259 37 284 37 293 50 300 131 325 142 338 91 357 88 366 94 372 144 416 155 481 174 579 159 619 139 647 137 658 89 676 86 684 74 698 76 703 111 725 96 734 51 761 49 774 58 788 118 825 143 897 70 1080 106V230H-60Z')+
    path('#696e76','M259 37 284 37 293 50 300 131 279 152 276 56ZM338 91 357 88 366 94 372 144 357 145 352 102ZM734 51 761 49 774 58 788 118 761 148 756 72Z');
  const wire=`<path d="M-60 175 1060 -49" fill="none" stroke="${ink}" stroke-width="2.6"/>`;
  const car=`<g transform="translate(522 58.6)" stroke="${ink}" stroke-width="4" stroke-linejoin="round">
  <path d="M-11 2.2 11-2.2 M0 0v15l-9 10" fill="none"/>
  <path d="M-19 22h38l6 12v20q-1 8-10 8h-30q-9 0-10-8V34Z" fill="${lime}"/>
  <path fill="${ink}" stroke="none" d="M-17 29h15v16h-19V35Zm34 0H2v16h19V35Z"/></g>`;
  const ledge=path('#484c53','M-70 131 146 138 207 69 224 66 230 86 234 156 319 183 416 180 528 191 700 158 793 128 816 134 868 39 882 34 918 81 1080 71V240H-70Z');
  return layer(-9,10,pillars)+wire+layer(100,-20,car)+layer(-18,6,ledge)+layer(29,3,
    path(ink,'M-80 109 64 94 140 142 182 138 324 178 385 174 467 194 586 205 711 180 775 153 867 165 994 95 1080 83V246H-80Z')+
    fir(105,73,1.1)+fir(122,102,.72)+fir(291,131,.78)+fir(312,149,.55)+fir(375,146,.56)+fir(711,150,.6)+fir(786,106,1)+fir(807,127,.7)+fir(905,75,1.25));
}
function railway(){
  const town=Array.from({length:14},(_,i)=>{
    const x=110+i*61,y=[98,115,83,96,127,121,115,130,112,90,66,98,103,116][i];
    return `<g transform="translate(${x} ${y})"><path fill="#858a92" d="M0 0h62v82H0Z"/><path fill="#52565e" d="M-7 3Q0 4 21-14h20Q63 4 69 3l-5 6H-2Z"/><path stroke="#f6f7f8" stroke-width="7" d="M15 15v11m14-11v11m14-11v11"/></g>`;
  }).join('');
  const train=`<g transform="translate(346 108)"><path d="M0 0h237q49 0 88 29 6 5-9 5H0Q-15 32-11 9Z" fill="#fff" stroke="${ink}" stroke-width="3"/><path d="M15 11H239M258 10h30l15 9h-38Z" stroke="${ink}" stroke-width="8" stroke-dasharray="15 5"/><path stroke="${lime}" stroke-width="6" d="M-8 27H309"/><path d="M76 1v33m88-33v33" stroke="${ink}" stroke-width="3"/></g>`;
  return layer(-18,8,town)+layer(114,0,train)+path('#40434a','M-50 144H1050v16H-50ZM100 156h18v46h-18Zm160 0h18v50h-18Zm160 0h18v50h-18Zm160 0h18v50h-18Zm160 0h18v50h-18Zm160 0h18v50h-18Z')+
   layer(-34,3,path(ink,'M-70 56 105 97 254 177 410 196 522 205 718 186 926 87 1060 71V220H-70Z')+fir(171,83,1.1)+fir(191,108,.8)+fir(304,145,.8)+fir(806,100,.95)+fir(831,109,.6));
}
function coast(){
  const sail=`<g transform="translate(520 82)"><path fill="${ink}" d="M0 0v56h-39Z"/><path fill="white" d="M5 11V56h28Z"/><path fill="${lime}" stroke="${ink}" stroke-width="3" d="M-47 62h93l-16 12h-60Z"/></g>`;
  const palm=`<path fill="${ink}" d="M285 198q32-62 20-126q-35 7-49 45 0-43 30-55-41 2-66 19 16-36 62-31-31-29-52-26 48-12 73 22 5-34 49-44-22 13-29 39 35-23 69 3-40-9-67 16 37 5 36 44-15-31-43-31 17 74-8 130Z"/>`;
  return path('#9ca4ae','M-60 130h1120v105H-60Z')+layer(-24,5,`<path d="M253 151h107m199-15h65m-238 29h106m35 12h104m96-26h196m-228 15h43" stroke="white" stroke-width="3" stroke-linecap="round"/>`)+layer(94,0,sail)+layer(22,4,palm+path(ink,'M-50 87Q170 127 255 160T600 210Q778 155 1060 133V240H-50Z'));
}
// Only one panorama per article. No external assets, focus targets or readable text.
export function sceneFor(name){
  const coastPage=/sanya|hainan|haikou/.test(name);
  const railPage=/furong|fenghuang|train|transfer|changsha|airport|planner|trips|transport/.test(name);
  const motif=coastPage?'coast':railPage?'rail':'summit';
  return `<div class="lai-horizon" aria-hidden="true"><svg data-lai-scene="${motif}" focusable="false" viewBox="0 0 1000 200" preserveAspectRatio="xMidYMax slice">
${layer(8,14,sky)}${layer(30,-5,flock)}${layer(-5,12,peaks)}${coastPage?coast():railPage?railway():summit()}
</svg></div>`;
}
