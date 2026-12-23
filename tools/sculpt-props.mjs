import {writeFileSync} from 'fs';
import * as S from './sdf.mjs';
const {smin,smax,sphere,ellipsoid,cone,box,hex,mixc,smooth,fbm,noise}=S;
const stone=hex('#A79F8C'),dark=hex('#5F6258'),moss=hex('#6FA02E'),moss2=hex('#3E7422'),gold=hex('#FFC24A');
const mossy=(amt=1,glow=null)=>(p,n,ao)=>{let c=mixc(dark,stone,.35+fbm(p[0]*3+5,p[1]*3,p[2]*3,4)*1.1);const f=fbm(p[0]*2.2+20,p[1]*2.2+4,p[2]*2.2+8,4);
 const m=smooth(.42,.72,n[1]*.45+f*.85+(p[1]<.5?.12:0))*amt;c=mixc(c,mixc(moss2,moss,noise(p[0]*9,p[1]*9,p[2]*9)*.6+ao*.4),m);let g=0;if(glow){g=glow(p);c=mixc(c,gold,g)}
 return[...c.map((v,i)=>v*S.mix([.5,.52,.56][i],1,g?1:ao)),1-g]};
const rough=(f,a=.05,q=3.2)=>p=>f(p)+(fbm(p[0]*q+3,p[1]*q+7,p[2]*q+1,3)-.45)*a;
const out={};const make=(name,o)=>{const m=S.sculpt(o);out[name]=m;console.log(name,m.n,m.t)};
const only=process.argv[2];
const R={
gate(){ // one temple gate: two block pillars, lintel, stepped crown and a sun disc. opening ~1.9 wide
 const bl=[];for(const s of[-1,1])for(let i=0;i<4;i++){const w=.3+.035*((i*7+(s>0?3:0))%3);bl.push(box([1.2*s+.025*((i%2)*2-1),.38+i*.76,0],[w,.37,.36+.03*(i%2)],.07))}
 bl.push(box([0,3.28,0],[1.68,.27,.44],.08),box([0,3.72,0],[1.3,.2,.38],.07),box([0,4.05,0],[.85,.17,.33],.06));
 const sun=p=>{const r=Math.hypot(p[0],p[1]-3.74),a=Math.atan2(p[1]-3.74,p[0]);return Math.max(r-(.34+.05*Math.sign(Math.cos(a*8))*.6),Math.abs(p[2])-.46)};
 const ring=p=>Math.max(Math.abs(Math.hypot(p[0],p[1]-3.74)-.2)-.028,.4-Math.abs(p[2]));
 const run=p=>{const y=p[1]-3.28,x=((p[0]+10*.42)%.42)-.21;return Math.max(Math.abs(Math.max(Math.abs(x),Math.abs(y))-.1)-.02,Math.abs(p[0])-1.45,.405-Math.abs(p[2]))};
 const f=rough(p=>{let d=9;for(const b of bl)d=Math.min(d,b(p));d=smin(d,sun(p),.03);d=smax(d,-ring(p),.02);return smax(d,-run(p),.02)},.07);
 make('gate',{field:f,color:mossy(1,p=>Math.max(smooth(.03,.0,ring(p)),smooth(.03,0,run(p)))),min:[-1.8,-.1,-.6],max:[1.8,4.4,.6],res:.06,aoDist:.5})},
rockA(){make('rockA',{field:rough(p=>smin(ellipsoid([0,.4,0],[.9,.75,.7])(p),box([.4,.35,.2],[.5,.5,.45],.12)(p),.2),.5,1.7),color:mossy(1.1),min:[-1.2,-.3,-1],max:[1.3,1.4,1],res:.11,aoDist:.5})},
rockB(){make('rockB',{field:rough(p=>smin(box([0,.8,0],[.5,1.1,.45],.16)(p),box([.55,.4,.1],[.4,.6,.4],.14)(p),.1),.45,1.9),color:mossy(1.1),min:[-.9,-.3,-.8],max:[1.3,2.2,.9],res:.115,aoDist:.5})},
pillar(){make('pillar',{field:rough(p=>{const r=Math.hypot(p[0],p[2]),a=Math.atan2(p[2],p[0]);let d=Math.max(r-(.42+.03*Math.cos(a*10)),Math.abs(p[1]-1.1)-1.2+.25*noise(p[0]*4+8,3,p[2]*4+2));d=Math.min(d,box([0,.12,0],[.62,.18,.62],.05)(p));for(const y of[.95,1.65])d=smax(d,-(Math.max(Math.abs(p[1]-y)-.02,.38-r)),.03);return d},.08),color:mossy(1.1),min:[-.75,-.1,-.75],max:[.75,2.5,.75],res:.08,aoDist:.4})},
log(){make('log',{field:p=>{const a=Math.atan2(p[1]-.42,p[2]),r=Math.hypot(p[1]-.42,p[2]);const bark=.035*Math.abs(Math.sin(a*7+fbm(p[0]*1.5,a,2,2)*6))+.05*fbm(p[0]*4,a*3+9,1,3);let d=Math.max(r-(.4+bark),Math.abs(p[0])-1.12);d=smax(d,-Math.max(r-.27,.98-Math.abs(p[0])),.04);return smin(d,cone([.35,.6,.1],[.55,1.02,.25],.11,.07)(p),.08)},
 color:(p,n,ao)=>{const e=smooth(1.0,1.1,Math.abs(p[0]))*smooth(.6,.9,Math.abs(n[0]));let c=mixc(hex('#4B2D1C'),hex('#8E5A33'),fbm(p[0]*3,p[1]*9,p[2]*9,3)*1.3);const r=Math.hypot(p[1]-.42,p[2]);c=mixc(c,mixc(hex('#D9A765'),hex('#A46F3B'),.5+.5*Math.sin(r*60)),e);c=mixc(c,moss,smooth(.55,.8,n[1]*.6+fbm(p[0]*3+3,p[1]*3,p[2]*3,3)*.7)*(1-e));return[...c.map((v,i)=>v*S.mix([.32,.3,.35][i],1,ao)),1]},min:[-1.25,-.1,-.6],max:[1.25,1.2,.6],res:.042,aoDist:.3})},
idol(){ // big mossy capybara statue at the trail side
 const f=rough(p=>{let d=box([0,.35,0],[1.3,.4,1.1],.08)(p);d=Math.min(d,box([0,.95,0],[1.05,.28,.9],.08)(p));d=smin(d,ellipsoid([0,2.1,-.1],[.85,1.05,.8])(p),.12);d=smin(d,box([0,3.35,.25],[.6,.55,.72],.32)(p),.2);d=smin(d,box([0,3.15,.8],[.5,.4,.4],.26)(p),.12);
  const x=Math.abs(p[0]),q=[x,p[1],p[2]];d=smin(d,ellipsoid([.45,4.0,-.1],[.19,.24,.12])(q),.06);d=smin(d,ellipsoid([.55,1.6,.55],[.25,.55,.3])(q),.1);d=smin(d,ellipsoid([.6,1.35,.75],[.3,.2,.42])(q),.06);
  d=smax(d,-Math.max(Math.abs(p[1]-3.55+.12*(x-.5)**2)-.035,Math.abs(x-.5)-.2,.3-p[2]),.03);d=smax(d,-ellipsoid([.18,3.32,1.2],[.08,.06,.12])(q),.03);return smax(d,-Math.max(Math.abs(p[1]-2.95-.12*x)-.03,x-.42,.6-p[2]),.03)},.12,2.4);
 make('idol',{field:f,color:mossy(1.1),min:[-1.5,-.1,-1.3],max:[1.5,4.5,1.5],res:.105,aoDist:.6})},
};
R[only]();writeFileSync(new URL(`../src/gen/p_${only}.json`,import.meta.url),JSON.stringify(out[only]));
