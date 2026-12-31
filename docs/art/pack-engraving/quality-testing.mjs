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
 // Observatory of measures: an elevated marble courtyard, a major bronze
 // armillary sphere, carved dial, balance and a row of standards. Proof and
 // calibration are embodied by actual classical instruments and architecture.
 const S=studio(T,48161),{back,mid,front,R,rr,cl,fbm,tri,quad,put,block,slab,cyl,rock,limb,timber,arch,masonry,column,radialTerrain,cypress,bush,grass,paver,human,finish}=S;
 radialTerrain(back,4,-32,28,10,(x,z,r)=>-1+11.0*Math.pow(1-r,.62)*(.67+.38*fbm(x*.19,z*.20)),.31,18,80);
 radialTerrain(back,20,-25,16,11,(x,z,r)=>-1.2+6.5*Math.pow(1-r,.66)*(.75+.43*fbm(x*.20,z*.20)),.34,17,62);
 const hill=(x,z,r)=>-1.7+3.9*Math.pow(cl(1-r,0,1),.65)+(.55+1.2*r)*(fbm(x*.38,z*.39)-.48);
 radialTerrain(mid,0,0,23.5,24,hill,.43,26,90);
 // An elevated circular observatory site, open to the horizon.
 // Concentric terraces carved into weathered bedrock, with a rear crescent of
 // masonry and isolated observation pylons instead of a repeated stoa.
 const y=2.76;
 for(let i=0;i<4;i++)cyl(mid,0,.82+i*.48,-.4,17.75-i*.56,17.62-i*.56,.48,.49+i*.033,100);
 cyl(mid,0,y-.12,-.4,15.82,15.82,.24,.56,108);
 // Wide annular stone perimeter; darker, irregular paving near the instruments.
 const P0=(r,a,h)=>[Math.sin(a)*r,h,-.4+Math.cos(a)*r];
 for(let j=0;j<8;j++){
  let r0=5.4+j*1.18,r1=r0+1.16,n=Math.ceil(r1*5);
  for(let i=0;i<n;i++){const a0=(i+.11*(j%2))*2*Math.PI/n+.005,a1=(i+1+.11*(j%2))*2*Math.PI/n-.005;
    quad(mid,'stone',P0(r0,a0,y+.025),P0(r1,a0,y+.025),P0(r1,a1,y+.025),P0(r0,a1,y+.025),rr(.52,.68),.18);
  }
 }
 // The perimeter parapet survives just around the rear crescent. Near side
 // remains open to show the astronomical sight line and calibrated markers.
 for(let i=0;i<39;i++){
   const a=Math.PI*.58+i*(Math.PI*.84/38),x=Math.sin(a)*14.8,z=Math.cos(a)*14.8-.4;
   for(let row=0;row<4;row++){
    if(row===3&&((i+3)%8===0||R()<.12))continue;
    block(mid,x,y+.20+row*.46,z,1.02,.44,.85,rr(.52,.69),a,0,.045);
   }
   if(i%4!==2)block(mid,x,y+1.93,z,1.11,.20,1.05,rr(.67,.78),a);
 }
 // A small masonry observation turret stands away from the dominant sphere.
 const tx=7.8,tz=-9.65,ty=y,tR=3.4;
 for(let j=0;j<3;j++)cyl(mid,tx,ty+.12+j*.26,tz,tR+.66-j*.20,tR+.60-j*.20,.25,.65,40);
 for(let row=0;row<11;row++){
  const r=tR*(1-.06*row/11),b=ty+.78+row*.49;
  for(let i=0;i<19;i++){
    const a=(i+.5*(row%2))*2*Math.PI/19;
    if(row<6&&Math.abs(Math.sin(a))<.35&&Math.cos(a)>.25)continue;
    if(row>5&&row<10&&(i===4||i===13))continue;
    block(mid,tx+Math.sin(a)*r,b+.245,tz+Math.cos(a)*r,2*r*Math.sin(Math.PI/19)-.025,.47,.74,rr(.59,.73),a,0,.034);
  }
 }
 const turretTop=ty+6.25;
 cyl(mid,tx,turretTop,tz,tR+.18,tR+.18,.32,.79,45);
 for(let i=0;i<20;i++){const a=i*2*Math.PI/20;block(mid,tx+Math.sin(a)*tR*.92,turretTop+.38,tz+Math.cos(a)*tR*.92,.76,.73,.60,rr(.66,.79),a)}
 // Small stone stair rises along the turret to an open astronomical balcony.
 for(let i=0;i<11;i++){const a=-.75-i*.16,h=ty+.3+i*.37,r=tR+1.3;block(mid,tx+Math.sin(a)*r,h,tz+Math.cos(a)*r,1.13,.35,.74,.74,a);}
 // Three isolated square pillars anchor far observation azimuths, without a
 // continuous roof or colonnade competing with the calibrated sphere.
 for(const [x,z,h] of [[-10.7,-8.1,3.5],[-7.4,-11.5,3.0],[.2,-13.3,2.8]]){
   block(mid,x,y+.15,z,1.76,.30,1.76,.70);
   for(let j=0;j<Math.ceil(h/.49);j++)block(mid,x,y+.31+j*.48,z,1.08,.46,1.08,rr(.57,.73),0,rr(-.012,.012),.035);
   block(mid,x,y+h+.38,z,1.56,.28,1.53,.82);
   put(mid,'stone',new T.SphereGeometry(.34,12,10),x,y+h+.67,z,.80,.82,1.05,.82);
 }
 // Vast circular dial occupies a calibrated working terrace. Concentric
 // marble ashlar segments and an engraved radial scale without text.
 const cx=-1.20,cz=1.8,base=y;
 function dialRing(r0,r1,y0,y1,n,gray){
  const P=(r,a,h)=>[cx+Math.sin(a)*r,h,cz+Math.cos(a)*r];
  for(let i=0;i<n;i++){const a=i*2*Math.PI/n+.006,b=(i+1)*2*Math.PI/n-.006;
   quad(mid,'stone',P(r0,a,y1),P(r1,a,y1),P(r1,b,y1),P(r0,b,y1),gray*rr(.91,1.09),.20);
   quad(mid,'stone',P(r1,a,y0),P(r1,b,y0),P(r1,b,y1),P(r1,a,y1),gray*.84,.18);
   quad(mid,'stone',P(r0,a,y0),P(r0,a,y1),P(r0,b,y1),P(r0,b,y0),gray*.80,.14);
  }
 }
 cyl(mid,cx,base+.24,cz,7.9,7.9,.47,.72,84);
 dialRing(0.1,6.60,base+.47,base+.62,48,.77);
 dialRing(6.61,7.42,base+.47,base+.69,70,.83);
 dialRing(7.43,7.83,base+.48,base+.82,72,.69);
 for(let i=0;i<72;i++){
  const a=i*2*Math.PI/72,major=i%6===0,len=major?.88:.48,r0=6.52;
  const x0=cx+Math.sin(a)*(r0-len),z0=cz+Math.cos(a)*(r0-len),x1=cx+Math.sin(a)*(r0+.03),z1=cz+Math.cos(a)*(r0+.03);
  limb(mid,[x0,base+.635,z0],[x1,base+.635,z1],major?.037:.020,.26,major?.032:.018,'dark',7);
 }
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6;limb(mid,[cx+Math.sin(a)*1.10,base+.634,cz+Math.cos(a)*1.10],[cx+Math.sin(a)*5.6,base+.634,cz+Math.cos(a)*5.6],.025,.35,.025,'dark',6);
 }
 // Sculpted stepped plinth and monumental armillary rings, built from
 // genuine intersecting tubular geometry and decorative engraved scale.
 for(let j=0;j<3;j++)cyl(mid,cx,base+.83+j*.28,cz,2.28-j*.35,2.19-j*.36,.27,.77,28);
 cyl(mid,cx,base+1.82,cz,1.24,1.12,.55,.73,36);
 column(mid,cx,cz,base+2.02,2.25,.67,.75);
 const oy=base+9.25,rad=4.93;
 const torus=(rad,pipe,rx,ry,rz,g)=>put(mid,'dark',new T.TorusGeometry(rad,pipe,10,88),cx,oy,cz,g,1,1,1,rx,ry,rz,.22);
 torus(rad,.260,0,0,0,.78);torus(rad+.02,.230,Math.PI*.5,0,0,.73);torus(rad-.05,.195,.50,.79,.32,.76);torus(rad-.10,.180,.57,-.91,-.46,.68);
 torus(rad-.42,.108,Math.PI*.5,0,.40,.83);
 // Polar axle and faint scale etchings on the front-most ring.
 const poleDir=[.38,.88,.16],L=5.65;
 limb(mid,[cx-poleDir[0]*L,oy-poleDir[1]*L,cz-poleDir[2]*L],[cx+poleDir[0]*L,oy+poleDir[1]*L,cz+poleDir[2]*L],.18,.82,.165,'dark',12);
 for(let i=0;i<64;i++){
  const a=i*2*Math.PI/64,len=(i%8===0?.46:.24),out=rad+.23;
  limb(mid,[cx+Math.cos(a)*(out-len),oy+Math.sin(a)*(out-len),cz+.19],[cx+Math.cos(a)*out,oy+Math.sin(a)*out,cz+.10],.057,.93,.046,'stone',7);
 }
 put(mid,'stone',new T.SphereGeometry(1.04,26,18),cx,oy,cz,.79,1,1,1,0,0,0,.17);
 // Measured balance on a separate stone platform beside the dial.
 const bx=10.0,bz=4.1,by=y+.95;
 for(let j=0;j<3;j++)block(mid,bx,base+.14+j*.27,bz,3.4-.4*j,.26,2.95-.4*j,.77);
 cyl(mid,bx,by+.18,bz,.89,.59,.36,.68,20);
 limb(mid,[bx,by+.32,bz],[bx,by+4.04,bz],.19,.72,.12,'dark',12);
 put(mid,'stone',new T.SphereGeometry(.26,12,10),bx,by+3.95,bz,.82);
 timber(mid,[bx-2.55,by+3.91,bz],[bx+2.55,by+3.91,bz],.22,.76);
 for(const side of [-1,1]){
  const x=bx+side*2.36,pan=by+1.79;
  for(let j=0;j<3;j++){const a=j*Math.PI*2/3;limb(mid,[x,by+3.94,bz],[x+.66*Math.cos(a),pan+.12,bz+.66*Math.sin(a)],.044,.83,.037,'dark',7);}
  cyl(mid,x,pan,bz,.71,.91,.25,.80,32,'dark');
  for(let j=0;j<(side>0?3:2);j++)cyl(mid,x-.29+j*.27,pan+.18,bz+.08,.13,.12,.25,.73,12,'stone');
 }
 // Three graduated stone columns/weights show a repeated experimental setup.
 for(let i=0;i<5;i++){
  const x=-11.7+i*.82,z=-3.9;block(mid,x,y+.14,z,.65,.27,.66,.75);cyl(mid,x,y+.42+i*.16,z,.18+.026*i,.18+.026*i,.42+.32*i,.68+i*.022,18);
  for(let k=0;k<i+3;k++)cyl(mid,x,y+.30+k*.16,z,.20+.026*i,.20+.026*i,.032,.44,18);
 }
 // Open faced stair at the near edge, chiselled retaining stones beneath.
 for(let j=0;j<6;j++)for(let i=0;i<16;i++)block(mid,-7.5+i*.95,.56+j*.37,15.9-j*.61,.92,.36,.59,.73);
 for(const [x,z,h] of [[-19,-10,5.7],[-17,-15,6.5],[-10,-21,5.3],[12,-20,6],[18,-17,7.1],[20,-15,6.7],[24,-11,5.8]])cypress(back,x,1.4,z,h,rr(.25,.35));
 human(mid,-11.3,y,-.7,.94,-.12,.56);human(mid,7.0,y,-4.1,.87,.20,.61);
 for(let i=0;i<90;i++){const a=rr(0,6.28),r=rr(.80,.98),x=Math.cos(a)*23.5*r,z=Math.sin(a)*24*r,yy=hill(x,z,r);if(Math.abs(x)<17&&Math.abs(z)<16)continue;rock(mid,x,yy-.12,z,rr(.20,.75),rr(.35,.54));if(i%5===0)grass(mid,x,yy+.09,z,rr(.70,1.4))}
 for(let i=0;i<25;i++){const x=rr(17,23),z=rr(14,21),r=Math.hypot(x/23.5,z/24);rock(front,x,hill(x,z,cl(r,0,1))-.23,z,rr(.28,1.03),rr(.35,.56));if(i%4===0)bush(front,x,hill(x,z,cl(r,0,1)),z,rr(.35,.66),.30);}
 cypress(front,22.3,1.0,14.3,4.9,.30);
 return finish({width:73,angle:.44,elev:.59,shift:-12.9,targetY:7.2,targetZ:-.4,sun:[-36,47,30],power:2.8,fill:.68});

}
