/* Social Content Studio — original code-drawn print atelier.
   Export: node generate.mjs [output-directory]
   All geometry, textures and paper marks are generated locally, no external assets.
   Deterministic. Artwork coordinates: 900 × 600. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = process.argv[2] ? path.resolve(process.argv[2]) : here;
fs.mkdirSync(out, { recursive: true });
const W = 900, H = 600, ink = '#e9e5d8', shade = '#101011';
const n = v => Number(v.toFixed(1));
const pts = p => p.map(([x,y])=>n(x)+','+n(y)).join(' ');
const attr = o => Object.entries(o).map(([k,v])=>' '+k+'="'+v+'"').join('');
const el = (tag,o) => '<'+tag+attr(o)+'/>';
const pathEl = (d,more={}) => el('path',{d,...more});
const line = (a,b,w=1,op=1) => el('line',{x1:n(a[0]),y1:n(a[1]),x2:n(b[0]),y2:n(b[1]),stroke:ink,'stroke-width':w,opacity:op});
const outline = (d,w=1.2,op=1) => pathEl(d,{fill:'none',stroke:ink,'stroke-width':w,opacity:op,'stroke-linejoin':'round'});
const pg = (p,more={}) => el('polygon',{points:pts(p),...more});
const rect = (x,y,width,height,more={}) => el('rect',{x:n(x),y:n(y),width:n(width),height:n(height),...more});
const ellipse = (cx,cy,rx,ry,more={}) => el('ellipse',{cx,cy,rx,ry,...more});
const group=(s,o={})=>'<g'+attr(o)+'>'+s+'</g>';
const pFill=id=>'url(#'+id+')';
const surface=(d,p='d4',w=1.4,op=1)=>pathEl(d,{fill:shade})+pathEl(d,{fill:pFill(p)})+outline(d,w,op);
const polySurface=(p,pat='d4',w=1.2,op=1)=>pg(p,{fill:shade})+pg(p,{fill:pFill(pat)})+pg(p,{fill:'none',stroke:ink,'stroke-width':w,opacity:op,'stroke-linejoin':'round'});
const panel=(x,y,w,h,pat='d4',edge=1.05)=>rect(x,y,w,h,{fill:shade})+rect(x,y,w,h,{fill:pFill(pat),stroke:ink,'stroke-width':edge});
const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
let defs='';
for(const [id, threshold, size] of [['d1',1,.9],['d2',3,.95],['d4',6,1],['d6',9,1],['d8',12,1],['d9',15,1]]){
  let marks='';
  bayer.forEach((v,i)=>{if(v<threshold) marks+=rect(i%4,Math.floor(i/4),size,size,{fill:ink});});
  defs+='<pattern id="'+id+'" patternUnits="userSpaceOnUse" width="4" height="4" shape-rendering="crispEdges">'+marks+'</pattern>';
}
defs+='<pattern id="h1" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M-1 1L1-1M0 5L5 0M4 6L6 4" stroke="'+ink+'" stroke-width=".7"/></pattern>';
defs+='<pattern id="h2" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 5L5 0M0 0L5 5" stroke="'+ink+'" stroke-width=".55"/></pattern>';
defs+='<pattern id="wood" width="32" height="9" patternUnits="userSpaceOnUse"><path d="M0 2Q6 0 14 2T32 2M0 6Q10 8 17 6T32 6" fill="none" stroke="'+ink+'" stroke-width=".45" opacity=".7"/></pattern>';
const svg=(body,background=false)=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'"><defs>'+defs+'</defs>'+(background?rect(0,0,W,H,{fill:shade}):'')+group(body,{'stroke-linecap':'round','stroke-linejoin':'round'})+'</svg>\n';

let back='', mid='', front='';

// Gallery of converging walls: staggered mortar and a distant arched window.
back+=pg([[366,160],[477,116],[477,402],[352,445]],{fill:pFill('d1'),opacity:.62});
back+=pg([[477,116],[899,81],[899,419],[477,402]],{fill:pFill('d1'),opacity:.5});
back+=pg([[367,161],[477,116],[477,150],[364,194]],{fill:pFill('d4'),opacity:.45});
back+=pg([[351,421],[477,380],[477,402],[352,445]],{fill:pFill('d2'),opacity:.6});
back+=group(outline('M344 448 L477 402 V116 L367 160 M477 402 L883 418 M477 116 L869 80',1.15,.72)+outline('M348 455L478 415L886 430',1.5,.68),{opacity:.7});
for(let y=140;y<406;y+=24){
  back+=line([383,y+40],[477,y],.6,.24);
  for(let x=394+(Math.floor(y/24)%2)*15;x<477;x+=31){
    const q=(477-x)*.43;
    back+=line([x,y+q],[x,y+q+24],.55,.2);
  }
}
for(let y=103;y<412;y+=23){
  back+=line([477,y],[895,y-9],.65,.27);
  for(let x=492+(Math.floor(y/23)%2)*18;x<894;x+=38) back+=line([x,y-4],[x,y+18],.6,.23);
}
back+=pathEl('M484 404V219Q484 115 602 115Q721 115 721 219V408Z',{fill:shade});
back+=pathEl('M490 403V219Q490 122 602 122Q715 122 715 219V405Z M514 403V220Q514 146 602 146Q691 146 691 220V405Z',{'fill-rule':'evenodd',fill:pFill('d4')});
back+=outline('M490 403V219Q490 122 602 122Q715 122 715 219V405',1.2,.85);
back+=outline('M514 403V220Q514 146 602 146Q691 146 691 220V405',1.4,.95);
for(let i=0;i<=12;i++){
  const a=Math.PI+i*Math.PI/12;
  back+=line([602+111*Math.cos(a),219+97*Math.sin(a)],[602+88*Math.cos(a),219+73*Math.sin(a)],1,.7);
}
for(let y=232;y<=400;y+=29){back+=line([490,y],[514,y],1,.61)+line([691,y],[715,y],1,.61);}
back+=outline('M530 396V224Q530 163 602 163Q675 163 675 224V396Z',1,.68);
back+=pathEl('M531 395V225Q531 174 601 174Q670 174 670 225V395Z',{fill:pFill('d1'),opacity:.7});
back+=line([602,164],[602,394],4,.67)+line([531,269],[674,269],3.2,.76)+line([532,331],[674,331],2.6,.58);
back+=outline('M532 225Q567 189 602 164Q634 185 672 225 M549 212Q569 257 602 269Q636 258 656 212 M602 269L551 331 M602 269L653 331 M602 331L550 394 M602 331L654 394',.85,.72);
back+=pathEl('M540 273L554 273V329H540Z M608 334L626 334V390H608Z',{fill:pFill('d2'),opacity:.7});
back+=outline('M502 399H704L718 412H490Z M490 412V421H718V412',1,.75);
for(let y=407;y<418;y+=4)back+=line([501,y],[709,y],.55,.7);

// Flanking pilaster: entablature, egg-and-dart, capital volutes, fluting & stepped base.
function pilaster(x,y,w,h){
 let s='';
 s+=surface('M'+x+' '+y+'H'+(x+w)+'V'+(y+h)+'H'+x+'Z','d2',1.1,.8);
 s+=surface('M'+(x-11)+' '+(y-24)+'H'+(x+w+11)+'V'+(y-16)+'H'+(x-11)+'Z','d6');
 s+=surface('M'+(x-6)+' '+(y-16)+'H'+(x+w+6)+'V'+(y-7)+'H'+(x-6)+'Z','d4');
 s+=outline('M'+(x-2)+' '+(y-4)+'H'+(x+w+2),1,.8);
 for(let j=0;j<6;j++){const xx=x+3+j*(w-6)/5;s+=outline('M'+n(xx)+' '+(y+5)+'Q'+n(xx+2)+' '+(y+16)+' '+n(xx)+' '+(y+29)+'V'+(y+h-11),.8,.76);}
 s+=surface('M'+(x-5)+' '+(y+h)+'H'+(x+w+5)+'V'+(y+h+9)+'H'+(x-5)+'Z','d8',1.05);
 s+=surface('M'+(x-13)+' '+(y+h+9)+'H'+(x+w+13)+'V'+(y+h+20)+'H'+(x-13)+'Z','d4',1.4);
 s+=outline('M'+(x-8)+' '+(y+h+3)+'H'+(x+w+8),.8,.84);
 for(let j=0;j<4;j++){const xx=x+5+j*(w-10)/3;s+=ellipse(n(xx),y-11,2.2,3.2,{fill:'none',stroke:ink,'stroke-width':.65});}
 return s;
}
back+=group(pilaster(851,125,36,292),{opacity:.76});
back+=group(pilaster(449,144,23,259),{opacity:.49});
back+=pathEl('M453 145H457V399H453Z',{fill:ink,opacity:.28});
back+=pathEl('M853 126H861V413H853Z',{fill:pFill('d6'),opacity:.85});
back+=surface('M795 75H900V87H797L781 97H750V89Z','d2',1.15,.72);
back+=outline('M754 88H820L834 79H898 M770 94H812L826 85H898',.7,.8);

// Leather-bound volumes and storage shelves; perspective floor converges on press.
back+=group(outline('M741 206L836 180V383L742 406Z M741 207L729 197L824 170L836 180 M741 406L729 417L825 394L836 383',1.4,.68),{opacity:.78});
for(let k=0;k<3;k++){
 const y=245+k*47;
 back+=polySurface([[742,y],[836,y-25],[827,y-31],[733,y-6]],'d2',.65,.7);
 back+=line([743,y+4],[835,y-21],1.6,.7);
 for(let j=0;j<7;j++){
  const x=746+j*11,z=y-(x-742)*25/94;
  back+=pg([[x,z-28],[x+7,z-30],[x+7,z-1],[x,z+1]],{fill:pFill(j%3===0?'d4':'h1'),stroke:ink,'stroke-width':.65,opacity:.7});
  back+=line([x+1.5,z-5],[x+5.5,z-6],.65,.82);
 }
}
for(let i=0;i<10;i++){const x=324+i*63;back+=line([610,395],[x,600],.85,.23+(i/25));}
for(const y of [421,452,488,531,581])back+=line([Math.max(325,489-(y-408)*.75),y],[899,y+12],1,.28);
for(let i=0;i<22;i++){
 const x=349+i*25;
 const y=548+Math.sin(i*1.1)*17;
 if(x<899)back+=line([x,y],[x+8+(i%6),y-3],.6,.3);
}

// Side depth of cast iron press, diagonal offset, behind near frame.
function bolt(x,y,r=3.3){
return ellipse(x,y,r,r,{fill:shade,stroke:ink,'stroke-width':.8})+line([x-r*.55,y+r*.4],[x+r*.55,y-r*.4],.7,.9);
}
mid+=pathEl('M555 411L590 389H832L811 420H554Z',{fill:shade});
mid+=polySurface([[525,414],[572,388],[842,388],[805,421]],'d1',1.2);
mid+=surface('M548 180L573 157H596V388L564 414H548Z','d1',1);
mid+=outline('M577 167V386L555 402 M582 163H591V387',1.3,.85);
mid+=surface('M793 182L822 156H838V388L814 410H795Z','d2',1.5);
mid+=outline('M827 165V382L808 405 M799 194L828 169',1,.86);
mid+=surface('M548 171L577 145Q613 121 663 123L804 130L836 156V169L805 191L548 184Z','d2',1.45);
mid+=outline('M566 165L589 148Q619 133 653 134H782L818 153L809 159',1.3,.9);
mid+=polySurface([[547,178],[802,178],[835,156],[835,171],[805,194],[547,194]],'d4',1.4);
for(let x=563;x<800;x+=14)mid+=line([x,181],[x+5,191],.66,.73);

// Near cast-iron columns: molded capitals and feet, open central aperture.
function ironColumn(x,y,w,h){
 let s='';
 s+=surface('M'+x+' '+y+'H'+(x+w)+'L'+(x+w-4)+' '+(y+21)+'V'+(y+h-28)+'L'+(x+w+5)+' '+(y+h-11)+'V'+(y+h)+'H'+(x-5)+'V'+(y+h-11)+'L'+(x+4)+' '+(y+h-28)+'V'+(y+21)+'Z','d4',1.6);
 s+=panel(x+7,y+23,w-15,h-53,x<600?'d2':'d1',.8);
s+=pathEl('M'+(x+2)+' '+(y+20)+'L'+(x+7)+' '+(y+23)+'V'+(y+h-32)+'L'+(x+1)+' '+(y+h-13)+'Z',{fill:pFill(x<600?'d9':'d6')});
s+=pathEl('M'+(x+16)+' '+(y+26)+'H'+(x+22)+'V'+(y+h-32)+'H'+(x+16)+'Z',{fill:pFill(x<600?'d6':'d4')});
s+=pathEl('M'+(x+w-9)+' '+(y+23)+'H'+(x+w-3)+'V'+(y+h-28)+'H'+(x+w-9)+'Z',{fill:shade});
 s+=pathEl('M'+(x+11)+' '+(y+26)+'H'+(x+16)+'V'+(y+h-32)+'H'+(x+11)+'Z',{fill:pFill('d9')});
 s+=outline('M'+(x+w-5)+' '+(y+18)+'V'+(y+h-25)+'L'+(x+w+3)+' '+(y+h-11),1.65,.94);
 s+=panel(x-7,y-4,w+14,14,'d6',1.55);
 s+=panel(x-3,y+10,w+6,8,'d2',1.1);
 s+=panel(x-8,y+h-4,w+16,8,'d6',1.45);
 s+=line([x-5,y+1],[x+w+5,y+1],1.7,.96);
 s+=line([x-6,y+h],[x+w+6,y+h],1.4,.98);
 for(const yy of [y+31,y+h-37])s+=bolt(x+w/2,yy,3.9);
 return s;
}
mid+=ironColumn(510,192,39,221);
mid+=ironColumn(775,192,39,221);

// Arched, stepped cast crown, neoclassical decorative flourishes.
mid+=surface('M501 171V160H526Q551 126 591 116Q654 102 716 116Q754 126 781 160H824V171Z','d2',1.7);
mid+=pathEl('M505 162H527Q553 129 592 118Q622 111 652 111L651 118Q614 118 593 125Q559 138 535 164H505Z',{fill:pFill('d9')});
mid+=pathEl('M655 112Q731 112 780 160H791V167H767Q728 128 666 119Z',{fill:pFill('d4')});
mid+=outline('M528 161Q557 134 594 123Q654 110 712 123Q750 135 780 160',1.8,.98);
mid+=surface('M554 157Q574 133 600 130L711 130Q736 133 756 157Z','d4',1.1,.9);
mid+=pathEl('M554 157Q574 133 600 130H658V135Q597 133 569 157Z',{fill:pFill('d6')});
mid+=outline('M578 150Q614 138 654 138Q694 138 730 150',.8,.86);
mid+=surface('M492 171H833V181H492Z','d6',1.65);
mid+=surface('M503 181H823V197H503Z','d4',1.3);
mid+=rect(507,184,312,3,{fill:ink,opacity:.7});
for(let x=514;x<=810;x+=16){mid+=line([x,190],[x+3,194],.66,.6);}
mid+=ellipse(657,127,13,12,{fill:shade,stroke:ink,'stroke-width':1.4});
mid+=ellipse(657,127,8,7,{fill:pFill('d6'),stroke:ink,'stroke-width':.8});
mid+=outline('M654 134Q634 143 617 135Q607 126 594 136Q590 142 584 140 M660 134Q681 143 698 135Q708 126 720 136Q724 142 730 140',1.1,.9);
mid+=outline('M647 146Q634 153 621 150M668 146Q681 153 694 150',.8,.83);
for(const x of [523,792])mid+=bolt(x,189,3.3);

// Spindle and screw thread cut in strong light; threaded jack housing and weight bar.
mid+=panel(636,197,44,24,'d4',1.5);
mid+=surface('M642 218H674V317H642Z','d2',1.25);
for(let y=219;y<=310;y+=6.2){
 mid+=pathEl('M641 '+n(y)+'L676 '+n(y+5)+'L676 '+n(y+7)+'L641 '+n(y+2)+'Z',{fill:ink,opacity:.77});
 mid+=line([643,y+.6],[674,y+5],.55,.98);
}
mid+=pathEl('M646 221H651V313H646Z',{fill:pFill('d9')});
mid+=pathEl('M668 224H675V313H668Z',{fill:shade,opacity:.66});
mid+=line([647,222],[647,310],1.8,.98)+line([669,222],[669,314],.7,.55);
mid+=surface('M632 233H685L680 248H638Z','d6',1.5);
mid+=ellipse(660,240,25,10,{fill:pFill('d4'),stroke:ink,'stroke-width':1.2});
mid+=surface('M660 235L748 260L746 267L659 244Z','d8',1.1);
mid+=surface('M748 255Q760 253 765 264Q765 277 754 279Q741 276 741 264Q742 258 748 255Z','d6',1.4);
mid+=ellipse(751,264,4.5,5,{fill:pFill('d9'),stroke:ink,'stroke-width':.7});
mid+=surface('M658 237L569 212L567 219L656 246Z','d4',1);
mid+=ellipse(566,216,8,8,{fill:shade,stroke:ink,'stroke-width':1.3});
mid+=ellipse(566,216,4,4,{fill:pFill('d9')});

// Compression mechanism: platen shoes and bed, chase track and shadow.
mid+=surface('M636 316H681V329H636Z','d8',1.45);
mid+=surface('M620 328H697L723 345L595 346Z','d4',1.3);
mid+=polySurface([[578,350],[717,350],[740,337],[605,337]],'d2',1.2);
mid+=surface('M578 350H717L740 337V350L717 365H578Z','d4',1.45);
mid+=line([579,353],[716,353],1.3,.95);
mid+=outline('M589 360H710L729 348',.8,.88);
for(let x=590;x<712;x+=13)mid+=line([x,356],[x+4,362],.65,.76);
mid+=polySurface([[553,394],[795,394],[830,373],[590,373]],'d2',1.5);
mid+=polySurface([[554,394],[795,394],[795,416],[554,416]],'d6',1.5);
mid+=polySurface([[795,394],[830,373],[830,393],[795,416]],'d1',1.5);
mid+=line([558,399],[791,399],1.6,.9);
for(let x=562;x<789;x+=15)mid+=line([x,404],[x+4,413],.7,.8);
mid+=polySurface([[591,388],[741,388],[783,379],[635,379]],'d1',1.2);
mid+=polySurface([[604,385],[733,385],[763,378],[633,378]],'d4',.8);
mid+=line([548,421],[816,421],2.2,.92);
mid+=surface('M493 414H826V426H493Z','d6',1.2);
mid+=surface('M481 426H836V436H481Z','d2',1.15);

// Cast decorative lower support/scroll, visible under bed.
mid+=outline('M533 435V462Q533 481 563 478Q588 475 595 452H618 M793 436V462Q793 481 765 478Q740 475 733 452H710',2.2,.9);
mid+=pathEl('M545 437Q545 468 571 463Q587 459 591 437H601Q595 471 571 477Q532 482 532 437Z',{fill:pFill('d4'),stroke:ink,'stroke-width':1.2});
mid+=pathEl('M782 437Q782 468 756 463Q740 459 736 437H726Q732 471 756 477Q795 482 795 437Z',{fill:pFill('d4'),stroke:ink,'stroke-width':1.2});
mid+=bolt(570,468,4.5)+bolt(757,468,4.5);

// Foreground worktable angled towards viewer, wood grain glints and joinery.
front+=polySurface([[352,483],[781,483],[897,430],[502,429]],'d4',1.7);
front+=pg([[352,482],[536,482],[658,429],[502,429]],{fill:pFill('d6')});
front+=pg([[781,482],[897,430],[825,430],[704,482]],{fill:pFill('d2')});
front+=pg([[357,481],[779,481],[788,477],[367,477]],{fill:pFill('d8')});
front+=pg([[352,483],[781,483],[897,430],[502,429]],{fill:pFill('wood'),opacity:.36});
for(let x=377;x<770;x+=64)front+=line([x,483],[x+133,429],.65,.47);
front+=polySurface([[352,483],[781,483],[781,515],[356,512]],'d4',1.65);
front+=polySurface([[781,483],[897,430],[897,458],[781,515]],'d2',1.65);
front+=pg([[354,485],[778,486],[778,493],[355,492]],{fill:pFill('d9')});
front+=pg([[355,505],[778,509],[778,514],[356,511]],{fill:pFill('d2')});
front+=line([356,490],[777,490],1.6,.88)+line([785,488],[894,437],1.1,.84);
front+=line([356,505],[777,508],.85,.7);
for(let x=375;x<771;x+=17)front+=line([x,494],[x+6,502],.63,.74);
front+=polySurface([[373,513],[411,513],[406,600],[372,600]],'d4',1.55);
front+=polySurface([[411,513],[427,505],[421,600],[406,600]],'d1',1.3);
front+=polySurface([[734,515],[777,515],[784,600],[742,600]],'d4',1.55);
front+=polySurface([[777,515],[799,506],[804,600],[784,600]],'d1',1.3);
front+=pg([[375,518],[381,518],[380,600],[374,600]],{fill:pFill('d9')});
front+=pg([[742,518],[747,518],[755,600],[748,600]],{fill:pFill('d6')});
front+=line([381,527],[380,597],1.4,.95)+line([746,527],[753,598],1.2,.9);
front+=polySurface([[408,574],[741,574],[740,587],[407,587]],'d2',1.1);
front+=line([411,576],[739,576],.7,.9);
for(const x of [390,753])front+=bolt(x,526,3.2);

// Raised set of moveable type compartments with individual metal sorts.
const P = (u,v) => [540+171*u+78*v,453-28*v];
const quad=(u,v,w,h)=>[P(u,v),P(u+w,v),P(u+w,v+h),P(u,v+h)];
front+=polySurface(quad(0,0,1,1),'d4',1.5);
front+=polySurface(quad(.02,.06,.96,.88),'d1',.95);
front+=polySurface([P(0,0),P(1,0),[711,464],[540,464]],'d6',1.3);
front+=polySurface([P(1,0),P(1,1),[789,435],[711,464]],'d2',1.2);
for(let i=0;i<=10;i++)front+=line(P(i/10,.06),P(i/10,.94),.75,.85);
for(let j=0;j<=5;j++)front+=line(P(.02,.06+j*.176),P(.98,.06+j*.176),.8,.9);
for(let i=0;i<10;i++)for(let j=0;j<5;j++){
 if((i*19+j*23)%13<10){
 const u=(i+.2)/10,v=.06+(j+.19)*.176,w=.055+(i%3)*.007,h=.095;
 front+=pg(quad(u,v,w,h),{fill:pFill((i+j)%3===0?'d9':'d6'),stroke:ink,'stroke-width':.45});
 const [x,y]=P(u+w/2,v+h*.25);front+=line([x-1.2,y-1],[x+1.6,y-1.4],.6,.99);
 }
}
front+=line([542,456],[708,456],1.15,.92);

// Loose hand-composed print proofs: trapezoid perspective, gutters and non-readable type marks.
function leaf(a,b,c,d,bright=true,ornament=false){
 const U=(u,v)=>[a[0]*(1-u)*(1-v)+b[0]*u*(1-v)+c[0]*u*v+d[0]*(1-u)*v,a[1]*(1-u)*(1-v)+b[1]*u*(1-v)+c[1]*u*v+d[1]*(1-u)*v];
 let s=pg([a,b,c,d],{fill:bright?ink:shade,stroke:ink,'stroke-width':.85});
if(!bright)s+=pg([a,b,c,d],{fill:pFill('d6')});
const crease=[U(.05,.03),U(.13,.03),U(.14,.9),U(.04,.93)];
s+=pg(crease,{fill:shade,opacity:.12});
s+=pg([U(.94,.02),U(.985,.02),U(.985,.97),U(.94,.98)],{fill:shade,opacity:.14});
 const L=(u,v,x,y,w=.9,op=.8)=>line(U(u,v),U(x,y),w,op);
 // Dark impression marks, not text. Paths with varying lengths and letterpress pressure.
 for(const u of [.11,.87]) s+=pathEl('M'+pts([U(u,.09),U(u,.9)]).replace(' ','L'),{fill:'none',stroke:shade,'stroke-width':.55,opacity:.88});
 for(let k=0;k<13;k++){
  const v=.17+k*.052; if(k===6)continue;
  const end=.81-((k*31)%8)*.024;
  const st=k===0?.2:.16;
  s+=pathEl('M'+pts([U(st,v),U(end,v)]).replace(' ','L'),{fill:'none',stroke:shade,'stroke-width':k===0?1.4:.8,opacity:.95});
 }
 if(ornament){
  const pp=U(.5,.08);s+=ellipse(n(pp[0]),n(pp[1]),2.6,1.35,{fill:shade});
 }
 return s;
}
// Stack edges, curl, and separate proof handed toward foreground.
front+=polySurface([[425,457],[534,440],[562,458],[445,478]],'d6',1.2);
for(let k=1;k<=5;k++)front+=outline('M'+(425+k*.2)+' '+(457+k*1.8)+'L'+(445+k*.8)+' '+(478+k*1.3)+'L'+(562+k*.7)+' '+(458+k*1.5),.7,.92);
front+=leaf([415,449],[528,431],[560,451],[448,470],true,true);
front+=leaf([403,453],[505,443],[543,470],[439,481],true);
front+=pathEl('M444 476Q455 480 468 478L543 470L539 474Q529 477 520 477L440 485Z',{fill:pFill('d4'),stroke:ink,'stroke-width':.85});
front+=leaf([461,463],[527,470],[608,512],[533,529],true,true);
front+=outline('M533 529Q527 520 520 514',1.15,.9);

// Ink roller with cylinder, handle and metal ferrule; additional stacks to the right.
front+=ellipse(824,448,9,8,{fill:shade,stroke:ink,'stroke-width':1.2});
front+=surface('M824 440L871 422Q881 420 884 430Q885 438 877 441L828 456Q835 447 824 440Z','d4',1.4);
front+=ellipse(824,448,9,8,{fill:pFill('d8'),stroke:ink,'stroke-width':1.1});
front+=ellipse(824,448,3,3.5,{fill:shade,stroke:ink,'stroke-width':.7});
front+=surface('M824 443L811 450L801 470L787 477L790 481L806 474L817 454L827 448Z','d6',1.1);
front+=surface('M786 473L768 482Q762 488 767 492L774 493L793 480Z','d4',1.05);
front+=line([774,486],[787,478],1.2,.83);
front+=outline('M836 443L875 429',1,.9);
front+=polySurface([[826,483],[892,456],[899,465],[838,494]],'d4',.9);
front+=polySurface([[824,478],[891,451],[899,460],[837,489]],'d6',1.1);
front+=polySurface([[822,473],[890,446],[899,455],[835,485]],'d8',1.1);

// Floor flecks, cast shadow hatch hints, no rectangular scene background in any plate.
front+=outline('M337 594Q361 586 374 590 M424 597Q484 592 531 595 M810 594L889 583',1,.45);
for(let i=0;i<18;i++){
 const x=334+i*28,y=592-((i*17)%13);
 front+=line([x,y],[x+7+(i%3),y-1.5],.55,.28+(i%4)*.1);
}

const plates={back,mid,front};
for(const [name,body] of Object.entries(plates))fs.writeFileSync(path.join(out,'social-'+name+'.svg'),svg(body));
fs.writeFileSync(path.join(out,'social-preview.svg'),svg(back+mid+front,true));
console.log(Object.keys(plates).map(name=>name+': '+fs.statSync(path.join(out,'social-'+name+'.svg')).size+' bytes').join('\n'));
console.log('preview: '+fs.statSync(path.join(out,'social-preview.svg')).size+' bytes');
