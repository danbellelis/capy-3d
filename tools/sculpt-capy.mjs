import {writeFileSync} from 'fs';
import * as S from './sdf.mjs';
const {smin,smax,sphere,ellipsoid,cone,box,rotX,rotZ,hex,mixc,smooth,fbm}=S;
// bones: 0 hips 1 chest 2 neck 3 head 4 earL 5 earR | 6,7 FL up/low  8,9 FR  10,11 BL  12,13 BR  14 jaw
export const bones=[['hips',-1,[0,.72,-.36]],['chest',0,[0,.74,.22]],['neck',1,[0,.9,.46]],['head',2,[0,1.04,.68]],['earL',3,[.24,1.47,.62]],['earR',3,[-.24,1.47,.62]],
 ['FLu',1,[.27,.56,.36]],['FLl',6,[.28,.3,.36]],['FRu',1,[-.27,.56,.36]],['FRl',8,[-.28,.3,.36]],['BLu',0,[.27,.58,-.44]],['BLl',10,[.3,.28,-.46]],['BRu',0,[-.27,.58,-.44]],['BRl',12,[-.3,.28,-.46]],['jaw',3,[0,1.04,.94]]];
const parts=[],add=(bone,k,f)=>parts.push({bone,k,f});
add(0,.0,ellipsoid([0,.78,-.42],[.455,.425,.45]));                                   // round behind, high belly so the legs read
add(0,.3,ellipsoid([0,.765,-.05],[.45,.4,.48]));
add(0,.07,ellipsoid([0,.93,-.875],[.075,.07,.06]));                                  // tail stub
add(1,.3,ellipsoid([0,.77,.3],[.405,.4,.4]));
add(2,.28,cone([0,.88,.42],[0,1.06,.7],.33,.3));
add(3,.2,rotX(box([0,1.215,.88],[.3,.265,.35],.225),[0,1.215,.88],-.05));            // skull
add(3,.17,box([0,1.165,1.13],[.235,.17,.2],.15));                                    // upper muzzle, short and soft
add(3,.09,ellipsoid([.115,1.09,1.225],[.13,.1,.125]));add(3,.09,ellipsoid([-.115,1.09,1.225],[.13,.1,.125])); // lip pads
add(3,.12,ellipsoid([.235,1.12,1.0],[.115,.115,.14]));add(3,.12,ellipsoid([-.235,1.12,1.0],[.115,.115,.14])); // cheeks
add(3,.1,ellipsoid([.17,1.43,1.0],[.14,.1,.13]));add(3,.1,ellipsoid([-.17,1.43,1.0],[.14,.1,.13]));         // brow
const J=ellipsoid([0,.985,1.05],[.2,.085,.23]);
for(const s of[1,-1]){const e=s>0?4:5;
 add(e,.05,rotZ(ellipsoid([.26*s,1.535,.62],[.11,.125,.05]),[.26*s,1.535,.62],.4*s));
 const f=s>0?6:8,b=s>0?10:12;
 add(f,.13,cone([.26*s,.6,.36],[.27*s,.32,.37],.165,.122));add(f+1,.05,cone([.27*s,.32,.37],[.27*s,.12,.36],.118,.104));
 add(f+1,.06,ellipsoid([.27*s,.078,.42],[.135,.082,.165]));
 for(const t of[-1,0,1])add(f+1,.025,ellipsoid([(.27+t*.08)*s,.058,.555],[.046,.055,.068]));
 add(b,.15,ellipsoid([.26*s,.6,-.46],[.2,.28,.25]));add(b+1,.08,cone([.28*s,.34,-.48],[.29*s,.13,-.44],.132,.108));
 add(b+1,.06,ellipsoid([.29*s,.078,-.37],[.135,.082,.185]));
 for(const t of[-1,0,1])add(b+1,.025,ellipsoid([(.29+t*.08)*s,.058,-.215],[.046,.055,.068]))}
const ab=f=>p=>f([Math.abs(p[0]),p[1],p[2]]),smile=x=>1.018+.95*x*x;                 // corners turn up
const EYE=[.172,1.385,1.075],cuts=[ab(rotZ(ellipsoid([.062,1.232,1.325],[.032,.022,.05]),[.062,1.232,1.325],-.5)),
 p=>{const x=Math.abs(p[0]);return Math.max(Math.abs(p[1]-smile(x))-.002-.013*Math.max(0,1-(x/.25)**2),x-.25,.9-p[2])},                       // the mouth goes deep, so an open jaw shows a real mouth
 p=>Math.max(Math.abs(p[0])-.007,Math.abs(p[1]-1.1)-.085,1.2-p[2]),
 p=>rotZ(ellipsoid([.265,1.545,.675],[.066,.08,.035]),[.265,1.545,.675],.4)([Math.abs(p[0]),p[1],p[2]]),
 ab(sphere(EYE,.131))];
const field=p=>{let d=9;for(const q of parts)d=smin(d,q.f(p),q.k);d=smin(d,J(p),.05);cuts.forEach((c,i)=>d=smax(d,-c(p),i===4?.035:.018));return d};
parts.push({bone:14,k:0,f:p=>p[1]<smile(Math.abs(p[0]))-.004&&p[2]>.93?Math.max(0,J(p)-.03):.35+Math.abs(p[1]-1)});
const base=hex('#CB8A4F'),back=hex('#8A4C24'),belly=hex('#FFC98E'),muzz=hex('#FFC48A'),nose=hex('#2E1A15'),foot=hex('#4E2C1C'),pink=hex('#E8998A'),mouth=hex('#B5343C');
const color=(p,n,ao)=>{const ax=Math.abs(p[0]);let c=mixc(base,back,smooth(.82,1.3,p[1]+n[1]*.2-(p[2]>.5?.32:0)));
 c=mixc(c,belly,smooth(.2,-.7,n[1])*smooth(1.1,.5,p[1])*.95);c=mixc(c,belly,smooth(1.2,.92,p[1])*smooth(.45,.75,p[2])*.6);
 c=mixc(c,muzz,smooth(.98,1.2,p[2])*smooth(1.4,1.16,p[1])*.95);                      // cream muzzle
 c=mixc(c,back,smooth(.13,.04,ax)*smooth(1.2,1.36,p[1])*smooth(1.32,1.1,p[2])*.55);  // dark stripe down the bridge
 const bl=smooth(.12,.02,Math.hypot(ax-.3,p[1]-1.13,(p[2]-1.03)*.7));c=mixc(c,pink,bl*.6);
 const nz=Math.hypot(ax/.125,(p[1]-1.235)/(p[1]>1.235?.062:.075+.0*ax),(p[2]-1.32)/.13),ns=smooth(1.12,.95,nz+ax*(p[1]<1.22?2.4:0));c=mixc(c,nose,ns);
 const inM=cuts[1](p)<.006&&p[2]>.88&&p[2]<1.19,cut=(cuts[1](p)<.012||cuts[2](p)<.008||cuts[0](p)<.016);if(cut)c=mixc(c,nose,.55);if(inM)return[...mouth,0];
 const ft=smooth(.19,.1,p[1]);c=mixc(c,foot,ft);const inner=smooth(.03,.0,cuts[3](p));c=mixc(c,pink,inner);
 const ring=smooth(.035,.0,cuts[4](p));c=mixc(c,hex('#3B2218'),ring*.92);
 const v=.92+.16*fbm(p[0]*5+9,p[1]*5+9,p[2]*5+9,3);c=c.map((q,i)=>q*v*S.mix([.44,.36,.38][i],1,ao));
 let fur=1-Math.max(ns,ft*.95,inner,smooth(.05,0,cuts[4](p)),cut||inM?1:0);fur*=S.mix(1,.2,smooth(.85,1.12,p[2]))*S.mix(.55,1,smooth(.3,.8,p[1]));return[...c,S.clamp(fur)]};
const m=S.sculpt({field,color,parts,min:[-.62,-.04,-1.02],max:[.62,1.72,1.46],res:.0245,sharp:17});
m.bones=bones;writeFileSync(new URL('../src/gen/capy.json',import.meta.url),JSON.stringify(m));console.log('capy',m.n,m.t);
