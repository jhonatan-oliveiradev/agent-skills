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
  const target=new T.Vector3(.65,2.5,1.0);camera.position.set(9.5,8.5,22);camera.lookAt(target);
  const lights=[new T.AmbientLight(0xffffff,.48),new T.DirectionalLight(0xffffff,2.4),new T.DirectionalLight(0xffffff,.72)];
  lights[1].position.set(-8,11,16);lights[1].target.position.set(3,1,0);lights[1].castShadow=true;lights[2].position.set(10,7,-8);
  // Departing ancient ship, rowing banks under a full wind-filled sail.
  // Water plane modeled with gentle layered swells instead of texture.
  sheet(100,64,(u,v)=>[-5+u*20,-.3+.04*Math.sin(u*60+v*40)+.055*Math.cos(u*40-v*35),-6+v*18],new T.MeshLambertMaterial({color:0x747474,side:T.DoubleSide}),back);
  for(let i=0;i<90;i++){let xx=-2+rnd()*13,zz=-4+rnd()*9;const len=.18+rnd()*.86;E([xx,-.23,zz],[xx+len,-.23,zz+.06],.012,rnd()<.3?light:earth,back,5);}
  const shipStart=mid.children.length;
  // Sculpted clinker hull: a tapered long ship with a swept rising prow.
  for(let side of [-1,1])sheet(64,18,(u,v)=>{let t=2*u-1,w=.97*Math.pow(Math.max(.008,1-t*t),.67),rise=.95*Math.pow(Math.abs(t),3);return[3.0+7.5*(u-.5),-.30+1.48*v+rise,1.05+side*w*(.42+.58*Math.sin(v*Math.PI/2))];},new T.MeshLambertMaterial({color:side===1?0x858585:0x999999,side:T.DoubleSide}),mid);
  sheet(56,12,(u,v)=>{let t=2*u-1,w=.97*Math.pow(Math.max(.008,1-t*t),.67);return[3+7.5*(u-.5),1.18+.95*Math.pow(Math.abs(t),3),1.05+(2*v-1)*w];},wood,mid);
  for(let side of [-1,1]){
    for(let j=1;j<=6;j++)for(let i=0;i<32;i++){let u=i/32,v=(i+1)/32;let f=t=>{let q=2*t-1,w=.97*Math.pow(Math.max(.008,1-q*q),.67);return[3+7.5*(t-.5),-.30+1.48*j/7+.95*Math.pow(Math.abs(q),3),1.05+side*(w*(.42+.58*Math.sin(j*Math.PI/14))+.012)];};E(f(u),f(v),.022,stone,mid,5);}
    for(let i=0;i<11;i++){let x=.22+i*.51,z=1.05+side*.91;E([x,.68,z],[x-.57,-.20,z+side*1.85],.039,wood,mid);let o=B(x-.73,-.14,z+side*1.77,.26,.065,.61,pale,mid);o.rotation.y=side*-.30;}
    for(let i=0;i<11;i++){let x=.23+i*.51;S(x,1.20,1.05+side*.61,.10,dark,mid,1,.79,1);B(x,1.24,1.05+side*.83,.23,.14,.15,stone,mid);}
  }
  // Rolled stern and raised prow, with decorative curvature.
  for(let q=0;q<14;q++){let a=q*.11;const f=t=>[-.79-.42*Math.sin(t),1.92+.72*(1-Math.cos(t)),1.05];E(f(a),f(a+.11),.14,pale,mid);}
  for(let q=0;q<10;q++){let a=q*.14;const f=t=>[6.65+.73*Math.sin(t),1.78+.66*(1-Math.cos(t)),1.05];E(f(a),f(a+.14),.10,stone,mid);}
  const sailStart=mid.children.length;
  // Mast, square sail curved under wind, stitched strips and rigging.
  E([3.0,1.17,1.05],[3.0,6.72,1.05],.11,dark,mid);E([3.00,6.42,-1.40],[3.0,6.42,3.50],.077,wood,mid);
  sheet(45,40,(u,v)=>[3.01+1.28*Math.sin(Math.PI*u)*Math.sin(Math.PI*v)-.16*v,6.36-3.81*v+.22*v*Math.cos(2*Math.PI*u),-1.23+4.53*u+.09*Math.sin(v*7)*v],cloth,mid);
  for(let u of [.22,.42,.62,.82])for(let j=0;j<18;j++){let f=v=>[3.03+1.28*Math.sin(Math.PI*u)*Math.sin(Math.PI*v)-.16*v,6.36-3.81*v+.22*v*Math.cos(2*Math.PI*u),-1.23+4.53*u+.09*Math.sin(v*7)*v];E(f(j/18),f((j+1)/18),.013,pale,mid,5);}
  for(let q of [[3,6.56,-1.26], [3,6.56,3.37]])for(let a of [[-.18,1.53,1.05],[6.1,1.62,1.05]])E(q,a,.018,dark,mid,5);
  // Yaw sail yard into the wind to expose its broadside to the engraving lens.
  const rig=new T.Group();rig.position.set(3,0,1.05);const rigPieces=mid.children.slice(sailStart);for(const piece of rigPieces){piece.position.sub(new T.Vector3(3,0,1.05));rig.add(piece);}rig.rotation.y=-.72;mid.add(rig);
  for(let j=0;j<6;j++){let x=-.3+j*1.18;B(x,1.39,1.05,.96,.055,.2,pale,mid);for(let z of [.41,1.69])B(x,1.40,z,.92,.05,.17,pale,mid);}
  figure(5.33,1.32,1.02,.76,pale,mid,1);
  // Enlarge the vessel without scaling the harbor or water; reveal the hull silhouette.
  const ship=new T.Group();ship.position.set(3,.05,1.05);for(const piece of mid.children.slice(shipStart)){piece.position.sub(new T.Vector3(3,.05,1.05));ship.add(piece);}ship.scale.set(1.28,1.15,1.24);mid.add(ship);
  for(let j=0;j<9;j++)for(let i=0;i<18;i++){let a=i/18*Math.PI*.82;let xx=3.0+(3.9+j*.17)*Math.cos(a),zz=1.05+(1.25+j*.24)*Math.sin(a);E([xx,-.20,zz],[xx+.23,-.20,zz+.08],.011,light,front,5);}
  // Harbor wall and imposing colonnades behind the departing vessel.
  for(let j=0;j<4;j++)for(let i=0;i<16;i++)masonry(2.9+i*.53,.05+j*.25,-4.79,.51,.23,1.7,back);
  B(7.0,.98,-4.79,8.8,.18,1.9,pale,back);
  for(let i=0;i<13;i++)B(1.24+i*.77,.31,-3.17,.62,.55,.16,stone,back);
  for(let i=0;i<5;i++)col(5+i*1.17,-5.0,2.65,.23,1.1,back);B(7.35,4.23,-5.0,5.83,.27,.87,pale,back);B(7.35,4.44,-5.0,6,.14,.96,stone,back);
  for(let j=0;j<4;j++)for(let i=0;i<9-j*2;i++){let n=9-j*2,w=5.75-j*1.23;masonry(7.35-w*.5+(i+.5)*w/n,4.65+j*.23,-5.0,w/n-.018,.23,.90,back);}
  for(let i=0;i<11;i++)cliff(5+i*.64,.35,-6.18,1.0,.55+rnd()*1.2,.95,back);
  for(let i=0;i<6;i++){let x=-.7+i*.61;B(x,.15,4.6,.45,.46,.83,earth,front);B(x,.40,4.6,.49,.10,.85,stone,front);}
  for(let i=0;i<4;i++){let a=i*.33;E([-1.14+a,.00,3.1+i*.12],[-.55+a,.00,3.28+i*.12],.022,light,front,5);}
  return {back,mid,front,camera,target,lights};
}
