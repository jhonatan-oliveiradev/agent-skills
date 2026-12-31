// Original neoclassical scene, "The Theatre of Stories".
// Mesh-only, provider-free; deterministic materials, masonry and vegetation.
// Three.js is supplied by the offline renderer, never imported here.
export function buildScene(T) {
 const back=new T.Group(), mid=new T.Group(), front=new T.Group();
 back.name='Hill and cypresses';mid.name='Stone theatre and performance';front.name='Weathered foreground';
 let seed=82571;
 function R(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 const rr=(a,b)=>a+(b-a)*R(),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
 const hash=(x,z)=>{const a=Math.sin(x*127.1+z*311.7)*43758.5453123;return a-Math.floor(a);};
 function vn(x,z){const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return (hash(i,j)*(1-a)+hash(i+1,j)*a)*(1-b)+(hash(i,j+1)*(1-a)+hash(i+1,j+1)*a)*b;}
 function fbm(x,z){let a=.52,s=0;for(let i=0;i<4;i++){s+=a*vn(x,z);x=x*2.03+12;z=z*2.07-4;a*=.51;}return s;}
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 // Fine mineral mottling on all solid masonry; no external texture.
 const texSize=128,data=new Uint8Array(texSize*texSize*4);
 for(let y=0;y<texSize;y++)for(let x=0;x<texSize;x++){
   const n=fbm(x*.063,y*.064),grain=hash(x+13,y-7),vein=Math.abs(Math.sin(x*.17+y*.12+3*fbm(x*.025,y*.026)));
   const v=cl(Math.round(178+n*50+grain*21-vein*7),0,255),i=(y*texSize+x)*4;
   data[i]=data[i+1]=data[i+2]=v;data[i+3]=255;
 }
 const stoneMap=new T.DataTexture(data,texSize,texSize,T.RGBAFormat);
 stoneMap.wrapS=stoneMap.wrapT=T.RepeatWrapping;stoneMap.magFilter=T.LinearFilter;
 stoneMap.minFilter=T.LinearMipmapLinearFilter;stoneMap.generateMipmaps=true;stoneMap.needsUpdate=true;
 const palette={
   stone:new T.MeshLambertMaterial({color:0xffffff,vertexColors:true,map:stoneMap,side:T.DoubleSide}),
   soil:new T.MeshLambertMaterial({color:0xffffff,vertexColors:true,side:T.DoubleSide}),
   leaf:new T.MeshLambertMaterial({color:0xffffff,vertexColors:true,side:T.DoubleSide}),
 };
 // Batch small stones with real polygon surfaces into a few material meshes.
 function batch(group,material){return {group,material,p:[],n:[],c:[],uv:[]};}
 const terrainB=batch(mid,palette.soil), seatB=batch(mid,palette.stone), wallB=batch(mid,palette.stone), detailB=batch(mid,palette.stone), bgB=batch(back,palette.soil), fgB=batch(front,palette.stone);
 function tri(B,a,b,c,gray,texture=1){
   const ax=b[0]-a[0],ay=b[1]-a[1],az=b[2]-a[2],bx=c[0]-a[0],by=c[1]-a[1],bz=c[2]-a[2];
   let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;const len=Math.hypot(nx,ny,nz)||1;nx/=len;ny/=len;nz/=len;
   for(const v of [a,b,c]){B.p.push(...v);B.n.push(nx,ny,nz);const g=cl(gray+(fbm(v[0]*1.35+31,v[2]*1.11+v[1]*1.6)-.52)*.15*texture,0.05,.98);B.c.push(g,g,g);
    // Planar UV along the principal surface, stable in world coordinates.
    const u=Math.abs(nx)>.8?v[2]:v[0];const t=Math.abs(ny)>.65?v[2]:v[1];
    B.uv.push(u*.6,t*.6);}
 }
 function quad(B,a,b,c,d,g,t=1){tri(B,a,b,c,g,t);tri(B,a,c,d,g,t);}
 function append(B,g,gray,matrix=null,variety=.08){
  const geometry=g.index?g.toNonIndexed():g.clone();if(matrix)geometry.applyMatrix4(matrix);
  const p=geometry.attributes.position,nn=geometry.attributes.normal,uv=geometry.attributes.uv;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),c=cl(gray+(fbm(x*1.5+4,y*1.4+z*1.7)-.5)*variety,0.03,.98);
   B.p.push(x,y,z);B.n.push(nn.getX(i),nn.getY(i),nn.getZ(i));B.c.push(c,c,c);
   if(uv)B.uv.push(uv.getX(i)*2,uv.getY(i)*2);else B.uv.push(x*.5,z*.5);
  }
  geometry.dispose();
 }
 function flush(B){if(!B.p.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(B.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(B.n,3));g.setAttribute('color',new T.Float32BufferAttribute(B.c,3));g.setAttribute('uv',new T.Float32BufferAttribute(B.uv,2));g.computeBoundingSphere();const m=new T.Mesh(g,B.material);m.castShadow=true;m.receiveShadow=true;B.group.add(m);}
 const o=new T.Object3D();
 function placed(B,g,x,y,z,gray,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0,variation=.08){
   o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(sx,sy,sz);o.updateMatrix();append(B,g,gray,o.matrix,variation);g.dispose();
 }
 function box(B,x,y,z,w,h,d,g,ry=0,rz=0){
  // Uneven bevel-cut ashlar. A thin seam next to each block catches shadow.
  const geom=new T.BoxGeometry(w,h,d,2,1,2),p=geom.attributes.position;
  for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i);const jitter=(hash(a*17+x,b*15+c*13+z)-.5)*.025;
   p.setXYZ(i,a+jitter,b+(hash(a*9+x,c*11+z)-.5)*.022,c+jitter);}
  geom.computeVertexNormals();placed(B,geom,x,y,z,g,1,1,1,0,ry,rz,.14);
 }
 function cyl(B,x,y,z,r0,r1,h,gray,segments=20){placed(B,new T.CylinderGeometry(r1,r0,h,segments,2),x,y,z,gray);}
 function pebble(B,x,y,z,r,gray,sy=.6){
  const g=new T.IcosahedronGeometry(r,1),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=.74+.42*hash(a*17+x,c*18+z);p.setXYZ(i,a*k,b*k,c*k);}
  g.computeVertexNormals();placed(B,g,x,y,z,gray,rr(.8,1.4),sy,rr(.7,1.4),0,rr(0,6.28),rr(-.1,.1),.20);
 }
 const ARC=105*Math.PI/180, rows=14, radius0=8.8, step=1.09,rise=.60;
 const polar=(r,a,y)=>[r*Math.sin(a),y,r*Math.cos(a)];
 const rOut=radius0+rows*step;
 function terraceTop(r,a){
   if(Math.abs(a)<ARC+.095&&r>radius0-.55&&r<rOut+.4) return Math.max(-.15,.1+(r-radius0)/step*rise-.54);
   if(r<radius0) return -.30+.15*fbm(r*1.6,a*5);
   const inside=Math.abs(a)<ARC+.14,outer=r-rOut;
   if(inside&&outer>-.5)return Math.max(-1.25,rows*rise-.8-outer*3.3)+(fbm(r*.48,a*6)-.5)*.7;
   return -.6+(fbm(r*.48,a*7)-.5)*.9;
 }
 // Continuous rock foundation, a natural irregular edge below the cut seating.
 const nr=30,na=110;
 const terra=(i,j)=>{
   const a=-Math.PI+(j/na)*2*Math.PI;const max=rOut+4.2+2.2*fbm(a*4+2,5),r=i/nr*max;
   let h=terraceTop(r,a);if(i===nr)h=-1.4+(fbm(a*7+2,r*.55)-.5)*.9;
   return polar(r,a,h);
 };
 for(let i=0;i<nr;i++)for(let j=0;j<na;j++){
   const a=terra(i,j),b=terra(i+1,j),c=terra(i+1,j+1),d=terra(i,j+1);
   const g=.40+fbm(i*.5,j*.28)*.14;quad(terrainB,a,b,c,d,g,1.6);
 }
 // Exposed natural rock against the stepped perimeter.
 for(let i=0;i<180;i++){const a=rr(-ARC-.18,ARC+.18),r=rr(rOut+.45,rOut+3.1),y=terraceTop(r,a);
  pebble(terrainB,r*Math.sin(a),y-.15,r*Math.cos(a),rr(.23,1.04),rr(.35,.51),rr(.55,.95));
 }
 // Real curved limestone seating: weathered wedges and radial gaps.
 function wedge(B,r0,r1,a0,a1,y0,y1,gray,weather=.018){
   const n=3,pts=[];
   for(let k=0;k<=n;k++){const a=a0+(a1-a0)*k/n;
    const f=(hash(r0*10+k, a0*32)-.5)*weather;
    pts.push({ib:polar(r0,a,y0),ob:polar(r1,a,y0),it:polar(r0,a,y1+f),ot:polar(r1,a,y1+f)});
   }
   for(let k=0;k<n;k++){const a=pts[k],b=pts[k+1];quad(B,a.it,a.ot,b.ot,b.it,gray,1.4);quad(B,a.ib,a.it,b.it,b.ib,gray*.84,1.1);quad(B,a.ob,b.ob,b.ot,a.ot,gray*.83,1.2);}
   const L=pts[0],U=pts[n];quad(B,L.ib,L.ob,L.ot,L.it,gray*.91,1.2);quad(B,U.ib,U.it,U.ot,U.ob,gray*.86,1.1);
 }
 const aisles=[-ARC,-.58*Math.PI/2,0,.58*Math.PI/2,ARC];
 const stairHalf=(r)=>.62/r;
 for(let j=0;j<rows;j++){
   const r=radius0+j*step,h=.29+j*rise,bottom=h-rise+.02;
   const left=-ARC+.018,right=ARC-.018,blocks=Math.ceil((right-left)*r/1.45);
   for(let i=0;i<blocks;i++){
     let a0=left+(right-left)*i/blocks+.003, a1=left+(right-left)*(i+1)/blocks-.003;
     if(aisles.some(a=>a1>=a-stairHalf(r)&&a0<=a+stairHalf(r)))continue;
     const c=rr(.67,.84),top=h+rr(-.028,.025),rr0=r+rr(-.018,.024),rr1=r+step-.018+rr(-.02,.02);
     wedge(seatB,rr0,rr1,a0,a1,bottom,top,c,.035);
     // narrow bright polished nosing and two chipped patches, inset so not floating.
     wedge(seatB,rr0-.045,rr0+.035,a0+.002,a1-.002,top-.16,top-.025,c*1.03,.015);
     if(R()<.16){const a=rr(a0,a1),r2=rr(r+.12,r+.91);pebble(detailB,r2*Math.sin(a),top+.015,r2*Math.cos(a),rr(.035,.10),c*.75,.25);}
   }
   // Stair treads twice as fine as seating tiers; each aisle remains continuous.
   for(const a of aisles){
      const sh=stairHalf(r)*.74;
      for(let k=0;k<2;k++){
         const rin=r+k*step*.5, rout=r+(k+1)*step*.5-.014, ht=bottom+(k+1)*rise*.5;
         wedge(wallB,rin,rout,a-sh,a+sh,bottom-.06,ht,rr(.61,.75),.025);
      }
   }
 }
 // Outer retaining ring and low, interrupted parapet.
 for(let i=0;i<52;i++){
   const a0=-ARC+(2*ARC)*i/52+.004,a1=-ARC+2*ARC*(i+1)/52-.004;
   if(aisles.some(a=>a1>=a-.035&&a0<=a+.035))continue;
   wedge(wallB,rOut-.07,rOut+.36,a0,a1,rows*rise-.55,rows*rise+.15,rr(.48,.66),.08);
   if(R()>.22)wedge(wallB,rOut-.13,rOut+.43,a0+.002,a1-.002,rows*rise+.15,rows*rise+.40,rr(.59,.77),.06);
 }
 // Orchestra: slightly irregular circular marble slab floor and radial drains.
 cyl(detailB,0,-.05,0,8.63,8.63,.21,.64,92);
 for(let j=0;j<6;j++){
   const r0=.4+j*1.28,r1=r0+1.24,n=10+5*j;
   for(let i=0;i<n;i++){const a0=i*2*Math.PI/n+.006,a1=(i+1)*2*Math.PI/n-.006;
     wedge(detailB,r0,r1,a0,a1,.056,.092+rr(-.003,.012),rr(.61,.78),.007);}
 }
 // Modest altar (thymele) becomes a theatrical prop rather than an icon.
 cyl(detailB,-.55,.21,-.6,.86,.82,.22,.76,16);cyl(detailB,-.55,.52,-.6,.49,.53,.44,.60,16);cyl(detailB,-.55,.83,-.6,.72,.77,.20,.76,16);
 // Ancient skene and raised stage behind the orchestra: Greek rectangular masonry,
 // central pediment, colonnade, backstage doors, inset carved frieze.
 function columns(x,z,base,h,r=0.53,ionic=false){
  box(wallB,x,base+.16,z,r*2.15,.32,r*2.15,.71);
  for(let k=0;k<3;k++)cyl(wallB,x,base+.36+k*.13,z,r*(1.18-k*.065),r*(1.12-k*.04),.13,rr(.66,.78),24);
  const g=new T.CylinderGeometry(r*.80,r,h,48,12),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),a=Math.atan2(Z,X),fl=(1-Math.pow(Math.max(0,Math.cos(a*16)),1.8))*.11;
   const entasis=1+.022*Math.sin(Math.PI*(Y/h+.5));const k=(1-fl)*entasis;
   p.setXYZ(i,X*k,Y+(hash(a*18,Y*8)-.5)*.006,Z*k);
  }
  g.computeVertexNormals();placed(wallB,g,x,base+.55+h*.5,z,.77,1,1,1,0,0,0,.15);
  // Drum seams and abacus, weathered Doric capital.
  for(let j=1;j<=5;j++)cyl(wallB,x,base+.55+h*j/6,z,r*(1-.18*j/6)*1.01,r*(1-.18*j/6)*1.01,.018,.49,32);
  cyl(wallB,x,base+.55+h+.15,z,r*.80,r*1.15,.30,.69,32);
  box(wallB,x,base+.55+h+.42,z,r*2.6,.24,r*2.6,.77);
  if(ionic){for(const sign of [-1,1]){const tor=new T.TorusGeometry(r*.33,r*.13,8,18);placed(wallB,tor,x+sign*r*.91,base+.55+h+.15,z+.30,.70,1,1,1,0,0,0);}}
 }
 const stageZ=-12.5,stageY=.86;
 for(let i=0;i<3;i++)box(wallB,0,.12+i*.22,stageZ,29-i*.6,.22,8.2-i*.38,rr(.65,.76));
 box(wallB,0,.60,stageZ,28.2,.50,7.6,.72);
 // Real block seam layout on the upper stage; long basalt lip and steps.
 box(wallB,0,.845,-8.76,28.1,.16,.35,.87);
 for(let z=-15.95;z<-9;z+=1.16)for(let i=0;i<14;i++)box(detailB,-13.4+i*2.06+(Math.floor(z)%2)*.08,.899,z,2.03,.065,1.12,rr(.68,.80));
 for(let k=0;k<4;k++)box(wallB,-0.45,.12+k*.16,-8.15-k*.19,8.6-k*.2,.16,.47,.77);
 const skeneZ=-16.8,stageWidth=24.4,wallY=.95,wallH=6.8;
 // Masonry rows, reserving actual dark door openings (not painted lines).
 const doors=[[-7.7,1.9],[0,3.5],[7.7,1.9]];
 for(let row=0;row<12;row++){
  const y=wallY+.25+row*.55;
  if(y>wallY+wallH-.05)break;
  for(let x=-stageWidth/2+0.40-(row%2)*.43;x<stageWidth/2;x+=.91){
   const lo=Math.max(x-.43,-stageWidth/2),hi=Math.min(x+.43,stageWidth/2);
   if(hi-lo<.16)continue;
   if(y<wallY+4.3&&doors.some(([cx,w])=>lo<cx+w*.5&&hi>cx-w*.5))continue;
   box(wallB,(lo+hi)*.5,y,skeneZ,hi-lo-.025,.526,1.45,rr(.58,.73));
  }
 }
 // Actual shadowed door backs, frames, lintels and threshold.
 for(const [x,w] of doors){
  box(wallB,x,wallY+2.14,skeneZ-1.0,w,4.25,.24,.20);
  for(const sign of [-1,1]){for(let j=0;j<8;j++)box(wallB,x+sign*(w*.5+.21),wallY+.32+j*.52,skeneZ+.74,.39,.50,.46,rr(.70,.84));}
  box(wallB,x,wallY+4.45,skeneZ+.65,w+.94,.34,.67,.78);
  box(wallB,x,wallY+.14,skeneZ+.54,w+.55,.20,.75,.76);
  box(wallB,x,wallY+4.66,skeneZ+.62,w+1.16,.12,.92,.73);
 }
 // Front columns, leave a central gap for the scene.
 const colX=[-12,-9.2,-6.2,-3.65,3.65,6.2,9.2,12];
 for(const x of colX)columns(x,-13.45,.95,5.5,.48,Math.abs(x)<4);
 const roofY=8.00;
 box(wallB,0,roofY,-13.45,26.0,.44,2.0,.83);
 box(wallB,0,roofY+.40,-13.45,25.7,.45,2.03,.68);
 // Alternating projecting triglyphs / recessed metopes.
 for(let x=-12.2;x<12.5;x+=.88){
  box(wallB,x,roofY+.40,-12.37,.29,.40,.15,.75);
  for(const u of [-.09,0,.09])box(wallB,x+u,roofY+.40,-12.27,.032,.33,.09,.40);
 }
 box(wallB,0,roofY+.71,-13.45,26.6,.22,2.3,.84);
 // Central pavilion with triangular sculptural pediment over the performance.
 box(wallB,0,roofY+.79,-15.25,26.0,.22,5.9,.51);
 const hw=5.4,ph=2.65,pedY=roofY+.82;
 const shp=new T.Shape([new T.Vector2(-hw,0),new T.Vector2(hw,0),new T.Vector2(0,ph)]);
 placed(wallB,new T.ExtrudeGeometry(shp,{depth:.6,bevelEnabled:false}),0,pedY,-13.30,.67);
 const len=Math.hypot(hw,ph),ang=Math.atan2(ph,hw);
 for(const sign of [-1,1]){
   placed(wallB,new T.BoxGeometry(len+.20,.20,1.0),sign*hw*.5,pedY+ph*.5,-12.89,.84,1,1,1,0,0,-sign*ang);
   // Roof planes and separate clay ribs recede into backstage.
   placed(wallB,new T.BoxGeometry(len+.25,.19,4.7),sign*hw*.5,pedY+ph*.5+.09,-14.95,.53,1,1,1,0,0,-sign*ang);
   for(let j=0;j<15;j++)placed(wallB,new T.BoxGeometry(len+.08,.11,.10),sign*hw*.5,pedY+ph*.5+.21,-12.68-j*.31,.62,1,1,1,0,0,-sign*ang);
 }
 for(let i=-4;i<=4;i++){
  const x=i*1.02,h=ph*(1-Math.abs(x)/hw)*.55;
  placed(detailB,new T.SphereGeometry(1,8,7),x,pedY+.16+h*.47,-12.94,.82,.24,h*.52,.14);
  placed(detailB,new T.SphereGeometry(1,8,6),x,pedY+.15+h,-12.94,.72,.16,.18,.11);
 }
 // Side backstage remnants: partly broken wall courses, weathered corner finials.
 for(const sign of [-1,1]){
   const cx=sign*15.2;
   for(let row=0;row<7;row++)for(let i=0;i<5;i++){if(row>4&&R()<.23)continue;box(wallB,cx+(i-2)*.70,wallY+.25+row*.43,skeneZ-.9,.66,.41,2.1,rr(.58,.70));}
   colRuins(cx,skeneZ+1.6,sign);
 }
 function colRuins(x,z,sign){
   box(wallB,x,1.10,z,1.45,.30,1.45,.72);
   for(let i=0;i<3;i++)cyl(wallB,x,1.45+i*.55,z,.50,.48,.49,rr(.64,.73),24);
   placed(wallB,new T.CylinderGeometry(.45,.48,.72,18,1),x-sign*.75,1.18,z+1.35,.58,1,1,1,.12,.3,Math.PI/2);
 }
 // Two small performers, dressed in ancient theatrical drapery, provide scale
 // and subjectivity without anachronistic camera equipment.
 function limb(B,a,b,r,gray,r2=r*.85){
   const A=V(...a),Bv=V(...b),d=Bv.clone().sub(A),midp=A.clone().add(Bv).multiplyScalar(.5);
   const q=new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize());const mat=new T.Matrix4().compose(midp,q,V(1,1,1));
   const g=new T.CylinderGeometry(r2,r,d.length(),9,2);append(B,g,gray,mat,.06);g.dispose();
 }
 function actor(x,z,scale,gesture){
   const y=stageY+.1,gg=.48+(gesture?0:.14),s=scale;
   // Long tunic with angular folds and a bright shoulder, foot contact.
   const g=new T.CylinderGeometry(.18*s,.33*s,1.1*s,16,5),p=g.attributes.position;
   for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),k=1+.095*Math.sin(a*9+p.getY(i)*3);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k*.78);}
   g.computeVertexNormals();placed(detailB,g,x,y+.78*s,z,gg,1,1,1,0,-.3,0,.10);
   limb(detailB,[x-.11*s,y+.30*s,z],[x-.12*s,y+.045*s,z+.08*s],.075*s,.38,.060*s);
   limb(detailB,[x+.11*s,y+.29*s,z],[x+.15*s,y+.04*s,z-.045*s],.075*s,.38,.06*s);
   placed(detailB,new T.SphereGeometry(.17*s,12,10),x,y+1.46*s,z+.015,.77,.82,1.12,.82);
   placed(detailB,new T.SphereGeometry(.17*s,10,7),x,y+1.53*s,z-.018,.29,.87,.65,.92);
   const shoulderL=[x-.18*s,y+1.15*s,z],shoulderR=[x+.18*s,y+1.15*s,z],el=[x-.39*s,y+(gesture?1.36:.98)*s,z+.07*s],wr=[x-.57*s,y+(gesture?1.55:.84)*s,z+.12*s];
   limb(detailB,shoulderL,el,.098*s,gg,.067*s);limb(detailB,el,wr,.066*s,.68,.048*s);placed(detailB,new T.SphereGeometry(.065*s,8,6),...wr,.71);
   const er=[x+.38*s,y+1.16*s,z+.10*s],wrr=[x+.52*s,y+(gesture?1.32:.92)*s,z+.13*s];
   limb(detailB,shoulderR,er,.087*s,gg,.065*s);limb(detailB,er,wrr,.065*s,.66,.048*s);
   if(gesture){ // A small theatre mask held toward the audience.
     placed(detailB,new T.SphereGeometry(.14*s,10,8),wrr[0]+.05*s,wrr[1]+.07*s,wrr[2]+.10*s,.88,.80,1.10,.40);
   }
 }
 actor(-1.5,-10.1,1.16,true);actor(4.9,-11.6,.95,false);
 // Small braziers and sculpted vases at edges of stage, no emissive billboard.
 for(const x of [-10.6,10.6]){
  cyl(detailB,x,1.16,-10.2,.34,.28,.42,.40,18);cyl(detailB,x,1.47,-10.2,.20,.50,.29,.53,18);
  cyl(detailB,x,1.65,-10.2,.49,.55,.10,.69,24);
  const g=new T.ConeGeometry(.21,.76,9,6),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const f=(p.getY(i)/.76+.5);p.setX(i,p.getX(i)+.16*f*f);p.setZ(i,p.getZ(i)*(1+.15*Math.sin(f*18)));}
  g.computeVertexNormals();placed(detailB,g,x,1.95,-10.2,.95,1,1,.82,0,rr(-.4,.4),0);
 }
 // Low distant crag ridges and cypresses stand behind the theatre only.
 function hill(cx,cz,rx,rz,h,offset){
  const nr=18,na=64;
  const point=(i,j)=>{const a=j/na*2*Math.PI,r=i/nr,x=cx+Math.cos(a)*rx*r,z=cz+Math.sin(a)*rz*r;
  const hh=h*Math.pow(1-r,.64)*(0.70+.35*fbm(x*.19+offset,z*.21))+(1-r)*.5;return [x,hh-1.15,z];};
  for(let i=0;i<nr;i++)for(let j=0;j<na;j++){const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1);
  quad(bgB,a,b,c,d,.30+fbm(a[0]*.22,a[2]*.25)*.14,1.6);}
 }
 hill(-5,-34,24,10,10,3);hill(18,-37,17,10,12,9);hill(28,-25,10,10,6,9);
 // Cypress crown geometry is deliberately weathered rather than a single cone.
 function cypress(group,x,y,z,h,gray){
  const B=batch(group,palette.leaf);
  cyl(B,x,y+.29,z,.12*h*.25,.09*h*.25,.60,.26,11);
  const g=new T.CylinderGeometry(.02,h*.115,h,18,22,false),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),f=Y/h+.5,a=Math.atan2(Z,X);
   const taper=Math.pow(Math.sin(Math.PI*cl(f*.98+.025,0,1)),.65)*(1-f*.33)+.04;
   const rad=h*.125*taper*(.84+.34*hash(a*7+11,Y*12+x));p.setXYZ(i,Math.cos(a)*rad+.12*Math.sin(f*5),Y,Math.sin(a)*rad);
  }
  g.computeVertexNormals();placed(B,g,x,y+h*.51,z,gray,1,1,1,0,0,rr(-.045,.045),.25);
  for(let i=0;i<17;i++){const f=rr(.17,.86),a=rr(0,Math.PI*2),rad=h*.07*Math.sin(f*Math.PI);
   const geom=new T.IcosahedronGeometry(rr(.25,.43)*h*.16,1);placed(B,geom,x+rad*Math.cos(a),y+f*h,z+rad*Math.sin(a),gray*rr(.74,1.25),1,rr(1.2,2.4),.82,0,a,.1,.22);}
  flush(B);
 }
 for(const [x,y,z,h] of [[-17,0,-20,7.0],[-20,0,-22,6.0],[-15,0,-24,8.1],[15,0,-20,8.1],[18,0,-22,6.7],[21,0,-25,8.4],[26,0,-24,6.9],[23,0,-13,5.5],[-13,2,-31,5.0],[5,3,-36,5.6],[10,3,-34,6.5]])cypress(back,x,y,z,h,rr(.24,.35));
 // Scattered grass and crag at theatre's ragged exterior; not a full rectangular plane.
 const grassB=batch(mid,palette.leaf);
 for(let i=0;i<280;i++){
  const a=rr(-ARC-.16,ARC+.16),r=rr(rOut+.45,rOut+3.6),y=terraceTop(r,a),x=r*Math.sin(a),z=r*Math.cos(a);
  if(R()>.60)continue;
  for(let k=0;k<4;k++){
   const angle=rr(0,Math.PI*2),h=rr(.11,.42),s=rr(.01,.055),dx=Math.cos(angle),dz=Math.sin(angle);
   tri(grassB,[x-dz*s,y,z+dx*s],[x+dz*s,y,z-dx*s],[x+dx*h*.4,y+h,z+dz*h*.4],rr(.25,.43));
  }
 }
 // Close cropped stone, shrubs and vegetation outside the right seating bank.
 // Foreground plate stays separate for parallax; only lower-right edge.
 for(let i=0;i<32;i++){
  const x=rr(20,29),z=rr(17,26),r=Math.hypot(x,z),a=Math.atan2(x,z);if(r<rOut+.9)continue;
  pebble(fgB,x,terraceTop(r,a)-.08,z,rr(.25,1.05),rr(.42,.62),rr(.5,.8));
 }
 for(const [x,z,h] of [[28,20,5.6],[29,18.5,6.5],[26.3,24,3.8]]){const r=Math.hypot(x,z),a=Math.atan2(x,z);cypress(front,x,terraceTop(r,a),z,h,.32);}
 flush(bgB);flush(terrainB);flush(seatB);flush(wallB);flush(detailB);flush(grassB);flush(fgB);
 // Camera above the cavea: oblique enough to show curved seat treads, radial stairs,
 // and portico shadows, offset toward the left to keep ~35% title space.
 const width=82,height=width/1.5;
 const angle=.55,rx=Math.cos(angle),rz=-Math.sin(angle),shift=-15;
 const target=V(rx*shift,6.5,-.7+rz*shift);
 const dir=V(Math.sin(angle),.67,Math.cos(angle));
 const camera=new T.OrthographicCamera(-width/2,width/2,height/2,-height/2,.1,240);
 camera.position.copy(target).addScaledVector(dir,72);camera.lookAt(target);camera.updateProjectionMatrix();
 const sun=new T.DirectionalLight(0xffffff,2.8);sun.position.set(-38,49,19);sun.castShadow=true;
 sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{left:-39,right:39,top:39,bottom:-39,near:1,far:125});
 sun.shadow.bias=-.00045;sun.shadow.normalBias=.04;
 sun.target.position.set(0,2,0);sun.target.updateMatrixWorld(true);
 const fill=new T.HemisphereLight(0xffffff,0x414141,.65);
 return {back,mid,front,camera,target,lights:[sun,fill]};
}
