import {writeFileSync} from 'fs';
import * as S from './sdf.mjs';
const {smin,smax,sphere,ellipsoid,cone,box,rotX,rotZ,side,hex,mixc,smooth,fbm}=S;
// bones: 0 hips 1 chest 2 neck 3 head 4 earL 5 earR | 6,7 FL up/low  8,9 FR  10,11 BL  12,13 BR  14 jaw
export const bones=[['hips',-1,[0,.72,-.36]],['chest',0,[0,.74,.22]],['neck',1,[0,.9,.46]],['head',2,[0,1.04,.68]],['earL',3,[.24,1.47,.62]],['earR',3,[-.24,1.47,.62]],
 ['FLu',1,[.27,.56,.36]],['FLl',6,[.28,.3,.36]],['FRu',1,[-.27,.56,.36]],['FRl',8,[-.28,.3,.36]],['BLu',0,[.27,.58,-.44]],['BLl',10,[.3,.28,-.46]],['BRu',0,[-.27,.58,-.44]],['BRl',12,[-.3,.28,-.46]]];
const parts=[],add=(bone,k,f)=>parts.push({bone,k,f});
add(0,.0,ellipsoid([0,.73,-.42],[.46,.45,.47]));
add(0,.3,ellipsoid([0,.72,-.05],[.47,.45,.5]));
add(1,.3,ellipsoid([0,.74,.3],[.42,.42,.42]));
add(2,.28,cone([0,.86,.42],[0,1.04,.7],.33,.3));
const hd=.06;                                                 // head: long, deep, blunt - that is what makes a capybara
add(3,.2,rotX(box([0,1.2,.92],[.285,.26,.4],.2),[0,1.2,.92],-.05));
add(3,.16,box([0,1.12,1.2],[.255,.225,.2],.155));             // muzzle block
add(3,.1,ellipsoid([.13,1.03,1.26],[.15,.13,.15]));add(3,.1,ellipsoid([-.13,1.03,1.26],[.15,.13,.15])); // cheeks/lips
add(3,.1,ellipsoid([.2,1.36,.92],[.11,.09,.15]));add(3,.1,ellipsoid([-.2,1.36,.92],[.11,.09,.15]));     // brow
for(const s of[1,-1]){const e=s>0?4:5;
 add(e,.05,rotZ(ellipsoid([.25*s,1.52,.62],[.095,.12,.05]),[.25*s,1.52,.62],.35*s));
 const f=s>0?6:8,b=s>0?10:12;
 add(f,.13,cone([.27*s,.58,.36],[.28*s,.32,.37],.175,.135));add(f+1,.05,cone([.28*s,.32,.37],[.28*s,.12,.36],.128,.108));
 add(f+1,.06,ellipsoid([.28*s,.075,.42],[.13,.08,.165]));
 for(const t of[-1,0,1])add(f+1,.03,ellipsoid([(.28+t*.075)*s,.055,.55],[.045,.052,.065]));
 add(b,.15,ellipsoid([.27*s,.56,-.46],[.215,.3,.27]));add(b+1,.08,cone([.29*s,.34,-.48],[.3*s,.13,-.44],.14,.112));
 add(b+1,.06,ellipsoid([.3*s,.075,-.37],[.13,.08,.185]));
 for(const t of[-1,0,1])add(b+1,.03,ellipsoid([(.3+t*.075)*s,.055,-.22],[.045,.052,.065]))}
const cuts=[p=>ellipsoid([.1,1.21,1.42],[.042,.034,.06])([Math.abs(p[0]),p[1],p[2]]),   // nostrils
 p=>{const x=Math.abs(p[0]),y=.985+.05*smooth(.05,.26,x);return Math.max(Math.hypot((p[1]-y)*1.1,Math.max(0,1.1-p[2]))-.012,x-.27,.98-p[2])},                   // smile line
 p=>Math.max(Math.abs(p[0])-.008,Math.abs(p[1]-1.08)-.09,1.3-p[2]),
 p=>rotZ(ellipsoid([.255,1.53,.675],[.055,.075,.035]),[.255,1.53,.675],.35)([Math.abs(p[0]),p[1],p[2]]),
 p=>sphere([.255,1.315,1.045],.12)([Math.abs(p[0]),p[1],p[2]])];                       // eye sockets
const field=p=>{let d=9;for(const q of parts)d=smin(d,q.f(p),q.k);cuts.forEach((c,i)=>d=smax(d,-c(p),i===4?.03:.02));return d};
const base=hex('#A8673A'),back=hex('#7E4522'),belly=hex('#D9A268'),muzz=hex('#94633C'),nose=hex('#3A211A'),foot=hex('#4A2B1D'),pink=hex('#C9836A');
const color=(p,n,ao)=>{const ax=Math.abs(p[0]);let c=mixc(base,back,smooth(.75,1.25,p[1]+n[1]*.18-(p[2]>.5?.35:0)));
 c=mixc(c,belly,smooth(.25,-.75,n[1])*smooth(1.1,.5,p[1])*.85);c=mixc(c,belly,smooth(1.22,1.0,p[1])*smooth(.55,.8,p[2])*.45);
 const m=smooth(1.16,1.34,p[2]);c=mixc(c,muzz,m*.75);
 const ns=smooth(1.32,1.38,p[2])*smooth(1.135,1.18,p[1])*smooth(.17,.13,ax);c=mixc(c,nose,ns);
 const cut=cuts[1](p)<.012||cuts[2](p)<.01||cuts[0](p)<.02;if(cut)c=mixc(c,nose,.8);
 const ft=smooth(.2,.1,p[1]);c=mixc(c,foot,ft);const inner=smooth(.03,.0,cuts[3](p));c=mixc(c,pink,inner);
 c=mixc(c,hex('#3B2218'),smooth(.025,0,cuts[4](p))*.9);
 const v=.9+.2*fbm(p[0]*5+9,p[1]*5+9,p[2]*5+9,3);c=c.map((q,i)=>q*v*S.mix([.38,.3,.34][i],1,ao));
 let fur=1-Math.max(ns,ft*.95,inner,smooth(.05,0,cuts[4](p)),cut?1:0);fur*=S.mix(1,.28,smooth(.85,1.15,p[2]))*S.mix(.55,1,smooth(.3,.8,p[1]));return[...c,S.clamp(fur)]};
const m=S.sculpt({field,color,parts,min:[-.62,-.04,-1.02],max:[.62,1.72,1.52],res:.0265,sharp:17});
m.bones=bones;writeFileSync(new URL('../src/gen/capy.json',import.meta.url),JSON.stringify(m));console.log('capy',m.n,m.t);
