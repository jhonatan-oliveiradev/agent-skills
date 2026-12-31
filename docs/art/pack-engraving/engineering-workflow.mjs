export function buildScene(T) {
  const back=new T.Group(), mid=new T.Group(), front=new T.Group();
  let seed=1027381; const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const stone=new T.MeshLambertMaterial({color:0xbababa}), pale=new T.MeshLambertMaterial({color:0xdadada}), dark=new T.MeshLambertMaterial({color:0x535353}), earth=new T.MeshLambertMaterial({color:0x888888}), light=new T.MeshLambertMaterial({color:0xededed}), wood=new T.MeshLambertMaterial({color:0x777777}), cloth=new T.MeshLambertMaterial({color:0xd8d8d8,side:T.DoubleSide});
  const m=(g,mat=stone,x=0,y=0,z=0,p=mid)=>{const o=new T.Mesh(g,mat);o.position.set(x,y,z);p.add(o);o.castShadow=true;o.receiveShadow=true;return o;};
  const B=(x,y,z,w,h,d,mat=stone,p=mid)=>m(new T.BoxGeometry(w,h,d),mat,x,y,z,p);
  const C=(x,y,z,rt,rb,h,mat=stone,p=mid,n=14)=>m(new T.CylinderGeometry(rt,rb,h,n,1),mat,x,y,z,p);
  const S=(x,y,z,r,mat=stone,p=mid,sx=1,sy=1,sz=1)=>{const a=m(new T.SphereGeometry(r,16,12),mat,x,y,z,p);a.scale.set(sx,sy,sz);return a;};
  const E=(a,b,r,mat=stone,p=mid,n=9)=>{const v=new T.Vector3(...a),w=new T.Vector3(...b),d=w.clone().sub(v),c=m(new T.CylinderGeometry(r,r,d.length(),n),mat,0,0,0,p);c.position.copy(v.add(w).multiplyScalar(.5));c.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return c;};
  const rock=(x,y,z,rx,ry,rz,mat=earth,p=back)=>{const a=m(new T.IcosahedronGeometry(1,1),mat,x,y,z,p);a.scale.set(rx,ry,rz);a.rotation.set(rnd(),rnd()*3,rnd());return a;};
  const col=(x,z,h=4,r=.35,y=0,p=mid)=>{B(x,y+.12,z,r*2.75,.24,r*2.75,pale,p);C(x,y+.31,z,r*1.3,r*1.45,.18,pale,p);C(x,y+h/2+.28,z,r*.82,r,h-.18,stone,p,24);
      for(let i=0;i<14;i++){let a=i*Math.PI/7; E([x+Math.cos(a)*r*.92,y+.45,z+Math.sin(a)*r*.92],[x+Math.cos(a)*r*.77,y+h+.06,z+Math.sin(a)*r*.77],r*.06,dark,p,5);}
      C(x,y+h+.23,z,r*1.24,r*.92,.29,pale,p);B(x,y+h+.43,z,r*2.6,.18,r*2.6,pale,p);};
  const arch=(x,y,z,r,depth=.58,mat=stone,p=mid)=>{for(let i=0;i<13;i++){let a=(i+.5)*Math.PI/13; const o=B(x+Math.cos(a)*r,y+Math.sin(a)*r,z,.42,.68,depth,mat,p);o.rotation.z=a-Math.PI/2;}};
  const sheet=(nu,nv,fn,mat=cloth,p=mid)=>{const v=[],i=[];for(let j=0;j<=nv;j++)for(let k=0;k<=nu;k++)v.push(...fn(k/nu,j/nv));for(let j=0;j<nv;j++)for(let k=0;k<nu;k++){let a=j*(nu+1)+k,b=a+nu+1;i.push(a,b,a+1,b,b+1,a+1);} const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(i);g.computeVertexNormals();return m(g,mat,0,0,0,p);};
  const figure=(x,y,z,sc=1,mat=pale,p=mid,pose=0)=>{S(x,y+1.64*sc,z,.21*sc,mat,p,.88,1.15,.92);C(x,y+1.40*sc,z,.24*sc,.38*sc,.48*sc,mat,p,16);C(x,y+.98*sc,z,.40*sc,.48*sc,.46*sc,mat,p,16);E([x-.22*sc,y+1.43*sc,z],[x-.42*sc,y+(pose?1.66:1.05)*sc,z+.18*sc],.09*sc,mat,p);E([x+.22*sc,y+1.43*sc,z],[x+.46*sc,y+(pose?1.17:.97)*sc,z+.25*sc],.09*sc,mat,p);E([x-.17*sc,y+.78*sc,z],[x-.24*sc,y+.04*sc,z+.17*sc],.13*sc,mat,p);E([x+.17*sc,y+.78*sc,z],[x+.28*sc,y+.04*sc,z-.15*sc],.13*sc,mat,p);};
  const floor=(x,z,w,d,h=.30,y=-.18,p=mid)=>{B(x,y,z,w,h,d,earth,p);B(x,y+h*.70,z,w*.99,.10,d*.99,stone,p);};

  const palette=[0x909090,0xa4a4a4,0xb5b5b5,0xc3c3c3,0xd1d1d1].map(color=>new T.MeshLambertMaterial({color}));
  const pick=()=>palette[Math.floor(rnd()*palette.length)];
  const masonry=(x,y,z,w,h,d,p=mid,mat=pick())=>{
    const geo=new T.BoxGeometry(w,h,d,2,2,2),a=geo.attributes.position,cs=[];
    for(let i=0;i<a.count;i++){let X=a.getX(i),Y=a.getY(i),Z=a.getZ(i);
      const edge=.045*Math.sin(X*13.9+Y*9.2-Z*11.6);a.setXYZ(i,X*(1+edge),Y*(1+edge),Z*(1+edge));let v=.84+.16*Math.cos(X*11.7+Y*9.8+Z*7.1);cs.push(v,v,v);}
    geo.setAttribute('color',new T.Float32BufferAttribute(cs,3));geo.computeVertexNormals();
    const tint=mat.clone();tint.vertexColors=true;const o=m(geo,tint,x,y,z,p);o.rotation.y=(rnd()-.5)*.027;return o;};
  const natural=(cx,cz,rx,rz,y=-.32,depth=.62,p=mid)=>{const ring=[];for(let i=0;i<39;i++){let a=i/39*Math.PI*2,r=1+.055*Math.sin(7*a)+.05*Math.cos(17*a)+.02*Math.sin(3*a);ring.push(new T.Vector2(cx+Math.cos(a)*rx*r,-cz-Math.sin(a)*rz*r));}
    const g=new T.ExtrudeGeometry(new T.Shape(ring),{depth,bevelEnabled:true,bevelSize:.11,bevelThickness:.11,bevelSegments:2,curveSegments:6});g.rotateX(-Math.PI/2);const a=g.attributes.position,cc=[];for(let i=0;i<a.count;i++){const x=a.getX(i),yy=a.getY(i),z=a.getZ(i);let v=.67+.16*Math.sin(x*1.85+z*2.2)+.09*Math.cos(x*8-z*5);cc.push(v,v,v);if(yy>depth*.9)a.setY(i,yy+.065*Math.sin(z*6+x*2));}g.setAttribute('color',new T.Float32BufferAttribute(cc,3));g.computeVertexNormals();return m(g,new T.MeshLambertMaterial({color:0xbababa,vertexColors:true}),0,y-depth,0,p);};
  const cliff=(x,y,z,sx,sy,sz,p=back)=>{const g=new T.IcosahedronGeometry(1,2),a=g.attributes.position,colors=[];for(let i=0;i<a.count;i++){const xx=a.getX(i),yy=a.getY(i),zz=a.getZ(i);let r=1+.12*Math.sin(xx*12+yy*16-zz*8)+.06*Math.cos(zz*21+yy*7);a.setXYZ(i,xx*r,yy*r,zz*r);let v=.73+.14*Math.sin(xx*9+yy*17+zz*8)+.08*Math.cos(yy*22+zz*9);colors.push(v,v,v);}g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();const o=m(g,new T.MeshLambertMaterial({color:0xababab,vertexColors:true}),x,y,z,p);o.scale.set(sx,sy,sz);o.rotation.y=rnd()*6;return o;};
  const tree=(x,y,z,h,p=back)=>{E([x,y,z],[x+.12,y+h*.65,z],h*.025,wood,p,11);for(let j=0;j<9;j++){const t=j/9;let rr=h*.26*Math.sin(Math.PI*(t*.88+.08))*(1-.48*t);for(let q=0;q<8;q++){let a=q*Math.PI/4+j*1.11;cliff(x+Math.cos(a)*rr*.7,y+h*(.23+t*.76),z+Math.sin(a)*rr*.70,rr*.50+.045,h*.098,rr*.49+.045,p);}}};
  const scrub=(x,y,z,s,p=front)=>{for(let q=0;q<7;q++){let a=rnd()*Math.PI*2,l=s*(.45+rnd()*.7);E([x,y,z],[x+Math.cos(a)*l*.5,y+l,z+Math.sin(a)*l*.5],.013,wood,p,5);S(x+Math.cos(a)*l*.5,y+l,z+Math.sin(a)*l*.5,l*.22,earth,p,1,.55,1);}};
  const camera=new T.OrthographicCamera(-9,9,6,-6,.1,100);
  const target=new T.Vector3(1.5,2.6,.45);camera.position.set(10.5,8.4,23);camera.lookAt(target);
  const lights=[new T.AmbientLight(0xffffff,.48),new T.DirectionalLight(0xffffff,2.4),new T.DirectionalLight(0xffffff,.72)];
  lights[1].position.set(-8,11,16);lights[1].target.position.set(3,1,0);lights[1].castShadow=true;lights[2].position.set(10,7,-8);
  // Layered mason's yard: from rough quarry blocks to a monumental portico.
  natural(3.25,.2,6.7,5.5,-.1,.55,mid);natural(5.8,-3.8,4.75,2.8,-.22,.6,back);
  for(let j=0;j<3;j++){let wi=8.1-j*.5,de=5.9-j*.35;for(let i=0;i<14;i++)for(let k=0;k<9;k++)masonry(5.7-wi*.5+(i+.5)*wi/14,.01+j*.20,-1.6-de*.5+(k+.5)*de/9,wi/14-.028,.22,de/9-.028,mid,pale);}
  const h=4.4;for(let i=0;i<4;i++)col(3.15+i*1.7,-3.4,h,.36,.6,mid);
  for(let i=0;i<3;i++)col(3.13+i*1.7,.25,i===2?2.6:h,.36,.6,mid);
  B(5.7,5.45,-3.4,6.8,.38,1.03,pale,mid);B(5.7,5.72,-3.4,7,.17,1.2,stone,mid);
  for(let i=0;i<13;i++)B(2.55+i*.52,5.5,-2.82,.26,.28,.19,dark,mid);
  // Triangular gable blocks and incomplete front entablature.
  for(let j=0;j<5;j++){let w=6.8-j*1.18,n=Math.ceil(w/.56);for(let i=0;i<n;i++)masonry(5.7-w/2+(i+.5)*w/n,5.94+j*.28,-3.4,w/n-.021,.29,.95,mid); }
  for(let z of [-3.98,-2.82])for(let i=0;i<13;i++){let xx=2.55+i*.52;B(xx,5.60,z,.17,.10,.12,dark,mid);B(xx,5.82,z,.30,.12,.14,pale,mid);}
  // Hoist ropes, pulley disks, and a visible counterweight.
  for(let r of [-.08,.08]){E([7.35,5.03,1.1+r],[7.35,1.1,1.1+r],.02,dark,mid);C(7.35,5.03,1.1+r,.13,.13,.07,dark,mid).rotation.x=Math.PI/2;}
  masonry(7.35,1.02,1.1,.9,.37,.53,mid,pale);E([6.1,.4,.65],[6.1,2.05,.65],.042,wood,mid);E([6.1,2.05,.65],[7.35,2.0,1.1],.04,dark,mid);

  B(3.98,5.45,.25,3.52,.36,.94,pale,mid);B(3.98,5.72,.25,3.65,.14,1.05,stone,mid);
  // Erect scaffold with layered work decks, diagonal brace and ladder.
  for(let x of [6.4,8.7])for(let z of [-.5,1.25])E([x,.28,z],[x,5.7,z],.072,wood,mid);
  for(let y of [1.65,3.35,5.05]){for(let z of [-.5,1.25])E([6.35,y,z],[8.8,y,z],.07,wood,mid);for(let x=6.45;x<8.8;x+=.35)B(x,y, .37,.30,.09,1.8,wood,mid);}
  E([6.4,.4,1.25],[8.7,5.65,1.25],.04,dark,mid);E([8.7,.4,1.25],[6.4,5.65,1.25],.04,dark,mid);
  for(let y=.48;y<5.2;y+=.35)E([8.85,y,1.55],[9.35,y,1.55],.035,wood,mid);
  E([8.85,.2,1.55],[8.85,5.3,1.55],.045,wood,mid);E([9.35,.2,1.55],[9.35,5.3,1.55],.045,wood,mid);
  // Blocks, measuring station and figures at different stages.
  for(let i=0;i<11;i++){let x=-1.6+rnd()*4,z=1.6+rnd()*2.5;B(x,.16,z,.55+rnd()*.5,.32,.52+rnd()*.4,rnd()<.35?earth:stone,front);}
  for(let i=0;i<3;i++){let x=5.2+i*.8;C(x,.3,3.05,.31,.35,.6,pale,front,18);C(x,.66,3.05,.30,.32,.11,stone,front,18);}
  B(.9,.75,2.82,1.6,.12,.77,wood,front);for(let x of [.3,1.5])for(let z of [2.52,3.1])E([x,.03,z],[x,.75,z],.05,wood,front);
  B(.9,.84,2.82,.55,.04,.42,pale,front);figure(1.8,.06,2.1,1.02,pale,front,1);figure(5.8,.61,-.2,.94,dark,mid,1);figure(7.35,3.44,.35,.84,pale,mid);figure(7.7,.18,2.7,.9,dark,front);
  for(let i=0;i<13;i++)rock(-1.8+i*.93,-.03,-5.15,1.0+rnd()*.62,.5+rnd()*1,.75,earth,back);
  for(let j=0;j<38;j++){let xx=-1.7+rnd()*4.3,zz=1.6+rnd()*3.1;masonry(xx,.09,zz,.22+rnd()*.35,.15+rnd()*.17,.18+rnd()*.3,front);if(j%6===0)scrub(xx,.04,zz,.35,front);}
  for(let i=0;i<7;i++){let xx=2.8+i*.59;masonry(xx,.14,3.55,.53,.28,.65,front);masonry(xx,.45,3.55,.53,.29,.65,front,pale);}
  tree(1.3,.04,-5.4,4.8,back);tree(8.5,.0,-5.4,4.5,back);
  // Block-and-tackle rig loading a neatly cut member.
  E([-.8,.1,-.8],[-.8,3.7,-.8],.09,wood,mid);E([.4,.1,-.8],[-.8,3.7,-.8],.07,wood,mid);E([-.8,3.7,-.8],[2.0,3.7,-.8],.10,wood,mid);E([-.8,3.0,-.8],[.9,3.7,-.8],.08,wood,mid);E([1.8,3.66,-.8],[1.8,1.45,-.8],.025,dark,mid);B(1.8,1.28,-.8,.85,.30,.66,pale,mid);for(let a of [-.23,.23])E([1.8+a,1.43,-.8],[1.8,1.8,-.8],.025,dark,mid);
  C(1.8,3.63,-.8,.22,.22,.13,dark,mid).rotation.x=Math.PI/2;C(1.8,3.63,-.8,.16,.16,.18,pale,mid).rotation.x=Math.PI/2;E([1.65,3.57,-.8],[1.0,.35,-.2],.025,wood,mid);figure(.68,.04,-.1,.92,pale,mid,1);
  return {back,mid,front,camera,target,lights};
}
