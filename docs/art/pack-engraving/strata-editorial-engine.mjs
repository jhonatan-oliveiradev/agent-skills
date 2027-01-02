/* The Scriptorium: a fictional classical printing workshop.
   Original procedural geometry; no stock assets or claims of historical reconstruction. */
export function buildScene(T){
 const back=new T.Group(),mid=new T.Group(),front=new T.Group(),PI=Math.PI;
 let seed=241027;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const rr=(a,b)=>a+(b-a)*rand(),mat=v=>new T.MeshLambertMaterial({color:new T.Color().setRGB(v,v,v),side:T.DoubleSide});
 const stone=mat(.65),white=mat(.94),shade=mat(.40),wood=mat(.41),paper=mat(.88),ink=mat(.18),brass=mat(.56),mortar=mat(.24),marble=mat(.80);
 const cube=new T.BoxGeometry(1,1,1);
 function mesh(g,geo,m,p,r=[0,0,0]){const o=new T.Mesh(geo,m);o.position.set(...p);o.rotation.set(...r);o.castShadow=o.receiveShadow=true;g.add(o);return o;}
 function box(g,x,y,z,w,h,d,m=stone,ry=0){const o=mesh(g,cube,m,[x,y+h/2,z],[0,ry,0]);o.scale.set(w,h,d);return o;}
 function cylinder(g,x,y,z,r,h,m=stone,n=32,r2=r){return mesh(g,new T.CylinderGeometry(r,r2,h,n),m,[x,y+h/2,z]);}
 function segment(g,a,b,r,m=wood){const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A);const o=mesh(g,new T.CylinderGeometry(r,r,v.length(),12),m,A.clone().addScaledVector(v,.5).toArray());o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;}
 function arch(g,x,y,z,r,w,depth){const N=15;for(let i=0;i<N;i++){let a=i*PI/N+.012,b=(i+1)*PI/N-.012;const s=new T.Shape();s.moveTo(r*Math.cos(a),r*Math.sin(a));s.absarc(0,0,r,a,b,false);s.lineTo((r+w)*Math.cos(b),(r+w)*Math.sin(b));s.absarc(0,0,r+w,b,a,true);s.closePath();mesh(g,new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:.027,bevelThickness:.027,bevelSegments:1,curveSegments:8}),i===7?white:stone,[x,y,z]);}}
 function platform(g,x,z,w,d,y){for(let k=0;k<3;k++)box(g,x,y+k*.2,z,w-k*.28,.2,d-k*.28,k===2?marble:stone);}
 function columns(g,x,y,z,h,r=.38){
  box(g,x,y,z,r*2.8,.18,r*2.8,shade);cylinder(g,x,y+.18,z,r*1.1,.16,white,24,r*1.2);
  const prof=[];for(let i=0;i<=12;i++){let t=i/12;prof.push(new T.Vector2(r*(1-.12*t+.045*Math.sin(PI*t)),t*h));}
  mesh(g,new T.LatheGeometry(prof,32),marble,[x,y+.34,z]);for(let k=0;k<16;k++){let a=k*2*PI/16;segment(g,[x+(r+.004)*Math.cos(a),y+.37,z+(r+.004)*Math.sin(a)],[x+(r*.88+.004)*Math.cos(a),y+.30+h,z+(r*.88+.004)*Math.sin(a)],.028,shade)}
  cylinder(g,x,y+h+.33,z,r*.97,.17,stone,24,r*.84);box(g,x,y+h+.50,z,r*2.56,.18,r*2.56,white);return y+h+.68;
 }
 function book(g,x,y,z,w,h,d,m=wood,rot=0){const q=new T.Group();g.add(q);q.position.set(x,y,z);q.rotation.y=rot;box(q,0,0,0,w,.045,d,m);box(q,0,.045,0,w*.94,h-.09,d*.93,paper);box(q,0,h-.045,0,w,.045,d,m);box(q,-w/2+.036,.018,0,.075,h-.036,d,m);for(let j=0;j<4;j++)box(q,w*.03,.06+j*(h-.12)/4,d*.47,w*.84,.009,.008,shade);return q;}
 // Broad limestone platform, offset to leave breathing room to the left.
 platform(back,4.2,-1.4,17.0,10.6,-.72);
 for(let i=0;i<14;i++)for(let j=0;j<9;j++)box(back,-3.9+i*1.13,-.105,-5.95+j*1.13,1.1,.074,1.1,(i+j)%7===0?white:marble);
 // Stone library arcade: three arched bays, masonry blocks, shelf niches.
 for(let x of [-2.8,2.4,7.6,12.8])columns(back,x,0,-4.65,5.5,.40);
 for(let x of [-.2,5,10.2])arch(back,x,5.98,-5.0,2.28,.52,.65);
 box(back,5,-.2,-5.25,16.9,.25,.96,shade);
 box(back,5,8.78,-4.96,17.0,.25,1.04,white);
 box(back,5,9.03,-4.96,17.3,.55,1.23,stone);
 for(let k=0;k<28;k++)box(back,-3.45+k*.62,9.08,-4.29,.28,.32,.10,k%3===0?white:shade);
 box(back,5,9.58,-4.96,17.55,.24,1.42,marble);
 for(let x of [-.2,5,10.2]){
  box(back,x,.08,-5.53,3.98,5.73,.20,shade);
  for(let y of [.28,1.82,3.38,4.85]){box(back,x,y,-5.11,4.04,.14,.72,wood);for(let j=0;j<17;j++){const w=rr(.13,.20),h=rr(.60,1.16);let m=j%3===0?marble:j%3===1?wood:stone;box(back,x-1.8+j*.215,y+.14,-5.04,w,h,.55,m,rr(-.035,.035));box(back,x-1.8+j*.215,y+h*.78,-4.75,w*.85,.035,.04,shade);}}
 }
 // Central hand press, built with solid wood joinery and a threaded spindle.
 const q=new T.Group();mid.add(q);q.position.set(5.4,.02,.3);q.rotation.y=-.10;
 for(let x of [-1.72,1.72]){box(q,x,.03,0,.72,5.80,1.0,wood);box(q,x-.03,.10,.60,.75,.26,.42,brass);for(let y of [.58,5.23])box(q,x,y,0,.84,.34,1.19,stone);for(let k=0;k<9;k++)box(q,x-.29,.75+k*.45,.515,.036,.31,.02,shade);}
 box(q,0,5.34,0,4.18,.62,1.2,wood);box(q,0,5.94,0,4.36,.25,1.4,marble);box(q,0,5.20,.625,3.68,.12,.055,brass);
 cylinder(q,0,3.65,0,.26,1.82,brass,28);
 for(let i=0;i<20;i++){let a=i*.56,b=a+.62;segment(q,[.31*Math.cos(a),3.7+i*.080,.31*Math.sin(a)],[.31*Math.cos(b),3.78+i*.080,.31*Math.sin(b)],.07,shade)}
 segment(q,[-1.56,4.9,.0],[1.53,4.9,0],.12,brass);cylinder(q,0,3.45,0,.37,.22,marble);
 box(q,0,3.15,0,2.58,.34,1.25,wood);box(q,0,3.08,0,2.70,.07,1.34,brass);
 box(q,0,1.44,0,3.31,.50,2.50,wood);box(q,0,1.93,.30,2.82,.21,2.68,brass);box(q,0,2.14,.37,2.12,.08,1.70,paper);
 for(let j=0;j<11;j++)for(let k=0;k<3;k++)box(q,-.65+k*.61,2.221,-.32+j*.125,.47-rr(0,.14),.008,.027,ink);
 for(let x of [-1.17,1.17])box(q,x,.20,1.0,.36,1.27,.38,wood);
 // Foreground open manuscript on a carved plinth, quill-like curved reed and folios.
 const b=new T.Group();front.add(b);b.position.set(9.6,.02,3.6);b.rotation.y=-.21;
 box(b,0,.01,0,2.3,.25,2.1,marble);box(b,0,.26,0,1.82,1.22,1.65,stone);
 for(let x of [-.7,-.35,0,.35,.7])box(b,x,.39,.83,.13,.98,.07,shade);
 box(b,0,1.48,0,2.21,.17,2.03,white);box(b,0,1.66,0,2.12,.12,1.94,wood);
 const spread=new T.Group();b.add(spread);spread.position.set(0,1.79,.05);
 for(let s of [-1,1]){const side=new T.Group();side.position.x=s*.52;side.rotation.z=s*.13;spread.add(side);box(side,0,0,0,1.06,.065,1.45,wood);for(let k=0;k<4;k++)box(side,0,.06+k*.022,0,1.01,.021,1.39,paper);for(let j=0;j<10;j++)box(side,rr(-.07,.055),.151,-.49+j*.103,rr(.55,.85),.009,.025,ink);}
 const reed=[[-.25,1.95,.48],[-.47,2.22,.34],[-.67,2.47,.18],[-.78,2.74,.03]];for(let j=0;j<reed.length-1;j++)segment(b,reed[j],reed[j+1],.029,brass);
 for(let j=0;j<7;j++){let t=j/8;segment(b,[-.47-.31*t,2.22+.49*t,.34-.31*t],[-.78-.30*t,2.27+.52*t,.28-.18*t],.016,white);}
 cylinder(b,.68,1.79,.53,.13,.16,ink,24);
 for(let i=0;i<5;i++)book(front,2.3,.02+i*.16,3.7,1.35-i*.035,.16,.88,i%2===0?wood:shade,rr(-.18,.18));
 for(let i=0;i<3;i++)book(front,11.9,.03+i*.18,1.5,1.45,.18,.97,stone,rr(-.27,.27));
 // Restrained scattered masonry and paper fragments.
 for(let i=0;i<40;i++){let x=rr(-3.3,12.4),z=rr(3.2,4.5);if(x>1&&x<11)continue;box(front,x,-.08,z,rr(.12,.35),rr(.06,.13),rr(.10,.25),stone,rr(-PI,PI));}
 const W=30,H=W/1.5,look=new T.Vector3(4.6,4.15,-.1),eye=new T.Vector3(14,10.5,28),right=new T.Vector3(eye.z,0,-eye.x).normalize(),target=look.clone().addScaledVector(right,-2.7);
 const camera=new T.OrthographicCamera(-W/2,W/2,H/2,-H/2,.1,120);camera.position.copy(target).add(eye);camera.lookAt(target);camera.updateMatrixWorld(true);
 const key=new T.DirectionalLight(0xffffff,1.85);key.position.set(-12,18,13);key.target.position.set(5,2,0);const ambient=new T.AmbientLight(0xffffff,.52);
 return {back,mid,front,camera,target,lights:[key,ambient]};
}
