// Original geometry for a neoclassical illustrated study, never imported assets.
// The offline renderer supplies Three.js; every batch retains per-vertex tone.
// Deterministic relief, ashlar seams and fractured terrain are genuine geometry.
function studio(T, seed0){
 const back=new T.Group(),mid=new T.Group(),front=new T.Group();let seed=seed0;
 const R=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;},rr=(a,b)=>a+(b-a)*R(),cl=(n,a,b)=>Math.max(a,Math.min(b,n));
 const hash=(x,y)=>{const a=Math.sin(x*127.1+y*311.7)*43758.5453123;return a-Math.floor(a)};
 const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v;};
 function fbm(x,y){let a=.52,s=0;for(let i=0;i<4;i++){s+=a*vn(x,y);x=x*2.03+17;y=y*2.07-8;a*=.50;}return s}
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 const mats={stone:new T.MeshLambertMaterial({color:0xffffff,vertexColors:true,side:T.DoubleSide}),rock:new T.MeshLambertMaterial({color:0xffffff,vertexColors:true,side:T.DoubleSide}),dark:new T.MeshLambertMaterial({color:0xffffff,vertexColors:true,side:T.DoubleSide}),leaf:new T.MeshLambertMaterial({color:0xffffff,vertexColors:true,side:T.DoubleSide})};
 const bins=new Map(),o=new T.Object3D();
 function bin(g,k){let m=bins.get(g);if(!m){m={};bins.set(g,m)}return m[k]??(m[k]={g,k,p:[],n:[],c:[]})}
 function tri(group,k,a,b,c,gray,variety=.14){const m=bin(group,k),nx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),ny=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),nz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),len=Math.hypot(nx,ny,nz)||1;
  for(const v of [a,b,c]){m.p.push(...v);m.n.push(nx/len,ny/len,nz/len);let g=cl(gray+(fbm(v[0]*1.8+31,v[2]*1.45+v[1]*1.4)-.51)*variety,.02,.97);m.c.push(g,g,g)}
 }
 const quad=(g,k,a,b,c,d,t,v=.14)=>{tri(g,k,a,b,c,t,v);tri(g,k,a,c,d,t,v)};
 function append(group,k,geom,gray,matrix,variation=.12){const b=bin(group,k),g=geom.index?geom.toNonIndexed():geom.clone();if(matrix)g.applyMatrix4(matrix);
 const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),c=cl(gray+(fbm(x*1.7+5,y*1.52+z*1.55)-.49)*variation,.02,.97);b.p.push(x,y,z);b.n.push(n.getX(i),n.getY(i),n.getZ(i));b.c.push(c,c,c)}g.dispose()}
 function put(group,k,g,x,y,z,gray,sx=1,sy=1,sz=1,ax=0,ay=0,az=0,variety=.12){o.position.set(x,y,z);o.rotation.set(ax,ay,az);o.scale.set(sx,sy,sz);o.updateMatrix();append(group,k,g,gray,o.matrix,variety);g.dispose()}
 function block(g,x,y,z,w,h,d,gray=.73,ry=0,rz=0,weather=.034){
   if(w<=.015||h<=.015||d<=.015)return;const geom=new T.BoxGeometry(w,h,d,2,2,2),p=geom.attributes.position;
   for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),j=(hash(X*17+x,Y*15+Z*13+z)-.5)*weather;
    const bevel=Math.abs(X)>w*.45&&Math.abs(Y)>h*.44&&Math.abs(Z)>d*.44?.97:1;
    p.setXYZ(i,X*bevel+j,Y*bevel+(hash(X*9+x,Z*11+z)-.5)*weather,Z*bevel+j)}
   geom.computeVertexNormals();put(g,'stone',geom,x,y,z,gray,1,1,1,0,ry,rz,.17)
 }
 function slab(g,x,y,z,w,h,d,gray=.66,ry=0){put(g,'rock',new T.BoxGeometry(w,h,d),x,y,z,gray,1,1,1,0,ry,0,.10)}
 function cyl(g,x,y,z,b,t,h,gray=.70,n=24,k='stone'){put(g,k,new T.CylinderGeometry(t,b,h,n,2),x,y,z,gray,1,1,1,0,0,0,.14)}
 function rock(g,x,y,z,r,gray=.44,sy=.74,sx=1){const gg=new T.IcosahedronGeometry(r,1),p=gg.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),a=.68+.60*hash(X*13+x,Y*7+Z*19+z);p.setXYZ(i,X*a,Y*a,Z*a)}gg.computeVertexNormals();put(g,'rock',gg,x,y,z,gray,sx*rr(.8,1.26),sy,rr(.8,1.4),rr(-.2,.2),rr(0,6.28),rr(-.1,.17),.35)}
 function limb(g,a,b,r,gray=.45,r2=r*.88,k='dark',segments=8){const A=V(...a),B=V(...b),d=B.clone().sub(A),M=A.clone().add(B).multiplyScalar(.5),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize());const geo=new T.CylinderGeometry(r2,r,d.length(),segments,1);append(g,k,geo,gray,new T.Matrix4().compose(M,q,V(1,1,1)),.12);geo.dispose()}
 function timber(g,a,b,w,gray=.39){const A=V(...a),B=V(...b),d=B.clone().sub(A),M=A.clone().add(B).multiplyScalar(.5),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize());const geo=new T.BoxGeometry(w,d.length(),w,1,3,1);append(g,'dark',geo,gray,new T.Matrix4().compose(M,q,V(1,1,1)),.09);geo.dispose()}
 function archstone(g,cx,cy,z,inner,outer,a0,a1,depth,gray=.78){
   const pt=(r,a,s)=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z+s*depth*.5];const N=3;
   for(let k=0;k<N;k++){const a=a0+(a1-a0)*k/N,b=a0+(a1-a0)*(k+1)/N;
    quad(g,'stone',pt(inner,a,1),pt(outer,a,1),pt(outer,b,1),pt(inner,b,1),gray,.20);
    quad(g,'stone',pt(inner,a,-1),pt(inner,b,-1),pt(outer,b,-1),pt(outer,a,-1),gray*.94,.18);
    quad(g,'stone',pt(inner,a,-1),pt(inner,a,1),pt(inner,b,1),pt(inner,b,-1),gray*.80,.20);
    quad(g,'stone',pt(outer,a,-1),pt(outer,b,-1),pt(outer,b,1),pt(outer,a,1),gray*.90,.19);
   }
   for(const a of [a0,a1])quad(g,'stone',pt(inner,a,-1),pt(outer,a,-1),pt(outer,a,1),pt(inner,a,1),gray*.85,.14)
 }
 function arch(g,cx,cy,z,r,t,d,gray=.8,n=16){for(let i=0;i<n;i++)archstone(g,cx,cy,z,r, r+t, i*Math.PI/n+.009,(i+1)*Math.PI/n-.009,d,gray*rr(.89,1.08));}
 // A real masonry opening: each course is sub-divided around the intrados.
 function masonry(g,x0,x1,z,bottom,top,depth,stoneGray=.67,opening=null,unit=1.08,rowH=.52){
   let row=0;
   for(let y=bottom;y<top-.045;y+=rowH,row++){
    const low=y+.016,high=Math.min(top,y+rowH-.018),cuts=[x0,x1];let forbidden=null;
    if(opening){const {cx,base,spring,r}=opening;if(high>base&&low<spring+r){const yy=Math.max(0,low-spring);const off=Math.sqrt(Math.max(0,r*r-yy*yy));forbidden=[cx-off-.07,cx+off+.07]}}
    for(let x=x0-unit*(row%2*.5);x<x1-.04;x+=unit){
     const a=Math.max(x+.025,x0),b=Math.min(x+unit-.025,x1);if(b-a<.09)continue;
     let intervals=[[a,b]];if(forbidden){const [l,r]=forbidden;intervals=[];if(a<l)intervals.push([a,Math.min(b,l)]);if(b>r)intervals.push([Math.max(a,r),b])}
     for(const [lo,hi] of intervals){if(hi-lo<.07)continue;block(g,(lo+hi)*.5,(low+high)*.5,z,hi-lo,high-low,depth,grayJ(stoneGray),0,rr(-.010,.010),.036)}
    }
   }
 }
 const grayJ=(g)=>cl(g+rr(-.075,.065),.03,.98);
 function column(g,x,z,y,h,r=.47,gray=.76){
  block(g,x,y+.13,z,r*2.4,.26,r*2.4,grayJ(gray));for(let j=0;j<3;j++)cyl(g,x,y+.32+j*.11,z,r*(1.16-j*.07),r*(1.11-j*.07),.11,grayJ(gray),20);
  const geo=new T.CylinderGeometry(r*.82,r,h,40,9),p=geo.attributes.position;
  for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),a=Math.atan2(Z,X),f=(1-.10*(1-Math.pow(Math.max(0,Math.cos(a*16)),1.7)))*(1+.028*Math.sin(Math.PI*(Y/h+.5)));p.setXYZ(i,X*f,Y,Z*f)}geo.computeVertexNormals();
  put(g,'stone',geo,x,y+.55+h*.5,z,gray,1,1,1,0,0,0,.17);for(let k=1;k<=5;k++)cyl(g,x,y+.55+h*k/6,z,r*(1-.18*k/6)*1.015,r*(1-.18*k/6)*1.015,.018,gray*.73,32);
  cyl(g,x,y+.55+h+.13,z,r*.81,r*1.18,.26,gray,24);block(g,x,y+.55+h+.38,z,r*2.60,.24,r*2.60,grayJ(gray));
 }
 function radialTerrain(g,cx,cz,rx,rz,heightFn,shade=.44,radial=21,segments=88){const point=(i,j)=>{const a=j/segments*6.283185307,r=i/radial,outer=1+.09*(fbm(a*4.0+11,5)-.47),x=cx+Math.cos(a)*rx*r*outer,z=cz+Math.sin(a)*rz*r*outer;return [x,heightFn(x,z,r,a),z]};
   for(let i=0;i<radial;i++)for(let j=0;j<segments;j++){const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1);quad(g,'rock',a,d,c,b,shade+(fbm(a[0]*.17,a[2]*.18)-.4)*.24,.28)}
 }
 function cypress(g,x,y,z,h,shade=.31){
  limb(g,[x,y,z],[x,y+h*.36,z],h*.031,.31,h*.017,'leaf',8);
  const geo=new T.CylinderGeometry(.02,h*.115,h,18,19),p=geo.attributes.position;
  for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),f=Y/h+.5,a=Math.atan2(Z,X),r=h*.13*(Math.pow(Math.sin(Math.PI*cl(f*.98+.025,0,1)),.62)*(1-f*.26)+.03)*(.80+.37*hash(a*9+22,Y*12+x));p.setXYZ(i,Math.cos(a)*r+.10*Math.sin(f*5),Y,Math.sin(a)*r)}
  geo.computeVertexNormals();put(g,'leaf',geo,x,y+h*.54,z,shade,1,1,1,0,0,rr(-.04,.04),.33);
  for(let i=0;i<13;i++){const f=rr(.16,.83),a=rr(0,6.28),r=h*.092*Math.sin(f*Math.PI);put(g,'leaf',new T.IcosahedronGeometry(rr(.022,.052)*h,1),x+Math.cos(a)*r,y+f*h,z+Math.sin(a)*r,shade*rr(.8,1.25),1,1.6,.85,0,a,.08,.30)}
 }
 function bush(g,x,y,z,r,shade=.35){for(let i=0;i<7;i++){const a=rr(0,6.28),d=rr(.15,.6)*r;put(g,'leaf',new T.IcosahedronGeometry(r*rr(.32,.65),1),x+Math.cos(a)*d,y+r*rr(.13,.42),z+Math.sin(a)*d,shade*rr(.75,1.2),1.16,.67,1.0,.1,a,.15,.28)}}
 function grass(g,x,y,z,s=1){for(let i=0;i<5;i++){const a=rr(0,6.28),r=rr(.025,.09)*s,h=rr(.12,.40)*s,dx=Math.cos(a),dz=Math.sin(a);tri(g,'leaf',[x-dz*r,y,z+dx*r],[x+dz*r,y,z-dx*r],[x+dx*h*.44,y+h,z+dz*h*.44],rr(.24,.49),.16)}}
 function paver(g,x,y,z,w,d,t=.17,gray=.73,ang=0){block(g,x,y-t*.5,z,w,t,d,grayJ(gray),ang,0,.022)}
 // Tiny draped figures ground the scale without importing character models.
 function human(g,x,y,z,s=1,turn=0,gray=.54){
  const gg=new T.CylinderGeometry(.18*s,.28*s,.95*s,14,5),p=gg.attributes.position;
  for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),a=Math.atan2(Z,X),k=1+.10*Math.sin(a*8+Y*3);p.setXYZ(i,X*k,Y,Z*k*.72)}
  gg.computeVertexNormals();put(g,'stone',gg,x,y+.79*s,z,gray,1,1,1,0,turn,0,.13);
  for(const u of [-1,1])limb(g,[x+u*.10*s,y+.32*s,z],[x+u*.12*s,y+.025*s,z+u*.07*s],.065*s,.42,.055*s,'stone');
  put(g,'stone',new T.SphereGeometry(.15*s,10,8),x,y+1.40*s,z,.72,.9,1.12,.86);
  put(g,'leaf',new T.SphereGeometry(.153*s,9,7),x,y+1.47*s,z-.025*s,.29,.94,.63,1.0);
  for(const u of [-1,1]){const a=[x+u*.18*s,y+1.17*s,z],b=[x+u*.32*s,y+1.01*s,z+.08*s],c=[x+u*.37*s,y+.78*s,z+.14*s];limb(g,a,b,.075*s,gray,.06*s,'stone');limb(g,b,c,.055*s,.70,.038*s,'stone');}
 }
 function finish({width=85,angle=.44,elev=.65,shift=-14.8,targetY=4,targetZ=0,sun=[-35,43,34],power=2.8,fill=.66,shadow=2048}={}){
  for(const [,groups] of bins)for(const k in groups){const d=groups[k],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(d.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(d.n,3));g.setAttribute('color',new T.Float32BufferAttribute(d.c,3));g.computeBoundingSphere();const msh=new T.Mesh(g,mats[k]);msh.castShadow=msh.receiveShadow=true;d.g.add(msh)}
  const rx=Math.cos(angle),rz=-Math.sin(angle),target=V(rx*shift,targetY,targetZ+rz*shift),direction=V(Math.sin(angle),elev,Math.cos(angle));
  const camera=new T.OrthographicCamera(-width/2,width/2,width/3,-width/3,.1,240);camera.position.copy(target).addScaledVector(direction,73);camera.lookAt(target);camera.updateProjectionMatrix();
  const l=new T.DirectionalLight(0xffffff,power);l.position.set(...sun);l.castShadow=true;l.shadow.mapSize.set(shadow,shadow);Object.assign(l.shadow.camera,{left:-48,right:48,top:48,bottom:-48,near:1,far:140});l.shadow.bias=-.0005;l.shadow.normalBias=.04;l.target.position.set(0,2,0);l.target.updateMatrixWorld(true);
  const f=new T.HemisphereLight(0xffffff,0x414141,fill);return {back,mid,front,camera,target,lights:[l,f]}
 }
 return {back,mid,front,R,rr,cl,hash,vn,fbm,V,tri,quad,put,block,slab,cyl,rock,limb,timber,archstone,arch,masonry,grayJ,column,radialTerrain,cypress,bush,grass,paver,human,finish};
}

export function buildScene(T){
 // Acropolis gate: the path climbs around natural crag before entering a
 // fortified stone threshold. Successive wall terraces suggest protected trust.
 const S=studio(T,62341),{back,mid,front,rr,R,cl,fbm,V,tri,quad,put,block,slab,cyl,rock,limb,timber,arch,masonry,column,radialTerrain,cypress,bush,grass,paver,human,finish}=S;
 const yland=(x,z)=>{const f=cl((18-z)/24,0,1),r=Math.hypot(x/26,(z+2)/25);return -1.05+6.9*f*Math.pow(cl(1-r*.46,0,1),.70)+(fbm(x*.28,z*.30)-.5)*1.0};
 radialTerrain(back,9,-35,26,10,(x,z,r)=>-1+11*Math.pow(1-r,.64)*(.63+.48*fbm(x*.17,z*.16)),.29,18,70);
 radialTerrain(back,-8,-30,16,8,(x,z,r)=>-1.2+6.3*Math.pow(1-r,.67)*(.77+.40*fbm(x*.20,z*.15)),.33,15,62);
 radialTerrain(mid,0,-2,27,24,(x,z,r)=>yland(x,z)-3.4*Math.pow(cl((r-.75)/.25,0,1),2),.43,29,105);
 // Rough bedrock visible along the lower switchback and around the cliff edge.
 for(let i=0;i<235;i++){const a=rr(-2.12,2.12),r=rr(.72,.98),x=Math.sin(a)*26*r,z=-2+Math.cos(a)*24*r,y=yland(x,z)-2.8*Math.pow(cl((r-.75)/.25,0,1),2);rock(mid,x,y-.13,z,rr(.26,1.10),rr(.33,.54),rr(.6,.95),rr(.8,1.3));if(i%4===0)grass(mid,x,y+.1,z,rr(.8,1.5))}
 // A continuous winding paved climbing path, tiny edging stones and terraces.
 const centers=[[13,19],[11,14],[4.6,12.2],[-4,10.8],[-5.4,7],[-2.8,3.5],[0,1.4],[0,-2.9]];
 for(let i=0;i<centers.length-1;i++){
   const [a,b]=[centers[i],centers[i+1]],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,ang=Math.atan2(dx,dz),N=Math.ceil(L/.63);
   for(let j=0;j<N;j++){const t=(j+.5)/N,x=a[0]+dx*t,z=a[1]+dz*t,base=yland(x,z)+.20;
     // Raised block road deck with staggered polygonal limestone seams.
     for(let k=-2;k<=2;k++){const p=k*.48+(j%2)*.11,px=x+uz*p,pz=z-ux*p;block(mid,px,base-.14,pz,.46,.26,L/N-.024,rr(.62,.77),ang,0,.03)}
     for(const side of [-1,1]){const p=side*1.32;block(mid,x+uz*p,base+.02,z-ux*p,.31,.28,L/N*.96,rr(.62,.81),ang,0,.04)}
   }
 }
 const gateZ=-.3,gateY=yland(0,gateZ)+.34;
 // Broad, massive ashlar wall front, genuine arch aperture and voussoirs.
 const low=gateY-.55,top=gateY+7.0,doorBase=gateY,doorSpring=gateY+2.8,r=2.15;
 masonry(mid,-15.4,15.4,gateZ,low,top,1.70,.67,{cx:0,base:doorBase,spring:doorSpring,r},1.20,.54);
 arch(mid,0,doorSpring,gateZ+.04,r,.68,1.92,.83,17);
 for(const sign of [-1,1]){
  for(let j=0;j<6;j++)block(mid,sign*(r+.30),doorBase+.25+j*.47,gateZ+.92,.58,.45,.39,rr(.72,.87));
  block(mid,sign*(r+.36),doorBase+.12,gateZ+.95,1.0,.23,.55,.81);
  block(mid,sign*(r+.36),doorSpring-.08,gateZ+.91,1.10,.25,.52,.78);
 }
 block(mid,0,top+.12,gateZ,31.5,.25,2.02,.83);
 for(let x=-14.7;x<15.2;x+=1.80)block(mid,x,top+.71,gateZ,1.08,.92,1.33,rr(.63,.84));
 // High cylindrical/octagonal corner pylons, projecting battered courses.
 function tower(x,z,y,baseR,h,shade=.70){
   const sides=10;
   for(let row=0;row<Math.ceil(h/.52);row++){
    const y0=y+row*.52+.25,r=baseR*(1-.115*row/(h/.52));
    for(let n=0;n<sides;n++){
      const a=(n+.5*(row%2))*Math.PI*2/sides,arc=2*r*Math.sin(Math.PI/sides)-.03;
      block(mid,x+r*Math.cos(a),y0,z+r*Math.sin(a),arc,.495,.82,rr(shade-.09,shade+.08),Math.PI/2-a,0,.045);
    }
   }
   const ytop=y+h;
   cyl(mid,x,ytop+.13,z,baseR*.96,baseR*.94,.26,shade+.08,20);
   for(let i=0;i<10;i++){const a=i*Math.PI/5;block(mid,x+Math.cos(a)*baseR*.86,ytop+.65,z+Math.sin(a)*baseR*.86,.82,.80,.80,rr(shade-.02,shade+.12),Math.PI/2-a)}
   for(let k=0;k<3;k++){let yk=y+.75+k*h*.26;for(let i=0;i<10;i++){const a=i*Math.PI/5,r2=baseR*(1-.115*(yk-y)/h)+.12;block(mid,x+r2*Math.cos(a),yk,z+r2*Math.sin(a),2*r2*Math.sin(Math.PI/10)-.02,.13,.24,shade+.09,Math.PI/2-a)}}
 }
 tower(-9.6,gateZ+1.1,gateY-.65,2.30,8.6,.66);
 tower(9.6,gateZ+1.3,gateY-.62,2.48,9.3,.70);
 // Reinforcing angled wings rise from rock to the gate. Layered hill silhouette.
 for(const side of [-1,1]){
  for(let i=0;i<11;i++){const x=side*(14.7+i*.62),z=gateZ-0.75*i,y=yland(x,z)-.10,archH=3.3+.38*(1-i/11);
   for(let row=0;row<Math.floor(archH/.45);row++)block(mid,x,y+row*.45+.21,z,.87,.43,.95,rr(.61,.76),side*.75,0,.036);
   block(mid,x,y+archH,z,1.02,.18,1.15,.74,side*.75);
   if(i%2===0)block(mid,x,y+archH+.40,z,.62,.65,.8,.77,side*.75);
  }
 }
 // Secondary enclosure and a stone watchtower overlook the courtyard.
 const z2=-10.7,y2=yland(0,z2)+.10;
 masonry(mid,-12.6,16.8,z2,y2-.3,y2+4.9,1.3,.61,{cx:1,base:y2,spring:y2+1.7,r:1.3},1.14,.57);
 arch(mid,1,y2+1.7,z2+.03,1.3,.54,1.42,.75,13);block(mid,2.2,y2+5.0,z2,30.3,.22,1.61,.73);
 for(let x=-12;x<16.5;x+=1.65)block(mid,x,y2+5.5,z2,.96,.84,1.08,rr(.62,.76));
 // Rectangular watchtower with true recessed window and roof under eaves.
 const tx=11.0,tz=-12.2,ty=yland(tx,tz)+.18,tw=5.8,th=10;
 for(const zSign of [-1,1])masonry(mid,tx-tw*.5,tx+tw*.5,tz+zSign*2.45,ty-.3,ty+th,1.02,.70,zSign===1?{cx:tx,base:ty+7.0,spring:ty+8.4,r:.74}:null,1.0,.56);
 for(const xSide of [-1,1])for(let j=0;j<18;j++)for(let k=0;k<5;k++)block(mid,tx+xSide*2.54,ty+j*.55+.25,tz-2+k*.99,1.0,.53,.94,rr(.60,.76));
 arch(mid,tx,ty+8.4,tz+3.01,.74,.24,.37,.82,10);slab(mid,tx,ty+8.2,tz+1.74,1.43,2.43,.17,.23);
 block(mid,tx,ty+th+.1,tz,6.38,.36,6.4,.79);
 // Tiled pitched roof, framed rafters and ribs.
 for(const s of [-1,1]){
  let ww=3.46,ph=1.61,L=Math.hypot(ww,ph),ang=Math.atan2(ph,ww);
  put(mid,'stone',new T.BoxGeometry(L,.24,6.65),tx+s*ww*.5,ty+th+.40+ph*.5,tz,.62,1,1,1,0,0,-s*ang,.21);
  for(let i=0;i<16;i++)put(mid,'stone',new T.BoxGeometry(L,.12,.21),tx+s*ww*.5,ty+th+.59+ph*.5,tz-3.15+i*.42,.70,1,1,1,0,0,-s*ang,.15);
 }
 const pedShape=new T.Shape([new T.Vector2(-3.05,0),new T.Vector2(3.05,0),new T.Vector2(0,1.46)]);
 put(mid,'stone',new T.ExtrudeGeometry(pedShape,{depth:.4,bevelEnabled:false}),tx,ty+th+.33,tz+2.88,.69);
 for(let x=-14;x<9;x+=1.25)for(let j=0;j<3;j++)block(mid,x,yland(x,-15)+j*.48+.18,-15.3,1.22,.45,1.3,rr(.63,.75));
 // Small portico and courtyard pavers glimpsed through the arch.
 for(let z=-8.4;z<-2;z+=.85)for(let x=-6.5;x<6.6;x+=1.0)if(R()>.12)paver(mid,x,yland(x,z)+.32,z,.96,.80,.18,.70);
 for(const x of [-4,-2,2,4])column(mid,x,-7.3,yland(x,-7.3)+.15,2.8,.23,.68);
 block(mid,0,yland(0,-7.3)+3.64,-7.3,9,.35,1.22,.74);
 human(mid,-.75,gateY+.02,gateZ+1.75,.94,.1,.58);human(mid,2.8,yland(2.8,-5.4)+.30,-5.4,.87,0,.61);
 for(const [x,z,h] of [[-20,-12,6],[-17,-18,7.4],[-12,-18,6.0],[2,-18,5.5],[18,-11,7.5],[19,-5,6.2],[24,-9,5.8],[-19,5,4.5]])cypress(back,x,yland(x,z)-.24,z,h,rr(.25,.37));
 for(let i=0;i<68;i++){const a=rr(-2.9,2.9),r=rr(.70,.94),x=Math.sin(a)*26*r,z=Math.cos(a)*24*r-2;if(Math.abs(x)<7&&z>0)continue;bush(mid,x,yland(x,z)-.35,z,rr(.31,.75),rr(.26,.39))}
 for(let i=0;i<22;i++){const x=rr(18,26),z=rr(14,21);rock(front,x,yland(x,z)-1.1,z,rr(.36,1.2),rr(.40,.59),rr(.55,.8))}
 for(const [x,z,h] of [[23,19,6],[25,16,6.5]])cypress(front,x,yland(x,z)-1.5,z,h,.32);
 return finish({width:83,angle:.51,elev:.58,shift:-15.3,targetY:6,targetZ:-2,sun:[-34,42,29],power:2.8,fill:.62});

}
