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
  const target=new T.Vector3(1.4,2.25,.35);camera.position.set(9.2,8.4,21.9);camera.lookAt(target);
  const lights=[new T.AmbientLight(0xffffff,.48),new T.DirectionalLight(0xffffff,2.4),new T.DirectionalLight(0xffffff,.72)];
  lights[1].position.set(-8,11,16);lights[1].target.position.set(3,1,0);lights[1].castShadow=true;lights[2].position.set(10,7,-8);
  // Mythic upland ruin, broken bridges and a hero finding the path.
  for(let i=0;i<12;i++){let x=-2+i*1.05;cliff(x,-.9,-3.6-rnd()*1.4,1.75,2.0+rnd()*2.8,1.55,back);}
  for(let i=0;i<6;i++)cliff(5.6+i*.7,-1.15,3.15+rnd(),1.35,1.65+rnd()*1.3,1.4,front);
  const island=(x,z,w,d,h)=>{natural(x,z,w*.58,d*.62,h-.18,1.5,mid);
    for(let i=0;i<22;i++){let a=i*Math.PI/11,rx=w*.46,rz=d*.46;let xx=x+Math.cos(a)*rx,zz=z+Math.sin(a)*rz;cliff(xx,h-.65-rnd()*.35,zz,.55+rnd()*.28,.72+rnd()*1.24,.5+rnd()*.27,mid);}
    for(let j=0;j<Math.floor(d*2);j++)for(let i=0;i<Math.floor(w*2);i++){let nx=Math.floor(w*2),nz=Math.floor(d*2);masonry(x-w*.5+(i+.5)*w/nx,h+.13,z-d*.5+(j+.5)*d/nz,w/nx-.038,.18,d/nz-.038,mid);}
  };
  island(4.7,-1.85,7.2,4.4,1.12);island(1.0,2.65,3.5,2.25,.12);island(6.8,3.5,3.0,1.95,1.8);
  for(let i=0;i<5;i++)B(2.16+i*.38,.24+i*.17,1.4-i*.43,.98,.23,.78,pale,mid);
  for(let i=0;i<5;i++)B(5.05+i*.36,1.36+i*.102,.85+i*.45,.86,.22,.72,stone,mid);
  // Broken colonnade with arched shrine, central circular portal.
  col(3.55,-3.4,3.15,.36,1.30,mid);col(5.8,-3.4,3.15,.36,1.30,mid);arch(4.68,4.60,-3.4,1.12,.8,pale,mid);
  B(4.68,6.08,-3.4,3.4,.28,.96,stone,mid);
  for(let i=0;i<7;i++){let a=i*Math.PI/3.5;B(4.68+Math.cos(a)*.6,2.05,-3.39+Math.sin(a)*.60,.19,.23,.19,dark,mid);}
  C(4.68,1.48,-3.4,.81,.98,.32,pale,mid); C(4.68,1.70,-3.4,.56,.66,.23,stone,mid);
  col(7.5,-2.8,1.65,.27,1.3,mid);col(8.1,-.8,.95,.25,1.3,mid);col(2.1,-2.3,2.15,.29,1.3,mid);
  // Standing stone target + silhouette on first dramatic platform.
  C(7.6,2.2,3.5,.53,.71,.45,earth,mid);rock(7.6,2.75,3.5,.43,.77,.38,dark,mid);
  figure(1.0,.30,2.62,1.37,pale,front,1);
  S(.53,1.65,3.04,.55,dark,front,1,.99,.16);S(.53,1.65,3.12,.21,pale,front,1,.99,.23);
  E([1.65,1.82,2.82],[2.25,3.12,2.56],.055,pale,front);E([1.47,1.8,2.7],[1.84,1.91,2.82],.06,dark,front);
  sheet(22,15,(u,v)=>[1.0+(u-.5)*.72*(1+v*.15),2.50-v*1.85,2.47-v*.68+.14*Math.sin(9*u+3*v)*v],new T.MeshLambertMaterial({color:0x777777,side:T.DoubleSide}),front);
  // A ruined crenellated wall climbing the escarpment; cliff foliage and broken temple relief fragments.
  for(let i=0;i<11;i++){let xx=4.8+i*.32,z=-3.8;for(let j=0;j<3+Math.floor(rnd()*4);j++)masonry(xx,1.48+j*.25,z,.30,.23,.45,back);}
  for(let i=0;i<14;i++){let xx=2.25+i*.41;cliff(xx,1.27,-2.6+rnd()*.48,.20,.16+rnd()*.26,.21,mid);if(i%3===0)scrub(xx,1.36,-2.65,.33,mid);}
  tree(8.9,.0,-4.8,4.6,back);tree(7.8,.05,-5.1,3.8,back);
  for(let q=0;q<22;q++){let xx=5.4+rnd()*3.2,zz=3.3+rnd()*1.0;scrub(xx,1.74,zz,.17+rnd()*.22,front);}
  // Mythic stair sentinels formed from heavy stone drums.
  for(let x of [3.7,5.75]){C(x,1.55,-.9,.42,.48,.18,earth,mid);C(x,1.94,-.9,.33,.44,.68,stone,mid);S(x,2.35,-.9,.29,pale,mid);}
  for(let i=0;i<30;i++){let x=-.6+rnd()*10,z=-4.3+rnd()*8;rock(x,.01,z,.1+rnd()*.28,.1+rnd()*.18,.11+rnd()*.28,earth, i<12?front:mid);}
  for(let i=0;i<7;i++){let x=8.6-rnd()*1.1,z=-3+rnd()*6;E([x,-.8,z],[x,1.6+rnd()*1.0,z],.08,dark,back);for(let j=0;j<3;j++)S(x,1.2+j*.34,z,.62-j*.14,earth,back,.65,1.2,.7);}
  return {back,mid,front,camera,target,lights};
}
