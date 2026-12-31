import * as T from './node_modules/three/build/three.module.js';
import {mergeGeometries} from './node_modules/three/examples/jsm/utils/BufferGeometryUtils.js';
const W=2600,H=600,SS=2;
// ---------- helpers
let seed=7;const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};const rr=(a,b)=>a+(b-a)*R();
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v};
const fbm=(x,y,o=5)=>{let a=.5,s=0;for(let i=0;i<o;i++){s+=a*vn(x,y);x*=2.03;y*=2.03;a*=.5}return s};
const ridge=(x,y,o=5)=>{let a=.5,s=0;for(let i=0;i<o;i++){s+=a*(1-Math.abs(2*vn(x,y)-1));x*=2.1;y*=2.1;a*=.5}return s};
const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const mat=(g)=>new T.MeshLambertMaterial({color:new T.Color(g,g,g),side:T.DoubleSide});
const M={stone:mat(.98),stone2:mat(.86),roof:mat(.5),rock:mat(.74),earth:mat(.6),leaf:mat(.36),dark:mat(.18),wood:mat(.42),sail:mat(1),far:mat(.85),wall:mat(.95)};
const layers={far:new T.Group,left:new T.Group,right:new T.Group,ship:new T.Group,branch:new T.Group};
const box=(w,h,d,x,y,z)=>{const g=new T.BoxGeometry(w,h,d);g.translate(x,y+h/2,z);return g};
const add=(p,g,m)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;p.add(o);return o};
function craggy(g,amp=5,f=1){const p=g.attributes.position,n=g.attributes.normal;const q=p.clone();for(let i=0;i<p.count;i++){const k=1-Math.abs(n.getY(i));const st=sm(.3,.72,k);if(!st)continue;const x=p.getX(i)*f,y=p.getY(i)*f,z=p.getZ(i)*f;const d=(ridge(x*.11+y*.05,y*.16+z*.05,5)-.55)*1.5+(fbm(x*.5,y*.42+z*.2,4)-.5)*.75+.35*(Math.abs((y*.17+fbm(x*.05,z*.05)*2)%1-.5)-.25);q.setXYZ(i,p.getX(i)+n.getX(i)*d*amp*st,p.getY(i),p.getZ(i)+(.35+n.getZ(i))*d*amp*st)}g.setAttribute('position',q);g.computeVertexNormals();return g}
// ---------- temple
function column(r,h,fl=true){const g=new T.CylinderGeometry(r*.8,r,h,fl?16:8,1);if(fl){const p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.round(Math.atan2(p.getZ(i),p.getX(i))/(Math.PI/8));const k=a%2?1:.8;p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}g.computeVertexNormals()}g.translate(0,h/2,0);return g.index?g.toNonIndexed():g}
function temple(nx,nz,sp,h,ruin=0){const o=new T.Group,w=(nx-1)*sp,d=(nz-1)*sp,r=sp*.25,st=[];
 for(let i=0;i<3;i++)st.push(box(w+sp*(1.9-i*.32),.75,d+sp*(1.9-i*.32),0,i*.75,0));add(o,mergeGeometries(st),M.stone2);
 const cs=[],caps=[];const base=2.25;
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){if(i>0&&i<nx-1&&j>0&&j<nz-1)continue;const x=i*sp-w/2,z=j*sp-d/2;const c=column(r,h);c.translate(x,base,z);cs.push(c);caps.push(box(sp*.56,.35,sp*.56,x,base+h+.35,z));const e=new T.CylinderGeometry(r*1.15,r*.8,.45,12).toNonIndexed();e.translate(x,base+h+.15,z);cs.push(e)}
 add(o,mergeGeometries(cs),M.stone);add(o,mergeGeometries(caps),M.stone);
 add(o,box(w-sp*1.6,h,d-sp*2.2,0,base,0),M.dark);
 let y=base+h+.7;add(o,box(w+sp*.62,1.25,d+sp*.62,0,y,0),M.stone);y+=1.25;
 add(o,box(w+sp*.56,1.5,d+sp*.56,0,y,0),M.stone2);const tr=[];
 for(let i=0;i<(nx-1)*2+1;i++)for(const s of[-1,1])tr.push(box(sp*.22,1.5,.3,i*sp/2-w/2,y,s*(d/2+sp*.3)));
 for(let i=0;i<(nz-1)*2+1;i++)for(const s of[-1,1])tr.push(box(.3,1.5,sp*.22,s*(w/2+sp*.3),y,i*sp/2-d/2));add(o,mergeGeometries(tr),M.roof);y+=1.5;
 add(o,box(w+sp*.95,.55,d+sp*.95,0,y,0),M.stone);y+=.55;
 const hw=w/2+sp*.5,ph=hw*.3;const sh=new T.Shape([new T.Vector2(-hw,0),new T.Vector2(hw,0),new T.Vector2(0,ph)]);
 const pg=new T.ExtrudeGeometry(sh,{depth:d+sp*.7,bevelEnabled:false});pg.translate(0,y,-(d+sp*.7)/2);add(o,pg,M.stone2);
 // raking cornice and roof planes with tile ribs
 const L=Math.hypot(hw,ph)+.8,an=Math.atan2(ph,hw);for(const s of[-1,1]){const g=new T.BoxGeometry(L,.5,d+sp*1.05);g.translate(0,.3,0);g.rotateZ(-s*an);g.translate(s*hw/2,y+ph/2+.12,0);add(o,g,M.stone);
  const ribs=[];for(let k=0;k<nz*3;k++){const q=new T.BoxGeometry(L,.25,.22);q.translate(0,.62,(k/(nz*3-1)-.5)*(d+sp*.6));q.rotateZ(-s*an);q.translate(s*hw/2,y+ph/2+.12,0);ribs.push(q)}add(o,mergeGeometries(ribs),M.roof)}
 // pediment figures
 const fg=[];for(let i=-5;i<=5;i++){const x=i*hw/6.6,hh=(1-Math.abs(x)/hw)*ph*.72;for(const s of[-1,1]){const g=new T.SphereGeometry(1,7,6);g.scale(hw*.045,hh*.5,.35);g.translate(x,y+hh*.5+.1,s*(d/2+sp*.4));fg.push(g)}}add(o,mergeGeometries(fg),M.roof);
 return o}
// ---------- vegetation
function cypress(h){const g=new T.ConeGeometry(h*.13,h,9,14);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/h+.5;const b=Math.sin(Math.min(1,y*1.05+.06)*Math.PI*.92)*1.25+.12;const a=Math.atan2(p.getZ(i),p.getX(i));const k=(.75+.6*hash(i,h*3));const r=h*.13*b*k*(y>.97?0.1:1);p.setX(i,Math.cos(a)*r);p.setZ(i,Math.sin(a)*r)}g.computeVertexNormals();g.translate(0,h*.5,0);return g.toNonIndexed()}
function bush(s){const g=new T.IcosahedronGeometry(s,2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const k=.72+.6*vn(p.getX(i)*2.3/s+9,p.getY(i)*2.3/s+p.getZ(i)*1.7/s);p.setXYZ(i,p.getX(i)*k*1.25,p.getY(i)*k*.8,p.getZ(i)*k)}g.computeVertexNormals();return g}
const leafG=(()=>{const g=new T.SphereGeometry(1,8,6);g.scale(1,.1,.23);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setY(i,p.getY(i)-.16*x*x);p.setZ(i,p.getZ(i)*(1-.35*x))}g.computeVertexNormals();g.translate(.95,0,0);return g})();
function leaves(group,pts,size,m){const im=new T.InstancedMesh(leafG,m,pts.length);const o=new T.Object3D;pts.forEach(([x,y,z,a,s],i)=>{o.position.set(x,y,z);o.rotation.set(rr(-.9,.9),rr(-.8,.8),a);const k=size*(s||rr(.75,1.25));o.scale.set(k,k,k);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.castShadow=im.receiveShadow=true;group.add(im)}
function limb(group,pts,r0,r1,m){const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));const n=30,g=new T.TubeGeometry(c,n,1,7,false);const p=g.attributes.position,rad=8;for(let i=0;i<=n;i++){const q=c.getPointAt(i/n),r=(r0+(r1-r0)*i/n);for(let j=0;j<rad;j++){const k=i*rad+j,b=r*(.85+.35*hash(i,j));p.setXYZ(k,q.x+(p.getX(k)-q.x)*b,q.y+(p.getY(k)-q.y)*b,q.z+(p.getZ(k)-q.z)*b)}}g.computeVertexNormals();add(group,g,m);return c}
function olive(group,x,y,z,s){const m=new T.Group;limb(m,[[0,0,0],[.6*s,2.4*s,0],[-.3*s,4.4*s,.3*s],[.8*s,6*s,0]],.75*s,.35*s,M.wood);limb(m,[[.3*s,3*s,0],[2*s,4.6*s,.4*s],[3.2*s,6*s,0]],.4*s,.2*s,M.wood);const pts=[];for(const[cx,cy,cr]of[[0,7,2.6],[2.8,7,2.2],[-2,6.1,1.9],[1.3,8.4,2]])for(let i=0;i<150;i++){const a=rr(0,6.28),b=Math.acos(rr(-1,1)),r=cr*s*Math.cbrt(rr(.25,1));pts.push([cx*s+r*Math.sin(b)*Math.cos(a),cy*s+r*Math.cos(b)*.72,r*Math.sin(b)*Math.sin(a),rr(0,6.28)])}leaves(m,pts,.42*s,M.leaf);m.position.set(x,y,z);group.add(m)}
// ---------- left headland
const X0=-W/2*.25; // left edge at z=0 in world units
const coast=(x)=>{ // front shoreline z as function of x from the left edge
 const u=x-X0;return 70-u*.24-26*sm(150,235,u)+9*Math.sin(u*.045)+4*Math.sin(u*.13)};
function hl(x,z){const u=x-X0;const c=coast(x);const inland=c-z;let h=sm(-2,34,inland)*(17-u*.045);
 h+=7*sm(20,110,inland)*(1-sm(150,265,u));
 // acropolis rock
 const dx=(u-104)/88,dz=(z+38)/56;const q=Math.pow(Math.pow(Math.abs(dx),3)+Math.pow(Math.abs(dz),3),1/3)+.11*(fbm(x*.06,z*.06)-.5)*2;
 const cl=1-sm(.78,1.1,q);const crag=ridge(x*.085+3,z*.085,5);
 h=h+(61-h)*cl-(cl>.02&&cl<.97?crag*6*Math.sin(cl*Math.PI):0);
 if(cl<.02)h+=2.2*(fbm(x*.09,z*.09)-.5)*sm(4,20,inland);
 h*=1-sm(262,292,u);if(inland<0)h=Math.min(h,-1.5);return h}
{const g=new T.PlaneGeometry(330,260,620,480);g.rotateX(-Math.PI/2);g.translate(X0+140,0,-20);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,hl(p.getX(i),p.getZ(i)));g.computeVertexNormals();craggy(g,6.5);add(layers.left,g,M.rock)}
const L=layers.left;const at=(o,u,z,dy=0,ry=0)=>{const x=X0+u;o.position.set(x,hl(x,z)+dy,z);o.rotation.y=ry;L.add(o);return o};
{const p=temple(8,15,3.55,11.5);p.position.set(X0+122,60.6,-44);p.rotation.y=-.2;p.scale.setScalar(1.22);L.add(p);
 // circuit wall
 const ws=[];for(let i=0;i<86;i++){const a=i/86*Math.PI*2;const k=.8;const c=Math.cos(a),s=Math.sin(a);const n=Math.pow(Math.pow(Math.abs(c),3)+Math.pow(Math.abs(s),3),-1/3)*k;const x=X0+104+88*n*c,z=-38+56*n*s;const g=new T.BoxGeometry(7.4,6.4,1.6);g.rotateY(Math.atan2(-(56*n*Math.cos(a)),-88*n*Math.sin(a)));g.translate(x,57.5+(i%2)*.25,z);ws.push(g)}add(L,mergeGeometries(ws),M.stone2);
 const e=temple(6,4,2.5,7);e.position.set(X0+44,60.4,-46);e.rotation.y=-.15;L.add(e);
 const pr=temple(6,3,2.9,8);pr.position.set(X0+172,59.6,-30);pr.rotation.y=.1;pr.scale.setScalar(.8);L.add(pr);
 // Athena Promachos
 const a=new T.Group;add(a,box(4,3.4,4,0,0,0),M.stone2);const b=new T.CylinderGeometry(.8,1.7,8.5,10);b.translate(0,7.6,0);add(a,b,M.stone);const t=new T.SphereGeometry(1.3,9,8);t.scale(1,1.15,.8);t.translate(0,12.2,0);add(a,t,M.stone);const hd=new T.SphereGeometry(.82,9,8);hd.translate(0,14.6,0);add(a,hd,M.stone);const cr=new T.TorusGeometry(.95,.25,6,12,Math.PI);cr.rotateY(Math.PI/2);cr.translate(0,15,0);add(a,cr,M.dark);const sp=new T.CylinderGeometry(.16,.16,18,6);sp.translate(2.4,11,0);add(a,sp,M.dark);const tip=new T.ConeGeometry(.42,1.6,6);tip.translate(2.4,20.7,0);add(a,tip,M.dark);const sd=new T.CylinderGeometry(2.1,2.1,.4,18);sd.rotateX(Math.PI/2);sd.translate(-1.9,8,.9);add(a,sd,M.stone2);const arm=new T.CylinderGeometry(.28,.34,3,6);arm.rotateZ(1.2);arm.translate(1.4,12.6,0);add(a,arm,M.stone);a.position.set(X0+77,60.2,-16);a.scale.setScalar(1.15);L.add(a)}
// houses
function house(w,h,d,two){const o=new T.Group;add(o,box(w,h+3,d,0,-3,0),M.wall);const hw=d/2+.5,ph=d*.23;const sh=new T.Shape([new T.Vector2(-hw,0),new T.Vector2(hw,0),new T.Vector2(0,ph)]);const g=new T.ExtrudeGeometry(sh,{depth:w+1,bevelEnabled:false});g.rotateY(Math.PI/2);g.translate(-(w+1)/2,h,0);add(o,g,M.stone2);
 const an=Math.atan2(ph,hw),LL=Math.hypot(hw,ph);for(const s of[-1,1]){const q=new T.BoxGeometry(w+1.4,.3,LL+.3);q.rotateX(s*an);q.translate(0,h+ph/2+.2,s*hw/2);add(o,q,M.roof);const n=Math.round(w/.9),ribs=[];for(let k=0;k<=n;k++){const r=new T.BoxGeometry(.28,.3,LL+.3);r.translate((k/n-.5)*(w+1),.25,0);r.rotateX(s*an);r.translate(0,h+ph/2+.2,s*hw/2);ribs.push(r)}add(o,mergeGeometries(ribs),M.stone)}
 const wn=[];const nw=Math.max(2,Math.round(w/2.6));for(let i=0;i<nw;i++)wn.push(box(.85,1.25,.3,(i+.5)/nw*w-w/2,h-2.3,d/2));wn.push(box(1.2,2.3,.35,w*.22,.1,d/2));for(let i=0;i<2;i++)wn.push(box(.3,1.2,.8,w/2,h-2.3,(i-.5)*d*.45));add(o,mergeGeometries(wn),M.dark);
 if(two){const cs=[];for(let i=0;i<5;i++){const c=column(.3,3,false);c.translate((i/4-.5)*(w-.8),0,d/2+2.4);cs.push(c)}add(o,mergeGeometries(cs),M.stone);const pr=new T.BoxGeometry(w+.6,.35,3.2);pr.rotateX(.2);pr.translate(0,3.3,d/2+1.4);add(o,pr,M.roof)}return o}
for(const[u,z,w,h,d,r,t]of[[176,8,12,5.5,8,-.25,1],[160,20,11,5,8,.12,0],[190,0,11,5,7.5,-.35,0],[205,-9,12,5.5,8,-.2,1],[196,14,10,4.6,7,.05,0],[178,27,13,5.2,8,-.1,1],[220,-20,10,4.8,7,-.4,0],[214,2,11,4.8,7.5,-.1,0],[233,-13,10,4.5,7,-.2,0],[228,-34,9,4.5,7,.1,0],[246,-29,10,4.4,7,-.25,1],[242,-50,9,4.4,6.5,.05,0],[150,36,12,5.2,8,.2,0],[258,-46,9,4,6,-.1,0]])at(house(w,h,d,t),u,z,0,r);
// stoa
{const o=new T.Group,w=62;const st=[];for(let i=0;i<3;i++)st.push(box(w+3-i,.7,9-i*.8,0,i*.7-3*(i==0)*0,0));add(o,mergeGeometries(st),M.stone2);{const bl=[];for(let r=0;r<5;r++)for(let i=0;i<15;i++)bl.push(box(4.05,1.3,8+(i%2)*.3,(i-7+(r%2)*.5)*4.25,-7+r*1.4,0));add(o,mergeGeometries(bl),M.stone)};const cs=[];for(let i=0;i<20;i++){const c=column(.55,5.6);c.translate((i/19-.5)*(w-1.5),2.1,3.2);cs.push(c)}add(o,mergeGeometries(cs),M.stone);add(o,box(w,6,3.6,0,2.1,-1.6),M.dark);add(o,box(w+1,1.5,8.4,0,7.7,0),M.stone);const rf=new T.BoxGeometry(w+2.4,.5,6);rf.rotateX(.36);rf.translate(0,10.2,2.6);add(o,rf,M.roof);const rb=[];for(let i=0;i<64;i++){const q=new T.BoxGeometry(.3,.35,6);q.rotateX(.36);q.translate((i/63-.5)*(w+2),10.5,2.6);rb.push(q)}add(o,mergeGeometries(rb),M.stone);const x=X0+80;o.position.set(x,21,20);o.rotation.y=.16;L.add(o)}
// cypresses and olives on the slopes
for(const[u,z,h]of[[168,-8,17],[172,-3,14],[146,24,18],[141,28,15],[186,-14,13],[211,-24,14],[236,-38,12],[62,44,17],[56,48,20],[50,46,15],[120,50,14],[126,47,17],[27,52,16],[22,50,19],[201,-1,11],[250,-60,10],[34,-60,15],[150,-55,12],[29,-62,12]]){const m=new T.Mesh(cypress(h),M.leaf);m.castShadow=m.receiveShadow=true;at(m,u,z,-1)}
for(const[u,z,s]of[[168,38,1],[134,40,1.1],[106,56,1.2],[72,58,1.25],[40,60,1.4],[188,20,.8],[222,-8,.8],[12,64,1.5]])olive(L,X0+u,hl(X0+u,z)-.4,z,s);
for(let i=0;i<150;i++){const u=rr(0,250),z=coast(X0+u)-rr(5,40);const m=new T.Mesh(bush(rr(.9,2.3)),R()>.35?M.leaf:M.rock);m.castShadow=m.receiveShadow=true;const x=X0+u;if(Math.abs(hl(x+2,z)-hl(x-2,z))+Math.abs(hl(x,z+2)-hl(x,z-2))<4)at(m,u,z,.3)}
// mole, blocks and beacon
{const g=[];for(let i=0;i<56;i++){const k=i/55;const b=new T.BoxGeometry(rr(3,4.4),rr(2.6,3.4),rr(4.5,5.5));b.rotateY(rr(-.12,.12));b.translate(X0+196+k*104,rr(.6,1.1),18-k*22+6*Math.sin(k*3.1));g.push(b)}add(L,mergeGeometries(g),M.stone2);
 const r=[];for(let i=0;i<120;i++){const k=R();const b=new T.DodecahedronGeometry(rr(.9,1.9),0);b.rotateX(R()*3);b.rotateY(R()*3);b.translate(X0+196+k*106,rr(-.4,.5),22-k*22+6*Math.sin(k*3.1)+rr(0,2));r.push(b)}add(L,mergeGeometries(r),M.rock);
 const t=new T.Group;add(t,box(5,3,5,0,0,0),M.stone2);const c=column(1,8.5);c.translate(0,3,0);add(t,c,M.stone);add(t,box(3,.6,3,0,11.5,0),M.stone);const f=new T.SphereGeometry(1,8,8);f.scale(.9,1.4,.9);f.translate(0,13.3,0);add(t,f,M.dark);t.position.set(X0+300,2.4,-4.5);L.add(t)}
// ---------- ships
function trireme(s,sail=true){const o=new T.Group;const n=40,m=9,v=[],ix=[];for(let i=0;i<=n;i++){const t=i/n*2-1;const wd=2.1*Math.pow(1-Math.pow(Math.abs(t),3.2),.6);const lift=Math.pow(Math.abs(t),5)*(t>0?3.2:4.4);for(let j=0;j<=m;j++){const a=j/m*Math.PI;v.push(t*15,.4+lift+2.3*(1-Math.sin(a)),-Math.cos(a)*wd)}}for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j;ix.push(a,a+1,a+m+1,a+1,a+m+2,a+m+1)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();add(o,g,M.wood);
 add(o,box(24,.35,4.4,0,2.55,0),M.stone);add(o,box(25,.5,.25,0,2.4,2.15),M.stone);add(o,box(23,.3,.25,0,1.6,2.05),M.stone);
 limb(o,[[-14.4,4.4,0],[-16.6,7,0],[-16.2,9.6,0],[-13.8,10,0]],.55,.2,M.wood);const ram=new T.ConeGeometry(.6,4,6);ram.rotateZ(-Math.PI/2);ram.translate(14.6,1,0);add(o,ram,M.dark);limb(o,[[14,3.6,0],[15.6,5.4,0],[15.3,7,0]],.5,.2,M.wood);const ey=new T.CylinderGeometry(.5,.5,.2,10);ey.rotateX(Math.PI/2);ey.translate(12.6,2.7,1.5);add(o,ey,M.stone);
 const oars=[];for(let i=0;i<17;i++){const q=new T.BoxGeometry(.16,5.4,.16);q.translate(0,-2.2,0);q.rotateX(-.95);q.rotateZ(.18);q.translate(-9.4+i*1.18,2.2,2.1);oars.push(q)}add(o,mergeGeometries(oars),M.stone2);
 const ms=new T.CylinderGeometry(.18,.26,15,6);ms.translate(0,9.8,0);add(o,ms,M.wood);const yd=new T.CylinderGeometry(.15,.15,13.5,6);yd.rotateZ(Math.PI/2);yd.translate(0,16,.3);add(o,yd,M.wood);
 if(sail){const q=new T.PlaneGeometry(12.6,9.4,24,12);const p=q.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/6.3,y=p.getY(i)/4.7;p.setZ(i,2.1*(1-x*x)*(1-y*y*.6));p.setX(i,p.getX(i)*(1-.07*(1-y)))}q.computeVertexNormals();q.translate(0,11.2,.5);add(o,q,M.sail);const st=[];for(let i=1;i<6;i++){const l=new T.PlaneGeometry(.22,9.4,1,12);const p=l.attributes.position;const x0=(i/6*2-1);for(let k=0;k<p.count;k++){const y=p.getY(k)/4.7;p.setZ(k,2.1*(1-x0*x0)*(1-y*y*.6)+.08);p.setX(k,p.getX(k)+x0*6.3*(1-.07*(1-y)))}l.translate(0,11.2,.5);st.push(l)}add(o,mergeGeometries(st),M.wood)}
 else{const f=new T.CylinderGeometry(.55,.55,12.4,8);f.rotateZ(Math.PI/2);f.translate(0,15.5,.4);add(o,f,M.sail)}
 for(const e of[[-13,4.6],[13.4,4]]){const a=new T.Vector3(e[0],e[1],0),b=new T.Vector3(0,17.2,0);const l=new T.TubeGeometry(new T.LineCurve3(a,b),1,.07,4);add(o,l,M.dark)}o.scale.setScalar(s);return o}
{const a=trireme(.86,false);a.position.set(X0+226,-.2,30);a.rotation.y=-.12;L.add(a);const b=trireme(.8,false);b.position.set(X0+262,-.2,22);b.rotation.y=.1;L.add(b)}
{const s=trireme(1.25);s.position.set(0,-.2,60);s.rotation.y=-.22;layers.ship.add(s)}
// ---------- right: cape with a small temple, two stacks
const Xr=W/2*.25;
function islet(cx,cz,rx,rz,h,sd){const g=new T.PlaneGeometry(rx*3,rz*3,220,180);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);const q=Math.hypot(x/rx,z/rz)+.35*(fbm(x*.09+sd,z*.09,4)-.5);const c=1-sm(.5,1.02,q);let y=h*(.72*Math.pow(c,.62)+.28*c*c)-ridge(x*.12+sd,z*.12,5)*h*.24*Math.sin(Math.min(1,c)*Math.PI);if(c<=0.001)y=-3;p.setY(i,y)}g.computeVertexNormals();craggy(g,5,1.3);g.translate(cx,0,cz);return add(layers.right,g,M.rock)}
islet(Xr-86,-40,48,30,38,2.3);islet(Xr-146,-22,17,13,20,8.1);islet(Xr-20,-90,66,30,30,5.2);
{const p=temple(6,9,2.7,8.2);p.position.set(Xr-84,35.6,-42);p.rotation.y=-.22;p.scale.setScalar(1.12);layers.right.add(p);for(const[x,z,h,y]of[[-106,-30,11,24],[-64,-26,12,22],[-60,-29,9,22],[-146,-22,9,17],[-112,-34,8,26]]){const m=new T.Mesh(cypress(h),M.leaf);m.position.set(Xr+x,y,z);m.castShadow=true;layers.right.add(m)}for(let i=0;i<46;i++){const a=rr(0,6.28),r=rr(.2,.7);const m=new T.Mesh(bush(rr(1,2.2)),M.leaf);m.position.set(Xr-86+48*r*Math.cos(a),36*(1-r*.55),-40+30*r*Math.abs(Math.sin(a)));layers.right.add(m)}}
// ---------- far hills
for(const[z,h,s,sc]of[[-900,118,1.7,.0042],[-700,80,5.2,.0061],[-520,46,9.4,.0088]]){const g=new T.PlaneGeometry(2400,240,1200,60);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),q=p.getZ(i);const e=sm(120,-60,q);p.setY(i,Math.max(0,(h*Math.pow(fbm(x*sc+s,q*sc*.7+s,3)*1.12,1.7)*1.5+ridge(x*sc*4,q*sc*4,4)*h*.15)*e))}g.computeVertexNormals();g.translate(0,0,z);const o=add(layers.far,g,mat(.9));o.name='h'}
// ---------- branch (olive) hanging from the right edge, close to camera
{const B=layers.branch;const bx=Xr*.62,by=70,z=170;const tips=[];const main=limb(B,[[bx+12,by-26,z],[bx-6,by-15,z],[bx-20,by-13,z],[bx-34,by-7,z],[bx-52,by-9,z]],1.9,.45,M.wood);
 const subs=[[.3,[-9,9,1],[-20,13,2]],[.45,[-8,-8,0],[-19,-13,1]],[.62,[-9,7,0],[-19,10,0]],[.76,[-7,-6,1],[-14,-12,1]],[.15,[-5,12,2],[-3,22,3]],[.24,[-10,-7,0],[-17,-18,1]]];const pts=[];
 const run=(c,n,t0)=>{for(let i=0;i<n;i++){const t=t0+(1-t0)*i/n;const q=c.getPointAt(t),d=c.getTangentAt(t);const a=Math.atan2(d.y,d.x);for(const s of[-1,1])pts.push([q.x+rr(-.5,.5),q.y+rr(-.5,.5),q.z+rr(-1,1),a+s*rr(.35,1.15)])}};
 run(main,44,.3);for(const[t,a,b]of subs){const q=main.getPointAt(t);const c=limb(B,[[q.x,q.y,q.z],[q.x+a[0],q.y+a[1],q.z+a[2]],[q.x+b[0],q.y+b[1],q.z+b[2]]],.7,.2,M.wood);run(c,30,.15);for(let k=0;k<5;k++){const u=c.getPointAt(rr(.3,.95));const e=[u.x-rr(4,8),u.y+rr(-6,6),u.z+rr(-1,1)];const cc=limb(B,[[u.x,u.y,u.z],[(u.x+e[0])/2,(u.y+e[1])/2+1,u.z],e],.28,.1,M.wood);run(cc,15,.1)}}
 leaves(B,pts.filter(()=>R()<.72),2.7,mat(.62));const fr=[];for(let i=0;i<34;i++){const q=pts[Math.floor(R()*pts.length)];const g=new T.SphereGeometry(.85,8,7);g.scale(.8,1.15,.8);g.translate(q[0],q[1]-1.3,q[2]+1);fr.push(g)}add(B,mergeGeometries(fr),M.dark)}
// ---------- render
const scene=new T.Scene;for(const k in layers)scene.add(layers[k]);
const cam=new T.PerspectiveCamera(2*Math.atan((H*.25/2)/450)*180/Math.PI,W/H,20,2500);cam.position.set(0,47,450);cam.lookAt(0,47,0);
const SH=20;cam.setViewOffset(W,H,0,-(280-300)+SH-20,W,H); // horizon near the optical centre
const sun=new T.DirectionalLight(0xffffff,3.1);sun.position.set(-260,230,250);sun.castShadow=true;sun.shadow.mapSize.set(8192,4096);Object.assign(sun.shadow.camera,{left:-420,right:420,top:200,bottom:-200,near:10,far:1200});sun.shadow.bias=-.0006;sun.shadow.normalBias=.25;scene.add(sun);scene.add(new T.AmbientLight(0xffffff,1.0));
const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(W*SS,H*SS,false);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.setClearColor(0,0);r.outputColorSpace=T.LinearSRGBColorSpace;document.body.append(r.domElement);
const nm=new T.MeshNormalMaterial({side:T.DoubleSide});
const dm=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:`varying float z;void main(){vec4 p=modelMatrix*vec4(position,1.);\n#ifdef USE_INSTANCING\np=modelMatrix*instanceMatrix*vec4(position,1.);\n#endif\np=viewMatrix*p;z=-p.z;gl_Position=projectionMatrix*p;}`,fragmentShader:`varying float z;void main(){float d=z/2000.;float a=floor(d*255.);gl_FragColor=vec4(a/255.,fract(d*255.),0.,1.);}`});
const up=new T.Plane(new T.Vector3(0,1,0),0.02),dn=new T.Plane(new T.Vector3(0,-1,0),0.02);window.shot=(only,pass)=>{const rf=pass==='r';r.clippingPlanes=only==='branch'?[]:[rf?dn:up];for(const k in layers)layers[k].scale.y=rf?-1:1;sun.position.y=rf?-230:230;for(const k in layers)layers[k].visible=k===only;scene.overrideMaterial=pass==='n'?nm:pass==='d'?dm:null;r.render(scene,cam);return r.domElement.toDataURL('image/png')};window.ready=1;
