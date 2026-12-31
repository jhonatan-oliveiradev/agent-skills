/* Original procedural neoclassical engraving study. No imported assets, labels or dependencies. */
export function buildScene(T) {
  const back=new T.Group(),mid=new T.Group(),front=new T.Group(),PI=Math.PI,TAU=PI*2;
  let seed=376831;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const rr=(a,b)=>a+(b-a)*rand(), gray=v=>new T.Color().setRGB(v,v,v);
  const mat=(v,vc=false)=>new T.MeshLambertMaterial({color:gray(v),vertexColors:vc,side:T.DoubleSide});
  const M={stone:mat(.76),lit:mat(.93),dark:mat(.40),shade:mat(.55),roof:mat(.41),mortar:mat(.30),earth:mat(.46),wall:mat(.69),wood:mat(.34),leaf:mat(.36),sand:mat(.65),clay:mat(.54),linen:mat(.84),skin:mat(.65),robe:mat(.53),hair:mat(.3),marble:mat(.96)},white=mat(1);
  const cube=new T.BoxGeometry(1,1,1),sphere=new T.SphereGeometry(1,10,8);
  function mesh(p,g,m,pos,rot){const q=new T.Mesh(g,m);if(pos)q.position.set(...pos);if(rot)q.rotation.set(...rot);q.castShadow=q.receiveShadow=true;p.add(q);return q}
  function box(p,w,h,d,x,y,z,m=M.stone,ry=0){const q=mesh(p,cube,m,[x,y+h/2,z]);q.scale.set(w,h,d);q.rotation.y=ry;return q}
  function ball(p,x,y,z,sx,sy,sz,m=M.stone,ry=0){const q=mesh(p,sphere,m,[x,y,z]);q.scale.set(sx,sy,sz);q.rotation.y=ry;return q}
  function cyl(p,r0,r1,h,x,y,z,m=M.stone,n=32){return mesh(p,new T.CylinderGeometry(r0,r1,h,n),m,[x,y+h/2,z]);}
  function limb(p,a,b,r0,r1,m=M.stone,n=9){const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A);if(v.length()<.0001)return;const q=mesh(p,new T.CylinderGeometry(r1,r0,v.length(),n),m);q.position.copy(A).addScaledVector(v,.5);q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return q}
  function tube(p,points,r,m=M.wood,n=16){const curve=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)));return mesh(p,new T.TubeGeometry(curve,n,r,7,false),m)}
  function ring(p,r,t,x,y,z,m=M.lit){return mesh(p,new T.TorusGeometry(r,t,8,32),m,[x,y,z],[PI/2,0,0])}
  function batch(p,g,m,items){if(!items.length)return;const o=new T.Object3D(),im=new T.InstancedMesh(g,m,items.length);items.forEach((a,i)=>{o.position.set(...a.p);o.scale.set(...(a.s||[1,1,1]));o.rotation.set(...(a.r||[0,0,0]));o.updateMatrix();im.setMatrixAt(i,o.matrix);if(a.v!=null)im.setColorAt(i,gray(a.v))});im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.castShadow=im.receiveShadow=true;p.add(im);return im}
  function slab(p,poly,y,h,m=M.earth,b=.06){const sh=new T.Shape(poly.map(([x,z])=>new T.Vector2(x,-z)));const g=new T.ExtrudeGeometry(sh,{depth:h,bevelEnabled:!!b,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:3});g.rotateX(-PI/2);return mesh(p,g,m,[0,y,0])}
  function textureRock(){
    const g=new T.IcosahedronGeometry(1,2),a=g.attributes.position,c=[];
    for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),v=1+.11*Math.sin(x*11+y*8+z*17)+.06*Math.cos(y*21-z*9);a.setXYZ(i,x*v,y*v,z*v);const h=.72+.13*Math.sin(x*5+y*7-z*11)+.08*Math.cos(x*17+z*13);c.push(h,h,h)}
    g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return g;
  }
  const rockGeo=textureRock(),rockMat=mat(.86,true);
  function rock(p,x,y,z,sx,sy,sz,rot=0){const q=mesh(p,rockGeo,rockMat,[x,y,z]);q.scale.set(sx,sy,sz);q.rotation.y=rot;return q}
  function mound(p,cx,cz,rx,rz,h,bottom=-1,rough=.8){
    const g=new T.PlaneGeometry(rx*2,rz*2,42,38);g.rotateX(-PI/2);const a=g.attributes.position,cs=[];
    for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i),r=Math.hypot(x/rx,z/rz),env=Math.max(0,1-Math.pow(r,2.1));
      const v=bottom+Math.pow(env,.8)*h+env*rough*(.5*Math.sin(x*1.3+z*.8)+.28*Math.cos(z*3.1-x*1.7)+.18*Math.sin(x*5.7+z*4.6));
      a.setY(i,v);const c=Math.max(.23,Math.min(.88,.53+.13*Math.sin(x*.73-z*.91)+.08*Math.cos(x*2.6+z*1.5)+.05*Math.sin(x*7+z*4)));cs.push(c,c,c);}
    g.setAttribute('color',new T.Float32BufferAttribute(cs,3));g.computeVertexNormals();return mesh(p,g,mat(.87,true),[cx,0,cz]);
  }
  function platform(p,x,z,w,d,y=.0,steps=3){
    for(let i=0;i<steps;i++){const q=i*.31;box(p,w-q,.24,d-q,x,y+i*.24,z,i===steps-1?M.lit:M.stone)}
    const top=y+steps*.24;const tiles=[];
    for(let j=0;j<Math.floor(d/1.06)-1;j++)for(let i=0;i<Math.floor(w/1.13)-1;i++){
      const tx=x-w/2+.86+i*1.13, tz=z-d/2+.82+j*1.06;
      tiles.push({p:[tx,top+.028,tz],s:[1.09,.055,1.02],r:[0,rr(-.003,.003),0],v:rr(.64,.84)});
    }
    batch(p,cube,white,tiles);return top+.056;
  }
  function steps(p,x,z,w,y,num=5,run=.54,rise=.25,angle=0){
    const q=new T.Group();q.position.set(x,y,z);q.rotation.y=angle;p.add(q);
    for(let i=0;i<num;i++){
      box(q,w+i*.11,rise+.02,run+.08,0,-i*rise,run*i,M.stone);
      box(q,w+i*.11+.05,.07,run+.10,0,-i*rise+rise-.055,run*i+.018,M.lit);
      for(let j=0;j<Math.floor(w/1.15);j++){
        const xx=-w/2+(j+.5)*1.15;box(q,1.116,rise-.035,.07,xx,-i*rise+.015,run*i+run/2+.028,j%6===0?M.shade:M.stone)}
    }return q;
  }
  // Real taper, entasis and 20 carved flutes. Smooth Lambert normals respond to sun.
  const shaftCache=new Map();
  function shaft(r,h){
    const key=r+'@'+h;if(shaftCache.has(key))return shaftCache.get(key);
    const cols=120,rows=16,v=[],ix=[],cs=[];
    for(let j=0;j<=rows;j++){const t=j/rows;for(let k=0;k<=cols;k++){
      const a=k/cols*TAU,rad=r*(1-.145*t+.038*Math.sin(t*PI))*(1-.087*Math.pow(.5+.5*Math.cos(20*a),2.3));
      v.push(Math.cos(a)*rad,t*h,Math.sin(a)*rad);const c=.88+.044*Math.sin(t*11+a*9)+.028*Math.sin(t*41-a*4);cs.push(c,c,c);
    }}
    for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){const a=j*(cols+1)+k;ix.push(a,a+1,a+cols+1,a+1,a+cols+2,a+cols+1)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(cs,3));g.setIndex(ix);g.computeVertexNormals();shaftCache.set(key,g);return g;
  }
  const shaftMat=mat(.93,true);
  function column(p,x,y,z,r,h,ionic=false){
    const q=new T.Group();q.position.set(x,y,z);p.add(q);
    box(q,r*2.55,.14*r*2,r*2.55,0,0,0,M.shade);
    box(q,r*2.3,.085*r*2,r*2.3,0,r*.28,0,M.lit);
    cyl(q,r*1.1,r*1.17,r*.28,0,r*.45,0,M.stone,32);ring(q,r*.99,r*.11,0,r*.77,0,M.lit);
    mesh(q,shaft(r,h),shaftMat,[0,r*.88,0]);
    const y0=h+r*.88;
    cyl(q,r*.89,r*.83,r*.25,0,y0,0,M.lit,32);
    ring(q,r*.89,r*.11,0,y0+r*.27,0,M.lit);
    const prof=[[.89,0],[.98,.17],[1.22,.35],[1.28,.51],[1.13,.57]].map(([a,b])=>new T.Vector2(a*r,b*r));
    mesh(q,new T.LatheGeometry(prof,32),M.stone,[0,y0+r*.35,0]);
    if(ionic){for(const s of [-1,1]){const tt=new T.TorusGeometry(r*.42,r*.115,8,24);mesh(q,tt,M.lit,[s*r*.82,y0+r*.63,r*.86]);ball(q,s*r*.82,y0+r*.63,r*.91,r*.18,r*.18,r*.065,M.shade);}}
    box(q,r*2.75,r*.37,r*2.7,0,y0+r*.94,0,M.lit);return y+h+r*2.19;
  }
  function entablature(p,x,y,z,w,d,r=.35,frieze=true){
    box(p,w+.16,.12,d+.16,x,y,z,M.lit);box(p,w,.38,d,x,y+.12,z,M.stone);
    box(p,w+.12,.11,d+.12,x,y+.5,z,M.lit);
    if(frieze){
      box(p,w,.44,d,x,y+.61,z,M.shade);
      for(let i=0;i<Math.floor(w/.72);i++){
        const xx=x-w/2+.35+i*.72;
        if(i%2===0){box(p,.41,.41,.09,xx,y+.63,z+d/2+.04,M.stone);for(let j=-1;j<=1;j++)box(p,.035,.32,.03,xx+j*.114,y+.68,z+d/2+.10,M.shade)}
        else {ball(p,xx,y+.86,z+d/2+.055,.15,.15,.06,M.lit);}
      }
    }
    const yy=y+(frieze?1.05:.62);box(p,w+.35,.13,d+.33,x,yy,z,M.lit);box(p,w+.46,.12,d+.43,x,yy+.13,z,M.stone);return yy+.25;
  }
  function roof(p,x,y,z,w,d,rise=1.25){
    const hw=d/2+.27,L=Math.hypot(hw,rise),a=Math.atan2(rise,hw);
    for(const s of [-1,1]){
      const q=mesh(p,cube,M.roof,[x,y+rise/2+.045,z+s*hw/2],[s*a,0,0]);q.scale.set(w+.48,.14,L+.13);
      const ribs=[];for(let i=0;i<Math.floor(w/.26);i++)ribs.push({p:[x-w/2+i*.26,y+rise/2+.13,z+s*hw/2],s:[.08,.08,L+.15],r:[s*a,0,0],v:rr(.46,.63)});
      batch(p,cube,white,ribs);
    }
    box(p,w+.53,.16,.20,x,y+rise+.10,z,M.lit);
    for(const s of [-1,1]){
      const sh=new T.Shape([new T.Vector2(-hw,0),new T.Vector2(hw,0),new T.Vector2(0,rise)]);
      const g=new T.ExtrudeGeometry(sh,{depth:.13,bevelEnabled:false});g.rotateY(-PI/2);
      mesh(p,g,M.stone,[x+s*w/2,y,z]);
      for(const a of [-1,1])limb(p,[x+s*(w/2+.09),y,z+a*hw],[x+s*(w/2+.09),y+rise,z],.07,.07,M.lit,6);
    }
  }
  function wall(p,x,y,z,w,h,d=.26,ry=0){
    const o=new T.Group();o.position.set(x,y,z);o.rotation.y=ry;p.add(o);box(o,w,h,d,0,0,0,M.mortar);
    const blocks=[];for(let row=0;row<Math.ceil(h/.39);row++)for(let col=0;col<Math.floor(w/.85);col++){
      const bx=-w/2+.46+col*.85+(row%2)*.40;if(bx+.36>w/2)continue;
      blocks.push({p:[bx,Math.min(h-.18,.19+row*.39),d/2+.02],s:[.81,.355,.05],v:rr(.56,.81)})
    }batch(o,cube,white,blocks);return o;
  }
  function arch(p,x,y,z,r,depth=.52,th=.28,ry=0){
    const o=new T.Group();o.position.set(x,y,z);o.rotation.y=ry;p.add(o);
    const k=14;
    for(let i=0;i<k;i++){
      const a=i/k*PI+.009,b=(i+1)/k*PI-.009;
      const poly=[[r*Math.cos(a),r*Math.sin(a)],[(r+th)*Math.cos(a),(r+th)*Math.sin(a)],[(r+th)*Math.cos(b),(r+th)*Math.sin(b)],[r*Math.cos(b),r*Math.sin(b)]];
      const g=new T.ExtrudeGeometry(new T.Shape(poly.map(a=>new T.Vector2(...a))),{depth,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:1,steps:1});
      mesh(o,g,i%4===0?M.lit:M.stone,[0,0,-depth/2]);
    }
    return o;
  }
  function vase(p,x,y,z,s=.7,m=M.clay,wide=false){
    const o=new T.Group();o.position.set(x,y,z);o.scale.setScalar(s);p.add(o);
    const profile=[[0,0],[.16,.025],[.15,.07],[.10,.14],[.25,.29],[wide?.39:.30,.52],[.26,.70],[.15,.82],[.12,.9],[.17,.96],[.17,1.02],[.11,1.02],[.1,.96]].map(a=>new T.Vector2(...a));
    mesh(o,new T.LatheGeometry(profile,28),m);ring(o,.145,.02,0,.99,0,M.stone);
    for(const s of [-1,1])tube(o,[[s*.15,.92,0],[s*.34,.84,0],[s*.36,.65,0],[s*.24,.57,0]],.032,m,9);
    return o;
  }
  function bench(p,x,y,z,w=2,ry=0){
    const o=new T.Group();o.position.set(x,y,z);o.rotation.y=ry;p.add(o);
    box(o,w,.15,.64,0,.46,0,M.lit);box(o,.25,.44,.57,-w*.35,0,0,M.stone);box(o,.25,.44,.57,w*.35,0,0,M.stone);return o;
  }
  function robeGeo(seated=false){
    const rows=12,n=48,vs=[],ix=[];
    for(let j=0;j<=rows;j++){
      const t=j/rows,y=.16+t*1.31,rad=.25+.05*Math.sin(t*PI*3)-.13*Math.pow(t,7);
      for(let k=0;k<=n;k++){
        const a=k/n*TAU,fold=.037*Math.sin(a*11+y*3.7)+.017*Math.sin(a*19-y*4);
        vs.push(Math.cos(a)*(rad+fold)+.035*Math.sin(y*4),y*(seated?.72:1)+.012*Math.sin(a*6+j),Math.sin(a)*(rad*.72+fold)+(seated?.10*(1-t):0));
      }
    }
    for(let j=0;j<rows;j++)for(let k=0;k<n;k++){const a=j*(n+1)+k;ix.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setIndex(ix);g.computeVertexNormals();return g;
  }
  const robes=[robeGeo(false),robeGeo(true)];
  function figure(p,x,y,z,s,ry,pose=0,stone=false,seated=false,style=0){
    const o=new T.Group();o.position.set(x,y,z);o.rotation.y=ry;o.scale.setScalar(s);p.add(o);
    const cloth=stone?M.marble:[M.rope||M.robe,M.linen,M.shade][style%3],skin=stone?M.marble:M.skin,hair=stone?M.stone:M.hair,k=seated?.72:1;
    mesh(o,robes[seated?1:0],cloth);
    const yy=1.48*k;
    if(seated){limb(o,[-.14,.39,.04],[-.15,.26,.33],.12,.10,cloth);limb(o,[.14,.39,.04],[.15,.26,.33],.12,.10,cloth)}
    ball(o,-.12,.075,seated?.36:.06,.095,.065,.145,skin);ball(o,.12,.075,seated?.36:.09,.09,.062,.14,skin);
    tube(o,[[-.23,1.36*k,.03],[-.12,1.23*k,.15],[.15,1.03*k,.18],[.25,.92*k,.10]],.04,cloth);
    tube(o,[[-.20,1.34*k,.0],[-.18,1.15*k,.17],[.13,.95*k,.19]],.045,cloth);
    cyl(o,.074,.084,.12,.0,yy-.035,.02,skin,12);
    ball(o,.005,yy+.17,.02,.13,.17,.112,skin);ball(o,.002,yy+.14,.12,.027,.048,.035,skin);
    ball(o,.0,yy+.083,.105,.054,.031,.04,skin);
    for(let i=0;i<22;i++){const a=i/22*TAU;ball(o,Math.cos(a)*.099,yy+.265+.024*Math.sin(i*2.2),Math.sin(a)*.092-.02,.038,.045,.036,hair)}
    for(let side of [-1,1]){
      const a=[side*.27,1.35*k,.02];let e,b;
      if(pose===1&&side===1){e=[.47,1.34*k,.08];b=[.64,1.55*k,.24]}
      else if(pose===2||seated){e=[side*.36,1.04*k,.07];b=[side*.15,.98*k,.32]}
      else if(pose===3){e=[side*.35,.97*k,.03];b=[side*.32,.73*k,.09]}
      else {e=[side*.35,1.06*k,.05];b=[side*.13,1.02*k,.23]}
      limb(o,a,e,.073,.055,side===-1?cloth:skin);limb(o,e,b,.052,.033,skin);ball(o,...b,.042,.06,.034,skin);
    }
    return o;
  }
  const leafGeo=new T.IcosahedronGeometry(1,0);leafGeo.scale(1,.24,.48);
  function olive(p,x,y,z,s=1){
    const o=new T.Group();o.position.set(x,y,z);o.scale.setScalar(s);p.add(o);
    tube(o,[[0,0,0],[.16,.82,0],[-.18,1.6,.08],[-.43,2.32,0]],.16,M.wood,20);
    const clusters=[[-1.22,2.61,.0,.85],[1.13,2.72,-.3,1.02],[-.6,2.98,-.7,.78],[.48,3.02,.55,.91],[-.11,2.55,.1,.92]];
    clusters.forEach(([cx,cy,cz])=>tube(o,[[.0,1.12,.02],[cx*.42,1.85,cz*.3],[cx,cy,cz]],.056,M.wood,12));
    const leaves=[];for(const [cx,cy,cz,r] of clusters)for(let i=0;i<105;i++){
      const a=rand()*TAU,u=rr(-1,1),len=r*Math.cbrt(rr(.17,1)),b=Math.sqrt(1-u*u),sz=rr(.09,.17);
      leaves.push({p:[cx+len*b*Math.cos(a),cy+len*u*.53,cz+len*b*Math.sin(a)],s:[sz,sz,sz],r:[rr(-1.5,1.5),rand()*TAU,rr(-1,1)],v:rr(.26,.58)})
    }batch(o,leafGeo,white,leaves);return o;
  }
  function cypress(p,x,y,z,h){
    cyl(p,.06,.12,h*.67,x,y,z,M.wood,9);
    const g=new T.ConeGeometry(h*.15,h,24,24),a=g.attributes.position,cs=[];
    for(let i=0;i<a.count;i++){const t=a.getY(i)/h+.5,ang=Math.atan2(a.getZ(i),a.getX(i)),r=h*.16*Math.pow(Math.sin(PI*(t*.97+.01)),.74)*(1-.44*t)*(1+.14*Math.sin(ang*9+t*22)+.07*Math.cos(ang*17-t*19));a.setXYZ(i,Math.cos(ang)*r,a.getY(i),Math.sin(ang)*r);const c=.32+.08*Math.sin(ang*5+t*27)+.055*Math.cos(ang*21-t*37);cs.push(c,c,c)}
    g.setAttribute('color',new T.Float32BufferAttribute(cs,3));g.computeVertexNormals();mesh(p,g,mat(1,true),[x,y+h*.75,z]);
  }
  function stones(p,area,n=28){const [x0,x1,z0,z1,y]=area;for(let i=0;i<n;i++){const s=rr(.13,.52);rock(p,rr(x0,x1),y+rr(-.15,.15),rr(z0,z1),s*1.2,s*.55,s,rand()*TAU)}}
  function finish(W,look,eye,shift=6.2,light=[-13,22,16]){
    const H=W/1.5,target=new T.Vector3(...look),offset=new T.Vector3(...eye);
    target.addScaledVector(new T.Vector3(offset.z,0,-offset.x).normalize(),-shift);
    const camera=new T.OrthographicCamera(-W/2,W/2,H/2,-H/2,.1,200);
    camera.position.copy(target).add(offset);camera.lookAt(target);camera.updateMatrixWorld(true);
    const sun=new T.DirectionalLight(0xffffff,1.75);sun.position.set(...light);sun.target.position.set(look[0],0,look[2]);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-28,right:28,top:25,bottom:-25,near:.5,far:100});sun.shadow.bias=-.0005;sun.shadow.normalBias=.032;sun.shadow.camera.updateProjectionMatrix();
    return {back,mid,front,camera,target,lights:[sun,new T.AmbientLight(0xffffff,.50)]};
  }

  // Frontend & Product — a welcoming Greek artisan street climbing toward a sunlit square.
  // Juxtaposed modest buildings, interlinked passages and shaded shops rather than one central temple.
  seed=982737;
  mound(back,8.4,-12.8,11.0,6.1,5.0,-2.4,2.0);mound(back,16.1,-15.8,8.0,7.0,6.5,-2.6,2.1);
  cypress(back,-.10,.03,-8.3,5.5);cypress(back,2.08,.55,-10.6,6.3);
  cypress(back,14.5,1.9,-12.8,6.5);olive(back,8.4,.50,-10.5,.99);
  // Individual island slopes and retaining stone: each shop meets the rising street at its own level.
  const foundation=(p,x,y,z,w,d)=>{box(p,w+.5,Math.max(.30,y+.75),d+.54,x,-.75,z,M.shade);box(p,w+.60,.14,d+.71,x,y-.05,z,M.stone)};
  function winding(A,B,w){
    const [x,y,z]=A,dx=B[0]-x,dz=B[2]-z,dy=B[1]-y,D=Math.hypot(dx,dz),n=Math.ceil(D/.62),ang=Math.atan2(dx,dz),run=D/n,o=new T.Group();
    o.position.set(x,y,z);o.rotation.y=ang;mid.add(o);
    for(let j=0;j<n;j++){
      const zz=(j+.5)*run,yy=(j/n)*dy;box(o,w,.29,run+.025,0,yy-.25,zz,M.stone);
      for(let i=0;i<Math.floor(w/.81);i++){
        const xx=-w/2+.40+i*.81;box(o,.78,.06,run-.035,xx,yy+.035,zz,i%4===0?M.lit:M.stone,.002*Math.sin(i*3.3+j));
      }
      if(j%3===0&&j<n-1)box(o,.20,.13,run+.01,w/2+.07,yy+.03,zz,M.shade);
    }return o;
  }
  slab(mid,[[-.8,-7.5],[4.1,-10.0],[12.8,-11.5],[16.0,-9.4],[17.1,3.6],[16.3,11.9],[12.1,15.0],[4.8,15.6],[.6,13.5],[-1.5,8.7]],-1.24,.56,M.earth,.13);
  const route=[[4.2,-.05,13.7],[6.05,.19,8.9],[6.15,.80,4.3],[6.90,1.38,.75],[8.25,2.05,-3.3],[10.1,2.62,-6.4],[12.25,3.09,-8.5]];
  for(let i=0;i<route.length-1;i++)winding(route[i],route[i+1],i<2?3.45:3.1);
  // Awning cloth with sag and a scalloped hem, genuine subdivided material surface.
  function canopy(p,w,z,y,tilt=.13){
    for(const x of [-w/2+.07,w/2-.07])limb(p,[x,y+.54,z-1.00],[x,y-.03,z+1.08],.042,.042,M.wood,8);
    for(const x of [-w/2+.10,w/2-.10])cyl(p,.043,.073,y-.05,x,0,z+1.06,M.wood,9);
    const g=new T.PlaneGeometry(w,2.22,32,20);g.rotateX(-PI/2);const a=g.attributes.position,cs=[];
    for(let i=0;i<a.count;i++){const x=a.getX(i),q=a.getZ(i),t=x/(w*.5),u=q/1.11;a.setY(i,y+.23-tilt*u-.24*(1-t*t)*(1-u*u)+.027*Math.sin(x*19+q*2.2)*(1-u*u));const c=.76+.08*Math.sin(x*10.2);cs.push(c,c,c)}
    g.setAttribute('color',new T.Float32BufferAttribute(cs,3));g.computeVertexNormals();mesh(p,g,mat(1,true),[0,0,z]);
    let v=[],ix=[];for(let i=0;i<=32;i++){const x=(i/32-.5)*w;v.push(x,y+.23-tilt,z+1.115,x,y-.02-tilt+.045*Math.cos(i*PI/4),z+1.12);}
    for(let i=0;i<32;i++){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2);}
    const hem=new T.BufferGeometry();hem.setAttribute('position',new T.Float32BufferAttribute(v,3));hem.setIndex(ix);hem.computeVertexNormals();mesh(p,hem,M.linen);
  }
  // Compact ancient shops, some with upstairs workshop windows and small balconies.
  function shop(x,base,z,w,d,h,ry,second=false,awning=true,open=true){
    const p=new T.Group();p.position.set(x,base,z);p.rotation.y=ry;mid.add(p);
    box(p,w+.32,.13,d+.35,0,0,0,M.stone);
    const bodyTop=h;
    wall(p,0,.13,-d/2,w,bodyTop-.13,.36);
    wall(p,-w/2+.09,.13,0,d,bodyTop-.13,.29,PI/2);
    wall(p,w/2-.09,.13,0,d,bodyTop-.13,.29,-PI/2);
    // Open lower facade: stone piers, rear wall visible through a proper shaded entry.
    const extra=second?1.55:0,doorHeight=second?2.22:bodyTop-.47;
    const dw=open?w*.66:w*.36;
    box(p,(w-dw)/2-.02,doorHeight,.31,-(w+dw)/4,.13,d/2-.03,M.wall);
    box(p,(w-dw)/2-.02,doorHeight,.31,(w+dw)/4,.13,d/2-.03,M.wall);
    box(p,w,Math.max(.2,bodyTop-doorHeight-.13),.36,0,doorHeight+.13,d/2-.03,M.stone);
    box(p,dw+.11,.11,.44,0,doorHeight+.02,d/2+.02,M.lit);
    for(const s of [-1,1]){box(p,.14,doorHeight-.14,.39,s*(dw/2-.04),.14,d/2+.045,M.lit);box(p,.35,.14,.48,s*(dw/2-.04),doorHeight-.10,d/2+.045,M.stone)}
    if(second){
      box(p,w+.18,.16,d+.15,0,doorHeight+.17,0,M.lit);
      for(const s of [-1,1]){
        const xx=s*w*.22,yy=doorHeight+.61;
        box(p,.80,1.07,.065,xx,yy,d/2+.18,M.dark);
        box(p,.97,.10,.15,xx,yy-.055,d/2+.20,M.lit);
        box(p,.96,.10,.15,xx,yy+1.05,d/2+.20,M.lit);
        for(const k of [-1,1])box(p,.11,1.08,.14,xx+k*.43,yy,d/2+.20,M.stone);
        for(const k of [-1,1])box(p,.035,.98,.10,xx+k*.18,yy+.04,d/2+.24,M.shade);
      }
      if(w>3.8){
        box(p,w*.78,.15,.73,0,doorHeight+.23,d/2+.41,M.stone);
        box(p,w*.79,.07,.09,0,doorHeight+.93,d/2+.78,M.lit);
        for(let i=0;i<8;i++)box(p,.055,.61,.065,(i/7-.5)*w*.74,doorHeight+.31,d/2+.78,M.wood);
      }
    }
    // Gable, real tiles, cornice. Each house differs in size, angle and height.
    box(p,w+.17,.12,d+.18,0,bodyTop-.03,0,M.lit);
    roof(p,0,bodyTop+.09,0,w+.05,d+.04,rr(.63,1.06));
    // Interior counter and vessels seen through the open entrance, outside displays below cloth.
    if(open){
      box(p,dw-.15,.75,.61,0,.13,d/2-.64,M.shade);
      box(p,dw-.06,.09,.73,0,.88,d/2-.64,M.lit);
      for(let j=0;j<5;j++)vase(p,-dw*.38+j*dw*.19,.98,d/2-.64,rr(.28,.54),j%3===0?M.stone:M.clay,j===2);
      for(let j=0;j<3;j++)vase(p,-dw*.30+j*dw*.28,.13,-d/2+.61,rr(.46,.92),M.clay,j===1);
      for(let i=0;i<3;i++)box(p,dw*.88,.08,.42,0,1.18+i*.48,-d/2+.45,M.wood);
    }
    if(awning)canopy(p,w*.91,d/2+.76,1.93+(second?.17:0),.19);
    return p;
  }
  // Asymmetrical staggered shop-fronts.
  foundation(mid,12.10,.56,4.28,4.6,3.4);shop(12.10,.56,4.28,4.7,3.58,4.28,-.34,true,true,true);
  foundation(mid,14.30,.12,8.5,3.8,3.1);shop(14.30,.12,8.5,3.83,3.1,2.82,-.53,false,true,true);
  foundation(mid,2.47,.96,1.03,3.3,3.4);shop(2.47,.96,1.03,3.30,3.30,2.93,.42,false,true,true);
  foundation(mid,10.97,1.67,-1.62,3.85,3.2);shop(10.97,1.67,-1.62,3.96,3.40,3.86,-.32,true,true,true);
  foundation(mid,4.45,1.84,-4.12,3.75,3.4);shop(4.45,1.84,-4.12,3.75,3.52,3.10,.26,false,true,true);
  foundation(mid,8.63,2.70,-8.88,4.8,3.7);shop(8.63,2.70,-8.88,4.8,3.72,3.28,.15,false,false,true);
  foundation(mid,15.12,2.91,-5.91,3.96,3.61);shop(15.12,2.91,-5.91,3.96,3.62,3.73,-.28,true,false,true);
  // One intimate garden landing and fountain instead of a continuous plateau.
  const gx=8.85,gy=.69,gz=4.28;box(mid,2.61,.19,2.2,gx,gy-.19,gz,M.shade);
  cyl(mid,.62,.78,.15,gx,gy,gz,M.stone,28);cyl(mid,.30,.38,.40,gx,gy+.15,gz,M.shade,24);
  const fp=[[.16,0],[.43,.10],[.70,.23],[.80,.32],[.78,.39],[.71,.39],[.65,.30],[.40,.18],[.16,.04]].map(a=>new T.Vector2(...a));
  mesh(mid,new T.LatheGeometry(fp,44),M.lit,[gx,gy+.55,gz]);ring(mid,.74,.032,gx,gy+.94,gz,M.stone);
  bench(mid,8.87,.67,5.55,1.92,.06);vase(mid,9.81,.67,3.45,.71,M.clay);
  olive(mid,1.9,1.00,-2.12,.82);olive(back,13.6,2.32,-7.92,.90);
  // Human silhouettes in the narrow exchange spaces: arrival, browsing and conversation.
  figure(mid,5.38,.26,9.10,.92,-.53,3,false,false,0);figure(mid,7.40,.52,6.13,.96,.93,1,false,false,1);
  figure(mid,5.67,.92,3.30,.95,1.68,0,false,false,2);figure(mid,7.30,1.0,2.29,.92,-.71,0,false,false,1);
  figure(mid,9.18,1.57,-.70,.85,.36,1,false,false,0);figure(mid,7.16,1.96,-2.12,.90,-.38,3,false,false,1);
  figure(mid,9.12,2.53,-5.37,.87,-.33,0,false,false,2);
  // Irregular low steps and retaining stone create natural cropped foreground.
  wall(front,14.56,-.52,11.26,4.50,.92,.37,-.46);
  for(const [x,z,s] of [[12.3,11.7,.95],[13.12,10.9,.64],[15.3,13.2,1.0],[15.8,12.6,.77]])vase(front,x,.02,z,s,M.clay,true);
  slab(front,[[2.9,12.2],[10.0,11.4],[16.4,10.3],[18.0,16.4],[13.0,18.6],[4.1,17.4]],-.90,.32,M.earth,.09);
  const lowRocks=[];for(let i=0;i<25;i++){const s=rr(.12,.37);rock(front,rr(13.9,18.0),-.49,rr(12.2,17),s,s*.62,s,rand()*TAU);}
  return finish(31.4,[6.6,4.48,.5],[16,10.8,33],6.45,[-14,24,15]);
}
