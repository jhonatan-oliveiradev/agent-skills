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
  const target=new T.Vector3(.5,2.7,.1);camera.position.set(5.9,6.8,24);camera.lookAt(target);
  const lights=[new T.AmbientLight(0xffffff,.48),new T.DirectionalLight(0xffffff,2.4),new T.DirectionalLight(0xffffff,.72)];
  lights[1].position.set(-8,11,16);lights[1].target.position.set(3,1,0);lights[1].castShadow=true;lights[2].position.set(10,7,-8);
  // A sculptural dancer in a stepped garden with sweeping, pleated fabric.
  natural(3.9,.2,6.6,5.4,-.15,.54,mid);
  C(3.3,.05,.2,3.02,3.30,.40,earth,mid,48);C(3.3,.31,.2,2.78,2.95,.24,pale,mid,48);C(3.3,.51,.2,2.54,2.68,.18,stone,mid,48);
  for(let i=0;i<44;i++){let a=i*Math.PI/22;B(3.3+2.89*Math.sin(a),.18,.2+2.89*Math.cos(a),.10,.13,.19,dark,mid).rotation.y=a;}
  const dancerStart=mid.children.length;
  // Classical marble body, intentionally posed instead of a static pillar.
  const x=3.25,z=.15,y=.65;
  S(x,y+3.65,z,.38,pale,mid,.85,1.14,.92);S(x,y+3.91,z-.05,.24,stone,mid,1,.72,1);
  S(x,y+3.67,z+.335,.095,pale,mid,.63,.89,.83);S(x-.15,y+3.69,z+.31,.039,dark,mid,.86,.45,.32);S(x+.15,y+3.69,z+.31,.039,dark,mid,.86,.45,.32);S(x,y+3.52,z+.32,.045,stone,mid,1.4,.38,.43);
  for(let i=0;i<14;i++){let a=i*Math.PI/7;S(x+Math.sin(a)*.29,y+3.88+.03*Math.cos(a*2),z+Math.cos(a)*.26,.14,stone,mid,.68,.91,.77);}
  E([x,y+3.27,z],[x+.03,y+3.48,z],.14,pale,mid);S(x,y+2.93,z,.52,pale,mid,.75,.85,.48);
  S(x-.14,y+2.48,z,.43,pale,mid,.75,.95,.62);S(x-.27,y+2.2,z,.43,stone,mid,.87,.68,.67);
  E([x-.29,y+2.28,z],[x-.53,y+1.05,z+.05],.19,pale,mid);E([x-.53,y+1.05,z+.05],[x-.37,y+.07,z+.18],.135,pale,mid);
  E([x-.04,y+2.18,z],[x+.61,y+1.58,z-.30],.17,pale,mid);E([x+.61,y+1.58,z-.30],[x+1.37,y+1.10,z-.65],.12,pale,mid);
  S(x-.30,y+.07,z+.29,.22,pale,mid,.69,.30,1.34);S(x+1.44,y+1.06,z-.69,.20,pale,mid,1.35,.35,.62);
  E([x-.30,y+3.0,z],[x-.87,y+3.53,z-.08],.13,pale,mid);E([x-.87,y+3.53,z-.08],[x-.47,y+4.15,z-.24],.10,pale,mid);S(x-.47,y+4.18,z-.24,.13,pale,mid,.65,1.25,.65);
  E([x+.32,y+3.0,z],[x+1.12,y+2.89,z+.14],.13,pale,mid);E([x+1.12,y+2.89,z+.14],[x+1.70,y+3.46,z+.28],.10,pale,mid);S(x+1.75,y+3.50,z+.29,.13,pale,mid,.96,1.24,.69);
  // Draped torso and billowing hem in two overlapping surfaces.
  sheet(68,32,(u,v)=>{let a=2*Math.PI*u;let r=.34+(.67*v)+.12*Math.sin(a*11+v*7)*v;return [x-.15-.34*v+Math.cos(a)*r,y+3.27-v*1.80+.19*Math.sin(a*2)*v,z+Math.sin(a)*r*.65];},cloth,mid);
  sheet(70,38,(u,v)=>{let a=-.82+u*4.72;let r=.61+v*(1.35+.26*Math.sin(u*7))+.16*Math.sin(u*80+v*11)*v;return [x-.1+Math.cos(a)*r,y+2.55-v*1.25+v*.72*Math.sin(a*1.3)+.10*v*Math.sin(u*75+v*8),z-.12+Math.sin(a)*r*.75];},cloth,mid);
  // Interlaced flowing scarf, lifted hand to a curling trail.
  sheet(84,18,(u,v)=>{let a=u*Math.PI*1.08;return [x+1.67+Math.sin(a)*2.75-.9*u,y+3.49+Math.sin(2*a)*.74+(v-.5)*(.24+.77*u)+.15*Math.sin(v*23+u*15)*u,z+.3-u*1.73+Math.cos(a)*.35+Math.sin(v*Math.PI)*.27];},cloth,mid);
  const dancer=new T.Group();dancer.position.set(x,y,z);const pieces=mid.children.slice(dancerStart);for(const piece of pieces){piece.position.sub(new T.Vector3(x,y,z));dancer.add(piece);}dancer.scale.setScalar(1.38);mid.add(dancer);
  for(let i=0;i<5;i++){const xx=1.0+i*1.65;col(xx,-3.9,2.30,.22,.1,back);if(i<4)arch(xx+.82,2.60,-3.9,.82,.36,stone,back);}
  B(4.3,.18,-4.02,8.5,.31,1.15,pale,back);
  for(let i=0;i<9;i++){let a=i*.75;let xx=3.2+4.4*Math.cos(a),zz=-.8+3.6*Math.sin(a);if(zz>2.2)continue;C(xx,.15,zz,.47,.58,.32,earth,back,12);S(xx,.53,zz,.62,stone,back,.84,.78,.78);for(let j=0;j<8;j++)S(xx+(rnd()-.5)*.7,.58+rnd()*.63,zz+(rnd()-.5)*.55,.24,earth,back,.7,1.05,.7);}
  for(let i=0;i<16;i++){let xx=-1.7+i*.75;masonry(xx,-.03,3.9+Math.sin(i*.33)*.74,.68,.16,.38,front,pale);}
  for(let i=0;i<65;i++){let a=rnd()*6.28,rr=3.2+rnd()*1.0;let xx=3.3+Math.cos(a)*rr,zz=.2+Math.sin(a)*rr;if(i%2===0)scrub(xx,.03,zz,.26,front);else cliff(xx,-.02,zz,.15,.1,.17,front);}
  tree(9.0,.0,-3.9,5.15,back);tree(7.8,.0,-4.8,4.25,back);

  return {back,mid,front,camera,target,lights};
}
