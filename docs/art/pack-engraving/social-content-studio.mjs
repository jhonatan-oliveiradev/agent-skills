/* Agora — public imagination and creative exchange.
   Original procedural Three.js scene for the Social Content Studio artwork.
   No imported models, textures, lettering or network access. */
export function buildScene(T) {
  const back = new T.Group(), mid = new T.Group(), front = new T.Group();
  back.name='olive hills'; mid.name='stoa & agora'; front.name='terrace steps';
  const PI=Math.PI, TAU=PI*2;
  let seed=79347; const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
  const range=(a,b)=>a+(b-a)*rand(), clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const gray=v=>new T.Color().setRGB(v,v,v);
  const mat=(v,vertexColors=false)=>new T.MeshLambertMaterial({color:gray(v),vertexColors,side:T.DoubleSide});
  const M={stone:mat(.75),light:mat(.88),shade:mat(.53),mortar:mat(.26),roof:mat(.43),
    roofRib:mat(.6),earth:mat(.43),rock:mat(.61),bark:mat(.32),leaf:mat(.33),
    foliage:mat(.39),statue:mat(.91),plaster:mat(.68),clay:mat(.47),tile:mat(.83),
    drape1:mat(.58),drape2:mat(.46),drape3:mat(.77),skin:mat(.65),hair:mat(.29)};
  function mesh(g,geo,material,position,rotation) {
    const m=new T.Mesh(geo,material);
    if(position)m.position.set(...position);if(rotation)m.rotation.set(...rotation);
    m.castShadow=m.receiveShadow=true;g.add(m);return m;
  }
  const cubeGeo=new T.BoxGeometry(1,1,1);
  function box(g,w,h,d,x,y,z,m=M.stone,ry=0) {
    const o=mesh(g,cubeGeo,m,[x,y+h/2,z]);o.scale.set(w,h,d);o.rotation.y=ry;return o;
  }
  const sGeo=new T.SphereGeometry(1,12,10);
  function ball(g,x,y,z,sx,sy,sz,m=M.stone,ry=0){
    const o=mesh(g,sGeo,m,[x,y,z]);o.scale.set(sx,sy,sz);o.rotation.y=ry;return o;
  }
  function cylinder(g,r0,r1,h,x,y,z,m=M.stone,n=32) {
    return mesh(g,new T.CylinderGeometry(r0,r1,h,n,1),m,[x,y+h/2,z]);
  }
  function segment(g,a,b,r0,r1,m=M.stone,n=10){
    const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A);
    const o=mesh(g,new T.CylinderGeometry(r1,r0,v.length(),n),m);
    o.position.copy(A).addScaledVector(v,.5);
    o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;
  }
  function torusY(g,r,t,x,y,z,m=M.stone) {
    return mesh(g,new T.TorusGeometry(r,t,9,40),m,[x,y,z],[PI/2,0,0]);
  }
  function shapeSlab(g,path,y,depth,m,bevel=.08){
    const s=new T.Shape(path.map(([x,z])=>new T.Vector2(x,-z)));
    const geo=new T.ExtrudeGeometry(s,{depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:4});
    geo.rotateX(-PI/2);
    return mesh(g,geo,m,[0,y,0]);
  }
  function batch(g,geo,material,items) {
    if(!items.length)return;
    const im=new T.InstancedMesh(geo,material,items.length),o=new T.Object3D();
    items.forEach((item,i)=>{
      o.position.set(...item.p);o.scale.set(...(item.s||[1,1,1]));o.rotation.set(...(item.r||[0,0,0]));o.updateMatrix();
      im.setMatrixAt(i,o.matrix);if(item.v!==undefined)im.setColorAt(i,gray(item.v));
    });
    im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;
    im.castShadow=im.receiveShadow=true;g.add(im);return im;
  }
  const white=mat(1);const noop=()=>{};
  function weatheredRockGeometry(){
    const geo=new T.IcosahedronGeometry(1,2),a=geo.attributes.position,c=[];
    for(let i=0;i<a.count;i++){
      const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
      const perturb=1+.12*Math.sin(x*11+y*15+z*8)+.075*Math.cos(z*21-y*9+x*12);
      a.setXYZ(i,x*perturb,y*perturb,z*perturb);
      const bright=clamp(.82+.10*Math.sin(x*10+y*15-z*12)+.07*Math.cos(y*27+z*18),.61,.97);
      c.push(bright,bright,bright);
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.computeVertexNormals();return geo;
  }
  const rockGeo=weatheredRockGeometry(),rockMat=mat(1,true);
  const rocks=[];
  function rock(g,x,y,z,sx,sy,sz,ry=0){
    const o=mesh(g,rockGeo,rockMat,[x,y,z]);o.scale.set(sx,sy,sz);o.rotation.y=ry;return o;
  }

  // A quiet rocky olive-country horizon, clustered to the right, no skybox.
  const hillOutline=[[-2,-12],[1,-16],[7,-16.4],[14,-14.5],[17,-10],[17,-6],[12,-5],[4,-5],[-1,-7]];
  shapeSlab(back,hillOutline,-1.5,.8,M.earth,.12);
  const hillGeo=new T.PlaneGeometry(18,10,50,32);hillGeo.rotateX(-PI/2);
  const hp=hillGeo.attributes.position,colors=[];
  for(let i=0;i<hp.count;i++){
    const x=hp.getX(i),z=hp.getZ(i),r=Math.hypot(x/9,z/5);
    const envelope=Math.max(0,1-r*r);
    const h=2.7*envelope+envelope*.50*Math.sin(x*.71+z*.87)+.25*Math.sin(x*2.2-z*3.1);
    hp.setY(i,-.65+h);
    const v=clamp(.50+.17*envelope+.10*Math.sin(x*.76-z*1.2)+.04*Math.sin(z*5.7+x*6.2),.27,.86);colors.push(v,v,v);
  }
  hillGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));hillGeo.computeVertexNormals();mesh(back,hillGeo,mat(1,true),[7,0,-10.3]);
  for(let i=0;i<88;i++){
    const a=range(0,TAU),r=range(.55,1);
    const x=7+Math.cos(a)*8.2*r,z=-10+Math.sin(a)*4.2*r;
    const y=-.65+2.7*Math.max(0,1-r*r);
    const s=range(.18,.65);rocks.push({p:[x,y,z],s:[s*range(.8,1.5),s*.54,s],r:[0,rand()*TAU,0],v:range(.69,.92)});
  }
  batch(back,rockGeo,rockMat,rocks);

  // Cypress silhouettes, sculpted ridges and individually clustered foliage.
  function cypress(g,x,y,z,h,tilt=0){
    const tree=new T.Group();g.add(tree);tree.position.set(x,y,z);tree.rotation.z=tilt;
    cylinder(tree,.07,.12,h*.57,0,0,0,M.bark,9);
    const rows=22,cols=32,vs=[],ix=[],cs=[];
    for(let j=0;j<=rows;j++){
      const t=j/rows;
      const envelope=Math.pow(Math.sin(PI*(t*.97+.02)),.78);
      const base=h*.155*envelope*(1-.43*t)+.03;
      for(let k=0;k<=cols;k++){
        const a=k/cols*TAU;
        const rib=1+.12*Math.sin(a*7+t*17)+.08*Math.cos(a*11-t*29)+.04*Math.sin(j*2.4+k*3.7);
        vs.push(Math.cos(a)*base*rib+Math.sin(t*3)*.12*t,h*(.18+.82*t),Math.sin(a)*base*rib);
        const v=.29+.13*(.5+.5*Math.sin(a*6+t*18))+.04*(.5+.5*Math.cos(j*4.2+k*2.9));cs.push(v,v,v);
      }
    }
    for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){const a=j*(cols+1)+k;ix.push(a,a+cols+1,a+1,a+1,a+cols+1,a+cols+2);}
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(cs,3));geo.setIndex(ix);geo.computeVertexNormals();
    mesh(tree,geo,mat(1,true));return tree;
  }
  cypress(back,-.9,.4,-8.1,5.7,-.025);cypress(back,.5,.7,-9.1,6.6,-.011);
  cypress(back,14.9,.4,-8.0,6.8,.035);cypress(back,15.9,.2,-9.8,5.2,-.03);
  cypress(back,11.2,1.1,-12.8,5.3,.02);

  // Olive branches & volumetric clusters. Leaves are actual instanced geometry.
  const oliveLeafGeo=new T.IcosahedronGeometry(1,0);oliveLeafGeo.scale(1,.25,.48);
  function curvedTrunk(g,points,r0,r1,m=M.bark){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    const geo=new T.TubeGeometry(curve,18,1,8,false),a=geo.attributes.position;
    for(let j=0;j<=18;j++){
      const t=j/18,p=curve.getPointAt(t),r=r0+(r1-r0)*t;
      for(let k=0;k<=8;k++){const i=j*9+k,s=r*(1+.12*Math.sin(k*2.1+j*1.2));a.setXYZ(i,p.x+(a.getX(i)-p.x)*s,p.y+(a.getY(i)-p.y)*s,p.z+(a.getZ(i)-p.z)*s);}
    }
    geo.computeVertexNormals();mesh(g,geo,m);
  }
  function olive(g,x,y,z,s=1,lean=-.34){
    const o=new T.Group();g.add(o);o.position.set(x,y,z);o.scale.setScalar(s);
    curvedTrunk(o,[[0,0,0],[.17,.9,0],[-.15,1.65,.12],[lean,2.3,0]],.22,.075);
    const branches=[[[.0,.9,0],[-.48,1.65,.10],[-1.35,2.37,.17]],[[lean,1.6,0],[.5,2.1,-.1],[1.3,2.55,-.24]],[[lean,1.7,0],[-.6,2.25,-.6],[-.75,2.8,-.9]],[[lean,2.0,0],[.3,2.7,.35],[.7,3.01,.55]]];
    branches.forEach(b=>curvedTrunk(o,b,.09,.024));
    const clusters=[[-1.25,2.6,.16,.86],[1.18,2.68,-.24,.95],[-.66,2.94,-.72,.82],[.43,3.05,.48,.84],[-.18,2.59,.15,1.10]];
    const leaves=[];
    for(const [cx,cy,cz,r] of clusters){
      for(let i=0;i<152;i++){
        const a=range(0,TAU),u=range(-1,1),len=r*Math.cbrt(range(.16,1));
        const b=Math.sqrt(1-u*u);const x=cx+len*b*Math.cos(a),y=cy+len*u*.53,z=cz+len*b*Math.sin(a);
        const sz=range(.095,.185);leaves.push({p:[x,y,z],s:[sz,sz,sz],r:[range(-1.3,1.3),range(0,TAU),range(-1,1)],v:range(.24,.59)});
      }
    }
    batch(o,oliveLeafGeo,white,leaves);return o;
  }
  olive(back,2.0,.05,-7.6,1.15);olive(back,13.8,.4,-6.7,.95);
  olive(back,8.4,.9,-13.2,1.2);

  // Terrace foundations. Large ashlar blocks with relief-facing seams.
  const terrace=[[-4,-6],[14.3,-6.5],[16.0,-3.5],[15.3,5.8],[13.9,7.4],[-3.7,7.4],[-4.3,5.6]];
  shapeSlab(mid,terrace,-1.25,1.49,M.shade,.13);
  box(mid,17.8,.28,13.4,5,-.03,.7,M.stone);
  box(mid,17.7,.20,13.2,5,.25,.7,M.light);
  // Ashlar seams in visible foundation facades, staggered joints and chip highlights.
  for(let row=0;row<3;row++){
    const y=-1.22+row*.43;
    for(let j=0;j<12;j++){
      const x=-3.8+(j+.55+(row%2)*.4)*1.45;
      if(x>14)break;
      box(mid,1.39,.39,.17,x,y,7.42,j%5===0?M.shade:M.stone);
    }
  }
  const tiles=[];
  for(let row=0;row<9;row++)for(let col=0;col<12;col++){
    const x=-3.47+col*1.48+(row%2)*.12,z=-5.41+row*1.46;
    tiles.push({p:[x,.457,z],s:[1.43,.09,1.40],r:[0,range(-.003,.003),0],v:range(.65,.87)});
  }
  batch(mid,cubeGeo,white,tiles);
  // Scattered worn marks along the paving, geometrically embedded and finely scaled.
  const patina=[];
  for(let i=0;i<200;i++){const x=range(-3.5,13),z=range(-4.7,6.6);
    patina.push({p:[x,.506,z],s:[range(.025,.18),.006,range(.016,.07)],r:[0,range(0,TAU),0],v:range(.45,.70)});
  }
  batch(mid,cubeGeo,white,patina);

  // Stoa: stepped stylobate, deep shaded arcade and limestone wall.
  const bcx=6.3,bcZ=-4.8;
  for(let i=0;i<3;i++) box(mid,17.1-i*.45,.28,6.05-i*.4,bcx,.51+i*.28,bcZ,M.light);
  const floorY=1.35,topY=6.10;
  box(mid,15.8,.20,5.15,bcx,floorY,bcZ,M.stone);
  box(mid,15.9,4.65,.42,bcx,floorY+.2,-7.2,M.plaster);
  box(mid,.38,4.65,4.95,-1.55,floorY+.2,-4.8,M.plaster);
  // Staggered limestone courses on the exposed back and end wall.
  const ashlar=[];
  for(let row=0;row<8;row++){
    for(let i=0;i<15;i++){
      const x=-1.3+(i+.43+(row%2)*.45)*1.05;if(x>14.0)continue;
      ashlar.push({p:[x,1.58+row*.54,-7.0],s:[1.00,.50,.05],v:range(.63,.79)});
    }
    for(let i=0;i<5;i++)ashlar.push({p:[-1.34,1.58+row*.54,-6.8+(i+.5)*.95],s:[.045,.50,.9],v:range(.61,.8)});
  }
  batch(mid,cubeGeo,white,ashlar);
  // Deep bays and relief slabs visible between columns, no literal signage.
  for(let i=0;i<5;i++){
    const x=.25+i*2.95;
    box(mid,2.15,2.88,.095,x,1.62,-6.94,M.shade);
    box(mid,2.26,.11,.14,x,1.60,-6.84,M.light);
    box(mid,2.26,.11,.14,x,4.46,-6.84,M.stone);
    box(mid,.11,2.72,.15,x-1.1,1.72,-6.84,M.light);box(mid,.11,2.72,.15,x+1.1,1.72,-6.84,M.stone);
    // Sculptural recessed panels showing non-figurative laurel / flowing folds.
    for(let q=0;q<4;q++){
      const h=.20+q*.36,yy=2.13+h;
      const a=[x-.71+q*.13,yy,-6.75],b=[x+.42+q*.065,yy+.65,-6.75];
      segment(mid,a,b,.065,.028,M.stone,8);
      ball(mid,a[0]-.10,a[1]-.08,a[2]+.02,.13,.17,.045,M.light);
      ball(mid,b[0]+.10,b[1]+.09,b[2]+.02,.10,.18,.04,M.stone);
    }
  }
  // True tapered 24-flute columns: smooth entasis, curved grooves catch sunlight.
  function shaftGeometry(r,h){
    const cols=144,rows=22,vs=[],is=[],cs=[];
    for(let j=0;j<=rows;j++){
      const t=j/rows,rad=r*(1-.15*t+.035*Math.sin(PI*t));
      for(let k=0;k<=cols;k++){
        const a=k/cols*TAU,groove=Math.pow(.5+.5*Math.cos(24*a),2.2);
        const v=rad*(1-.095*groove);
        const weather=1+.006*Math.sin(t*73+a*11)+.004*Math.cos(t*93-a*7);
        vs.push(Math.cos(a)*v*weather,t*h,Math.sin(a)*v*weather);
        const c=.81+.06*Math.sin(a*5+t*6)+.035*Math.sin(t*27-a*13);cs.push(c,c,c);
      }
    }
    for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){
      const a=j*(cols+1)+k;is.push(a,a+1,a+cols+1,a+1,a+cols+2,a+cols+1);
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setAttribute('color',new T.Float32BufferAttribute(cs,3));g.setIndex(is);g.computeVertexNormals();return g;
  }
  const shaft=shaftGeometry(.43,4.10),shaftMat=mat(1,true);
  function column(g,x,z,y=floorY+.16){
    const o=new T.Group();o.position.set(x,y,z);g.add(o);
    box(o,1.10,.12,1.10,0,0,0,M.shade);
    box(o,1.01,.08,1.01,0,.12,0,M.light);
    cylinder(o,.47,.50,.13,0,.2,0,M.stone,48);
    torusY(o,.445,.045,0,.33,0,M.light);
    mesh(o,shaft,shaftMat,[0,.38,0]);
    cylinder(o,.42,.365,.13,0,4.48,0,M.light,48);
    torusY(o,.414,.04,0,4.61,0,M.light);
    const profile=[new T.Vector2(.41,0),new T.Vector2(.46,.06),new T.Vector2(.525,.17),new T.Vector2(.53,.22),new T.Vector2(.47,.255)];
    mesh(o,new T.LatheGeometry(profile,48),M.stone,[0,4.65,0]);
    box(o,1.16,.17,1.16,0,4.91,0,M.light);
    return o;
  }
  for(let i=0;i<8;i++)column(mid,-.9+i*2.03,-2.58);
  for(let i=0;i<2;i++)column(mid,13.31,-4.55-i*1.86);

  // Entablature: projecting mouldings with carved alternating triglyphs and metopes.
  const entY=6.60,entZ=-4.83,entW=15.96,entD=5.30;
  box(mid,entW+.20,.14,entD+.18,bcx,entY,entZ,M.light);
  box(mid,entW,.45,entD,bcx,entY+.14,entZ,M.stone);
  box(mid,entW+.09,.13,entD+.12,bcx,entY+.59,entZ,M.light);
  box(mid,entW,.55,entD,bcx,entY+.72,entZ,M.shade);
  for(let i=0;i<18;i++){
    const x=bcx-entW/2+.47+i*.88;
    if(i%2===0){
      box(mid,.48,.51,.13,x,entY+.74,-2.12,M.stone);
      for(let q=-1;q<=1;q++)box(mid,.044,.42,.06,x+q*.13,entY+.79,-2.035,M.shade);
    }else{
      const y=entY+.94;
      ball(mid,x-.16,y,-2.09,.14,.16,.07,M.light);
      ball(mid,x+.13,y+.07,-2.09,.17,.11,.07,M.stone);
      segment(mid,[x-.13,y-.14,-2.02],[x+.17,y+.20,-2.02],.035,.025,M.light,8);
    }
  }
  for(let j=0;j<6;j++){
    const z=-6.97+j*.86;
    box(mid,.13,.51,.47,bcx+entW/2+.03,entY+.74,z,M.light);
    for(let q=-1;q<=1;q++)box(mid,.04,.40,.045,bcx+entW/2+.109,entY+.8,z+q*.135,M.shade);
  }
  box(mid,entW+.30,.16,entD+.32,bcx,entY+1.27,entZ,M.light);
  box(mid,entW+.53,.15,entD+.46,bcx,entY+1.43,entZ,M.stone);
  box(mid,entW+.38,.12,entD+.34,bcx,entY+1.58,entZ,M.light);
  // Raking roof, tiled ribs and a pediment on the visible right-hand gable.
  const roofY=8.30,roofRise=1.16,roofHalf=2.93,roofL=Math.hypot(roofHalf,roofRise),angle=Math.atan2(roofRise,roofHalf);
  function gable(g,x,side){
    const shp=new T.Shape([new T.Vector2(-roofHalf,0),new T.Vector2(roofHalf,0),new T.Vector2(0,roofRise)]);
    const geo=new T.ExtrudeGeometry(shp,{depth:.18,bevelEnabled:false});
    geo.rotateY(-PI/2);
    mesh(g,geo,M.stone,[x,roofY,entZ]);
    for(const sign of [-1,1]){
      segment(g,[x+side*.09,roofY+.02,entZ+sign*roofHalf],[x+side*.09,roofY+roofRise+.01,entZ],.09,.09,M.light,6);
      for(let j=0;j<4;j++){
        const k=.33+j*.47,h=(roofRise*(1-k/roofHalf))*.5;
        ball(g,x+side*.08,roofY+.12+h,entZ+sign*k,.058,h*.7,.14,M.shade);
      }
    }
  }
  gable(mid,bcx+entW/2+.18,1);gable(mid,bcx-entW/2-.18,-1);
  for(const side of [-1,1]){
    const o=mesh(mid,cubeGeo,M.roof,[bcx,roofY+roofRise/2+.09,entZ+side*roofHalf/2],[side*angle,0,0]);
    o.scale.set(entW+.73,.14,roofL+.2);
    const ribs=[];
    for(let i=0;i<52;i++){
      const x=bcx+(i/51-.5)*(entW+.55);
      ribs.push({p:[x,roofY+roofRise/2+.19,entZ+side*roofHalf/2],s:[.094,.09,roofL+.14],r:[side*angle,0,0],v:range(.46,.60)});
    }
    batch(mid,cubeGeo,white,ribs);
  }
  box(mid,entW+.68,.16,.26,bcx,roofY+roofRise+.12,entZ,M.light);


  // Central figure: calm stone orator, sculptural folds rather than literal signs.
  function robeGeometry(){
    const profile=[
      [.12,.25,.17],[.21,.29,.19],[.42,.32,.205],[.63,.30,.19],
      [.86,.25,.17],[1.05,.23,.15],[1.21,.29,.18],[1.36,.30,.16],[1.44,.20,.13],[1.49,.105,.10]];
    const n=60,v=[],ix=[];
    for(let j=0;j<profile.length;j++){
      const [y,rx,rz]=profile[j];
      for(let k=0;k<=n;k++){
        const a=k/n*TAU;
        const folds=(.035*Math.sin(a*10+y*3)+.019*Math.sin(a*17-y*9))*(j<8?1:.35);
        const bias=.04*Math.sin(y*3.1+a);
        v.push(Math.cos(a)*(rx+folds)+bias,y+.014*Math.sin(a*5+j*.4),Math.sin(a)*(rz+folds)+.02*Math.cos(y*4+a));
      }
    }
    for(let j=0;j<profile.length-1;j++)for(let k=0;k<n;k++){const a=j*(n+1)+k;ix.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1);}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return g;
  }
  const robe=robeGeometry();
  function human(g,x,y,z,s,ry,pose,sculpt=false,drape=M.drape1){
    const o=new T.Group();o.position.set(x,y,z);o.rotation.y=ry;o.scale.setScalar(s);g.add(o);
    const body=sculpt?M.statue:drape,skin=sculpt?M.statue:M.skin,hair=sculpt?M.stone:M.hair;
    ball(o,-.12,.071,.055,.093,.065,.15,skin);
    ball(o,.13,.071,.086,.092,.064,.14,skin);
    mesh(o,robe,body);
    // Layered himation crossing the breast and dropping asymmetrically from one shoulder.
    for(let i=0;i<4;i++){
      const q=i*.038;
      curvedTrunk(o,[[-.255+q,1.38-q,.035],[-.20+q,1.23-q,.186],[.025+q,1.07-q,.183],[.23,.97-q,.11]],.048,.027,body);
    }
    for(let i=0;i<3;i++)curvedTrunk(o,[[-.20,1.28,.13],[-.29,.88,.14],[-.35+i*.10,.36,.12],[-.24+i*.09,.20,.16]],.034,.023,body);
    cylinder(o,.078,.09,.12,.002,1.44,.018,skin,14);
    ball(o,.005,1.65,.018,.124,.166,.11,skin);
    ball(o,.005,1.63,.122,.025,.050,.03,skin); // nose
    ball(o,.005,1.575,.104,.052,.035,.035,skin); // chin/jaw
    ball(o,-.117,1.64,.015,.025,.045,.033,skin);ball(o,.126,1.64,.015,.025,.045,.033,skin);
    for(let i=0;i<26;i++){
      const a=(i/26)*TAU,y=1.74+.025*Math.sin(i*3.3),r=.091+.018*Math.sin(i*6.1);
      ball(o,Math.cos(a)*r,y,Math.sin(a)*r-.025,.038,.045,.038,hair);
    }
    for(let i=0;i<6;i++)ball(o,-.075+i*.029,1.772,-.015,.038,.04,.04,hair);
    // Subtle eye and brow geometry, blank face remains sculpture-like after dither.
    const bm=sculpt?M.shade:M.hair;
    segment(o,[-.077,1.676,.106],[-.034,1.678,.122],.005,.004,bm,5);
    segment(o,[.035,1.678,.122],[.078,1.676,.104],.004,.005,bm,5);
    const arm=(side,p,cloak=false)=>{
      const a=[side*.275,1.35,.015],e=p[0],h=p[1];
      segment(o,a,e,cloak?.090:.067,.059,cloak?body:skin,12);
      ball(o,e[0],e[1],e[2],.06,.065,.056,skin);
      segment(o,e,h,.055,.033,skin,11);
      ball(o,h[0],h[1],h[2],.043,.062,.030,skin);
      ball(o,h[0]-side*.04,h[1]+.02,h[2]+.015,.024,.018,.025,skin);
    };
    if(pose===0){
      arm(1,[[.48,1.29,.08],[.85,1.63,.15]]);
      arm(-1,[[-.36,.94,.03],[-.13,1.02,.19]],true);
    }else if(pose===1){
      arm(1,[[.39,.98,.05],[.23,.93,.22]]);
      arm(-1,[[-.39,1.05,.02],[-.54,1.18,.15]],true);
    }else if(pose===2){
      arm(1,[[.34,.92,.03],[.12,1.01,.20]]);
      arm(-1,[[-.35,1.03,.03],[-.12,1.02,.20]],true);
    }else{
      arm(1,[[.34,.96,.02],[.32,.70,.045]]);
      arm(-1,[[-.39,1.02,.03],[-.45,.80,.085]],true);
    }
    return o;
  }
  // Monument, ornamental mouldings and recessed sculptural plaquette.
  const px=2.98,pz=2.42;
  box(mid,2.55,.15,2.28,px,.52,pz,M.shade);
  box(mid,2.39,.13,2.12,px,.67,pz,M.light);
  box(mid,2.15,.95,1.87,px,.80,pz,M.stone);
  box(mid,2.26,.13,1.98,px,1.75,pz,M.light);
  box(mid,2.40,.11,2.15,px,1.88,pz,M.stone);
  box(mid,1.81,.67,.07,px,.94,pz+.955,M.shade);
  box(mid,1.91,.05,.1,px,.91,pz+.98,M.light);
  box(mid,1.91,.05,.1,px,1.59,pz+.98,M.light);
  for(let k=0;k<9;k++){
    const x=px-.70+k*.174,y=1.15+.12*Math.cos((k-4)*.35),z=pz+1.014;
    segment(mid,[x,y-.13,z],[x+.04,y+.13,z],.035,.019,M.stone,7);
    ball(mid,x+.07,y+.01,z,.047,.08,.036,M.light,.3);
  }
  const speaker=human(mid,px,2.00,pz,1.85,.48,0,true);speaker.name='stone orator';

  // A few independent, softly sculpted visitors, gathered in intimate conversation.
  // Their poses and spacing evoke exchange, listening and authorship; nobody carries a sign.
  human(mid,5.29,.51,4.86,.94,-.70,1,false,M.drape1);
  human(mid,6.59,.51,4.40,1.01,2.30,2,false,M.drape2);
  human(mid,8.67,.51,2.85,.92,-1.19,1,false,M.drape3);
  human(mid,7.54,.51,2.38,.95,1.02,3,false,M.drape1);
  human(mid,.49,.51,4.96,.88,.88,2,false,M.drape2);
  human(mid,11.43,.51,.52,.87,-.45,3,false,M.drape2);
  human(mid,9.44,1.56,-4.28,.88,.2,3,false,M.drape1);
  human(mid,12.28,1.56,-3.93,.92,-.8,2,false,M.drape3);

  // Stone benches, an amphora and basin: the small material traces of an agora.
  function bench(g,x,y,z,ry=0){
    const o=new T.Group();g.add(o);o.position.set(x,y,z);o.rotation.y=ry;
    box(o,2.65,.19,.65,0,.47,0,M.light);
    box(o,.22,.45,.61,-.93,0,0,M.stone);box(o,.22,.45,.61,.93,0,0,M.stone);
    box(o,2.47,.12,.52,0,.38,0,M.shade);
  }
  bench(mid,7.7,.51,-.75,.04);bench(mid,11.95,.51,4.97,PI/2);
  function amphora(g,x,y,z,s=1){
    const o=new T.Group();g.add(o);o.position.set(x,y,z);o.scale.setScalar(s);
    const points=[[.0,0],[.14,.02],[.155,.08],[.10,.17],[.25,.34],[.30,.50],[.27,.68],[.17,.77],[.105,.86],[.11,.94],[.15,.98],[.15,1.03],[.10,1.03],[.095,.96],[.075,.92],[.09,.86]].map(a=>new T.Vector2(...a));
    mesh(o,new T.LatheGeometry(points,32),M.clay);
    torusY(o,.152,.022,0,1.02,0,M.stone);
    const ring=new T.TorusGeometry(.24,.025,8,32,PI);ring.rotateZ(PI/2);
    mesh(o,ring,M.clay,[.14,.72,0]);const ring2=ring.clone();ring2.rotateY(PI);mesh(o,ring2,M.clay,[-.14,.72,0]);
  }
  amphora(mid,12.18,.51,-.1,.75);amphora(mid,12.81,.51,-.38,.59);amphora(mid,11.05,1.55,-6.33,.74);
  const basinX=10.2,basinZ=.32;
  cylinder(mid,.53,.74,.19,basinX,.52,basinZ,M.shade,32);
  cylinder(mid,.31,.37,.48,basinX,.71,basinZ,M.stone,36);
  const basinProfile=[[.18,0],[.48,.08],[.79,.27],[.90,.35],[.88,.44],[.78,.43],[.77,.35],[.70,.31],[.38,.14],[.18,.09]].map(v=>new T.Vector2(...v));
  mesh(mid,new T.LatheGeometry(basinProfile,56),M.light,[basinX,1.19,basinZ]);
  torusY(mid,.84,.035,basinX,1.61,basinZ,M.stone);

  // Foreground stair flight, exposed chisel-cut risers and weathered block seams.
  for(let i=0;i<6;i++){
    const z=7.72+i*.53,w=17.9+i*.20,y=.36-i*.27;
    box(front,w,.27,.57,5,y-.27,z,M.stone);
    box(front,w+.04,.075,.60,5,y-.045,z-.035,M.light);
    for(let j=0;j<12;j++){
      const xx=5-w/2+(j+.5)*w/12;
      box(front,w/12-.023,.21,.042,xx,y-.26,z+.298,j%5===0?M.shade:M.stone);
    }
  }
  // Low irregular earth and marble boulders at the foot of the steps.
  const low=[[-3.5,10.5],[13.9,10.4],[17.2,8.9],[18,12],[17.4,16],[10.3,18],[3.9,17.4],[.6,15.3],[-2.8,12.2]];
  shapeSlab(front,low,-1.77,.40,M.earth,.15);
  const paving=[];
  for(let i=0;i<155;i++){
    const x=range(-2.4,17),z=range(10.5,16.2);
    if(x<.2&&z>13.2)continue; if(x<2.8&&z>15.3)continue;
    paving.push({p:[x,-1.36,z],s:[range(.07,.35),.04,range(.07,.21)],r:[0,range(0,TAU),0],v:range(.35,.58)});
  }
  batch(front,cubeGeo,white,paving);
  const scrubs=[];
  for(let i=0;i<40;i++){
    const x=15.7+range(-.7,2.0),z=range(6.9,14.8),s=range(.15,.48);
    rock(front,x,-1.0+range(-.12,.27),z,s*1.3,s*.64,s,rand()*TAU);
    if(i%3===0)scrubs.push({p:[x,-.55,z],s:[s*.8,s*.6,s*.7],v:range(.23,.39)});
  }
  batch(front,new T.IcosahedronGeometry(1,1),white,scrubs);
  // Foreground olive's light leaves create a soft natural border on the upper right.
  olive(front,16.18,-.93,6.99,1.92,-.50);
  const grass=[];
  for(let i=0;i<150;i++){
    const x=range(12.6,17.4),z=range(11.0,16.4),h=range(.09,.37);
    grass.push({p:[x,-1.09+h*.5,z],s:[.027,h,.023],r:[range(-.24,.24),0,range(-.4,.4)],v:range(.25,.46)});
  }
  batch(front,cubeGeo,white,grass);

  // True 3D orthographic framing. Keep the left third quiet for the editorial text.
  const W=31,H=W/1.5;
  const look=new T.Vector3(5,4.60,.3);
  const eye=new T.Vector3(15,11.0,30);
  const cameraRight=new T.Vector3(eye.z,0,-eye.x).normalize();
  const target=look.clone().addScaledVector(cameraRight,-6.8);
  const camera=new T.OrthographicCamera(-W/2,W/2,H/2,-H/2,.1,160);
  camera.position.copy(target).add(eye);camera.lookAt(target);camera.updateMatrixWorld(true);
  const key=new T.DirectionalLight(0xffffff,1.75);
  key.position.set(-12,21,15);key.target.position.set(5,2,.1);key.castShadow=true;
  key.shadow.mapSize.set(2048,2048);
  Object.assign(key.shadow.camera,{left:-23,right:23,top:21,bottom:-21,near:.5,far:70});
  key.shadow.bias=-.0005;key.shadow.normalBias=.035;key.shadow.camera.updateProjectionMatrix();
  const ambient=new T.AmbientLight(0xffffff,.54);
  return {back,mid,front,camera,target,lights:[key,ambient]};
}
