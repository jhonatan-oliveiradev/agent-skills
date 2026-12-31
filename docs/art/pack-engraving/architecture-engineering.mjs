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
 // The stone arc of a Roman-era aqueduct spans a ravine. Its final arch
 // rises out of timber centering: structural decisions rendered as scenery.
 const S=studio(T,91834),{back,mid,front,R,rr,cl,fbm,tri,quad,put,block,slab,cyl,rock,limb,timber,arch,masonry,column,radialTerrain,cypress,bush,grass,paver,human,finish}=S;
 const start=-21.1,end=21.1,axisZ=-3.8,base=-3.15,spring=5.05,r=3.85,top=11.65;
 // Rugged headlands carved by water, and distant low hills.
 const leftLevel=(x,z,r0)=>-2.15+8.35*Math.pow(cl(1-r0,0,1),.70)*(.70+.50*fbm(x*.25,z*.19))+(fbm(x*.72,z*.68)-.45)*1.25;
 const rightLevel=(x,z,r0)=>-2.05+9.4*Math.pow(cl(1-r0,0,1),.70)*(.76+.45*fbm(x*.22,z*.18))+(fbm(x*.71,z*.65)-.45)*1.35;
 radialTerrain(back,8,-29,32,12,(x,z,r0)=>-2+11*Math.pow(1-r0,.70)*(.64+.52*fbm(x*.17,z*.18)),.31,18,80);
 radialTerrain(mid,-22,-2,12,20,leftLevel,.44,24,82);
 radialTerrain(mid,22,-1,12,20,rightLevel,.44,24,82);
 // River follows a softly winding course between the banks, cut short at foreground.
 let left=[],right=[];for(let i=0;i<=41;i++){const z=-25+i*1.32,x=2.3*Math.sin(z*.11)+1.6*Math.sin(z*.04),w=4.0+.60*Math.sin(z*.29);left.push([x-w,-2.75,z]);right.push([x+w,-2.75,z]);}
 for(let i=0;i<left.length-1;i++)quad(mid,'dark',left[i],left[i+1],right[i+1],right[i],.17,.035);
 for(let i=0;i<88;i++){const z=rr(-22,26),center=2.3*Math.sin(z*.11)+1.6*Math.sin(z*.04),x=center+rr(-3.6,3.6),len=rr(.17,1.09),v=rr(.20,.43);
   quad(mid,'dark',[x,-2.73,z],[x+len,-2.73,z+.04],[x+len+.02,-2.73,z+.085],[x-.02,-2.73,z+.05],v,.03)}
 for(let i=0;i<170;i++){const side=R()<.5?-1:1,z=rr(-19,20),x=side*rr(8.5,23),cx=side*22,cz=side<0?-2:-1,rad=Math.hypot((x-cx)/12,(z-cz)/20),y=(side<0?leftLevel:rightLevel)(x,z,cl(rad,0,1));
   rock(mid,x,y-.12,z,rr(.22,1.25),rr(.32,.55),rr(.60,1.2),rr(.75,1.25));if(i%5===0)grass(mid,x,y+.08,z,rr(.65,1.40));}
 const centers=[-16.5,-8.25,0,8.25,16.5];
 // Five masonry openings: piers and springers are modeled load-bearing stone.
 const allGaps=centers.map(cx=>({cx,base:base-1,spring,r}));
 const unit=1.19,rh=.54;
 for(let zSign of [-1,1]){
   for(let row=0,y=base;y<top-.04;y+=rh,row++){
    const lo=y+.012,hi=Math.min(top,y+rh-.015),th=hi-lo;
    for(let x=start-unit*(row%2*.5);x<end;x+=unit){
      let ints=[[Math.max(start,x+.022),Math.min(end,x+unit-.022)]];
      for(const cx of centers){if(lo>=spring+r)continue;const yy=Math.max(0,lo-spring),off=Math.sqrt(Math.max(0,r*r-yy*yy))-.015;
        const l=cx-off,rrr=cx+off,newI=[];
        for(const[a,b]of ints){if(a<l)newI.push([a,Math.min(b,l)]);if(b>rrr)newI.push([Math.max(a,rrr),b])}ints=newI;
      }
      for(const[a,b]of ints)if(b-a>.06)block(mid,(a+b)*.5,(lo+hi)*.5,axisZ+zSign*.78,b-a,th,1.59,rr(.61,.78),0,rr(-.011,.011),.035);
    }
   }
   // voussoirs with actual thickness, not a surface outline.
   for(const cx of centers)arch(mid,cx,spring,axisZ+zSign*.84,r,.53,1.72,.82,19);
 }
 // Broad pier footings and battered breakwaters beneath the arches.
 const piers=[-20.65,-12.375,-4.125,4.125,12.375,20.65];
 for(const x of piers){
  for(let j=0;j<5;j++)block(mid,x,base+.11+j*.35,axisZ,1.95-.09*j,.34,3.60-.12*j,rr(.55,.74),0,0,.065);
  for(let j=0;j<10;j++){const y=base+1.62+j*.55;block(mid,x,y,axisZ+1.69,1.11,.53,.44,rr(.63,.77),0,0,.026)}
  block(mid,x,spring-.22,axisZ,1.42,.30,3.4,.81);block(mid,x,spring+.08,axisZ,1.35,.19,3.2,.74);
 }
 // Carried channel and parapet display the engineering continuity.
 for(let x=start+.56;x<end;x+=1.10){block(mid,x,top+.11,axisZ,1.07,.25,3.58,rr(.72,.85));block(mid,x,top+.42,axisZ,1.07,.34,2.40,rr(.64,.80));}
 for(const side of [-1,1]){
  for(let x=start+.52;x<end;x+=1.05){
   block(mid,x,top+.76,axisZ+side*1.32,1.02,.46,.45,rr(.68,.80));
   block(mid,x,top+1.04,axisZ+side*1.31,1.02,.12,.63,.79);
  }
 }
 slab(mid,0,top+.60,axisZ,end-start,.07,1.99,.24);
 // Timber centering in the last two spans. Arced joists meet radial braces.
 for(const cx of [8.25,16.5]){
  const Zs=[axisZ-2.02,axisZ+2.04];
  for(const z of Zs){
   const pts=[];for(let i=0;i<=12;i++){const a=Math.PI*i/12;pts.push([cx+(r-.10)*Math.cos(a),spring+(r-.10)*Math.sin(a),z]);}
   for(let i=0;i<12;i++){timber(mid,pts[i],pts[i+1],.18,.42);
     const tx=cx+(i-6)*.52;timber(mid,[tx,base+.50,z],pts[i],.17,.39);}
   for(const x of [cx-2.95,cx-1.43,cx,cx+1.43,cx+2.95]){const yTop=spring+Math.sqrt(Math.max(0,(r-.14)**2-(x-cx)**2));timber(mid,[x,base+.4,z],[x,yTop,z],.25,.44);}
   for(let y=base+1.0;y<spring+2.3;y+=1.9){timber(mid,[cx-3.08,y,z],[cx+3.08,y,z],.19,.42);timber(mid,[cx-2.98,y-.70,z],[cx+2.95,y+.90,z],.15,.37);timber(mid,[cx+2.98,y-.70,z],[cx-2.95,y+.90,z],.15,.36)}
  }
  for(let y=base+1.05;y<spring+1.8;y+=1.9)for(const x of [cx-2.65,cx+.05,cx+2.65])timber(mid,[x,y,Zs[0]],[x,y,Zs[1]],.19,.41);
  // Narrow working platforms and ladder rungs are solid wood, visible in silhouette.
  for(let y of [spring-2.8,spring+.15])for(let j=0;j<15;j++)slab(mid,cx-3.1+j*.44,y,axisZ+2.36,.42,.15,.70,.40);
  const xL=cx+2.95,zL=axisZ+2.65;
  for(const x of [xL-.18,xL+.18])timber(mid,[x,base+.55,zL+.40],[x,spring+.18,zL],.092,.50);
  for(let j=0;j<19;j++){const f=j/19,y=base+.65+f*(spring-base-.33);timber(mid,[xL-.18,y,zL+.4*(1-f)],[xL+.18,y,zL+.4*(1-f)],.065,.51);}
 }
 // Pile of shaped limestone and a single distant mason for scale.
 for(let j=0;j<3;j++)for(let i=0;i<6;i++)for(let k=0;k<2;k++)block(mid,18.5+i*.72,4.15+j*.42,axisZ+5.2+k*.75,.69,.40,.72,rr(.64,.80),rr(-.065,.065),rr(-.02,.02));
 human(mid,17.4,top+1.1,axisZ,.88,.3,.56);human(mid,18.0,4.21,axisZ+5.1,.90,.12,.59);
 for(const [x,z,h] of [[-27,-11,5.6],[-24,-13,6.4],[-20,-15,6.8],[-16,-16,4.5],[16,-13,6.8],[20,-14,7.5],[23,-12,5.7],[27,-10,6.8],[29,-7,4.8]])cypress(back,x,1.8,z,h,rr(.23,.34));
 for(let i=0;i<32;i++){const x=rr(19,31),z=rr(11,22),r0=Math.hypot((x-22)/12,(z+1)/20);rock(front,x,rightLevel(x,z,cl(r0,0,1))-.4,z,rr(.29,1.15),rr(.36,.52));if(i%5===0)bush(front,x,rightLevel(x,z,cl(r0,0,1)),z,rr(.40,.85),.29);}
 cypress(front,27,1.0,15.8,5.8,.29);cypress(front,29,1.5,12.7,7,.31);
 return finish({width:86,angle:.49,elev:.47,shift:-15.1,targetY:5.1,targetZ:0,sun:[-43,47,29],power:2.9,fill:.61});

}
