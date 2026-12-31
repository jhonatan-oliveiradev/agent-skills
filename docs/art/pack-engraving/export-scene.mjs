import * as T from 'three';
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const [input,output]=process.argv.slice(2);
const {buildScene}=await import(pathToFileURL(resolve(input)).href);
const {back,mid,front,camera,lights=[]}=buildScene(T);
const q=x=>Math.round(x*10000)/10000;
const vec=v=>[q(v.x),q(-v.z),q(v.y)];
const data={parts:[],camera:{},lights:[]};
for(const [i,group] of [back,mid,front].entries()){
  if(!group?.isGroup)throw Error(`missing group ${i}`);
  group.updateMatrixWorld(true);
  const buckets=new Map();
  function push(obj,mat,matIndex,matrix){
    const geometry=obj.geometry;
    const pos=geometry.attributes.position, index=geometry.index;
    if(!pos)return;
    const color=mat?.color??new T.Color(.5,.5,.5), key=[color.r,color.g,color.b,mat?.flatShading?1:0].map(q).join(',');
    let b=buckets.get(key); if(!b){b={layer:i+1,color:[q(color.r),q(color.g),q(color.b)],flat:!!mat?.flatShading,vertices:[],normals:[],colors:[],faces:[]};buckets.set(key,b)}
    const n=b.vertices.length, pt=new T.Vector3(), normal=new T.Vector3(), nm=new T.Matrix3().getNormalMatrix(matrix);const ns=geometry.attributes.normal, cs=mat?.vertexColors?geometry.attributes.color:null;
    for(let j=0;j<pos.count;j++){pt.fromBufferAttribute(pos,j).applyMatrix4(matrix);b.vertices.push(vec(pt)); if(ns){normal.fromBufferAttribute(ns,j).applyNormalMatrix(nm);b.normals.push(vec(normal))}else b.normals.push([0,0,1]);b.colors.push(cs?[q(cs.getX(j)),q(cs.getY(j)),q(cs.getZ(j)),1]:[1,1,1,1])}
    const count=index?index.count:pos.count;
    const ranges=geometry.groups.length && Array.isArray(obj.material)?geometry.groups.filter(g=>g.materialIndex===matIndex):[{start:0,count}];
    for(const range of ranges)for(let j=range.start;j+2<Math.min(range.start+range.count,count);j+=3){const ix=k=>n+(index?index.getX(k):k); b.faces.push([ix(j),ix(j+1),ix(j+2)])}
  }
  group.traverse(obj=>{if(!obj.isMesh||!obj.visible)return; const mats=Array.isArray(obj.material)?obj.material:[obj.material];if(obj.isInstancedMesh){const inst=new T.Matrix4(),world=new T.Matrix4();for(let k=0;k<obj.count;k++){obj.getMatrixAt(k,inst);world.multiplyMatrices(obj.matrixWorld,inst);mats.forEach((m,j)=>push(obj,m,j,world))}}else mats.forEach((m,j)=>push(obj,m,j,obj.matrixWorld))});
  data.parts.push(...buckets.values());
}
camera.updateMatrixWorld(true);
const look=new T.Vector3(0,0,-1).applyQuaternion(camera.quaternion);
data.camera={position:vec(camera.position),direction:vec(look),ortho:camera.isOrthographicCamera,scale:camera.isOrthographicCamera?(camera.right-camera.left)/camera.zoom:null,fov:camera.fov??null,aspect:camera.aspect??1.5,near:camera.near,far:camera.far};
for(const l of lights){if(l.isDirectionalLight){data.lights.push({type:'SUN',position:vec(l.position),target:vec(l.target.position),intensity:l.intensity})}else if(l.isAmbientLight||l.isHemisphereLight){data.lights.push({type:'AMB',intensity:l.intensity})}}
writeFileSync(output,JSON.stringify(data));console.log({parts:data.parts.length,vertices:data.parts.reduce((s,x)=>s+x.vertices.length,0),faces:data.parts.reduce((s,x)=>s+x.faces.length,0),camera:data.camera,lights:data.lights});
