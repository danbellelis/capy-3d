import {writeFileSync} from 'fs';
import * as S from './sdf.mjs';
const {smin,smax,sphere,ellipsoid,cone,box,rotX,rotZ,hex,mixc,smooth,fbm,voro}=S;
// 0 hips 1 chest 2 neck 3 head 4 earL 5 earR 6-13 legs 14-17 tail 18 jaw
const SNOW=process.argv[2]==='leopard';
const T=[[0,1.02,-.78],[0,1.0,-1.16],[0,.96,-1.52],[0,1.02,-1.86],[0,1.2,-2.1]];
const bones=[['hips',-1,[0,.98,-.5]],['chest',0,[0,1,.25]],['neck',1,[0,1.1,.62]],['head',2,[0,1.24,.86]],['earL',3,[.2,1.56,.88]],['earR',3,[-.2,1.56,.88]],
 ['FLu',1,[.25,.86,.42]],['FLl',6,[.26,.46,.42]],['FRu',1,[-.25,.86,.42]],['FRl',8,[-.26,.46,.42]],['BLu',0,[.25,.88,-.56]],['BLl',10,[.27,.46,-.62]],['BRu',0,[-.25,.88,-.56]],['BRl',12,[-.27,.46,-.62]],
 ['T0',0,T[0]],['T1',14,T[1]],['T2',15,T[2]],['T3',16,T[3]],['jaw',3,[0,1.2,1.0]]];
const parts=[],add=(bone,k,f)=>parts.push({bone,k,f});
add(0,0,ellipsoid([0,.98,-.5],[.35,.37,.44]));add(0,.3,ellipsoid([0,.98,-.1],[.32,.33,.5]));add(1,.3,ellipsoid([0,1.0,.32],[.36,.4,.44]));
add(2,.25,cone([0,1.06,.5],[0,1.25,.86],.3,.255));
add(3,.16,ellipsoid([0,1.33,.98],[.325,.285,.31]));add(3,.14,ellipsoid([.19,1.24,1.02],[.18,.17,.2]));add(3,.14,ellipsoid([-.19,1.24,1.02],[.18,.17,.2]));
add(3,.1,box([0,1.27,1.24],[.15,.11,.17],.095));add(3,.06,ellipsoid([.085,1.215,1.36],[.105,.08,.09]));add(3,.06,ellipsoid([-.085,1.215,1.36],[.105,.08,.09]));
add(3,.05,ellipsoid([0,1.325,1.385],[.072,.045,.05]));
add(18,.05,box([0,1.1,1.2],[.125,.045,.17],.043));
for(const s of[1,-1]){add(3,.07,rotZ(ellipsoid([.15*s,1.46,1.2],[.115,.04,.07]),[.15*s,1.46,1.2],-.38*s));  // angry brow
 add(s>0?4:5,.06,rotZ(ellipsoid([.23*s,1.6,.9],[.1,.115,.05]),[.23*s,1.6,.9],.35*s));
 const f=s>0?6:8,b=s>0?10:12;
 add(f,.16,ellipsoid([.25*s,.88,.4],[.17,.28,.21]));add(f,.1,cone([.26*s,.72,.42],[.26*s,.46,.42],.14,.115));add(f+1,.06,cone([.26*s,.46,.42],[.26*s,.14,.42],.112,.1));
 add(f+1,.07,ellipsoid([.26*s,.09,.5],[.145,.095,.17]));for(const t of[-1.5,-.5,.5,1.5])add(f+1,.025,ellipsoid([(.26+t*.062)*s,.07,.635],[.04,.055,.06]));
 add(b,.18,ellipsoid([.25*s,.84,-.54],[.2,.34,.27]));add(b,.1,cone([.27*s,.66,-.52],[.27*s,.46,-.64],.15,.115));add(b+1,.06,cone([.27*s,.46,-.64],[.27*s,.14,-.56],.105,.095));
 add(b+1,.07,ellipsoid([.27*s,.09,-.48],[.14,.095,.17]));for(const t of[-1.5,-.5,.5,1.5])add(b+1,.025,ellipsoid([(.27+t*.06)*s,.07,-.345],[.038,.055,.06]))}
for(let i=0;i<4;i++)add(14+i,.06,cone(T[i],T[i+1],(SNOW?[.12,.125,.13,.135]:[.105,.085,.078,.075])[i],(SNOW?[.125,.13,.135,.12]:[.085,.078,.075,.085])[i]));
const A=f=>p=>f([Math.abs(p[0]),p[1],p[2]]);
const mouth=p=>Math.max(box([0,1.155,1.3],[.17,.012,.16],.008)(p),0-9);
const eyeC=[.15,1.375,1.2],cuts=[A(sphere(eyeC,.075)),A(rotZ(ellipsoid([.235,1.61,.955],[.06,.075,.04]),[.235,1.61,.955],.35)),mouth,p=>Math.max(Math.abs(p[0])-.006,Math.abs(p[1]-1.25)-.06,1.36-p[2])];
const field=p=>{let d=9;for(const q of parts)d=smin(d,q.f(p),q.k);for(const c of cuts)d=smax(d,-c(p),.02);return d};
const gold=hex(SNOW?'#E9EDF2':'#F0A238'),deep=hex(SNOW?'#A9B4C2':'#C76A1E'),cream=hex(SNOW?'#FFFFFF':'#FFF0D2'),ink=hex(SNOW?'#3A4350':'#22140F'),nose=hex('#B4564F'),pink=hex('#D98E78');
const color=(p,n,ao)=>{const ax=Math.abs(p[0]);let c=mixc(gold,deep,smooth(1.05,1.4,p[1]+n[1]*.12)*(p[2]>.8?.4:.8));
 const bel=smooth(.0,-.7,n[1])*smooth(1.0,.75,p[1]);c=mixc(c,cream,bel);const muz=Math.max(smooth(1.26,1.36,p[2])*smooth(1.34,1.27,p[1]),smooth(1.16,1.1,p[1])*smooth(1.0,1.1,p[2]));c=mixc(c,cream,muz);
 const face=p[2]>.95&&p[1]>1.0;let sp=0;
 if(!face){const leg=p[1]<.62&&p[2]>-.75,tail=p[2]<-.95,q=leg?8.5:tail?8.5:4.7,[d1,d2,id]=voro(p[0]*q+31,p[1]*q+17,p[2]*q*(tail?.75:.85)+11);
  if(leg||tail)sp=smooth(.36,.27,d1);else{const w=fbm(p[0]*14,p[1]*14,p[2]*14+7,2)-.38;const r=d1+w*.25;sp=smooth(.42,.36,r)*smooth(.17,.24,r)*smooth(-.08,.0,w+.06);if(r<.24)c=mixc(c,deep,.55);if(id>.75)sp=Math.max(sp,smooth(.1,.05,d1))}
  sp*=1-bel*.35;if(p[2]<-1.95)sp=1}
 else{const [d]=voro(p[0]*17+3,p[1]*17,p[2]*9);sp=smooth(.27,.18,d)*smooth(1.38,1.46,p[1])*.95;sp=Math.max(sp,smooth(.05,.02,Math.abs(ax-.27-.05*Math.sin(p[1]*20)))*smooth(1.4,1.3,p[1])*smooth(1.2,1.1,p[2])*.7)}
 c=mixc(c,ink,sp);const nn=smooth(1.36,1.4,p[2])*smooth(1.285,1.305,p[1])*smooth(.1,.07,ax);c=mixc(c,nose,nn);
 const inn=smooth(.03,0,cuts[1](p));c=mixc(c,pink,inn);const lid=smooth(.03,0,cuts[0](p));c=mixc(c,ink,lid);const mo=smooth(.022,.004,mouth(p));c=mixc(c,hex('#5A1A1C'),mo);if(cuts[3](p)<.01)c=ink;
 c=c.map((q,i)=>q*S.mix([.4,.28,.3][i],1,ao));const ft=smooth(.16,.06,p[1]);
 return[...c,S.clamp((1-Math.max(nn,inn,lid,mo,ft*.8))*(p[2]>.9?.35:.75))]};
const m=S.sculpt({field,color,parts,min:[-.62,-.04,-2.26],max:[.62,1.78,1.5],res:.025,sharp:19});
m.bones=bones;writeFileSync(new URL(`../src/gen/${SNOW?'leopard':'jaguar'}.json`,import.meta.url),JSON.stringify(m));console.log('jaguar',m.n,m.t);
