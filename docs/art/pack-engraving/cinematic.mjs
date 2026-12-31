import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Original study: The Theatre of Light. Three transparent ink plates.
// No dependencies, raster images, external resources or random browser state.
const OUT=resolve(process.argv[2] || dirname(fileURLToPath(import.meta.url)));
const W=900,H=600,ink='#e9e5d8',shadow='#121216';
const round=n=>Number(n.toFixed(2));
const q=n=>round(n);
let seed=0x71e27;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
const bayer=[[0,32,8,40,2,34,10,42],[48,16,56,24,50,18,58,26],[12,44,4,36,14,46,6,38],[60,28,52,20,62,30,54,22],[3,35,11,43,1,33,9,41],[51,19,59,27,49,17,57,25],[15,47,7,39,13,45,5,37],[63,31,55,23,61,29,53,21]];
let plate='', stack=[],defs=[];
function begin(name){plate=name;stack=[];defs=[];for(const d of [3,8,14,22,35,47,58]){let p='';for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(bayer[y][x]<d)p+='M'+x+' '+y+'h1v1h-1z';defs.push('<pattern id="'+name+'-d'+d+'" width="8" height="8" patternUnits="userSpaceOnUse" shape-rendering="crispEdges" fill="'+ink+'"><path d="'+p+'"/></pattern>');}defs.push('<pattern id="'+name+'-h" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 0V5" stroke="'+ink+'" stroke-width=".72"/></pattern>');}
const pat=d=>'url(#'+plate+'-d'+d+')';
const hatch=()=> 'url(#'+plate+'-h)';
const tag=(t,a)=>'<'+t+' '+Object.entries(a).filter(([k,v])=>!(['stroke-linejoin','stroke-linecap'].includes(k)&&v==='round')&&!(k==='opacity'&&v===1)&&!(k==='stroke-width'&&v===1)&&!(k==='stroke-width'&&v===0&&a.stroke==='none')&&!(k==='fill'&&v===ink)).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>';
function add(t,a){stack.push(tag(t,a));}
function path(d,fill='none',stroke=ink,sw=1,opacity=1,extra={}){add('path',{d,fill,stroke,'stroke-width':sw,opacity,'stroke-linejoin':'round','stroke-linecap':'round',...extra});}
function line(x1,y1,x2,y2,opacity=.7,sw=1){add('line',{x1:q(x1),y1:q(y1),x2:q(x2),y2:q(y2),stroke:ink,'stroke-width':sw,opacity,'stroke-linecap':'round'});}
function rect(x,y,w,h,fill='none',stroke=ink,sw=1,opacity=1,extra={}){add('rect',{x:q(x),y:q(y),width:q(w),height:q(h),fill,stroke,'stroke-width':sw,opacity,...extra});}
function ellipse(cx,cy,rx,ry,fill='none',stroke=ink,sw=1,opacity=1,extra={}){add('ellipse',{cx:q(cx),cy:q(cy),rx:q(rx),ry:q(ry),fill,stroke,'stroke-width':sw,opacity,...extra});}
function circ(cx,cy,r,fill='none',stroke=ink,sw=1,opacity=1){ellipse(cx,cy,r,r,fill,stroke,sw,opacity);}
function group(a,f){stack.push('<g '+a+'>');f();stack.push('</g>');}
function clip(id,d){defs.push('<clipPath id="'+plate+'-'+id+'"><path d="'+d+'"/></clipPath>');return 'url(#'+plate+'-'+id+')';}
function mask(id,holes){defs.push('<mask id="'+plate+'-'+id+'"><rect width="900" height="600" fill="white"/>'+holes.map(d=>'<path d="'+d+'" fill="black"/>').join('')+'</mask>');return 'url(#'+plate+'-'+id+')';}
function poly(points,fill='none',stroke=ink,sw=1,opacity=1){let d='M'+points.map(p=>p.map(q).join(' ')).join('L')+'Z';path(d,fill,stroke,sw,opacity);}
function panel(x,y,w,h){rect(x,y,w,h,pat(8),ink,.75,.68);rect(x+4,y+4,w-8,h-8,'none',ink,.55,.52);}
function masonry(x1,y1,x2,y2,interval=16){for(let y=y1;y<y2;y+=interval){line(x1,y,x2,y,.24,.65);for(let x=x1+(Math.floor((y-y1)/interval)%2)*12;x<x2;x+=25)line(x,y,x,Math.min(y+interval,y2),.19,.65);}}
function column(x,y,w,h,opacity=.6){
 group('transform="translate('+x+' '+y+') scale('+w/40+' '+h/300+')" opacity="'+opacity+'"',()=>{
   // Stepped plinth, fluted tapered drum, Ionic capital.
   poly([[-11,290],[51,290],[56,300],[-16,300]],pat(35),ink,1);
   rect(-7,281,54,9,pat(22),ink,.8);
   path('M-3 281Q20 266 43 281Z',pat(35),ink,1);
   poly([[2,45],[38,45],[35,266],[40,278],[0,278],[5,266]],pat(8),ink,1);
   poly([[2,46],[17,46],[17,266],[18,278],[0,278],[5,266]],pat(35),'none',0);
   poly([[17,46],[25,46],[25,266],[25,278],[18,278],[17,266]],pat(22),'none',0);
   poly([[5,47],[9,47],[11,265],[6,275],[4,275],[8,265]],pat(58),'none',0,.71);
   for(let k=0;k<7;k++){const t=6+k*4.3;path('M'+q(t)+' 49Q'+q(20+(t-20)*.78)+' 163 '+q(20+(t-20)*.85)+' 265','none',ink,k===0?1.35:.72,.85);line(t+.9,50,20+(t-20)*.85+.9,265,.25,.7);}
   path('M-1 45Q20 34 41 45L45 36H-5Z',pat(47),ink,1);
   rect(-8,29,56,9,pat(22),ink,1);
   for(const [cx,cy] of [[0,19],[40,19]]){circ(cx,cy,10,pat(14),ink,1);path('M'+(cx+6)+' '+cy+'a6 6 0 1 0 -9 5q6 3 7-4q0-4-4-3','none',ink,1);}
   rect(10,11,20,17,pat(35),ink,.8);for(let i=11;i<30;i+=4)line(i,12,i+2,27,.65,.8);
   rect(-12,0,64,8,pat(47),ink,1);rect(-9,8,58,4,pat(22),ink,.6);
 });
}
function arch(x,y,w,h,lineOpacity=.55){ // arch rises from spring-line y; plinth y+h
 const apex=y-w*.50;
 const outer='M'+x+' '+(y+h)+'V'+y+'A'+(w/2)+' '+(w*.50)+' 0 0 1 '+(x+w)+' '+y+'V'+(y+h);
 path(outer,'none',ink,1.5,lineOpacity);
 for(let i=0;i<4;i++){const xx=x-i*5,ww=w+i*10;path('M'+xx+' '+(y+h)+'V'+y+'A'+(ww/2)+' '+(ww*.50)+' 0 0 1 '+(xx+ww)+' '+y+'V'+(y+h),'none',ink,i===3?2:.85,lineOpacity);}
 for(let i=0;i<=14;i++){const a=Math.PI+i*Math.PI/14, cx=x+w/2;line(cx+Math.cos(a)*(w/2),y+Math.sin(a)*(w/2),cx+Math.cos(a)*(w/2+15),y+Math.sin(a)*(w/2+15),lineOpacity,.75);}
 const top=apex-17;path('M'+(x+w/2-9)+' '+(top+5)+'l9 -5 9 5 -3 15h-12Z',pat(22),ink,.7,lineOpacity);
}
function floor(){const f='M345 468L900 425V600H295L306 563L329 551L319 531L338 514Z';path(f,pat(3),'none',0,.75);group('clip-path="'+clip('floor',f)+'"',()=>{for(let i=0;i<19;i++){const x=278+i*51;line(812,417,x,610,.12,.8);}for(let y=451;y<640;y+=Math.max(10,(y-410)*.13)){line(274,y,900,y-10,.18,.8);line(275,y+3,900,y-7,.07,.65);}for(let i=0;i<370;i++){const x=310+rand()*590,y=460+rand()*140;if(rand()<.13+(y-460)*.002){rect(x,y,.7+rand()*1.4,.7+rand()*1.4,ink,'none',0,.45);}}});}
function ornaments(){
 // carved frieze and cornice along the proscenium.
 rect(613,59,287,11,pat(47),ink,.9,.53);rect(612,71,288,4,pat(22),ink,.6,.55);
 rect(626,79,274,21,pat(8),ink,.8,.52);for(let x=630;x<899;x+=13){path('M'+x+' 83q6 -4 10 0L'+(x+4)+' 96Z',pat(22),ink,.55,.55);circ(x+5,89,2,'none',ink,.65,.5);}
 rect(615,100,285,7,pat(35),ink,.8,.58);
 path('M632 57L771 5L900 52V58H632Z',pat(8),ink,1.2,.5);path('M647 51L771 12L900 57','none',ink,1.4,.55);
 for(let x=651;x<900;x+=8){let top=x<771?51-(x-647)*39/124:12+(x-771)*45/129;line(x,top,x,56,.29,.7);}
 for(let i=0;i<6;i++)ellipse(771,34,5+i*3.5,2+i*1.4,'none',ink,.6,.36);
}
function back(){
 begin('back');
 // Distant complex theatre, silhouette composed to the right.
 path('M368 472V243Q368 187 404 164L454 137V469Z',pat(3),'none',0,.75);
 arch(396,244,78,220,.30);column(377,234,27,233,.33);column(464,225,31,239,.41);
 path('M387 226L486 205L486 215L387 238Z',pat(14),ink,.75,.39);
 path('M451 466V210Q451 130 501 92L574 69V466Z',pat(3),'none',0,.87);
 arch(474,207,106,259,.37);column(453,191,36,276,.48);column(567,181,39,285,.49);
 path('M448 191L612 153V166L448 203Z',pat(14),ink,.9,.42);
 path('M583 466V156Q600 94 646 63L900 61V470Z',pat(3),'none',0,.75);
 ornaments();
 arch(652,210,227,255,.67);
 column(619,122,48,342,.65);column(870,124,43,340,.65);
 // Stone pilasters, capitals, ornamental niche
 panel(591,190,22,119);panel(590,312,22,119);
 for(let y=197;y<422;y+=9){line(595,y,608,y,.3,.6);}
 rect(679,114,170,23,pat(14),ink,.7,.4);for(let k=0;k<16;k++){const x=684+k*10;path('M'+x+' 117q5 8 0 16','none',ink,.7,.5);}
 // Behind screen: perspective-cut wall tile.
 group('clip-path="'+clip('wall','M667 279Q667 129 766 128Q865 129 865 279V460H667Z')+'"',()=>{masonry(664,128,868,462,17);});
 // Back stage and stepped stage floor
 poly([[603,457],[898,448],[900,474],[574,485]],pat(8),ink,1,.55);
 poly([[574,485],[900,474],[900,493],[553,503]],pat(14),ink,.9,.54);
 poly([[553,503],[900,493],[900,511],[531,518]],pat(22),ink,.9,.47);
 floor();
 // A fading dust field at upper left; no heavy mass in text area.
 for(let i=0;i<110;i++){const x=302+rand()*150, y=71+rand()*385;if(rand()<(x-300)/190*.45)rect(x,y,.85,.85,ink,'none',0,.26);}
 return end();
}
function mid(){
 begin('mid');
 // A physically plausible converging light volume and an angled screen.
 const screen='M743 160L877 191V415L743 449Z';
 const beam='M619 337L743 160L877 191L877 415L743 449Z';
 path(beam,pat(8),'none',0,.54);
 path('M633 332L743 192L877 220V389L743 416Z',pat(14),'none',0,.60);
 path('M637 330L743 243L877 264V337L743 372Z',pat(22),'none',0,.50);
 group('clip-path="'+clip('beam',beam)+'"',()=>{
   for(let j=0;j<20;j++){let xt=737+j*6.7,yt=170+(j%5)*54+rand()*19;line(618,337,xt,yt,.12+(j%3)*.05,.55);}
   for(let i=0;i<260;i++){let t=.05+rand()*.95,x=620+t*(255),y=337+(rand()-.5)*t*287;if(rand()<t*.60)rect(x,y,.65+rand()*.8,.65+rand()*.8,ink,'none',0,.32+rand()*.27);}
 });
 line(619,337,743,160,.80,1.1);line(619,337,743,449,.70,1.2);
 line(619,337,877,191,.29,.7);line(619,337,877,415,.29,.7);
 // Screen's tactile outer frame, inset and bracket, not a cinema trademark.
 poly([[735,148],[883,184],[883,421],[735,462]],pat(22),ink,1.7,.91);
 path('M739 155L880 188V418L739 455Z','none',ink,1.2,.93);
 path(screen,shadow,'none',0,1);path(screen,pat(22),ink,1,.95);
 group('clip-path="'+clip('screen',screen)+'"',()=>{
   // An original painted moonlit landscape on the projection; tonal dither
   // rather than a photographic or branded image.
   path('M741 162L877 191V415L743 449Z',pat(35),'none',0,.59);
   const moonX=819,moonY=254;circ(moonX,moonY,32,pat(58),ink,.6,.98);circ(moonX,moonY,36,'none',ink,.6,.46);
   for(let i=0;i<20;i++){const x=754+rand()*100,y=195+rand()*95;if((x-moonX)**2+(y-moonY)**2>38**2)rect(x,y,1,1,ink,'none',0,.65);}
   path('M735 337L752 306L759 312L774 284L793 320L802 309L826 333L842 298L855 318L878 303V448H735Z',pat(14),ink,.85,.94);
   path('M735 367L757 345L773 357L788 342L817 364L836 340L858 366L879 352V449H735Z',pat(8),ink,1,.95);
   for(let y=372;y<449;y+=6){const xx=744+(y-370)*.3;line(xx,y,878,y-15,.62,.7);line(xx+7,y+2,850,y-10,.38,.65);}
   // Tiny pavilion in the moonlit landscape; no copied imagery.
   poly([[777,342],[792,328],[810,342]],pat(35),ink,.8,.9);rect(777,342,33,4,pat(47),ink,.65,.95);
   for(let x=781;x<809;x+=6){rect(x,347,2.5,14,pat(47),ink,.5,.95);}
   rect(775,361,37,4,pat(58),ink,.5,.9);
   for(let i=0;i<20;i++){let x=752+rand()*115,y=367+rand()*65;line(x,y,x+5+rand()*10,y-1,.50,.6);}
 });
 // Frame face highlight and fastening details.
 for(let y=162;y<450;y+=18)ellipse(738,y,1.3,1.9,ink, 'none',0,.84);
 path('M743 160L877 191','none',ink,2,1);path('M743 449L877 415','none',ink,1.7,1);
 poly([[751,459],[760,455],[760,485],[751,488]],pat(35),ink,.8,.9);poly([[867,427],[875,425],[875,467],[867,469]],pat(22),ink,.8,.85);
 line(729,487,777,483,.69,2);line(849,469,890,466,.68,1.7);
 return end();
}
function spool(cx,cy,r,tilt=0){ // Mechanical, engraved film reel with cutout sector windows
 group('transform="translate('+cx+' '+cy+') rotate('+tilt+')"',()=>{
   // concentric etched rings and underside shade
   ellipse(5,5,r,r,shadow,'none',0,1);ellipse(5,5,r,r,pat(14),ink,1.7,.75);
   circ(0,0,r,'none',ink,2.3,1);circ(0,0,r-4,pat(8),ink,.9,.95);
   path('M'+q(-r+7)+' 0a'+q(r-7)+' '+q(r-7)+' 0 0 1 '+q((r-7)*2)+' 0A'+q(r-7)+' '+q(r-7)+' 0 0 0 '+q(-r+7)+' 0Z',pat(22),'none',0,.2);
   circ(0,0,r-10,'none',ink,.9,.85);circ(0,0,r-16,'none',ink,.8,.68);
   for(let i=0;i<6;i++){const a=i*Math.PI/3;const to=(rr,t)=>[q(Math.cos(t)*rr),q(Math.sin(t)*rr)];const p=[to(r-10,a-.13),to(r-3,a-.06),to(r-3,a+.06),to(r-10,a+.13),to(11,a+.29),to(11,a-.29)];
      poly(p,pat(58),ink,.8,.96);line(...to(10,a),...to(r-6,a),.9,1.1);
      // Outer circular rim fine bolt impression.
      let v=to(r-5,a+.40);circ(v[0],v[1],1.6,pat(58),ink,.55,.97);
   }
   for(let i=0;i<72;i++){let a=i*Math.PI/36;let rr=r-2;line(rr*Math.cos(a),rr*Math.sin(a),(rr-2.4)*Math.cos(a),(rr-2.4)*Math.sin(a),i%3===0?.88:.5,i%3===0?.9:.55);}
   circ(0,0,11,pat(58),ink,1.6,.98);circ(0,0,6,pat(14),ink,1,.95);circ(0,0,2.4,ink,'none',0,.95);
 });
}
function front(){
 begin('front');
 // Stand plinth and tripod with sharply lit edge highlights
 const ground='M370 574L628 550L687 585L431 600Z';path(ground,pat(14),'none',0,.68);
 poly([[470,429],[486,431],[422,581],[398,587]],shadow,'none',0,1);poly([[470,429],[486,431],[422,581],[398,587]],pat(22),ink,1.25,.97);
 poly([[479,434],[486,431],[422,581],[416,577]],pat(47),ink,.6,.95);
 line(473,438,410,579,.91,1.35);
 poly([[546,434],[562,432],[624,571],[606,578]],shadow,'none',0,1);poly([[546,434],[562,432],[624,571],[606,578]],pat(22),ink,1.25,.96);
 poly([[546,434],[551,445],[613,572],[606,578]],pat(35),ink,.55,.92);
 line(549,438,612,572,.84,1.05);
 poly([[517,439],[528,440],[542,567],[529,569]],pat(14),ink,1.2,.83);
 path('M426 552L493 484L589 544M493 484L526 543','none',ink,2,.75);circ(493,484,6,pat(47),ink,1,.95);
 for(const p of [[397,587],[606,578],[529,569]]){rect(p[0]-6,p[1],24,6,pat(58),ink,.7,1,{rx:2});}
 // Platform turning head + circular brass bands
 poly([[462,414],[558,408],[590,418],[495,428]],pat(35),ink,1.4,1);
 poly([[462,414],[495,428],[495,437],[462,423]],pat(22),ink,1.1,.94);
 poly([[495,428],[590,418],[590,427],[495,437]],pat(47),ink,1.15,1);
 ellipse(526,440,26,8,pat(47),ink,1.1,.96);rect(504,435,44,7,pat(22),ink,.8,.97);
 ellipse(526,435,23,6,pat(58),ink,.85,.98);
 // Magazine bracket, reel axles and continuous film loop
 path('M464 316L471 279L489 285L497 328M543 313L561 282L580 287L573 320',pat(35),ink,1.25,.97);
 path('M411 231Q413 202 436 193Q462 176 486 193L564 206Q603 208 604 246Q605 267 589 285L565 309L565 326L518 329Q505 310 486 302Q458 295 434 270Z','none',ink,2.5,.88);
 path('M411 231Q413 202 436 193Q462 176 486 193L564 206Q603 208 604 246Q605 267 589 285L565 309L565 326L518 329Q505 310 486 302Q458 295 434 270Z','none',ink,.8,.85,{'stroke-dasharray':'2 4'});
 spool(469,248,57,-15);spool(563,254,45,11);
 // film transport area and chassis, painted metal, side and top
 const silhouette='M438 321L462 305L569 299L590 315L600 402L573 420L446 430L434 410Z';
 path(silhouette,shadow,'none',0,1);path(silhouette,pat(35),ink,1.8,1);
 poly([[438,321],[462,305],[569,299],[590,315],[569,327],[447,331]],pat(58),ink,1.2,.99);
 poly([[447,331],[569,327],[573,420],[446,430]],shadow,'none',0,1);poly([[447,331],[569,327],[573,420],[446,430]],pat(22),ink,1.3,1);
 // Grazing light runs across the enamel then falls into deep shadow.
 poly([[447,331],[569,327],[568,337],[449,347]],pat(47),'none',0,.86);
 poly([[447,331],[455,331],[454,421],[446,430]],pat(58),'none',0,.85);
 poly([[459,394],[570,383],[573,420],[446,430],[451,413]],pat(3),'none',0,.96);
 path('M452 339L565 335M452 415L569 407','none',ink,.7,.74);
 poly([[569,327],[590,315],[600,402],[573,420]],shadow,'none',0,1);poly([[569,327],[590,315],[600,402],[573,420]],pat(14),ink,1.2,.99);
 poly([[570,328],[590,315],[591,321],[572,337]],pat(47),'none',0,.86);
 poly([[583,358],[595,349],[600,402],[573,420],[571,410]],pat(3),'none',0,.7);
 for(let y=369;y<399;y+=5){path('M579 '+y+'l11 -7 1 2 -11 7Z',pat(35),ink,.45,.86);}
 // Left slide gate and focus track.
 panel(454,339,46,68);rect(461,347,29,49,pat(22),ink,.8,.92);
 for(let y=351;y<396;y+=4){line(464,y,486,y,.42,.7);}
 path('M455 404H499L495 413H456Z',pat(47),ink,.8,.98);
 // circular side drive and engraved screws
 ellipse(536,368,28,27,shadow,'none',0,1);
 ellipse(536,368,27,26,pat(22),ink,1.5,.98);
 path('M510 367A26 26 0 0 1 562 367L557 366A21 21 0 0 0 515 367Z',pat(58),ink,.6,.94);
 ellipse(536,368,21,21,'none',ink,1,1);circ(536,368,15,pat(35),ink,.8,.96);
 for(let i=0;i<10;i++){let a=i*Math.PI/5;line(536+17*Math.cos(a),368+17*Math.sin(a),536+24*Math.cos(a),368+24*Math.sin(a),.94,.9);}
 circ(536,368,6,pat(58),ink,1.2,1);path('M536 368L558 396L550 403','none',shadow,7.0,1);path('M536 368L558 396L550 403','none',ink,2.8,1);ellipse(550,405,7,3,pat(58),ink,1,1);
 for(const [x,y] of [[452,335],[563,332],[452,419],[565,414],[505,339],[505,410]]){circ(x,y,2.4,pat(47),ink,.85,1);line(x-1.4,y-1,x+1.4,y+1,.9,.6);}
 line(451,424,568,415,.98,1);
 // Air vents, brass catch and stippled enamel wear in a narrow band.
 path('M504 387H526V404H504Z',shadow,ink,.8,.98);for(let y=390;y<402;y+=3.4){line(507,y,523,y,.85,.7);}
 path('M504 345h12v3h-12Z',pat(58),ink,.6,.97);circ(519,346.5,1.5,pat(47),ink,.6,.98);
 let scuff='';for(let i=0;i<55;i++){const x=453+rand()*110,y=332+rand()*86;if((x<462||y<340||y>407)&&rand()>.2)scuff+='M'+q(x)+' '+q(y)+'h'+q(.3+rand()*.8)+'v.7h-'+q(.3+rand()*.8)+'z';}path(scuff,ink,'none',0,.55);line(449,417,563,410,.65,.65);
 // Frame aperture and machined lens tube extended toward the screen.
 poly([[575,329],[589,320],[603,321],[604,351],[588,363],[575,358]],pat(47),ink,1.2,1);
 for(let k=0;k<=5;k++){line(579+k*3,333-k*1.7,579+k*3,357-k,.7,.8);}
 path('M594 324L622 319Q634 330 629 346L601 352Z',shadow,'none',0,1);path('M594 324L622 319Q634 330 629 346L601 352Z',pat(35),ink,1.3,1);
 ellipse(601,338,5.5,15,'none',ink,1.1,1,{transform:'rotate(-9 601 338)'});
 ellipse(612,335,5.5,15,pat(47),ink,1.15,1,{transform:'rotate(-9 612 335)'});
 path('M621 317L636 314Q647 328 641 344L627 348Z',shadow,'none',0,1);path('M621 317L636 314Q647 328 641 344L627 348Z',pat(47),ink,1.3,1);
 ellipse(639,329,6,15,pat(8),ink,2.4,1,{transform:'rotate(-9 639 329)'});
 ellipse(640,329,3.8,10.5,pat(14),ink,.85,.98,{transform:'rotate(-9 640 329)'});
 for(let i=0;i<6;i++)line(624+i*2,321-i*.35,630+i*2,343-i*.35,.82,.69);
 path('M613 318L636 315','none',ink,2.4,.96);
 // Engraved filigree on the upper rim and spring clip.
 for(let x=453;x<565;x+=5)line(x,326,x+7,319,.42,.65);
 path('M483 309L484 298Q480 292 474 296L470 303M552 304L551 291Q554 282 560 289L562 300','none',ink,1.1,.95);
 // Foreground carved balustrade edge, cropped on the far right
 group('opacity=".76"',()=>{
   path('M708 579L900 542V551L707 590Z',pat(47),ink,1.4,1);
   path('M705 590L900 551V560L705 600Z',pat(22),ink,.8,.89);
   for(let x=717;x<900;x+=20){const y=589-(x-705)*.19;path('M'+x+' '+y+'q7 5 4 17l3 12h-13l3-12q-3-12 3-17Z',pat(35),ink,.8,.8);}
 });
 return end();
}
function end(){return {name:plate,defs:defs.join(''),body:stack.join('')};}
function svg(plateOrPlates){const ps=Array.isArray(plateOrPlates)?plateOrPlates:[plateOrPlates];return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" fill="'+ink+'" stroke-linecap="round" stroke-linejoin="round"><defs>'+ps.map(p=>p.defs).join('')+'</defs>'+ps.map(p=>p.body).join('')+'</svg>\n';}
const plates=[back(),mid(),front()];
mkdirSync(OUT,{recursive:true});for(const p of plates)writeFileSync(join(OUT,'cinematic-'+p.name+'.svg'),svg(p),'utf8');
writeFileSync(join(OUT,'cinematic-combined.svg'),svg(plates),'utf8');
