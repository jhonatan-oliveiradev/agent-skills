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
  const target=new T.Vector3(1.15,1.25,.3);camera.position.set(11.9,10.6,19);camera.lookAt(target);
  const lights=[new T.AmbientLight(0xffffff,.48),new T.DirectionalLight(0xffffff,2.4),new T.DirectionalLight(0xffffff,.72)];
  lights[1].position.set(-8,11,16);lights[1].target.position.set(3,1,0);lights[1].castShadow=true;lights[2].position.set(10,7,-8);
  // Excavation as a stratified, partially uncovered civic labyrinth.
  natural(3.9,.1,6.7,5.7,-.11,.6,mid);natural(4.6,-3.8,5.75,2.7,-.14,.65,back);
  for(let j=0;j<3;j++)for(let i=0;i<18;i++){let xx=-1.1+i*.61;cliff(xx,-.3-j*.19,4.1+j*.25+Math.sin(i*.8)*.43,.42,.24,.42,front);}
  const grid=[[-1,-1,7,1],[-1,0,1,7],[1,-1,1,6],[3,-2,1,5],[5,-.8,1,6],[7,-1,1,6],[-1,2,5,1],[1,3,5,1],[4,1.5,4,1],[6,2.8,3,1],[2,-3.3,7,1]];
  for(let g of grid){let [x,z,w,d]=g;x+=1.8;const n=Math.round(Math.max(w,d)*2.2);for(let c=0;c<n;c++){let dx=w>d?((c+.5)/n-.5)*w:0,dz=w>d?0:((c+.5)/n-.5)*d;let courses=2+Math.floor(rnd()*4);if(c===0||c===n-1)courses=Math.max(courses,4);
    for(let j=0;j<courses;j++){const h=.28+rnd()*.09;let stagger=(j%2)*.08;const a=masonry(x+dx+(w>d?stagger:0),.12+j*.305,z+dz+(w>d?0:stagger),w>d?w/n-.052:.56,h,w>d?.56:d/n-.052,mid);a.rotation.y=(rnd()-.5)*.055;
       if(j===courses-1&&rnd()<.65)masonry(x+dx,.19+j*.305+h/2,z+dz,w>d?w/n-.06:.66,.10,w>d?.66:d/n-.06,mid,pale);}
  }}
  // Flagstones give a continuous excavation trail rather than disconnected walls.
  for(let j=0;j<12;j++)for(let i=0;i<17;i++){let xx=-.7+i*.61, zz=-3.3+j*.56;if(((i*7+j*11)%19)<14)masonry(xx,.023,zz,.57,.08,.51,mid,((i+j)%7===0?earth:stone));}
  // Uneven crumbled strata and weathering at the excavated perimeter.
  for(let q=0;q<58;q++){let a=rnd()*Math.PI*2,r=.85+rnd()*.13;let xx=3.9+Math.cos(a)*6.3*r,zz=.1+Math.sin(a)*5.1*r;cliff(xx,-.17+rnd()*.18,zz,.14+rnd()*.36,.10+rnd()*.33,.16+rnd()*.36,q<29?front:back);if(q%4===0)scrub(xx,.05,zz,.22,front);}
  // Raised excavated terraces and a visible descending route.
  for(let i=0;i<6;i++)B(2.1,.04-i*.085,3.4-i*.45,1.15,.15,1.03,pale,front);
  for(let i=0;i<20;i++){let x=-.5+rnd()*10,z=-4+rnd()*7;B(x,.03,z,.29+rnd()*.25,.08,.35,light,mid);}
  const path=[[.2,.19,3.1],[.2,.19,1.44],[2,.19,1.44],[2,.19,-.25],[4.5,.19,-.25],[4.5,.19,-2.25],[7.6,.19,-2.25]];
  for(let i=1;i<path.length;i++){const a=path[i-1], b=path[i];let d=new T.Vector3(...a).distanceTo(new T.Vector3(...b));for(let j=0;j<d/.27;j++){let t=j/(d/.27);C(a[0]+(b[0]-a[0])*t,.08,a[2]+(b[2]-a[2])*t,.077,.077,.05,light,front,8);}}
  for(let i=0;i<3;i++){col(6.3+i*1.25,-3.9,2.7+i*.09,.26,.12,back);}B(7.55,3.42,-3.9,3.3,.28,.8,pale,back);B(7.55,3.68,-3.9,3.45,.16,.92,stone,back);
  col(0.3,-3.9,2.0,.24,.08,back);col(2.7,-3.9,1.5,.24,.08,back);
  for(let i=0;i<25;i++){let x=-1+rnd()*10.7,z=3.6+rnd()*.9;let a=rock(x,.03,z,.13+rnd()*.3,.13+rnd()*.2,.13+rnd()*.28,earth,front);a.rotation.y=rnd()*6;}
  for(let i=0;i<6;i++)rock(6.8+i*.75,1,-4.6-rnd()*1.2,1.5,1+rnd()*1.4,.9,earth,back);
  figure(2.1,.13,2.0,.92,dark,front,1);figure(6.3,.25,-1.7,.82,pale,mid);tree(7.6,.1,-5.0,3.8,back);tree(9.6,.05,-3.9,4.55,back);
  // An excavator's tripod and blank geometric survey tablet.
  E([1.5,.1,3],[1.8,1.6,2.6],.035,dark,front);E([2.1,.1,3],[1.8,1.6,2.6],.035,dark,front);E([1.8,.1,2.2],[1.8,1.6,2.6],.035,dark,front);B(1.8,1.57,2.6,.42,.15,.22,pale,front);
  return {back,mid,front,camera,target,lights};
}
