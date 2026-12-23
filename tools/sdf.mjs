// Tiny sculpting kit: signed-distance shapes -> smooth skinned mesh (surface nets).
export const V=(x,y,z)=>[x,y,z];
export const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), mix=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
export const smin=(a,b,k)=>{if(k<=0)return Math.min(a,b);const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
export const smax=(a,b,k)=>-smin(-a,-b,k);
export const sphere=(c,r)=>p=>Math.hypot(p[0]-c[0],p[1]-c[1],p[2]-c[2])-r;
export const ellipsoid=(c,r)=>p=>{const x=p[0]-c[0],y=p[1]-c[1],z=p[2]-c[2];const k0=Math.hypot(x/r[0],y/r[1],z/r[2]),k1=Math.hypot(x/r[0]**2,y/r[1]**2,z/r[2]**2);return k1<1e-9?-Math.min(...r):k0*(k0-1)/k1};
export const cone=(a,b,ra,rb)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=d[0]**2+d[1]**2+d[2]**2;return p=>{const q=[p[0]-a[0],p[1]-a[1],p[2]-a[2]];const t=clamp((q[0]*d[0]+q[1]*d[1]+q[2]*d[2])/l);return Math.hypot(q[0]-d[0]*t,q[1]-d[1]*t,q[2]-d[2]*t)-mix(ra,rb,t)}};
export const box=(c,h,r)=>p=>{const x=Math.abs(p[0]-c[0])-h[0]+r,y=Math.abs(p[1]-c[1])-h[1]+r,z=Math.abs(p[2]-c[2])-h[2]+r;return Math.hypot(Math.max(x,0),Math.max(y,0),Math.max(z,0))+Math.min(Math.max(x,y,z),0)-r};
export const rotX=(f,c,a)=>{const s=Math.sin(a),k=Math.cos(a);return p=>{const y=p[1]-c[1],z=p[2]-c[2];return f([p[0],c[1]+y*k-z*s,c[2]+y*s+z*k])}};
export const rotZ=(f,c,a)=>{const s=Math.sin(a),k=Math.cos(a);return p=>{const x=p[0]-c[0],y=p[1]-c[1];return f([c[0]+x*k-y*s,c[1]+x*s+y*k,p[2]])}};
export const mirror=f=>p=>f([Math.abs(p[0]),p[1],p[2]]);
export const side=(s,v)=>[v[0]*s,v[1],v[2]];
const h3=(x,y,z)=>{let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,2147483647-1234567);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
export const hash=h3;
export const noise=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);let u=x-i,v=y-j,w=z-k;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);
 const L=(a,b,t)=>a+(b-a)*t;return L(L(L(h3(i,j,k),h3(i+1,j,k),u),L(h3(i,j+1,k),h3(i+1,j+1,k),u),v),L(L(h3(i,j,k+1),h3(i+1,j,k+1),u),L(h3(i,j+1,k+1),h3(i+1,j+1,k+1),u),v),w)};
export const fbm=(x,y,z,o=4)=>{let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*noise(x*f,y*f,z*f);f*=2.03;a*=.5}return s};
export const voro=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);let d1=9,d2=9,id=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let c=-1;c<2;c++){const X=i+a,Y=j+b,Z=k+c;const d=Math.hypot(X+.15+.7*h3(X,Y,Z)-x,Y+.15+.7*h3(X+71,Y,Z)-y,Z+.15+.7*h3(X,Y+37,Z)-z);if(d<d1){d2=d1;d1=d;id=h3(X+5,Y+9,Z+3)}else if(d<d2)d2=d}return[d1,d2,id]};
export const hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255);
export const mixc=(a,b,t)=>a.map((v,i)=>mix(v,b[i],clamp(t)));

/* field(p) -> distance. color(p,n,ao) -> [r,g,b,a]. parts: [{bone,f}] for skin weights. Forward is +z here and is flipped to -z on export. */
export function sculpt({field,color,parts=null,min,max,res,aoDist=.35,sharp=26}){
 const n=[0,1,2].map(i=>Math.ceil((max[i]-min[i])/res)+1),[nx,ny,nz]=n,val=new Float32Array(nx*ny*nz);
 for(let k=0,q=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)val[q++]=field([min[0]+i*res,min[1]+j*res,min[2]+k*res]);
 const id=new Int32Array(nx*ny*nz).fill(-1),P=[],I=[],at=(i,j,k)=>i+nx*(j+ny*k);
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
  let c=0,x=0,y=0,z=0,m=0;const v=[];for(let b=0;b<8;b++){v[b]=val[at(i+(b&1),j+(b>>1&1),k+(b>>2))];if(v[b]<0)m|=1<<b}
  if(m===0||m===255)continue;
  for(let a=0;a<8;a++)for(const s of[1,2,4]){const b=a|s;if(b===a||(v[a]<0)===(v[b]<0))continue;const t=v[a]/(v[a]-v[b]);x+=(a&1)+(s===1?t:0);y+=(a>>1&1)+(s===2?t:0);z+=(a>>2)+(s===4?t:0);c++}
  id[at(i,j,k)]=P.length;P.push([min[0]+(i+x/c)*res,min[1]+(j+y/c)*res,min[2]+(k+z/c)*res])}
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const a=val[at(i,j,k)]<0;
  const quad=(p,q,r,s,f)=>{if(p<0||q<0||r<0||s<0)return;f?I.push(p,q,r,p,r,s):I.push(p,r,q,p,s,r)};
  if(a!==val[at(i+1,j,k)]<0)quad(id[at(i,j-1,k-1)],id[at(i,j,k-1)],id[at(i,j,k)],id[at(i,j-1,k)],a);
  if(a!==val[at(i,j+1,k)]<0)quad(id[at(i-1,j,k-1)],id[at(i-1,j,k)],id[at(i,j,k)],id[at(i,j,k-1)],a);
  if(a!==val[at(i,j,k+1)]<0)quad(id[at(i-1,j-1,k)],id[at(i,j-1,k)],id[at(i,j,k)],id[at(i-1,j,k)],a)}
 const e=res*.35,grad=p=>{const g=[field([p[0]+e,p[1],p[2]])-field([p[0]-e,p[1],p[2]]),field([p[0],p[1]+e,p[2]])-field([p[0],p[1]-e,p[2]]),field([p[0],p[1],p[2]+e])-field([p[0],p[1],p[2]-e])],l=Math.hypot(...g)||1;return g.map(v=>v/l)};
 const N=[],C=[],SI=[],SW=[];
 for(const p of P){for(let t=0;t<2;t++){const d=field(p),g=grad(p),s=clamp(d,-res*.5,res*.5);p[0]-=g[0]*s;p[1]-=g[1]*s;p[2]-=g[2]*s}
  const g=grad(p);N.push(g);let oc=0;for(let s=1;s<=5;s++){const h=aoDist*s/5;oc+=Math.max(0,h-field([p[0]+g[0]*h,p[1]+g[1]*h,p[2]+g[2]*h]))/h*(1-.12*s)}
  C.push(color(p,g,clamp(1-oc/3.2)));
  if(parts){const w={};for(const q of parts){const d=Math.max(0,q.f(p));w[q.bone]=Math.max(w[q.bone]||0,Math.exp(-d*sharp))}const l=Object.entries(w).sort((a,b)=>b[1]-a[1]).slice(0,4),s=l.reduce((a,b)=>a+b[1],0)||1;
   const si=[0,0,0,0],sw=[0,0,0,0];let left=255;l.forEach(([b,v],i)=>{si[i]=+b;sw[i]=Math.round(v/s*255);left-=sw[i]});sw[0]+=left;SI.push(si);SW.push(sw)}}
 const lo=[9e9,9e9,9e9],hi=[-9e9,-9e9,-9e9];for(const p of P){p[2]=-p[2];for(let a=0;a<3;a++){lo[a]=Math.min(lo[a],p[a]);hi[a]=Math.max(hi[a],p[a])}}
 // z flip mirrors the mesh, so the winding is reversed as well
 for(let i=0;i<I.length;i+=3){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}
 const b64=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64');
 const pos=new Uint16Array(P.length*3),nor=new Int8Array(P.length*3),col=new Uint8Array(P.length*4);
 P.forEach((p,i)=>{for(let a=0;a<3;a++){pos[i*3+a]=Math.round((p[a]-lo[a])/(hi[a]-lo[a])*65535);nor[i*3+a]=Math.round(N[i][a]*(a===2?-1:1)*127)}for(let a=0;a<4;a++)col[i*4+a]=Math.round(clamp(C[i][a]??1)*255)});
 return{n:P.length,t:I.length/3,lo,hi,pos:b64(pos),nor:b64(nor),col:b64(col),idx:b64(P.length>65535?new Uint32Array(I):new Uint16Array(I)),wide:P.length>65535,...(parts?{si:b64(new Uint8Array(SI.flat())),sw:b64(new Uint8Array(SW.flat()))}:{})}}
