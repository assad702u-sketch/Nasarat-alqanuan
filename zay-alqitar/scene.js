import * as T from 'three';
// ---------- basics ----------
const Q=new URLSearchParams(location.search), W=+(Q.get('w')||1080), H=Math.round(W*16/9);
import {LINES,ST} from './words.js';
// ST = second of the source video where the clip starts; beats of the song fall on .046+k*BEAT
const DUR=40.0-ST, BEAT=60/135, PH=ST-.046;
const CUT=[17.1,20.35,23.6,30.7,35.75].map(c=>c-ST); // scene changes
const beat=t=>(t+PH)/BEAT, step=t=>Math.PI*beat(t);
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), TAU=Math.PI*2;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,k)=>a+(b-a)*k;
const ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const eio=(a,b,x)=>{x=cl((x-a)/(b-a));return x<.5?8*x**4:1-8*(1-x)**4};
const back=x=>{x=cl(x);const c=2.2;return 1+(c+1)*(x-1)**3+c*(x-1)**2};
const kick=t=>Math.exp(-(((beat(t)%1)+1)%1)*3.2);
let seed=7;const R=(a=1,b)=>{seed=(seed*16807)%2147483647;const r=seed/2147483647;return b===undefined?r*a:a+r*(b-a)};
const pick=a=>a[Math.floor(R(a.length))];
const C={ink:'#1a0b1e',tom:'#f04e30',must:'#f6b62e',cream:'#fff0d0',teal:'#0f8b8d',pink:'#ff8fb1',mag:'#e0218a',skin:'#b5713f',navy:'#2b2350',mint:'#86e3ce',night:'#2d0f4a',lime:'#d6f05a',brown:'#7a3b2e',blue:'#2a5bd7'};
// ---------- renderer ----------
const r=new T.WebGLRenderer({preserveDrawingBuffer:true});r.setSize(W,H);document.body.append(r.domElement);
r.shadowMap.enabled=true;r.shadowMap.type=T.BasicShadowMap;
const grad=new T.DataTexture(new Uint8Array([0,0,255,255]),4,1,T.RedFormat);grad.minFilter=grad.magFilter=T.NearestFilter;grad.needsUpdate=true;
const mats={};const M=(c,o={})=>{const k=c+JSON.stringify(o);return mats[k]??=o.flat?new T.MeshBasicMaterial({color:c}):new T.MeshToonMaterial({color:c,gradientMap:grad,...o})};
const idv=`varying vec3 n;varying float h;uniform float id;void main(){vec4 p=vec4(position,1.);vec3 q=normal;h=id;
#ifdef USE_INSTANCING
p=instanceMatrix*p;q=mat3(instanceMatrix)*q;h=fract(id+float(gl_InstanceID)*.6180339);
#endif
n=normalize(normalMatrix*q);gl_Position=projectionMatrix*modelViewMatrix*p;}`;
const idf=`varying vec3 n;varying float h;void main(){gl_FragColor=vec4(n*.5+.5,.1+.9*h);}`;
let idc=0;const idMat=()=>new T.ShaderMaterial({vertexShader:idv,fragmentShader:idf,side:T.DoubleSide,uniforms:{id:{value:(++idc*.7548777)%1}}});
const mesh=(g,c,o={})=>{const m=new T.Mesh(g,typeof c==='string'?M(c,o):c);m.castShadow=!o.ns;m.receiveShadow=true;return m};
const at=(m,x,y,z,rx=0,ry=0,rz=0)=>{m.position.set(x,y,z);m.rotation.set(rx,ry,rz);return m};
const box=(w,h,d)=>new T.BoxGeometry(w,h,d), cyl=(a,b,h,n=14)=>new T.CylinderGeometry(a,b,h,n), sph=(x,n=14)=>new T.SphereGeometry(x,n,n*.7|0), cap=(x,l)=>new T.CapsuleGeometry(x,l,5,10);
const put=(o,p,t,u)=>{const z=t.clone().normalize(),x=u.clone().cross(z).normalize(),y=z.clone().cross(x);o.matrixAutoUpdate=false;o.matrix.makeBasis(x,y,z).setPosition(p);o.matrixWorldNeedsUpdate=true;return o};
// ---------- paths ----------
const ring=rad=>s=>{const a=s/rad;return{p:V(rad*Math.cos(a),0,rad*Math.sin(a)),t:V(-Math.sin(a),0,Math.cos(a)),u:V(0,1,0)}};
const line=()=>s=>({p:V(0,0,s),t:V(0,0,1),u:V(0,1,0)});
const num=f=>s=>{const p=f(s),t=f(s+.05).sub(f(s-.05)).normalize();return{p,t,u:V(0,1,0)}};
const fr=(P,s,x=0,y=0,z=0)=>{const f=P(s+z),sd=f.u.clone().cross(f.t).normalize();return f.p.addScaledVector(sd,x).addScaledVector(f.u,y)};
function sweep(P,s0,s1,n,x,y,w,h,c,o){const v=[],q=(a,b,c,d)=>v.push(...a,...b,...c,...a,...c,...d);
 const rg=i=>{const s=mix(s0,s1,i/n);return[[x-w/2,y],[x+w/2,y],[x+w/2,y+h],[x-w/2,y+h]].map(k=>fr(P,s,k[0],k[1]).toArray())};
 let a=rg(0);for(let i=1;i<=n;i++){const b=rg(i);for(let k=0;k<4;k++){const l=(k+1)%4;q(a[k],b[k],b[l],a[l])}a=b}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();
 return mesh(g,M(c,{side:T.DoubleSide,...o}))}
function track(g,P,s0,s1,o={}){const n=Math.ceil((s1-s0)/.6);
 for(const x of[-.42,.42])g.add(sweep(P,s0,s1,n,x,.1,.1,.12,o.rail||C.navy));
 const k=Math.floor((s1-s0)/.75),m=new T.InstancedMesh(box(1.5,.1,.26),M(o.sl||C.brown),k),d=new T.Object3D();m.receiveShadow=true;
 for(let i=0;i<k;i++){const f=P(s0+(i+.5)*(s1-s0)/k);put(d,f.p.addScaledVector(f.u,.06),f.t,f.u);m.setMatrixAt(i,d.matrix)}m.frustumCulled=false;g.add(m)}
// ---------- city ----------
class City{constructor(g,pal){this.g=g;this.pal=pal;this.b=[]}
 add(P,s,x,w,h,d,flip){const f=P(s),u=f.u.clone().multiplyScalar(flip?-1:1),o=new T.Object3D();const p=fr(P,s,x,flip?-(flip):0);
  put(o,p,f.t.clone().applyAxisAngle(f.u,R(-.12,.12)),u);this.b.push({m:o.matrix.clone(),w,h,d,c:pick(this.pal.body),ph:R(.25),side:Math.sign(x)*(flip?-1:1)})}
 build(){const parts={body:[box(1,1,1).translate(0,.5,0),'#fff'],win:[box(1,1,1),'#fff'],tank:[cyl(.5,.5,1,10).translate(0,.5,0),this.pal.tank]};this.items={body:[],win:[],tank:[]};
  for(const b of this.b){const L=(k,x,y,z,a,h,d,c)=>this.items[k].push({b,x,y,z,a,h,d,c});L('body',0,0,0,b.w,b.h,b.d,b.c);
   L('body',0,b.h,0,b.w*1.1,.09,b.d*1.1,b.c);
   const rows=Math.max(1,Math.floor(b.h/.62)),cols=b.d>1?2:1;const wc=()=>pick(this.pal.win);
   for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const y=b.h*(i+.55)/rows,z=cols>1?(j-.5)*b.d*.48:0;L('win',-b.side*b.w/2,y,z,.08,.3,.26,wc());if(R()<.8)L('win',(j-.5)*(cols-1)*b.w*.5,y,-b.d/2,.24,.3,.08,wc());if(R()<.8)L('win',(j-.5)*(cols-1)*b.w*.5,y,b.d/2,.24,.3,.08,wc())}
   if(R()<.7)L('tank',R(-.2,.2)*b.w,b.h,R(-.2,.2)*b.d,.34,.34,.34);}
  this.im={};for(const k in parts){const it=this.items[k];if(!it.length)continue;const m=new T.InstancedMesh(parts[k][0],M(parts[k][1]),it.length);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;if(k!=='tank')it.forEach((i,n)=>m.setColorAt(n,new T.Color(i.c)));this.im[k]=m;this.g.add(m)}this.upd(0);return this}
 upd(t,amp=.16,grow){const a=new T.Matrix4(),b=new T.Matrix4();for(const k in this.im){this.items[k].forEach((i,n)=>{let s=1+amp*kick(t-i.b.ph*.4);const g=grow?grow(i.b):1;s*=g;a.makeScale(i.a*(g<.02?0:1),k==='body'&&i.y===0?i.h*s:i.h,i.d*(g<.02?0:1)).setPosition(i.x,i.y*s,i.z);b.multiplyMatrices(i.b.m,a);this.im[k].setMatrixAt(n,b)});this.im[k].instanceMatrix.needsUpdate=true}}}
const day={body:['#fff0d0','#ffe0ad','#fffaf0','#f3c98b'],win:[C.teal,C.tom,C.teal,C.must],tank:'#ffffff'};
const mintp={body:['#fff0d0','#ffd9e2','#fffaf0','#ffc36b'],win:[C.mag,C.navy,C.tom],tank:'#ffffff'};
const nite={body:['#7a3fa8','#5d2f91','#9a55bd','#4a2580'],win:['#ffd43b','#ffd43b','#ff8b3d','#3a1a66'],tank:'#c9a7ea'};
// ---------- people ----------
function limb(l1,l2,rad,c1,c2,end){const a=new T.Group(),b=new T.Group();a.add(at(mesh(cap(rad,l1),c1),0,-l1/2,0));b.position.y=-l1;b.add(at(mesh(cap(rad*.9,l2),c2),0,-l2/2,0));b.add(end(-l2));a.add(b);a.k=b;return a}
function person(o){const g=new T.Group(),bd=new T.Group();g.add(bd);bd.position.y=.78;
 const tor=mesh(o.dress?cyl(.17,.4,.78,12):cyl(.2,.22,.56,12),o.top);tor.position.y=o.dress?.2:.3;bd.add(tor);
 if(!o.dress)bd.add(at(mesh(box(.14,.5,.06),'#ffffff'),0,.3,.2));
 const hd=new T.Group();hd.position.y=.72;bd.add(hd);hd.add(at(mesh(cyl(.07,.08,.16),C.skin),0,-.08,0));hd.add(at(mesh(sph(.21),C.skin),0,.13,0));
 hd.add(at(mesh(box(.06,.09,.09),C.skin),0,.1,.22));for(const x of[-.08,.08]){hd.add(at(mesh(sph(.03,8),C.ink),x,.17,.19));}
 hd.add(at(mesh(box(.12,.022,.03),'#6b1f2a'),0,.02,.2));
 const hc='#24121f';if(o.dress){hd.add(at(mesh(sph(.25),hc),0,.2,-.06));const pl=new T.Group();pl.position.set(0,.2,-.16);for(let i=0;i<4;i++)pl.add(at(mesh(sph(.15-.015*i,9),hc),0,-.16*i,-.05*i));hd.add(pl);g.hair=pl}
 else for(let i=0;i<13;i++){const a=i*2.4,y=.18+.2*(i/13);const q=.2*Math.sqrt(1-(i/14)**2);hd.add(at(mesh(sph(.105,8),hc),Math.cos(a)*q,y,Math.sin(a)*q-.05-(Math.sin(a)>.3?.07:0)))}
 const sc=new T.Group();bd.add(sc);sc.add(at(mesh(new T.TorusGeometry(.13,.06,6,12),o.scarf),0,.62,0,Math.PI/2));const tail=[];let pr=sc;for(let i=0;i<5;i++){const q=new T.Group();q.position.set(0,i?0:.62,i?-.2:-.14);q.add(at(mesh(box(.15,.04,.21),o.scarf),0,0,-.1));pr.add(q);pr=q;tail.push(q)}
 const hand=y=>at(mesh(sph(.075,8),C.skin),0,y-.05,0),foot=y=>at(mesh(box(.14,.1,.27),o.shoe),0,y-.05,.06);
 const A=[-1,1].map(x=>{const l=limb(.28,.26,.075,o.top,o.top,hand);l.position.set(x*.25,.52,0);bd.add(l);return l});
 const L=[-1,1].map(x=>{const l=limb(.36,.34,.09,o.leg,o.leg,foot);l.position.set(x*.11,.02,0);bd.add(l);return l});
 Object.assign(g,{bd,hd,A,L,tail,run(ph,amp=1){[0,1].forEach(i=>{const s=Math.sin(ph+i*Math.PI),c=Math.cos(ph+i*Math.PI);L[i].rotation.set(-s*.95*amp,0,0);L[i].k.rotation.x=(.25+.95*cl(c))*amp;A[i].rotation.set(s*1.0*amp,0,(i?1:-1)*.16);A[i].k.rotation.x=-1.25*amp});bd.position.y=.78+.09*Math.abs(Math.cos(ph))*amp;bd.rotation.x=.2*amp;return g},
  wind(t,a=1){tail.forEach((q,i)=>{q.rotation.x=(.12+.4*Math.sin(t*13-i*1.1))*a*.8;q.rotation.y=.25*Math.sin(t*9-i)});if(g.hair)g.hair.rotation.x=.9*a+.2*Math.sin(t*12);return g},
  sit(){L.forEach((l,i)=>{l.rotation.set(-1.5,0,(i?1:-1)*.06);l.k.rotation.x=1.35});bd.position.y=.12;bd.rotation.x=0;A.forEach((l,i)=>{l.rotation.set(.45,0,(i?1:-1)*.35);l.k.rotation.x=-.1});return g},
  reach(i,rx,rz,k=-.1){A[i].rotation.set(rx,0,rz);A[i].k.rotation.x=k;return g}});return g}
const man=()=>person({top:C.teal,leg:C.navy,scarf:C.tom,shoe:'#ffffff'}), girl=()=>person({dress:1,top:C.mag,leg:C.navy,scarf:C.must,shoe:C.ink});
// ---------- train ----------
function wheels(g,zs,rad){const w=[];for(const z of zs)for(const x of[-.45,.45]){const q=new T.Group();q.position.set(x,.22+rad,z);q.add(at(mesh(cyl(rad,rad,.12,16),C.ink),0,0,0,0,0,Math.PI/2));q.add(at(mesh(box(.15,rad*1.7,.07),C.must),0,0,0));q.add(at(mesh(box(.15,.07,rad*1.7),C.must),0,0,0));q.rad=rad;g.add(q);w.push(q)}return w}
function loco(c){const g=new T.Group();g.add(at(mesh(box(.95,.22,2.5),C.navy),0,.6,0));g.add(at(mesh(cyl(.42,.42,1.55,18),c),0,1.1,.4,Math.PI/2));
 for(const z of[-.1,.45,.95])g.add(at(mesh(cyl(.44,.44,.07,18),C.must),0,1.1,z,Math.PI/2));g.add(at(mesh(cyl(.36,.36,.1,18),C.navy),0,1.1,1.21,Math.PI/2));g.add(at(mesh(cyl(.17,.2,.16,14),'#fff6b0'),0,1.16,1.3,Math.PI/2));
 g.add(at(mesh(cyl(.13,.13,.4),C.navy),0,1.65,.85));g.add(at(mesh(cyl(.25,.14,.2),C.must),0,1.92,.85));g.add(at(mesh(sph(.18),C.must),0,1.53,.2));
 g.add(at(mesh(box(1.05,1.2,.85),c),0,1.25,-.75));g.add(at(mesh(box(1.25,.12,1.1),C.navy),0,1.9,-.75));for(const x of[-.53,.53])g.add(at(mesh(box(.05,.42,.42),'#fff6b0'),x,1.45,-.75));for(const x of[-.3,.3])g.add(at(mesh(box(.2,.26,.05),'#fff6b0'),x,1.62,-.32));
 for(let i=-2;i<=2;i++)g.add(at(mesh(box(.12,.4,.1),C.must),i*.2,.36,1.35-Math.abs(i)*.06,-.4));
 g.w=wheels(g,[-.75,.05],.3).concat(wheels(g,[.75],.2));return g}
function wagon(c,c2){const g=new T.Group();g.add(at(mesh(box(.95,.16,2.35),C.navy),0,.55,0));g.add(at(mesh(box(1.02,.95,2.2),c),0,1.1,0));g.add(at(mesh(box(1.06,.14,2.24),c2),0,.78,0));g.add(at(mesh(box(1.16,.12,2.34),C.navy),0,1.62,0));
 for(const x of[-.52,.52])for(const z of[-.7,0,.7])g.add(at(mesh(box(.05,.4,.42),'#fff6b0'),x,1.22,z));g.add(at(mesh(box(.44,.7,.05),c2),0,1.05,-1.11));g.add(at(mesh(box(.12,.1,.5),C.ink),0,.55,1.3));g.w=wheels(g,[-.75,.75],.22);return g}
class Train{constructor(g,cols,n=4){this.g=g;this.cars=[loco(cols[0])];for(let i=1;i<=n;i++)this.cars.push(wagon(cols[i%cols.length],cols[(i+1)%cols.length]));this.cars.forEach(c=>g.add(c));this.puffs=[];for(let i=0;i<16;i++){const p=mesh(sph(1,12),cols.steam||'#ffffff',{});p.castShadow=false;g.add(p);this.puffs.push(p)}}
 upd(P,S,t,o={}){const s=S(t);this.cars.forEach((c,i)=>{const q=s-i*2.62,a=fr(P,q+.7),b=fr(P,q-.7),f=P(q);const p=a.clone().add(b).multiplyScalar(.5).addScaledVector(f.u,.07*Math.abs(Math.sin(step(t)+i*.9)));put(c,p,a.sub(b),f.u);c.w.forEach(w=>w.rotation.x=q/w.rad)});
  const d=.13,n=Math.floor(t/d);this.puffs.forEach((p,i)=>{const te=(n-i)*d,ag=t-te,h=((n-i)*.618%1+1)%1;const f=P(S(te)+.85),q=f.p.addScaledVector(f.u,2.0+4.6*Math.sqrt(ag));p.position.copy(q).add(V((h-.5)*ag*2.2,0,0));const l=o.life||1.15;p.scale.setScalar(ag<l?(.13+.36*Math.sqrt(ag))*(1-(ag/l)**4)*(o.ps||1):.0001)})}
 roof(who,i,P,S,t,z=0,x=0,face=1){const q=S(t)-i*2.62+z,f=P(q);put(who,fr(P,q,x,1.68+.07*Math.abs(Math.sin(step(t)+i*.9))),f.t.multiplyScalar(face),f.u)}}
// ---------- worlds ----------
const cam=()=>new T.PerspectiveCamera(50,W/H,.1,400);
function world(bg){const s=new T.Scene();s.bg=new T.Color(bg);s.add(new T.AmbientLight('#a58fd0',Math.PI*.62));const l=new T.DirectionalLight('#fff3d8',Math.PI*.72);l.castShadow=true;l.shadow.mapSize.set(2048,2048);const e=17;Object.assign(l.shadow.camera,{left:-e,right:e,top:e,bottom:-e,near:1,far:90});l.shadow.bias=-.002;l.shadow.normalBias=.04;s.add(l,l.target);s.sun=(p,d=V(14,26,9))=>{l.target.position.copy(p);l.position.copy(p).add(d)};s.cam=cam();return s}
const look=(c,p,q,fov=50,roll=0)=>{c.position.copy(p);c.fov=fov;c.up.set(0,1,0);c.lookAt(q);c.rotateZ(roll);c.updateProjectionMatrix();c.updateMatrixWorld()};
// W1: the clock city
const A=(()=>{const s=world(C.tom),RR=9,P=ring(RR),len=TAU*RR,v=9,S=t=>v*t+4;
 s.add(at(mesh(cyl(13.2,13.2,.7,72),C.must),0,-.36,0));s.add(at(mesh(cyl(13.35,13.1,.35,72),C.brown),0,-.75,0));s.add(at(mesh(cyl(5.3,5.3,.1,56),C.cream),0,.03,0));s.add(at(mesh(cyl(4.7,4.7,.1,56),'#fffaf0'),0,.05,0));
 for(let i=0;i<12;i++){const a=i/12*TAU,m=mesh(box(i%3?.16:.34,.12,i%3?.5:.95),i%3?C.navy:C.tom);at(m,Math.sin(a)*4,.13,Math.cos(a)*4,0,a,0);s.add(m)}
 const hh=mesh(box(.4,.14,2.5).translate(0,0,1),C.navy),mh=mesh(box(.26,.14,3.6).translate(0,0,1.5),C.mag);hh.position.y=.22;mh.position.y=.36;s.add(hh,mh,at(mesh(cyl(.35,.35,.4),C.must),0,.3,0));
 track(s,P,0,len);const ct=new City(s,day);for(let i=0;i<34;i++)ct.add(P,(i+R(.3))*len/34,-R(2.3,3.1),R(.8,1.15),R(.9,2.9),R(.8,1.2));for(let i=0;i<20;i++)ct.add(P,(i+R(.3))*len/20,R(2.1,2.6),R(.6,.8),R(.45,.95),R(.6,.95));ct.build();
 for(let i=0;i<16;i++){const q=fr(P,(i+.5)*len/16,-1.5);s.add(at(mesh(new T.ConeGeometry(.26,.9,8),'#1f9e6d'),q.x,.6,q.z))}
 const tr=new Train(s,[C.tom,C.teal,C.pink,C.blue]),m=man();s.add(m);
 // two giant hands holding the disc
 const hands=[-1,1].map(k=>{const g=new T.Group(),sk=C.skin;g.add(at(mesh(cap(1.5,2.6),sk),0,-1.3,0,Math.PI/2));for(let i=0;i<4;i++){g.add(at(mesh(cap(.62,3),sk),-k*2.2,-1.75,-1.7+i*1.2,0,0,Math.PI/2))}
  const th=new T.Group();th.position.set(-k*.2,-.1,-1);th.rotation.set(0,-k*.5,0);th.add(at(mesh(cap(.72,2),sk),-k*.8,.5,0,0,0,k*1.25));th.add(at(mesh(cap(.62,1.1),sk),-k*2.4,.75,0,0,0,k*1.62));th.add(at(mesh(box(.7,.12,.6),'#ffd2b0'),-k*2.95,1.36,0));g.add(th);
  g.add(at(mesh(cyl(1.5,1.7,5,18),sk),0,-1.3,4,Math.PI/2));g.add(at(mesh(cyl(2.4,2.7,16,20),C.teal),0,-1.3,13,Math.PI/2));g.add(at(mesh(cyl(2.6,2.6,1,20),C.must),0,-1.3,5.4,Math.PI/2));s.add(g);g.k=k;return g});
 const rk=ct.b.map(()=>R(1));ct.b.forEach((q,i)=>q.r=rk[i]);const trees=s.children.filter(o=>o.geometry?.type==='ConeGeometry');
 s.draw=(t,end)=>{const u=end?(t-CUT[4])*1.27:t-CUT[2],gone=end?ss(1.0,3.3,u):0;ct.upd(t,.16,end?(q=>1-back(cl((gone*1.25-q.r)/.2)*.999)):null);tr.upd(P,S,t);trees.forEach((q,i)=>q.scale.setScalar(Math.max(.001,1-ss(i/16,i/16+.15,gone*1.2))));
  const tg=end?cl((3.5-u)/.35):1;tr.cars.forEach(c=>c.visible=tg>.02&&(tg>=1||Math.floor(u*12)%2==0));tr.puffs.forEach(c=>c.visible=!end||u<2.8);
  hh.rotation.y=-u/7*TAU*.6;mh.rotation.y=(end?1:-1)*u/7*TAU*3;hands.forEach(h=>{h.visible=!!end;const o=end?(1-back(u/.6))*9+eio(3.1,4.1,u)*16:0;h.position.set(h.k*(11.9+o),.1,6);h.rotation.set(0,-h.k*.3,0);h.scale.setScalar(1.25)});
  let p,q,f=50,ro=0;if(end){m.matrixAutoUpdate=true;m.position.set(0,.5,.3);m.rotation.set(0,.25*Math.sin(u),0);m.sit();m.position.y=.32;m.wind(t,.35);m.hd.rotation.set(mix(-.2,.45,ss(3,4,u)),mix(.8*Math.sin(u*2.2),0,ss(2.6,3.2,u)),0);
   const k=eio(2.3,4.4,u);p=V(0,mix(43,3.6,k),mix(33,7.6,k));q=V(0,mix(0,1.35,k),mix(2.4,0,k));f=mix(52,40,k);s.bg.set(C.tom).lerp(new T.Color(C.night),ss(2.2,3.6,u));s.sun(V())}
  else{m.matrixAutoUpdate=false;tr.roof(m,1,P,S,t,-.1,0);m.run(step(t)).wind(t);const k2=eio(2.3,3.2,u),k=eio(4.3,5.6,u);
   p=fr(P,S(t)-2.2*(1-k2),mix(6,1.1,k2)+Math.sin(k2*Math.PI)*.6,mix(2.7,2.2,k2)+Math.sin(k2*Math.PI),mix(-.5,5.9,k2));q=fr(P,S(t)-2.2,0,2.6).lerp(fr(P,S(t),0,1.7),k2);
   p.lerp(V(0,33,22),k);q.lerp(V(0,0,0),k);f=mix(62,52,k);ro=.05*Math.sin(t*5)*(1-k);s.bg.set(Math.floor(beat(t)/8)%2?'#ffcf3f':C.tom);s.sun(k>.3?V():fr(P,S(t)))}
  look(s.cam,p,q,f,ro)};
 return s})();
// W0: a tiny planet
const G=(()=>{const s=world(C.teal),RR=6.4,lat=l=>s=>{const a=s/RR,c=Math.cos(l),y=Math.sin(l),n=V(y,c*Math.cos(a),c*Math.sin(a));return{p:n.clone().multiplyScalar(RR),t:V(0,-Math.sin(a),Math.cos(a)),u:n}},P=lat(0),len=TAU*RR,v=11,S=t=>v*t+2;
 s.add(mesh(new T.SphereGeometry(RR-.06,64,40),C.blue));for(let i=0;i<17;i++){const m=mesh(new T.SphereGeometry(RR+.0+i*.002,18,6,0,TAU,0,R(.2,.42)),i%3?'#35b06b':C.must);m.rotation.set(R(TAU),0,R(-1.5,1.5));m.castShadow=false;s.add(m)}
 const paint=[];for(let i=0;i<30;i++){const g=new T.Group(),z=R(.22,.5),c=[C.pink,C.must,C.tom,C.lime,C.mag,'#ffffff',C.mint][i%7];for(let j=1;j<6;j++){const m=mesh(new T.SphereGeometry(RR+.05+i*.003,20,5,0,TAU,0,z*j/5),c);m.castShadow=false;g.add(m)}g.rotation.set(R(TAU),0,(i%2?1:-1)*R(.35,1.5));s.add(g);paint.push(g)}
 track(s,P,0,len);const ct=new City(s,day);for(const l of[-.95,-.62,-.36,.36,.62,.95]){const n=Math.round(22*Math.cos(l));for(let i=0;i<n;i++)if(R()<.8)ct.add(lat(l),(i+R(.35))*len/n,0,R(.7,.95),Math.abs(l)<.5?R(.5,1.1):R(.8,2.3),R(.7,.95))}ct.build();
 for(let i=0;i<26;i++){const f=lat((i%2?1:-1)*R(.45,.55))(R(len));const c=mesh(new T.ConeGeometry(.25,.9,8).translate(0,.45,0),'#1f9e6d');put(c,f.p,f.t,f.u);s.add(c)}
 const tr=new Train(s,[C.tom,C.teal,C.pink,C.blue],5),m=man();s.add(m);const cs=[];for(let i=0;i<10;i++){const g=new T.Group();for(let j=0;j<4;j++)g.add(at(mesh(sph(.45+R(.4),12),'#ffffff'),j*.6-.9,R(.3),0));g.a=R(TAU);g.r=R(10,13);g.x=R(-7,2);s.add(g);cs.push(g)}
 s.draw=t=>{ct.upd(t,.2);tr.upd(P,S,t);tr.roof(m,1,P,S,t,-.1);m.run(step(t)).wind(t);cs.forEach(g=>{g.visible=t>1.5;const a=g.a+t*.25;g.position.set(g.x,Math.cos(a)*g.r,Math.sin(a)*g.r);g.rotation.x=0;g.rotation.y=Math.PI/2});
  const f=P(S(t)-2.6),k=eio(10.0-ST,11.2-ST,t)*(1-.55*eio(12.9-ST,14-ST,t)*(1-eio(15.2-ST,16.2-ST,t))),e=eio(CUT[0]-.8,CUT[0]+.4,t);paint.forEach((q,i)=>{const g=back((t-(14.6-ST+i*.075))/.3),n=Math.min(4,Math.floor(g*4.2));q.children.forEach((c,j)=>c.visible=g>.05&&j===n)});const n=f.u,p=n.clone().multiplyScalar(mix(RR+2.7,5.5,k)).add(V(mix(5.6,33+e*8,k),0,0)).addScaledVector(f.t,mix(1.6,0,k)),q=n.clone().multiplyScalar(mix(RR+1.6,1.2,k));
  const c=s.cam;c.position.copy(p);c.up.copy(n).applyAxisAngle(V(1,0,0),mix(0,-.5-t*.25,k));c.fov=mix(62,50,k);c.lookAt(q);c.rotateZ(.05*Math.sin(t*5));c.updateProjectionMatrix();c.updateMatrixWorld();s.sun(V(),n.clone().multiplyScalar(24).add(V(20,0,0)).addScaledVector(f.t,9))};return s})();
const E0=(()=>{const s=world(C.ink);s.draw=()=>{};return s})();
// W2: tunnel
const B=(()=>{const s=world('#1a0b1e'),P=line(),v=17,t0=CUT[1]-.3,S=t=>(t-t0)*v;
 const cols=[C.mag,'#6a2bb8',C.tom,'#3a1a7a',C.must,'#b3209a'];for(let i=0;i<44;i++){const m=mesh(new T.CylinderGeometry(3.3,3.3,3,28,1,true),M(cols[i%6],{side:T.BackSide}));at(m,0,1.7,-12+i*3,Math.PI/2);m.castShadow=false;s.add(m);const a=mesh(new T.TorusGeometry(3.25,.16,6,28),i%2?C.lime:'#fff6b0');a.castShadow=false;at(a,0,1.7,-10.5+i*3);s.add(a)}
 s.add(sweep(P,-14,120,30,0,-.3,5.2,.3,C.navy));track(s,P,-14,120,{rail:C.must,sl:C.pink});const tr=new Train(s,[C.tom,C.teal,C.pink,C.blue]),m=man();s.add(m);
 s.draw=t=>{tr.upd(P,S,t,{life:.7,ps:.75});tr.roof(m,1,P,S,t,.5-.7*Math.sin((t-CUT[1])*1.6),0,-1);m.run(step(t)*1.0).wind(t,-.6);const k=eio(CUT[2]-1.15,CUT[2]-.35,t),b=kick(t)*.35;const a=k*Math.PI,rad=mix(5.8,6.4,k)-b;
  const c=fr(P,S(t));const p=c.clone().add(V(1.0*(1-k)+Math.sin(a)*.5,mix(2.1,4.1,k)+Math.sin(a)*.15,Math.cos(a)*rad-k*5));look(s.cam,p,c.clone().add(V(0,mix(1.5,2.2,k),k*10)),mix(62,74,k),Math.sin(t*4)*.1*(1-k)+Math.sin(a)*.5);s.sun(c,V(4,20,7))};return s})();
// W3: two trains that part
const D=(()=>{const s=world(C.mint),v=11,t0=CUT[0],S=t=>(t-t0)*v+6,X=30,mk=k=>num(z=>{const d=Math.max(0,z-X);return V(k*(1.02+.011*d*d),-.0025*d*d*(k<0?1:-1.6),z)}),P1=mk(1),P2=mk(-1);
 for(const[P,k]of[[P1,1],[P2,-1]]){s.add(sweep(P,-14,136,130,k*1.55,-.5,5,.5,k>0?C.must:C.pink));s.add(sweep(P,-14,136,130,k*1.55,-.75,5.2,.26,C.brown));track(s,P,-14,136)}
 const ct=new City(s,mintp);for(const[P,k]of[[P1,1],[P2,-1]])for(let i=0;i<78;i++){const z=-12+i*1.85;ct.add(P,z,k*R(2.4,3.2),R(.9,1.2),R(.9,3.2),R(1,1.4));if(i%2)ct.add(P,z,k*R(.4,3),R(.8,1.2),R(.8,2.4),R(.9,1.2),.75)}ct.build();
 const a=new Train(s,[C.teal,C.blue,C.teal,C.navy],4),b=new Train(s,[C.mag,C.tom,C.mag,C.pink],4),m=man(),w=girl();s.add(m,w);
 const cl2=[];for(let i=0;i<9;i++){const g=new T.Group();for(let j=0;j<4;j++)g.add(at(mesh(sph(1.3+R(1),12),'#ffffff'),j*1.6-2.4,R(.8),0));at(g,(i%2?1:-1)*R(9,20),R(-9,9),20+i*15);g.children.forEach(c=>c.castShadow=false);s.add(g);cl2.push(g)}
 s.draw=t0_=>{const t=t0_,w0=t-CUT[0];ct.upd(t);a.upd(P1,S,t,{ps:.6});b.upd(P2,S,t,{ps:.6});const ph=step(t);const g=ss(.2,.9,w0),far=ss(2.0,2.7,w0);
  a.roof(m,2,P1,S,t,mix(-1,.6,g),mix(-.35,-.21,g));b.roof(w,2,P2,S,t,mix(-.6,.6,g),mix(.35,.21,g));const rn=1-ss(.9,1.3,w0)*.85;m.run(ph,rn).wind(t);w.run(ph+1,rn).wind(t);
  const h=ss(.5,1.1,w0);if(h>0){const wv=far*Math.sin(t*12)*.35;m.reach(0,-.25*h,-(1.5*h+far*.7+wv),-.1);w.reach(1,-.25*h,1.5*h+far*.7+wv,-.1);m.hd.rotation.y=-1.1*h;w.hd.rotation.y=1.1*h}
  const c=fr(P1,S(t)-4).add(fr(P2,S(t)-4)).multiplyScalar(.5),n=ss(.3,1.2,w0)*(1-eio(1.8,2.8,w0));const e=eio(1.8,3.0,w0);const p=c.clone().add(V(mix(0,.0,n),mix(4.6,3.9,n)+e*7,mix(-7.4,-4.6,n)-e*6)),q=c.clone().add(V(0,mix(2.4,2.35,n)+0*e,mix(5,1.2,n)+e*4));look(s.cam,p,q,mix(66,58,n)+e*12,Math.sin(t*3)*.03);s.sun(c.add(V(0,0,4)),V(9,26,-8))};return s})();
// W4: night helix
const N=(()=>{const s=world(C.night),RR=5.6,pit=5.4,k=TAU*RR,P=num(z=>V(RR*Math.cos(z/RR),z/k*pit,RR*Math.sin(z/RR))),L=k*4.3,v=13,t0=CUT[3]-.3,S=t=>(t-t0)*v+k*2.2;
 s.add(sweep(P,0,L,240,-.6,-.4,4.4,.4,C.mag));s.add(sweep(P,0,L,240,-.6,-.6,4.6,.22,'#5a1240'));track(s,P,0,L,{rail:C.must,sl:'#4a1a50'});
 const ct=new City(s,nite),n=100;for(let i=0;i<n;i++){const z=i*L/n+.3;ct.add(P,z,-R(1.7,2.2),R(.7,1),R(.7,2.5),R(.8,1.1));if(i%2)ct.add(P,z,R(-1.8,.8),R(.7,1),R(.5,1.5),R(.8,1.1),.6)}ct.build();
 const tr=new Train(s,[C.tom,C.teal,C.pink,C.blue],4),m=man();s.add(m);
 const moon=mesh(new T.CircleGeometry(1,60),C.lime,{flat:1});s.add(moon);s.moonP=V();const st=new T.InstancedMesh(new T.OctahedronGeometry(.28),M('#fff6b0',{flat:1}),130),d=new T.Object3D();for(let i=0;i<130;i++){const a=R(TAU);d.position.set(Math.cos(a)*R(24,40),R(-20,60),Math.sin(a)*R(24,40));d.scale.setScalar(R(.4,1.3));d.updateMatrix();st.setMatrixAt(i,d.matrix)}st.frustumCulled=false;s.add(st);
 const ph=[];for(let i=0;i<46;i++){const g=new T.Group();g.add(mesh(box(1.5,1.8,.06),'#ffffff'));const c=pick([C.teal,C.pink,C.must,C.tom,C.blue]);g.add(at(mesh(box(1.24,1.2,.09),c),0,.16,0));for(const x of[-.25,.25]){g.add(at(mesh(sph(.17,8),C.skin),x,.12,.05));g.add(at(mesh(box(.34,.32,.13),x<0?C.teal:C.mag),x,-.26,.03))}const fl=new T.Group();for(let j=0;j<5;j++){const q=new T.Group();q.add(mesh(new T.ConeGeometry(.3,1.3,6).translate(0,.65,0),C.tom,{ns:1}));q.add(at(mesh(new T.ConeGeometry(.17,.75,6).translate(0,.37,0),C.must,{ns:1}),0,0,.2));q.position.set((j-2)*.33,-.5,.1);fl.add(q)}g.add(fl);g.fl=fl;g.pic=g.children.slice(0,-1);g.a=R(TAU);g.y=R(-14,20);g.r=R(8.6,15);g.sp=R(.4,1.1);g.scale.setScalar(R(.8,1.5));s.add(g);ph.push(g)}
 s.draw=t=>{ct.upd(t,.2);tr.upd(P,S,t);tr.roof(m,2,P,S,t,0,0);s.bg.set(C.night).lerp(new T.Color('#7a1030'),ss(34.1-ST,34.6-ST,t)*.9);m.sit().wind(t);m.hd.rotation.set(-.25,0,0);const yy=fr(P,S(t)-5).y;ph.forEach((g,i)=>{const a=g.a+t*g.sp;g.position.set(Math.cos(a)*g.r,yy+g.y+Math.sin(t*2+i),Math.sin(a)*g.r);const bt=cl((t-(34.1-ST)-(i%9)*.08)/1.5);g.fl.visible=bt>0&&bt<1;g.fl.children.forEach((q,j)=>q.scale.setScalar((.8+.5*Math.sin(t*25+j*2+i))*Math.sin(Math.PI*cl(bt*.9+.1))*1.25));g.fl.position.y=-1.1*bt+.4;g.pic.forEach(q=>q.scale.setScalar(Math.max(.001,1-bt*bt)));g.rotation.set(.35*Math.sin(t*3+i),-a+Math.PI/2+.5*Math.sin(t*2.3+i*2),.4*Math.sin(t*2.6+i))});const f=fr(P,S(t)-5),y=f.y,u=ss(-.3,1.9,t-CUT[3]);const a=S(t)/RR-1.0+u*.35;const rad=mix(12.5,27,u),e=eio(2.2,5,t-CUT[3]);
  const p=V(Math.cos(a)*rad,y+mix(2.2,4.5,u)+e*2,Math.sin(a)*rad),q=V(0,y+mix(1,1.5,u)+e*3,0).lerp(f,.35*(1-u));look(s.cam,p,q,56,mix(.18,-.08,u));
  const dir=V(0,0,-1).applyQuaternion(s.cam.quaternion),up=V(0,1,0).applyQuaternion(s.cam.quaternion),rt=V(1,0,0).applyQuaternion(s.cam.quaternion);moon.position.copy(p).addScaledVector(dir,60).addScaledVector(up,18);moon.scale.setScalar(9+kick(t)*.5);moon.quaternion.copy(s.cam.quaternion);s.moonP.copy(moon.position);s.sun(V(0,y,0),V(-10,22,14).applyAxisAngle(V(0,1,0),-a))};return s})();
// ---------- post ----------
const rt=()=>{const q=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,samples:4});return q},ir=()=>new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthTexture:new T.DepthTexture(W,H,T.UnsignedIntType)});
const bufs=[0,1].map(()=>({c:rt(),i:ir()}));
const tc=document.createElement('canvas');tc.width=1080;tc.height=1920;const x=tc.getContext('2d'),tt=new T.CanvasTexture(tc);tt.colorSpace=T.NoColorSpace;tt.premultiplyAlpha=true;
const U={c0:{value:bufs[0].c.texture},i0:{value:bufs[0].i.texture},d0:{value:bufs[0].i.depthTexture},c1:{value:bufs[1].c.texture},i1:{value:bufs[1].i.texture},d1:{value:bufs[1].i.depthTexture},tx:{value:tt},res:{value:new T.Vector2(W,H)},sd:{value:0},mk:{value:new T.Vector4(0,0,0,0)},mode:{value:0}};
const pm=new T.ShaderMaterial({uniforms:U,depthTest:false,vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`precision highp float;varying vec2 u;uniform sampler2D c0,i0,d0,c1,i1,d1,tx;uniform vec2 res;uniform float sd;uniform vec4 mk;uniform int mode;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float ld(sampler2D d,vec2 p){float z=texture2D(d,p).r*2.-1.;return 2.*.1*400./(400.1-z*399.9);}
float edge(sampler2D id,sampler2D d,vec2 p,float w){vec4 a=texture2D(id,p);float za=ld(d,p),e=0.;
 for(int k=0;k<8;k++){float an=float(k)*.7853982;vec2 q=p+vec2(cos(an),sin(an))*w/res;vec4 b=texture2D(id,q);float zb=ld(d,q);
 float df=step(.004,abs(a.a-b.a))*step(.012*min(za,zb),abs(za-zb)+.02*min(za,zb));float nn=step(.42,distance(a.rgb,b.rgb));e+=max(df,nn);}
 return smoothstep(.6,1.8,e)*mix(1.,.25,smoothstep(45.,110.,za)*step(za,300.));}
vec3 scn(sampler2D c,sampler2D id,sampler2D d,vec2 p,vec2 wb,float w){vec3 k=texture2D(c,p+wb*.6).rgb;float e=edge(id,d,p+wb,w);return mix(k,vec3(.01,.003,.013),e);}
void main(){float S=res.x/1080.;vec2 px=u*1080.*vec2(1.,res.y/res.x);
 vec2 wb=(vec2(n(px*.035+sd),n(px*.035+sd+71.))-.5)*7.+(vec2(n(px*.16+sd*3.),n(px*.16+sd+31.))-.5)*3.;wb/=vec2(1080.,1920.);
 float w=(1.3+2.3*n(px*.012+sd*1.7))*S;
 float m=0.,b=0.;if(mode>0){vec2 q=px-mk.xy;float ds=mode==1?length(q)-mk.z:q.y-mk.z-q.x*.25;ds+=(n(px*.02+sd)-.5)*34.+(n(px*.09+sd)-.5)*12.;m=smoothstep(1.,-1.,ds);b=smoothstep(11.,8.,abs(ds));}
 vec3 k;if(m<.5)k=scn(c0,i0,d0,u,wb,w);else k=scn(c1,i1,d1,u,wb,w);k=mix(k,vec3(.01,.003,.013),b);
 float g=n(px*.5+sd*9.);vec2 ce=floor(px/46.);float r=h(ce+floor(sd));if(r>.86){vec2 o=(vec2(h(ce+3.),h(ce+9.))*.7+.15)*46.;k*=1.-.75*smoothstep(3.2,1.8,length(fract(px/46.)*46.-o+n(px*.4)*2.));}
 k*=.955+.09*g;
 k=mix(k*12.92,1.055*pow(max(k,0.),vec3(1./2.4))-.055,step(.0031308,k));
 vec4 t=texture2D(tx,u+wb*1.1);k=k*(1.-t.a)+t.rgb;gl_FragColor=vec4(k,1.);}`});
const ps=new T.Scene(),pq=new T.Mesh(new T.PlaneGeometry(2,2),pm);pq.frustumCulled=false;ps.add(pq);const pc=new T.Camera();
const DY=new Map([[G,.09],[D,.13],[B,.12],[A,.06],[N,.07],[E0,0]]);
function pass(s,b,t,o){s.draw(t,o);s.cam.setViewOffset(W,H,0,-DY.get(s)*H,W,H);s.updateMatrixWorld();r.setClearColor(s.bg,1);r.setRenderTarget(b.c);r.clear();r.render(s,s.cam);const sw=[];s.traverse(o=>{if(o.isMesh){o.idm??=idMat();sw.push([o,o.material]);o.material=o.idm}});r.shadowMap.autoUpdate=false;r.setClearColor(0x000000,0);r.setRenderTarget(b.i);r.clear();r.render(s,s.cam);r.shadowMap.autoUpdate=true;sw.forEach(([o,m])=>o.material=m)}
// ---------- type ----------  words.js: [text, start, end, x, y, size, colour, tilt]
let lay;function layout(){lay=[];for(const L of LINES){let y=L.y||275;for(const row of L.rows){const wd=k=>row.map(w=>{x.font=(w[3]||1)*k+'px L';return x.measureText(w[0]).width}),gap=k=>k*.2;let k=400;const tot=k=>wd(k).reduce((a,b)=>a+b,0)+gap(k)*(row.length-1);k=Math.min(L.max||320,k*930/tot(k));let X=540+tot(k)/2;const w=wd(k);row.forEach((q,i)=>{lay.push([q[0],q[1]-ST-.05,L.end-ST,X-w[i]/2,y,k*(q[3]||1),q[2],(i%2?-1:1)*.045]);X-=w[i]+gap(k)});y+=Math.max(k*.74+62,265)}}}
function type(t){x.clearRect(0,0,1080,1920);x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';for(const[w,a,b,X,Y,z,c,ti]of lay){if(t<a-.001||t>=b)continue;const k=back((t-a+.08)/.3)*(1-ss(b-.14,b,t)),l=(t-a)*.03;if(k<=.01)continue;x.save();x.translate(X,Y);x.rotate(ti+Math.sin(t*3+X)*.012);x.scale(k+l,k+l);x.font=z+'px L';const e=z*.055;x.strokeStyle=x.fillStyle='#1a0b1e';x.lineWidth=z*.13;for(let i=0;i<=6;i++){x.strokeText(w,-e*i/6,e*1.5*i/6)}x.fillStyle=c;x.fillText(w,0,0);x.restore()}tt.needsUpdate=true}
// ---------- timeline ----------
const TR=[[-.3,.2],[-.3,.2],[-.45,.05],[-.3,.2],[-.35,.15]].map((d,i)=>[CUT[i]+d[0],CUT[i]+d[1]]);
const W_=[[G],[D],[B],[A,0],[N],[A,1]];
window.DUR=DUR;window.renderAt=t=>{t=Math.min(t,DUR-1e-4);U.mode.value=0;const c=(X,Y,Z,m=1)=>{U.mk.value.set(X,Y,Z,0);U.mode.value=m};const px=(s,p)=>{const q=p.clone().project(s.cam);return[(q.x+1)*540,(q.y+1)*960]};
 let i=0;while(i<5&&t>=TR[i][1])i++;const run=(k,b)=>pass(W_[k][0],bufs[b],t,W_[k][1]);
 if(i<5&&t>=TR[i][0]){const k=(t-TR[i][0])/(TR[i][1]-TR[i][0]);
  if(i===1){run(2,0);run(1,1);c(540,960-.13*1920,mix(1400,0,ss(0,1,k)))}
  else{run(i,0);run(i+1,1);if(i===0)c(...px(G,V()),mix(330,1400,k*k));if(i===2)c(540,1010-.12*1920,1500*k*k+60);if(i===3)c(...px(A,V()),mix(215,1450,k*k));if(i===4)c(...px(N,N.moonP),mix(310,2100,k*k))}}
 else{run(i,0);const e=t-(DUR-.75);if(e>0){pass(E0,bufs[1],t);U.c0.value=bufs[1].c.texture;c(540,880,mix(1400,0,ss(0,.6,e)));run(i,1);pass(E0,bufs[0],t);U.c0.value=bufs[0].c.texture}}
 type(t);U.sd.value=(Math.round(t*12)%7)*3.17;r.setRenderTarget(null);r.render(ps,pc)};
await document.fonts.load('100px L','زي');layout();window.ready=true;
