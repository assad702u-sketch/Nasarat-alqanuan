// ---------- الصوت: نقر أوتار نايلون، مترونوم، وسماع المايك ----------
const OPEN={6:40,5:45,4:50,3:55,2:59,1:64}; // midi للأوتار المفتوحة
const midiOf=(s,f)=>OPEN[s]+f, hz=m=>440*2**((m-69)/12);
const AR=['دو','دو♯','ري','ري♯','مي','فا','فا♯','صول','صول♯','لا','لا♯','سي'], EN=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const nm=m=>AR[((m%12)+12)%12], en=m=>EN[((m%12)+12)%12];
const Snd={ctx:null,buf:{},until:0,
 on(){this.ctx??=new (window.AudioContext||window.webkitAudioContext)();if(this.ctx.state!=='running')this.ctx.resume();return this.ctx},
 make(m){if(this.buf[m])return this.buf[m];const c=this.on(),sr=c.sampleRate,f=hz(m),len=sr*2.6|0,b=c.createBuffer(1,len,sr),y=b.getChannelData(0),d=sr/f-.5,i=Math.floor(d),q=d-i,g=Math.pow(.001,1/(f*(f<130?5:f<260?3.6:2.4)));
  const n=i+2,z=new Float32Array(n);let l=0;for(let k=0;k<n;k++){l+=.34*((Math.random()*2-1)-l);z[k]=l}const pk=Math.floor(n*.2);
  const rd=k=>k<0?0:y[k];let mx=0;for(let k=0;k<len;k++){let v=0;if(k<n)v=z[k]-(k>=pk?z[k-pk]:0);const a=(1-q)*rd(k-i)+q*rd(k-i-1),a1=(1-q)*rd(k-i-1)+q*rd(k-i-2);y[k]=v+g*.5*(a+a1);mx=Math.max(mx,Math.abs(y[k]))}
  for(let k=0;k<len;k++)y[k]*=.8/mx*Math.min(1,(len-k)/(sr*.3));return this.buf[m]=b},
 note(m,when=0,vol=.7){const c=this.on(),s=c.createBufferSource(),g=c.createGain();s.buffer=this.make(m);g.gain.value=vol;s.connect(g).connect(c.destination);const t=c.currentTime+when;s.start(t);this.until=Math.max(this.until,t+.9);return s},
 chord(ch,when=0,up){let k=0;const ss=up?[1,2,3,4,5,6]:[6,5,4,3,2,1];for(const s of ss){const f=ch.f[6-s];if(f>=0)this.note(midiOf(s,f),when+.028*k++,.42)}},
 click(t,hi){const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.value=hi?1760:1100;g.gain.setValueAtTime(hi?.5:.3,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);o.connect(g).connect(c.destination);o.start(t);o.stop(t+.06)}};
// المتصفح ممكن يوقّف الصوت لما تطلع من الصفحة، أو ما يشغّله إلا مع لمسة
['pointerup','click'].forEach(n=>document.addEventListener(n,()=>Snd.on(),true));
// مترونوم دقيق: بيجدول الضربات قبل وقتها
class Metro{constructor(bpm=70,beats=4){this.bpm=bpm;this.beats=beats;this.cb=null;this.silent=false}
 start(){const c=Snd.on();this.stop();this.n=0;this.next=c.currentTime+.12;this.id=setInterval(()=>{while(this.next<c.currentTime+.15){const n=this.n++,t=this.next;if(!this.silent)Snd.click(t,n%this.beats===0);this.pre?.(n,t-c.currentTime);setTimeout(()=>this.id&&this.cb?.(n),Math.max(0,(t-c.currentTime)*1000));this.next+=60/this.bpm}},25)}
 stop(){clearInterval(this.id);this.id=0}}
// تحديد النغمة (خوارزمية YIN)
function pitch(x,sr){const W=x.length>>1;let e=0;for(let i=0;i<x.length;i++)e+=x[i]*x[i];const rms=Math.sqrt(e/x.length);if(rms<.006)return{rms,f:0};
 const lo=Math.floor(sr/1000),hi=Math.min(W-2,Math.ceil(sr/70)),d=new Float32Array(hi+2);let sum=0,best=0;d[0]=1;
 for(let t=1;t<=hi+1;t++){let s=0;for(let i=0;i<W;i++){const q=x[i]-x[i+t];s+=q*q}sum+=s;d[t]=sum?s*t/sum:1}
 for(let t=lo;t<=hi;t++)if(d[t]<.14){while(t<hi&&d[t+1]<d[t])t++;best=t;break}
 if(!best)return{rms,f:0};const a=d[best-1],b=d[best],c=d[best+1],den=a+c-2*b;return{rms,f:sr/(best+(den?(a-c)/(2*den):0)),c:1-b}}
const Mic={stream:null,cb:null,
 async start(cb){const c=Snd.on();const tk=this.tk={};if(!navigator.mediaDevices?.getUserMedia)throw Error('no');
  const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
  if(this.tk!==tk){st.getTracks().forEach(t=>t.stop());return false}
  this.stop();this.tk=tk;this.stream=st;this.src=c.createMediaStreamSource(st);const an=this.an=c.createAnalyser();an.fftSize=4096;this.src.connect(an);const x=new Float32Array(4096);let last=0;
  const loop=now=>{if(this.tk!==tk)return;this.raf=requestAnimationFrame(loop);if(now-last<45)return;last=now;if(c.currentTime<Snd.until){cb({rms:0,f:0,wait:1});return}an.getFloatTimeDomainData(x);const p=pitch(x,c.sampleRate);if(p.f){const m=69+12*Math.log2(p.f/440);p.m=Math.round(m);p.cents=Math.round((m-p.m)*100);p.mf=m}cb(p)};
  this.raf=requestAnimationFrame(loop);return true},
 stop(){this.tk=null;cancelAnimationFrame(this.raf);this.stream?.getTracks().forEach(t=>t.stop());this.src?.disconnect();this.stream=null}};
// بيستنى نوتات بالترتيب. نفس النوتة مرتين = لازم نقرة جديدة
class Follow{constructor(seq,on){this.q=seq;this.i=0;this.on=on;this.hold=0;this.low=1;this.need=false;this.bad=0;this.bm=0}
 feed(p){if(this.i>=this.q.length)return;if(p.wait){this.hold=0;return}this.low=Math.min(this.low,p.rms||0);if(this.need&&p.rms>this.low*1.6+.004)this.need=false;if(!p.f){this.hold=0;return}
  if(p.m===this.q[this.i]&&Math.abs(p.cents)<45){this.bad=0;if(this.need)return;if(++this.hold>=2){this.hold=0;const ok=this.i++;this.need=this.q[this.i]===this.q[ok];this.low=p.rms;this.on('ok',ok)}}
  else{this.hold=0;if(this.i&&p.m===this.q[this.i-1])return;this.bad=p.m===this.bm?this.bad+1:1;this.bm=p.m;if(this.bad===6)this.on('bad',p.m)}}}
