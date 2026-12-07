export type Vec3 = [number, number, number];
export type Color = [number, number, number];
export type Shape = 'box' | 'cylinder' | 'cone' | 'crystal' | 'sphere' | 'rock' | 'foliage' | 'masonry' | 'scarf';
export interface Item { shape: Shape; pos: Vec3; scale: Vec3; color: Color; yaw?: number; pitch?:number; alpha?: number; glow?: number; solid?: boolean; }
const sub=(a:Vec3,b:Vec3):Vec3=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const cross=(a:Vec3,b:Vec3):Vec3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=(v:Vec3):Vec3=>{const l=Math.hypot(...v)||1;return v.map(n=>n/l) as Vec3};
const dot=(a:Vec3,b:Vec3)=>a.reduce((s,n,i)=>s+n*b[i],0);
function multiply(a:Float32Array,b:Float32Array){const out=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)out[c*4+r]+=a[k*4+r]*b[c*4+k];return out}
export interface CameraPose {target:Vec3;offset:Vec3;height:number;width:number}
function camera(aspect:number,pose?:CameraPose){
  const target:Vec3=pose?.target??[0,0,0],offset:Vec3=pose?.offset??[30,40,30];
  const eye=target.map((v,i)=>v+offset[i]) as Vec3;
  const z=unit(sub(eye,target)),x=unit(cross([0,1,0],z)),y=cross(z,x);
  const view=new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]);
  const height=Math.max(pose?.height??34,(pose?.width??46)/aspect),width=height*aspect;
  const proj=new Float32Array([2/width,0,0,0,0,2/height,0,0,0,0,-2/150,0,0,0,-1,1]);
  return multiply(proj,view);
}
function geometry(shape:Shape){
  const data:number[]=[];
  const tri=(a:Vec3,b:Vec3,c:Vec3)=>{const n=unit(cross(sub(b,a),sub(c,a)));for(const p of [a,b,c])data.push(...p,...n)};
  const quad=(a:Vec3,b:Vec3,c:Vec3,d:Vec3)=>{tri(a,b,c);tri(a,c,d)};
  if(shape==='box'){
    const v:Vec3[]=[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5],[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]];
    for(const f of [[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[3,7,6,2],[0,1,5,4]])quad(v[f[0]],v[f[1]],v[f[2]],v[f[3]]);
  }else if(shape==='crystal'){
    for(let i=0;i<6;i++){const a=i*Math.PI/3,b=(i+1)*Math.PI/3;const p:Vec3=[Math.cos(a)*.5,0,Math.sin(a)*.5],q:Vec3=[Math.cos(b)*.5,0,Math.sin(b)*.5];tri([0,.85,0],q,p);tri([0,-.65,0],p,q)}
  }else if(shape==='scarf'){
    const a:Vec3=[-.5,.5,0],b:Vec3=[.5,.5,0],tip:Vec3=[0,-.5,.15],fold:Vec3=[0,.35,.5];
    tri(a,tip,fold);tri(fold,tip,b);tri(a,fold,b);tri(a,b,tip);
  }else if(shape==='masonry'){
    // Unequal corner cuts and shallow bevels, kept inside a unit block.
    const outline=[[-.5,-.34],[-.34,-.5],[.39,-.5],[.5,-.39],[.5,.3],[.3,.5],[-.4,.5],[-.5,.4]];
    const ring=(y:number,inset:number):Vec3[]=>outline.map(([x,z])=>[x*inset,y,z*inset]);
    const rings=[ring(-.5,.89),ring(-.4,1),ring(.36,1),ring(.5,.87)];
    for(let i=0;i<8;i++){const k=(i+1)%8;for(let j=0;j<3;j++)quad(rings[j][i],rings[j+1][i],rings[j+1][k],rings[j][k]);tri([0,.5,0],rings[3][k],rings[3][i]);tri([0,-.5,0],rings[0][i],rings[0][k]);}
  }else if(shape==='foliage'){
    // Folded leaf fans: pointed, drooping tips with raised central veins.
    // All vertices stay within the same envelope as the old cone colliders.
    for(let i=0;i<13;i++){
      const a=i*Math.PI*2/13,b=(i+1)*Math.PI*2/13,m=(a+b)/2;
      const r=.42+.08*Math.sin(i*4.1)**2;
      const left:Vec3=[Math.cos(a)*.26,-.12,Math.sin(a)*.26];
      const right:Vec3=[Math.cos(b)*.26,-.12,Math.sin(b)*.26];
      const tip:Vec3=[Math.cos(m)*r,-.38-.12*Math.sin(i*2.7)**2,Math.sin(m)*r];
      const ridge:Vec3=[Math.cos(m)*.22,.08,Math.sin(m)*.22];
      tri([0,.5,0],right,ridge);tri([0,.5,0],ridge,left);
      tri(left,ridge,tip);tri(ridge,right,tip);tri([0,-.3,0],left,tip);tri([0,-.3,0],tip,right);
    }
  }else if(shape==='rock'){
    // Uneven, sloping strata give the coastline broad fractured rock faces.
    const rings:Vec3[][]=[[-.5,.48],[-.08,.55],[.32,.39],[.5,.28]].map(([y,r],j)=>Array.from({length:7},(_,i)=>{
      const a=i*Math.PI*2/7,rough=1+.16*Math.sin(i*7.3+j*2.1);
      return [Math.cos(a)*r*rough+.06*j,y+(j===0||j===3?0:.07*Math.sin(i*4.7)),Math.sin(a)*r*rough] as Vec3;
    }));
    for(let i=0;i<7;i++){const k=(i+1)%7;for(let j=0;j<3;j++)quad(rings[j][i],rings[j+1][i],rings[j+1][k],rings[j][k]);tri([.18,.5,0],rings[3][k],rings[3][i]);}
  }else if(shape==='sphere'){
    const n=10,m=6;const p=(a:number,b:number):Vec3=>[Math.cos(a)*Math.sin(b)*.5,Math.cos(b)*.5,Math.sin(a)*Math.sin(b)*.5];
    for(let j=0;j<m;j++)for(let i=0;i<n;i++)quad(p(i*2*Math.PI/n,j*Math.PI/m),p((i+1)*2*Math.PI/n,j*Math.PI/m),p((i+1)*2*Math.PI/n,(j+1)*Math.PI/m),p(i*2*Math.PI/n,(j+1)*Math.PI/m));
  }else{
    const n=shape==='cone'?7:16;
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;
      const p:Vec3=[Math.cos(a)*.5,-.5,Math.sin(a)*.5],q:Vec3=[Math.cos(b)*.5,-.5,Math.sin(b)*.5];
      tri([0,-.5,0],p,q);
      if(shape==='cone')tri(p,[0,.5,0],q);
      else{const r:Vec3=[p[0],.5,p[2]],s:Vec3=[q[0],.5,q[2]];quad(p,r,s,q);tri([0,.5,0],s,r)}
    }
  }
  return new Float32Array(data);
}
const vertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec4 transform0;
layout(location=3) in vec4 transform1;
layout(location=4) in vec4 transform2;
layout(location=5) in vec4 transform3;
layout(location=6) in vec4 tint;
layout(location=7) in float emission;
uniform mat4 camera;
out vec3 N; out vec3 P; out vec4 C; out float E;
void main(){mat4 model=mat4(transform0,transform1,transform2,transform3);vec4 world=model*vec4(position,1.);P=world.xyz;N=normalize(mat3(model)* (normal / vec3(dot(transform0.xyz,transform0.xyz),dot(transform1.xyz,transform1.xyz),dot(transform2.xyz,transform2.xyz))));C=tint;E=emission;gl_Position=camera*world;}`;
const fragment=`#version 300 es
precision highp float;
in vec3 N;in vec3 P;in vec4 C;in float E;uniform float time;out vec4 outColor;
void main(){
 vec3 light=normalize(vec3(-.5,1.,.3));float diffuse=max(dot(normalize(N),light),0.);
 vec3 color=C.rgb*(.65+.35*diffuse);color=mix(color,C.rgb,clamp(E,0.,1.));
 if(E < -.5){float waves=sin(P.x*.4+time*.3)*sin(P.z*.6-time*.2);float ripple=pow(max(0.,sin(P.x*.7+P.z*.9+sin(P.x*.3)*.5+time*.35)),48.);color=C.rgb+vec3(.012,.028,.025)*waves+vec3(.018,.03,.026)*ripple;}
 float fog=smoothstep(24.,65.,length(P.xz));color=mix(color,vec3(.085,.29,.33),fog*.65);
 outColor=vec4(color,C.a);
}`;
interface Mesh { vao:WebGLVertexArrayObject; buffer:WebGLBuffer; count:number; }
export class Renderer {
  gl:WebGL2RenderingContext; meshes=new Map<Shape,Mesh>(); program:WebGLProgram; vp=new Float32Array(16); width=0;height=0;drawCalls=0;
  private cameraLocation:WebGLUniformLocation|null;private timeLocation:WebGLUniformLocation|null;
  constructor(public canvas:HTMLCanvasElement){
    const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
    if(!gl)throw new Error('WebGL2 is unavailable. Please enable hardware acceleration or try another browser.');this.gl=gl;
    const compile=(type:number,source:string)=>{const shader=gl.createShader(type)!;gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader)||'Shader error');return shader};
    const program=gl.createProgram()!;gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program)||'Renderer error');this.program=program;
    this.cameraLocation=gl.getUniformLocation(program,'camera');this.timeLocation=gl.getUniformLocation(program,'time');
    for(const shape of ['box','cylinder','cone','crystal','sphere','rock','foliage','masonry','scarf'] as Shape[]){
      const source=geometry(shape),unique:number[]=[],indices:number[]=[],lookup=new Map<string,number>();
      for(let i=0;i<source.length;i+=6){const vertex=Array.from(source.slice(i,i+6)),key=vertex.join(',');let index=lookup.get(key);if(index===undefined){index=unique.length/6;lookup.set(key,index);unique.push(...vertex)}indices.push(index)}
      const vao=gl.createVertexArray()!;gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(unique),gl.STATIC_DRAW);
      for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)}
      const buffer=gl.createBuffer()!;gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      for(let i=2;i<=7;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===7?1:4,gl.FLOAT,false,84,(i-2)*16);gl.vertexAttribDivisor(i,1)}
      this.meshes.set(shape,{vao,buffer,count:indices.length});
    }
    gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  }
  project(pos:Vec3){const a=this.vp;const x=pos[0],y=pos[1],z=pos[2];return {x:((a[0]*x+a[4]*y+a[8]*z+a[12])*.5+.5)*this.canvas.clientWidth,y:(.5-(a[1]*x+a[5]*y+a[9]*z+a[13])*.5)*this.canvas.clientHeight}}
  render(items:Item[],time:number,pose?:CameraPose){
    const gl=this.gl;const dpr=Math.min(devicePixelRatio||1,1.7),w=Math.round(this.canvas.clientWidth*dpr),h=Math.round(this.canvas.clientHeight*dpr);
    if(w!==this.width||h!==this.height){this.width=w;this.height=h;this.canvas.width=w;this.canvas.height=h;gl.viewport(0,0,w,h)}
    this.vp=camera(w/h,pose);
    gl.clearColor(.09,.30,.35,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(this.program);gl.uniformMatrix4fv(this.cameraLocation,false,this.vp);gl.uniform1f(this.timeLocation,time);this.drawCalls=0;
    for(const transparent of [false,true]){
      gl.depthMask(!transparent);
      for(const [shape,mesh] of this.meshes){
        const group=items.filter(i=>i.shape===shape&&((i.alpha??1)<1)===transparent);if(!group.length)continue;
        if(transparent)group.sort((a,b)=>(b.pos[0]+b.pos[2]+b.pos[1])-(a.pos[0]+a.pos[2]+a.pos[1]));
        const data=new Float32Array(group.length*21);
        group.forEach((it,i)=>{const [x,y,z]=it.pos,[sx,sy,sz]=it.scale,c=Math.cos(it.yaw||0),s=Math.sin(it.yaw||0),cp=Math.cos(it.pitch||0),sp=Math.sin(it.pitch||0);data.set([c*sx,0,-s*sx,0,s*sp*sy,cp*sy,c*sp*sy,0,s*cp*sz,-sp*sz,c*cp*sz,0,x,y,z,1,...it.color,it.alpha??1,it.glow??0],i*21)});
        gl.bindVertexArray(mesh.vao);gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);gl.drawElementsInstanced(gl.TRIANGLES,mesh.count,gl.UNSIGNED_SHORT,0,group.length);this.drawCalls++;
      }
    }gl.depthMask(true);
  }
}
