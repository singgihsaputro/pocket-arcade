// Small retained mesh cache + immediate scene API. The same projected triangle
// stream is consumed by WebGL, the software fallback and the trailer renderer.
const PI=Math.PI, TAU=PI*2, {sin,cos,abs,sqrt,pow}=Math;
const meshCache=new Map(), paints=new Map();
function rgb(c){
 if(paints.has(c))return paints.get(c);
 let k=parseInt(c.slice(1),16),v=[k>>16,(k>>8)&255,k&255];paints.set(c,v);return v
}
function geometry(type){
 if(meshCache.has(type))return meshCache.get(type);
 if(type==='tile'){
  const tile={v:new Float32Array([-1,1,-1,0,1,0,-1,1,1,0,1,0,1,1,1,0,1,0,1,1,-1,0,1,0]),idx:[0,1,2,0,2,3]};
  meshCache.set(type,tile);return tile
 }
 const v=[],idx=[], boxy=type==='box'||type==='soft', n=boxy?12:type==='orb'?16:type==='low'?8:type==='cone'?9:type==='gem'?6:14;
 let m=boxy?6:type==='orb'?10:type==='low'?5:type==='cone'?1:type==='gem'?2:3;
 // Unit surfaces of revolution and superellipsoids. Dimensions are diameters.
 let e=type==='box'?.105:type==='soft'?.36:1;
 const sq=(x,b)=>Math.sign(x)*pow(abs(x)<1e-7?0:abs(x),b);
 for(let j=0;j<=m;j++){
  let p=PI*(j/m-.5), r=cos(p),h=sin(p);
  for(let i=0;i<=n;i++){
   let a=TAU*i/n,x=sin(a),z=cos(a);
   if(type==='cone')v.push(x*(1-j),j*2-1,z*(1-j),x,.5,z);
   else if(type==='drum'){let b=j===0||j===3;v.push(b?0:x,j<2?-1:1,b?0:z,b?0:x,b?(j<2?-1:1):0,b?0:z)}
   else v.push(sq(x*r,e),sq(h,e),sq(z*r,e),sq(x*r,2-e),sq(h,2-e),sq(z*r,2-e));
   if(i<n&&j<m){let k=j*(n+1)+i;idx.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)}
  }
 }
 let out={v:new Float32Array(v),idx};meshCache.set(type,out);return out
}
// Row-major affine transforms, Y up, positive Z towards the viewer.
function basis(x,y,z,ry=0,rx=0,rz=0,k=1){
 let a=cos(ry),b=sin(ry),c=cos(rx),d=sin(rx),e=cos(rz),f=sin(rz);
 return [(a*e+b*d*f)*k,(b*d*e-a*f)*k,b*c*k,x,c*f*k,c*e*k,-d*k,y,(a*d*f-b*e)*k,(b*f+a*d*e)*k,a*c*k,z]
}
function mul(a,b){
 let m=[];for(let i=0;i<12;i+=4)for(let j=0;j<4;j++)
  m[i+j]=a[i]*b[j]+a[i+1]*b[j+4]+a[i+2]*b[j+8]+(j===3?a[i+3]:0);
 return m
}
let transform,view,aspect,zoom,offx,offy,focal,haze,triangles=new Float32Array(6*3*120000),count=0;
let temp=new Float32Array(4096);
function camera(ar,span,pitch=0,yaw=0,cy=0,ox=.5,oy=.5,lens=0,fog=null){
 aspect=ar;zoom=1/span;offx=ox;offy=oy;focal=lens;haze=fog;
 view=transform=mul(basis(0,0,0,0,pitch),mul(basis(0,0,0,yaw),basis(0,-cy,0)));
 count=0
}
function group(x,y,z,yaw,pitch,roll,size,draw){
 const saved=transform;transform=mul(transform,basis(x,y,z,yaw,pitch,roll,size));draw();transform=saved
}
function project(x,y,z){
 let a=view,u=x*a[0]+y*a[1]+z*a[2]+a[3],v=x*a[4]+y*a[5]+z*a[6]+a[7],d=x*a[8]+y*a[9]+z*a[10]+a[11];
 let f=zoom/(1-d*focal);return [offx+f*u/aspect,offy-f*v]
}
function shape(type,x,y,z,w,h,d,color,ry=0,rx=0,rz=0,lit=1){
 let t=transform,tx=x*t[0]+y*t[1]+z*t[2]+t[3],ty=x*t[4]+y*t[5]+z*t[6]+t[7],tz=x*t[8]+y*t[9]+z*t[10]+t[11];
 const scale=sqrt(t[0]**2+t[1]**2+t[2]**2),radius=Math.max(w,h,d)*scale;
 let centre=zoom/Math.max(.02,1-tz*focal);
 if(tz*focal>1+radius*focal||offx+(tx+radius)*centre/aspect<0||offx+(tx-radius)*centre/aspect>1||offy-(ty+radius)*centre>1||offy-(ty-radius)*centre<0)return;
 let m=ry||rx||rz?mul(t,basis(0,0,0,ry,rx,rz)):t;
 let {v,idx}=geometry(type),[red,green,blue]=rgb(color);
 let fog=haze?cl((-tz-haze[0])/haze[1],0,.98):0;
 for(let i=0;i<v.length;i+=6){
  let a=v[i]*w*.5,b=v[i+1]*h*.5,c=v[i+2]*d*.5;
  let px=tx+a*m[0]+b*m[1]+c*m[2],py=ty+a*m[4]+b*m[5]+c*m[6],pz=tz+a*m[8]+b*m[9]+c*m[10],f=zoom/Math.max(.03,1-pz*focal);
  temp[i]=offx+px*f/aspect;temp[i+1]=offy-py*f;temp[i+2]=pz;
  let l=1,spec=0,rim=0;
  if(lit){
   a=v[i+3]/w;b=v[i+4]/h;c=v[i+5]/d;
   let len=1/(scale*sqrt(a*a+b*b+c*c)||1),nx=(a*m[0]+b*m[1]+c*m[2])*len,ny=(a*m[4]+b*m[5]+c*m[6])*len,nz=(a*m[8]+b*m[9]+c*m[10])*len;
   l=.66+.16*ny+.35*Math.max(0,-.5*nx+.73*ny+.46*nz);
   rim=pow(1-cl(nz,0,1),3)*Math.max(0,nx*.64+ny*.76)*78;
   spec=pow(Math.max(0,-.3*nx+.43*ny+.85*nz),22)*55;
  }
  let R=red*l+spec+rim,G=green*l+spec+rim*.82,B=blue*(.18+.82*l)+spec+rim*.64+Math.max(0,1-l)*27;
  temp[i+3]=fog?R+(haze[2]-R)*fog:R;temp[i+4]=fog?G+(haze[3]-G)*fog:G;temp[i+5]=fog?B+(haze[4]-B)*fog:B
 }
 if(count+idx.length*6>triangles.length){let next=new Float32Array(triangles.length*2);next.set(triangles);triangles=next}
 for(let i=0;i<idx.length;i+=3){
  let a=idx[i]*6,b=idx[i+1]*6,c=idx[i+2]*6;
  if((temp[b]-temp[a])*(temp[c+1]-temp[a+1])>=(temp[c]-temp[a])*(temp[b+1]-temp[a+1]))continue;
  if(Math.max(temp[a+2],temp[b+2],temp[c+2])*focal>.98)continue;
  for(let j=i;j<i+3;j++){let q=idx[j]*6;for(let k=0;k<6;k++)triangles[count++]=temp[q+k]}
 }
}
const orb=(...a)=>shape('orb',...a), box=(...a)=>shape('box',...a), soft=(...a)=>shape('soft',...a), low=(...a)=>shape('low',...a);
function flat(type,x,y,z,w,h,d,c,ry=0,rx=0,rz=0){shape(type,x,y,z,w,h,d,c,ry,rx,rz,0)}
// CPU z-buffer for machines without WebGL and frame-accurate offline renders.
let depth,framePixels;
function raster(ctx,w,h){
 if(!framePixels||framePixels.width!==w||framePixels.height!==h){framePixels=ctx.createImageData(w,h);depth=new Float32Array(w*h)}
 let data=framePixels.data,t=triangles;data.fill(0);depth.fill(-Infinity);
 for(let a=0;a<count;a+=18){
  let b=a+6,c=a+12,x=t[a]*w,y=t[a+1]*h,u=t[b]*w,v=t[b+1]*h,s=t[c]*w,r=t[c+1]*h;
  let left=Math.max(0,Math.ceil(Math.min(x,u,s)-.5)),right=Math.min(w-1,Math.floor(Math.max(x,u,s)-.5)),top=Math.max(0,Math.ceil(Math.min(y,v,r)-.5)),bottom=Math.min(h-1,Math.floor(Math.max(y,v,r)-.5));
  if(left>right||top>bottom)continue;
  let det=(v-r)*(x-s)+(s-u)*(y-r);if(abs(det)<1e-8)continue;
  let ax=(v-r)/det,ay=(s-u)/det,bx=(r-y)/det,by=(x-s)/det;
  for(let j=top;j<=bottom;j++){
   let l=ax*(left+.5-s)+ay*(j+.5-r),m=bx*(left+.5-s)+by*(j+.5-r);
   for(let i=left;i<=right;i++,l+=ax,m+=bx){
    let n=1-l-m;if(l<-.00001||m<-.00001||n<-.00001)continue;
    let p=j*w+i,z=l*t[a+2]+m*t[b+2]+n*t[c+2];if(depth[p]>z)continue;depth[p]=z;
    data[4*p]=l*t[a+3]+m*t[b+3]+n*t[c+3];data[4*p+1]=l*t[a+4]+m*t[b+4]+n*t[c+4];data[4*p+2]=l*t[a+5]+m*t[b+5]+n*t[c+5];data[4*p+3]=255
   }
  }
 }
 ctx.putImageData(framePixels,0,0)
}
function renderer(canvas){
 let gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true});
 if(!gl){const ctx=canvas.getContext('2d');return Object.assign(()=>raster(ctx,canvas.width,canvas.height),{cpu:true})}
 let program=gl.createProgram();
 function shader(kind,code){
  let s=gl.createShader(kind);gl.shaderSource(s,code);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(program,s)
 }
 shader(gl.VERTEX_SHADER,'attribute vec3 p;attribute vec3 c;varying lowp vec3 col;void main(){gl_Position=vec4(2.*p.x-1.,1.-2.*p.y,-p.z/200.,1.);col=c/255.;}');
 shader(gl.FRAGMENT_SHADER,'precision mediump float;varying lowp vec3 col;void main(){gl_FragColor=vec4(col,1.);}');
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 for(let [name,offset] of [['p',0],['c',12]]){let loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,24,offset)}
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 return ()=>{gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.bufferData(gl.ARRAY_BUFFER,triangles.subarray(0,count),gl.STREAM_DRAW);gl.drawArrays(gl.TRIANGLES,0,count/6)}
}
