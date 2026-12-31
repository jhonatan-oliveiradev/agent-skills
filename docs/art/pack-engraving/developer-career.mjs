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

  // Developer Career — ascent through a terraced landscape to a small radiant sanctuary.
  seed=713034;
  // Distant, weathered ridges give the climb depth rather than an isolated monument.
  mound(back,12.0,-13.4,10.5,7.5,8.2,-2.8,2.2);
  mound(back,17.2,-18.5,8.8,5.2,9.2,-3.2,2.6);
  mound(back,4.2,-9.6,6.8,5.3,4.2,-2.8,1.3);
  cypress(back,15.5,1.9,-14.6,5.0);cypress(back,16.8,2.5,-12.8,4.4);
  cypress(back,6.8,.9,-9.4,4.3);cypress(back,3.1,-.4,-7.4,4.9);
  // Sculpted stepped geology: imperfect strata, jagged shelf edge and pale capstone.
  function cliff(p,poly,top,bottom,bevel=.16){
    const n=poly.length;const center=poly.reduce((s,v)=>[s[0]+v[0]/n,s[1]+v[1]/n],[0,0]);
    const pts=[];
    for(let i=0;i<n;i++){
      const a=poly[i],b=poly[(i+1)%n],len=Math.hypot(b[0]-a[0],b[1]-a[1]),N=Math.max(3,Math.ceil(len/.52));
      for(let k=0;k<N;k++){const u=k/N,x=a[0]+(b[0]-a[0])*u,z=a[1]+(b[1]-a[1])*u;pts.push([x+.13*Math.sin(k*3.7+i*8.1),z+.13*Math.cos(k*3.7+i*8.1)])}
    }
    const v=[],is=[],c=[],rows=Math.max(6,Math.ceil((top-bottom)*1.9)),m=pts.length;
    for(let j=0;j<=rows;j++){
      const t=j/rows;
      for(let k=0;k<m;k++){
        const [x,z]=pts[k],dx=x-center[0],dz=z-center[1],L=Math.hypot(dx,dz)||1;
        const off=(1-t)*.82+Math.sin(k*.91+j*2.33)*.29*Math.sin(PI*t)+.15*Math.cos(j*5.6+k*1.6)*Math.sin(PI*t);
        v.push(x+dx/L*off,bottom+(top-bottom)*t+.12*Math.sin(k*1.7+j*2.0)*Math.sin(PI*t),z+dz/L*off);
        const q=.55+.10*Math.sin(j*2.25+k*.1)+.07*Math.sin(k*2.41+j*3.7)+.04*Math.cos(k*6.9);c.push(q,q,q);
      }
    }
    for(let j=0;j<rows;j++)for(let k=0;k<m;k++){const a=j*m+k,b=j*m+(k+1)%m;is.push(a,b,a+m,b,b+m,a+m)}
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.setIndex(is);geo.computeVertexNormals();mesh(p,geo,mat(.94,true));
    slab(p,pts,top-.17,.19,M.sand,bevel);
    for(const [x,z] of pts.filter((_,i)=>i%3===0)){const s=rr(.13,.41);rock(p,x,top-.05,z,s*1.1,s*.47,s,rand()*TAU);}
  }
  const low=[[-1.2,7.3],[2.1,6.9],[4.7,7.3],[5.7,9.1],[4.8,10.0],[1.4,10.4],[-1.35,9.4]];
  const middle=[[10.6,2.4],[13.7,1.0],[15.5,2.1],[15.8,5.7],[13.2,6.35],[11.2,5.2]];
  const upper=[[4.10,-3.9],[7.4,-4.3],[8.75,-2.7],[8.45,-.85],[6.6,.25],[3.95,-.0],[2.7,-2.0]];
  const summit=[[9.3,-9.8],[14.1,-10.6],[16.4,-8.1],[15.6,-5.3],[12.5,-5.9],[9.2,-6.8],[8.3,-8.2]];
  cliff(mid,low,1.27,-1.2);cliff(mid,middle,4.04,-.3);cliff(mid,upper,6.95,.45);cliff(mid,summit,10.10,1.50);
  // Interstitial rocks consolidate the massive hillside, retaining a winding visible route.
  for(let i=0;i<57;i++){
    const a=rr(0,TAU),r=rr(.3,1),x=9.15+Math.cos(a)*4.8*r,z=-4.3+Math.sin(a)*5.2*r;
    if(z>0&&x<9)continue;
    const y=rr(.50,2.5),s=rr(.39,1.17);
    rock(mid,x,y,z,s*1.2,s*.85,s,rand()*TAU);
  }
  // A winding flight with individually modeled stairs, ashlar risers and side coping.
  function flight(p,A,B,width=1.55){
    const [ax,ay,az]=A,[bx,by,bz]=B,dx=bx-ax,dz=bz-az,D=Math.hypot(dx,dz),n=Math.max(5,Math.ceil(Math.abs(by-ay)/.235));
    const run=D/n,rise=(by-ay)/n,angle=Math.atan2(dx,dz),o=new T.Group();o.position.set(ax,ay,az);o.rotation.y=angle;p.add(o);
    for(let i=0;i<n;i++){
      const y0=i*rise,z0=(i+.5)*run;
      box(o,width,.24+rise*.20,run+.015,0,y0-.22,z0,M.stone);
      box(o,width+.08,.065,run+.035,0,y0+.005,z0-.012,M.lit);
      for(let j=0;j<2;j++)box(o,width/2-.026,.13,.055,(j-.5)*width/2,y0-.156,z0-run/2-.019,j?M.stone:M.shade);
      // Side coping on staggered steps, open centre and uneven low retaining wall.
      for(const s of [-1,1]){
        box(o,.17,.29,run+.02,s*(width/2+.075),y0-.13,z0,M.shade);
        box(o,.19,.075,run+.025,s*(width/2+.075),y0+.15,z0,M.lit);
      }
    }
    // Raked stone stringer, physically carries the staircase between ledges.
    for(const s of [-1,1]){
      limb(o,[s*(width/2+.06),-.29,0],[s*(width/2+.06),by-ay-.29,D],.12,.12,M.shade,6);
    }
    return o;
  }
  const A=[-.10,-.65,13.0],B=[3.0,1.30,9.17],C=[11.60,4.07,4.62],D=[7.50,6.98,-.54],E=[12.42,10.13,-6.22];
  flight(front,A,B,1.56);flight(mid,B,C,1.48);flight(mid,C,D,1.46);flight(mid,D,E,1.38);
  // Broad resting platforms: meaningful visual pauses in the climb.
  function landing(p,x,y,z,w,d){
    box(p,w+.13,.16,d+.13,x,y-.16,z,M.stone);
    box(p,w,.07,d,x,y,z,M.lit);
    for(let i=0;i<Math.floor(w/.48);i++)box(p,.028,.012,d*.95,x-w/2+.35+i*.48,y+.073,z,M.shade);
  }
  landing(mid,B[0],B[1]-.03,B[2],2.7,2.30);
  landing(mid,C[0],C[1]-.03,C[2],2.57,2.08);
  landing(mid,D[0],D[1]-.025,D[2],2.50,2.02);
  landing(mid,E[0],E[1]-.03,E[2],2.5,2.0);
  // Low retaining walls and solitary classical pillars at terrace turns.
  wall(mid,-.10,1.28,8.15,2.84,.61,.31,-.12);
  wall(mid,13.85,4.05,5.02,2.5,.69,.30,PI/2);
  wall(mid,5.78,6.97,-.95,2.9,.75,.27,.13);
  column(mid,5.27,6.96,-2.67,.23,1.70,false);
  column(mid,13.92,4.05,2.50,.23,1.36,false);
  bench(mid,1.15,1.30,8.15,1.34,.04);bench(mid,13.21,4.07,3.03,1.3,PI/2);
  // Sanctuary at the summit: a compact four-sided colonnade, luminous and open to the sky.
  const cx=12.64,cz=-8.44,base=10.13;
  const sanctuaryTop=platform(mid,cx,cz,5.63,4.63,base,3);
  const w=4.87,d=3.92,r=.255,h=2.28;
  for(let i=0;i<4;i++)for(const s of [-1,1])column(mid,cx-w/2+.45+i*(w-.9)/3,sanctuaryTop,cz+s*(d/2-.18),r,h,true);
  for(const s of [-1,1])column(mid,cx+s*(w/2-.45),sanctuaryTop,cz,r,h,true);
  wall(mid,cx,sanctuaryTop,cz-1.52,3.65,2.1,.23);
  box(mid,2.85,1.9,1.82,cx,sanctuaryTop,cz-.35,M.shade);
  const cap=sanctuaryTop+h+r*2.19;
  const roofY=entablature(mid,cx,cap,cz,w+.10,d+.08,r,true);
  roof(mid,cx,roofY,cz,w+.18,d+.08,.86);
  // Tiny pilgrim-like travelers emphasize human scale and the stepwise journey.
  figure(mid,3.67,1.34,8.61,.73,.55,3,false,false,1);
  figure(mid,12.69,4.13,4.62,.78,-1.0,1,false,false,0);
  figure(mid,7.02,7.06,-.14,.74,-.69,3,false,false,2);
  // Greenery rooted to shelves, with soft shadows and natural wind-worn forms.
  cypress(mid,.58,1.27,7.55,3.85);olive(mid,4.49,1.28,8.78,.80);
  cypress(mid,14.59,4.02,2.72,4.05);olive(mid,12.78,4.05,1.99,.76);
  cypress(mid,4.14,6.95,-3.07,3.22);olive(mid,5.23,6.96,-2.64,.72);
  cypress(mid,15.12,10.08,-8.3,3.55);cypress(mid,15.87,10.06,-7.15,3.13);
  // Rough foreground plane blending the staircase into the hillside.
  slab(front,[[-1.8,11.6],[2.6,11.7],[7.2,8.5],[14.9,8.5],[17.7,10],[18.2,15],[12.4,18.3],[3.6,17.1],[-.1,15.6]],-1.58,.75,M.earth,.12);
  stones(front,[13.3,17.8,10.3,16.0,-.75],48);
  olive(front,16.35,-.80,10.1,1.85);
  const grass=[];for(let i=0;i<105;i++){const x=rr(12.0,17.5),z=rr(12.4,16.6),h=rr(.10,.35);grass.push({p:[x,-.82+h/2,z],s:[.021,h,.022],r:[rr(-.3,.3),0,rr(-.3,.3)],v:rr(.25,.45)})}
  batch(front,cube,white,grass);
  return finish(38.8,[7.2,6.5,.4],[18,14.3,35],6.5,[-16,28,15]);
}
