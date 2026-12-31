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
 // Ancient hydraulic gallery: a cutaway stone cistern, three descending
 // feeding channels, tiered reservoirs and visible rivulets. Storage and flow.
 const S=studio(T,72071),{back,mid,front,R,rr,cl,fbm,tri,quad,put,block,slab,cyl,rock,limb,timber,arch,masonry,column,radialTerrain,cypress,bush,grass,paver,human,finish}=S;
 radialTerrain(back,12,-25,24,12,(x,z,r)=>-1+8.7*Math.pow(1-r,.63)*(.65+.43*fbm(x*.22,z*.17)),.32,18,74);
 // Built into a rocky mesa; keep the front open as an architectural cutaway.
 const rockGround=(x,z,r)=>-2.2+5.0*Math.pow(1-r,.65)*(.70+.45*fbm(x*.21,z*.25))+(fbm(x*.65,z*.69)-.48)*.80;
 for(const side of [-1,1])radialTerrain(mid,side*20.0,-2.0,6.4,20,rockGround,.41,20,70);
 radialTerrain(back,0,-22,23,6.5,(x,z,r)=>-.9+6.3*Math.pow(1-r,.71)*(.79+.38*fbm(x*.22,z*.22)),.37,17,74);
 // Actual bottom slab, retaining wall masonry and cut edge of the sunk reservoir.
 slab(mid,0,-1.30,-2.25,34.4,1.0,30.3,.48);
 function retaining(x0,x1,z,y0,y1,d=1.45){masonry(mid,x0,x1,z,y0,y1,d,.61,null,1.18,.52);block(mid,(x0+x1)*.5,y1+.12,z,x1-x0+.25,.24,d+.38,.77)}
 retaining(-17.5,17.5,-16.3,-.95,5.5,1.75);
 for(const side of [-1,1]){
   for(let z=-15.2;z<12.5;z+=1.11){const h=5.2-cl((z+6)/19,0,1)*2.4;
     for(let y=-.85;y<h-.1;y+=.53)block(mid,side*17.05,y+.26,z,1.68,.51,1.07,rr(.58,.74),0,0,.042);
     block(mid,side*17.05,h+.11,z,1.92,.22,1.09,.77);
   }
   // Fractured sides of exposed cliff with layered irregular chisel blocks.
   for(let i=0;i<65;i++){const x=side*rr(18.5,23.5),z=rr(-16,13),r=Math.hypot((x-side*20)/6.4,(z+2)/20),y=rockGround(x,z,cl(r,0,1));rock(mid,x,y,z,rr(.22,.88),rr(.35,.53),rr(.62,.92));if(i%6===0)grass(mid,x,y+.18,z,rr(.8,1.4));}
 }
 // Terraced walking pavement wrapped around the main circular basin.
 const poolX=0,poolZ=1.8;
 for(let z=-14.7;z<12.2;z+=.95)for(let x=-16; x<16.2;x+=1.06){const d=Math.hypot(x-poolX,z-poolZ);
  if(d<9.7)continue;
  const y=2.05+.08*Math.sin(z*.23);paver(mid,x+(Math.floor(z*1.05)%2)*.062,y,z,1.02,.91,.19,.72);
 }
 for(let z=-14.2;z<13;z+=1.30)for(let x=-16.1;x<16.4;x+=1.36){if(Math.hypot(x-poolX,z-poolZ)<8.0)continue;block(mid,x,.59,z,1.34,2.40,1.28,.49,0,0,.025);} // supporting masonry leaves a real circular cavity
 // Water chamber is lower than the walkway. Ring solids have real radial thickness.
 function ringBlock(r0,r1,a0,a1,y0,y1,gray){
   const P=(r,a,y)=>[poolX+Math.sin(a)*r,y,poolZ+Math.cos(a)*r],N=3;
   for(let k=0;k<N;k++){const a=a0+(a1-a0)*k/N,b=a0+(a1-a0)*(k+1)/N;
    quad(mid,'stone',P(r0,a,y1),P(r1,a,y1),P(r1,b,y1),P(r0,b,y1),gray,.18);
    quad(mid,'stone',P(r0,a,y0),P(r0,a,y1),P(r0,b,y1),P(r0,b,y0),gray*.79,.20);
    quad(mid,'stone',P(r1,a,y0),P(r1,b,y0),P(r1,b,y1),P(r1,a,y1),gray*.89,.17);
   }
   for(const a of [a0,a1])quad(mid,'stone',P(r0,a,y0),P(r1,a,y0),P(r1,a,y1),P(r0,a,y1),gray*.90,.13);
 }
 // Basin inset appears as dark interior inside the polygon terraces; water sits
 // within the excavated cavity and below the surrounding pale curb.
 const waterY=1.18;
 cyl(mid,poolX,waterY-.145,poolZ,8.0,8.0,.28,.36,112,'dark');
 for(let j=0;j<5;j++){
  let r0=7.4+j*.47,r1=r0+.46,y0=waterY-.18+j*.12,y1=waterY+.02+j*.20,n=58;
  for(let i=0;i<n;i++){const a0=i*2*Math.PI/n+.005,a1=(i+1)*2*Math.PI/n-.005;ringBlock(r0,r1,a0,a1,y0,y1,rr(.57,.79));}
 }
 for(let i=0;i<66;i++){
  const a0=i*2*Math.PI/66+.005,a1=(i+1)*2*Math.PI/66-.005;
  ringBlock(9.66,10.12,a0,a1,waterY+.76,waterY+1.06,rr(.71,.85));
 }
 // The water surface is sculpted as a mirror broken by overlapping, long,
 // softly curved highlight ribbons. Upward normals face the incident light.
 function waterBand(x,z,w,th,gray,phase=0){
   const n=7;for(let j=0;j<n;j++){
     const t=j/n,u=(j+1)/n,xa=x+(t-.5)*w,xb=x+(u-.5)*w,
       za=z+.055*Math.sin(t*5.6+phase),zb=z+.055*Math.sin(u*5.6+phase);
     if(Math.hypot(xa-poolX,za-poolZ)>7.27||Math.hypot(xb-poolX,zb-poolZ)>7.27)continue;
     quad(mid,'dark',[xa,waterY+.025,za],[xa,waterY+.025,za+th],[xb,waterY+.025,zb+th],[xb,waterY+.025,zb],gray,.07);
   }
 }
 for(let k=0;k<31;k++){
   const z=poolZ-6.85+k*.44,lim=Math.sqrt(Math.max(0,7.2**2-(z-poolZ)**2));
   // Directional bands vary with the depth and overhead arcade reflections.
   const g=.71+.14*Math.sin(k*.81+1.6);
   for(let i=0;i<4;i++){
     let x=rr(-lim+.05,lim-.05),w=Math.min(rr(.62,3.25),2*(lim-Math.abs(x)));
     if(w>.16)waterBand(x,z+rr(-.11,.11),w,rr(.08,.20),cl(g+rr(-.12,.09),.58,.96),rr(0,6.28));
   }
 }
 for(let i=0;i<70;i++){const a=rr(0,6.28),r=rr(.8,7.1),x=Math.sin(a)*r,z=poolZ+Math.cos(a)*r;waterBand(x,z,rr(.20,.66),rr(.03,.07),rr(.45,.69),rr(0,6.28));}
 // Ripple rings are segmented curves on the surface, not unrelated wire lines.
 function ripple(x,z,rad,gray,th=.07){
   for(let i=0;i<46;i++){
     const a=i*2*Math.PI/46,b=(i+1)*2*Math.PI/46;
     if((i+Math.round(rad*5))%6===0)continue;
     const p=(r,t)=>[x+r*Math.cos(t),waterY+.031,z+r*Math.sin(t)];
     if(Math.hypot(x+rad*Math.cos(a)-poolX,z+rad*Math.sin(a)-poolZ)>7.15)continue;
     quad(mid,'dark',p(rad,a),p(rad,b),p(rad+th,b),p(rad+th,a),gray,.07);
   }
 }
 for(let i=0;i<4;i++)ripple(poolX,poolZ,1.52+i*.48,.83-i*.055,.09-i*.008);
 // A stone mixing chamber at the convergence point, shallow central fountain.
 for(let i=0;i<20;i++){const a0=i*Math.PI/10+.014,a1=(i+1)*Math.PI/10-.014;ringBlock(.80,1.30,a0,a1,waterY-.08,waterY+.34,rr(.66,.84));}
 cyl(mid,poolX,waterY+.38,poolZ,.52,.47,.40,.74,24);cyl(mid,poolX,waterY+.60,poolZ,.48,.67,.15,.81,24);
 for(let i=0;i<18;i++){const a=i*Math.PI/9,dx=Math.sin(a),dz=Math.cos(a);limb(mid,[poolX+.45*dx,waterY+.63,poolZ+.45*dz],[poolX+.82*dx,waterY+.40,poolZ+.82*dz],.028,.67,.016,'dark',6)}
 // Three physically descending channels. Upper water starts in the rear gallery
 // and appears as a runnel between cut limestone walls, then cascades over lip.
 function feed(ax,az,bx,bz,startY,endY,width=1.28){
  const dx=bx-ax,dz=bz-az,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,n=Math.ceil(L/.75),ry=Math.atan2(dx,dz);
  const side=(t,p,y)=>[ax+dx*t+uz*p,y,az+dz*t-ux*p];
  for(let j=0;j<n;j++){
   const lo=j/n,hi=(j+1)/n,t=(lo+hi)*.5,x=ax+dx*t,z=az+dz*t,y=startY+(endY-startY)*t;
   block(mid,x,y-.20,z,width+.82,.36,L/n-.012,.66,ry);
   for(const sign of [-1,1])block(mid,x+sign*uz*(width*.5+.21),y+.16,z-sign*ux*(width*.5+.21),.40,.66,L/n-.022,rr(.66,.83),ry);
   const ya=startY+(endY-startY)*lo+.03,yb=startY+(endY-startY)*hi+.03;
   quad(mid,'dark',side(lo,-width*.49,ya),side(hi,-width*.49,yb),side(hi,width*.49,yb),side(lo,width*.49,ya),.46,.05);
   for(let k=-1;k<=1;k++){
     const p=k*width*.28,tt=lo+.12/n+k*.06/n,te=Math.min(hi,tt+.64/n);
     quad(mid,'dark',side(tt,p-.06,y+.058),side(te,p-.035,y+.058),side(te,p+.043,y+.058),side(tt,p+.075,y+.058),rr(.70,.94),.06);
   }
   quad(mid,'dark',side(t-.018,-width*.43,y+.064),side(t+.003,-width*.43,y+.064),side(t+.003,width*.43,y+.064),side(t-.018,width*.43,y+.064),.70,.05);
  }
  // Lip opening lies above basin curb. A bright fall is made from actual slender stream ribbons.
  const lip=[bx,endY+.02,bz];for(let i=0;i<15;i++){const p=(i/14-.5)*width*.82;
   const sx=bx+uz*p,sz=bz-ux*p;limb(mid,[sx,endY+.02,sz],[sx+ux*1.04,waterY+.10,sz+uz*1.04],rr(.035,.065),rr(.75,.96),rr(.025,.047),'dark',6);}
  for(let i=0;i<3;i++)ripple(bx+ux*1.1,bz+uz*1.1,.25+i*.35,.91-i*.11,.087);
  block(mid,ax,startY+.13,az,width+1.0,.34,.58,.78,ry);
 }
 feed(-12.65,-12.1,-6.85,-3.2,4.38,waterY+1.09,1.15);
 feed(0,-14.3,0,-6.85,4.44,waterY+1.11,1.40);
 feed(12.65,-12.1,6.85,-3.2,4.38,waterY+1.09,1.15);
 // Rear underground gallery: broken vault bays, arch masonry, columns and
 // recessed actual niches where feeding water entered.
 const galleryZ=-13.6,gy=2.9,spring=6.2,r=2.28;
 for(const cx of [-10.7,0,10.7]){
  masonry(mid,cx-4.75,cx+4.75,galleryZ,gy-.35,10.6,1.28,.65,{cx,base:gy,spring,r},1.07,.50);
  arch(mid,cx,spring,galleryZ+.15,r,.56,1.73,.80,15);
  // Dark recess back; masonry opening remains real from this view.
  slab(mid,cx,gy+2.26,galleryZ-1.17,4.50,4.52,.19,.23);
  slab(mid,cx,gy+4.67,galleryZ-1.19,3.20,.39,.18,.29);
  for(const side of [-1,1]){column(mid,cx+side*3.30,galleryZ+1.05,gy-.11,5.10,.39,.72);}
  block(mid,cx,10.72,galleryZ,9.85,.34,2.32,.79);
  // Broken barrel vault segment spanning deeper rear section, no overhead roof concealing view.
  for(let k=0;k<5;k++){const z=galleryZ-1.22-k*.52;arch(back,cx,spring,z,r,.48,.48,.54,15);}
  for(let k=0;k<4;k++)block(mid,cx,gy-.15-k*.15,galleryZ+1.6+k*.27,4.9+k*.30,.18,.51,.72);
 }
 // Near cut edge features stone descending steps and interrupted railing.
 for(let k=0;k<4;k++)for(let i=0;i<6;i++)block(mid,-13.9+i*.82,1.04+k*.32,11.9-k*.86,.78,.31,.83,rr(.66,.84));
 for(let x=-16.7;x<16.8;x+=1.1){if(x>-7&&x<7)continue;block(mid,x,1.48,13.0,1.07,1.0,.67,rr(.52,.70));block(mid,x,2.10,13.0,1.08,.24,.93,.77)}
 for(const [x,z] of [[-13,4.8],[12.6,4.2],[-12,-6],[13,-6]]){cyl(mid,x,2.25,z,.43,.48,.34,.72,18);cyl(mid,x,2.57,z,.48,.21,.31,.64,18)}
 human(mid,12.4,2.14,5.9,.94,.5,.55);human(mid,-11.4,2.14,-2.4,.85,-.15,.56);
 for(const [x,z,h] of [[-21,-16,6.2],[-19,-19,7.4],[18,-17,7.1],[20,-19,5.6],[24,-12,6.2],[26,-10,4.8]])cypress(back,x,3.1,z,h,rr(.27,.36));
 for(let i=0;i<25;i++){const x=rr(17,24),z=rr(10,18),r=Math.hypot((x-20)/6.4,(z+2)/20);rock(front,x,rockGround(x,z,cl(r,0,1)),z,rr(.30,1.1),rr(.38,.55));if(i%4===0)bush(front,x,rockGround(x,z,cl(r,0,1)),z,rr(.29,.67),.32)}
 cypress(front,23,1.1,13,4.9,.30);
 return finish({width:80,angle:.52,elev:.88,shift:-14.3,targetY:4.6,targetZ:-.8,sun:[-37,47,28],power:2.75,fill:.68});

}
