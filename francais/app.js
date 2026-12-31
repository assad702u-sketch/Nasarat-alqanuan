/* الأساس: الحفظ، الصوت، نافذة الكلمة، محرّك الأسئلة، التنقل، الصفحة الرئيسية */
(function(){
"use strict";
var DICT=FR.DICT,$=function(q,e){ return (e||document).querySelector(q); },$$=function(q,e){ return Array.prototype.slice.call((e||document).querySelectorAll(q)); };
var app=$("#app");
/* كلمات الشارع اللي ما كانت بالقاموس */
var MORE={"baguette":["خبز باغيت","باغيت"],"baguettes":["أرغفة باغيت","باغيت"],"vélo":["دراجة هوائية","ڤيلو"],"lampe":["مصباح / لمبة","لومب"],"lune":["قمر","لون"],"rue":["شارع","رو"],"pigeon":["حمامة","بيجون"],"métro":["مترو","ميترو"],"pont":["جسر","بون"],"nuage":["غيمة","نواج"],"drapeau":["علم","درابو"],"horloge":["ساعة حيط","أورلوج"],"escalier":["درج","إسكالييه"],"étoile":["نجمة","إيتوال"],"arrondissement":["حيّ من أحياء باريس","أروندسمون"],"bouquiniste":["بيّاع كتب مستعملة على ضفة السين","بوكينيست"],"atelier":["ورشة","أتلييه"],"kiosque":["كشك","كيوسك"],"journaux":["جرائد","جورنو"],"quart":["ربع","كار"],"demie":["نصف (مع الساعة)","دومي"],"moins":["ناقص / إلا","موان"],"minuit":["منتصف الليل","مينوي"]};
Object.keys(MORE).forEach(function(k){ if(!DICT[k]) DICT[k]={a:MORE[k][0],p:MORE[k][1],c:"الشارع"}; });

/* ---------- أدوات ---------- */
function esc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;"); }
function shuf(a){ a=a.slice(); for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)),t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
function get(k,d){ try{ var v=JSON.parse(localStorage.getItem(k)); return v==null?d:v; }catch(e){ return d; } }
function set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
function calm(){ try{ return matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } }
function day(t){ t=t||new Date(); return t.getFullYear()+"-"+(t.getMonth()+1)+"-"+t.getDate(); }
function norm(t){ return GR.stripAccents(String(t||"").toLowerCase().replace(/[’‘]/g,"'")).replace(/[?.!,;:«»"]/g," ").replace(/\s+/g," ").trim(); }
function hasAr(s){ return /[\u0600-\u06FF]/.test(s); }
/* نص فيه عربي وفرنسي مع بعض: كل مقطع فرنسي بياخد اتجاهه وخطه */
var LAT=/[A-Za-zÀ-ÿœŒ_\[‿][A-Za-zÀ-ÿœŒ0-9'’_\-‑‿.…()\/+,\[\]?!: &ɛɔɑ̃ʃʒɲ]*[A-Za-zÀ-ÿœŒ'’_\]…)?!‿]|[A-Za-zÀ-ÿœŒ]/g;
function mix(s){ s=String(s==null?"":s); var o="",i=0; s.replace(LAT,function(m,at){ var t=m.trimEnd(),n=0; /* قوس تسكير بلا فتح بيضل للعربي */
  while(/\)$/.test(t)&&t.split(")").length>t.split("(").length) t=t.slice(0,-1); while(t.split("(").length>t.split(")").length){ t=t.slice(0,t.lastIndexOf("(")); } t=t.replace(/[\s,:/+&]+$/,"");
  if(!t) return m; o+=esc(s.slice(i,at))+'<bdi class="fr" lang="fr">'+esc(t)+"</bdi>"; i=at+t.length; return m; }); return o+esc(s.slice(i)); }
function plural(n,one,two,few){ return n===1?one:n===2?two:n>=3&&n<=10?n+" "+few:n+" "+one; }
var I={play:'<path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke="none"/>',stop:'<path d="M7 6h10v12H7z" fill="currentColor" stroke="none"/>',say:'<path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',ok:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',no:'<path d="M6 6l12 12M18 6L6 18"/>',next:'<path d="M15 5l-7 7 7 7"/>',back:'<path d="M9 5l7 7-7 7"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3L7 7M17 17l1.7 1.7M18.7 5.3L17 7M7 17l-1.7 1.7"/>',moon:'<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',redo:'<path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v5h5"/>',eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',plus:'<path d="M12 5v14M5 12h14"/>',slow:'<path d="M4 18h15M6 18a7 7 0 0 1 13-3.5M19 14.5c2 0 2.5-3 1-4.500"/>',pen:'<path d="M4 20l1-5L16 4l4 4L9 19z"/>',book:'<path d="M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2zM12 6v14"/>',ear:'<path d="M6 10a6 6 0 1 1 11.500 2.500c-1 2-3 2.500-3 5A3 3 0 0 1 9 19M9.500 10a2.500 2.500 0 1 1 4 2"/>',search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>'};
function ic(n){ return '<svg viewBox="0 0 24 24" aria-hidden="true">'+I[n]+"</svg>"; }
function toast(t){ var e=$("#toast"); e.textContent=t; e.classList.add("on"); clearTimeout(toast.t); toast.t=setTimeout(function(){ e.classList.remove("on"); },2600); }
function confetti(){ if(calm()) return; var cs=["#1D57A5","#fff","#E0304E","#FFC93C","#E29A3F"]; for(var i=0;i<40;i++){ (function(){ var d=document.createElement("i"); d.className="conf"; d.style.cssText="left:"+Math.random()*100+"vw;background:"+cs[i%5]+";width:"+(6+Math.random()*7)+"px;height:"+(9+Math.random()*9)+"px"; document.body.appendChild(d); d.animate([{transform:"translateY(-5vh)"},{transform:"translateY(106vh) rotate("+(360+Math.random()*500)+"deg)"}],{duration:1500+Math.random()*1300,delay:Math.random()*250,easing:"cubic-bezier(.2,.7,.4,1)",fill:"backwards"}).onfinish=function(){ d.remove(); }; })(); } }

/* ---------- التقدّم (نفس مفاتيح الموقع القديم) ---------- */
var K="frA1ProgressV1",P=get(K,null);
if(!P||typeof P!=="object"||Array.isArray(P)) P={done:{},mode:"open",points:0,streak:0,lastDay:"",migrated:true};
if(!P.done) P.done={}; if(!P.skills) P.skills={}; if(!P.found) P.found={}; if(!P.step) P.step={}; if(typeof P.points!=="number") P.points=0;
function save(){ set(K,P); chips(); }
function touch(){ var t=day(); if(P.lastDay!==t){ var y=new Date(); y.setDate(y.getDate()-1); P.streak=P.lastDay===day(y)?(P.streak||0)+1:1; P.lastDay=t; save(); } if(!P.day||P.day.d!==t){ P.day={d:t,a:{}}; save(); } }
function chips(){ $("#streakChip").innerHTML="<b>"+P.streak+"</b> يوم ورا بعض"; $("#pointsChip").innerHTML="<b>"+P.points+"</b> نقطة"; }
function pts(n){ P.points=Math.max(0,P.points+n); save(); }
function did(k){ touch(); if(!P.day.a[k]){ P.day.a[k]=1; save(); if(Object.keys(P.day.a).filter(function(x){return dayL().some(function(d){return d.k===x;});}).length===dayL().length){ confetti(); toast("خلّصت مشوار اليوم كله، برافو!"); } } }
var LS=FR.L; function lesson(id){ return LS.filter(function(l){ return l.id===id; })[0]; }
function nextLesson(){ return LS.filter(function(l){ return !P.done[l.id]; })[0]||null; }
function skillN(id){ return ["listen","read","write"].filter(function(s){ return P.skills[id]&&P.skills[id][s]; }).length; }

/* ---------- دفتر الأخطاء ---------- */
var NB="frA1NotebookV1";
function nb(){ var v=get(NB,[]); return Array.isArray(v)?v:[]; }
function miss(cat,wrong,right,exp){ if(!wrong||!right||String(wrong).trim()===String(right).trim()) return; var l=nb(),f=l.filter(function(x){ return x.cat===cat&&x.wrong===wrong&&x.correct===right; })[0];
  if(f){ f.count=(f.count||1)+1; f.ts=Date.now(); if(exp) f.exp=exp; } else l.unshift({cat:cat,wrong:wrong,correct:right,exp:exp||"",count:1,ts:Date.now()}); set(NB,l.slice(0,300)); }

/* ---------- الصوت ---------- */
var el=null,tok=0,seqEnd=null;
function key(t){ t=String(t||"").toLowerCase().replace(/’/g,"'").replace(/\s+/g," ").trim(); return (t.split(" ").length>3&&/[?!]/.test(t))?t:t.replace(/[.,!?;:»«"…]/g,"").replace(/\s+/g," ").trim(); }
function rec(t){ var k=key(t),a=0x811c9dc5,b=0x1000193^0x5bd1e995; if(!k) return null; for(var i=0;i<k.length;i++){ var c=k.charCodeAt(i); a=Math.imul(a^c,0x01000193)>>>0; b=(Math.imul(b^c,0x01000193)+7)>>>0; }
  var id=("0000000"+a.toString(16)).slice(-8)+("000"+(b&0xffff).toString(16)).slice(-4); return window.FR_REC&&FR_REC[id]?id:null; }
/* طريقة ثانية للتشغيل (Web Audio) إذا المتصفح أو التطبيق رفض ملف الصوت. FR_LOAD: مصدر بديل للملفات، للمعاينة بس */
var ac=null,src=null;
function load(id){ return window.FR_LOAD?FR_LOAD(id):fetch("audio/"+id+".mp3").then(function(r){ if(!r.ok) throw 0; return r.arrayBuffer(); }); }
function wake(){ try{ if(!ac) ac=new (window.AudioContext||window.webkitAudioContext)(); if(ac.state!=="running") ac.resume(); }catch(e){} return ac; }
function unsrc(){ if(src){ src.onended=null; try{ src.stop(); }catch(e){} src=null; } }
function wa(id,rate,my,end,bad){ if(!wake()){ bad(); return; } load(id).then(function(b){ return new Promise(function(y,n){ ac.decodeAudioData(b,y,n); }); }).then(function(b){ if(my!==tok) return; unsrc(); src=ac.createBufferSource(); src.buffer=b; src.playbackRate.value=rate; src.connect(ac.destination); src.onended=end; src.start(); setTimeout(function(){ if(my===tok&&ac.state!=="running") toast("اكبس زر الصوت مرة ثانية عشان يشتغل"); },700); }).catch(function(){ if(my===tok) bad(); }); }
if(window.FR_LOAD) ["pointerup","click","keydown"].forEach(function(n){ document.addEventListener(n,wake,true); });
function hush(){ tok++; unsrc(); if(el){ el.onended=el.onerror=null; try{ el.pause(); }catch(e){} } try{ if(window.speechSynthesis) speechSynthesis.cancel(); }catch(e){} var f=seqEnd; seqEnd=null; if(f) f(true); }
function voice(){ var v=[]; try{ v=speechSynthesis.getVoices(); }catch(e){} return v.filter(function(x){ return /^fr/i.test(x.lang); })[0]||null; }
function tts(t,rate,my,end){ var done=false,fin=function(){ if(!done&&my===tok){ done=true; end(); } }; if(!window.speechSynthesis){ toast("الصوت ما اشتغل على هاد الجهاز. جرّب افتح الموقع بكروم"); fin(); return; } try{ var u=new SpeechSynthesisUtterance(t),v=voice(); u.lang="fr-FR"; u.rate=.85*(rate||1); if(v) u.voice=v; u.onend=fin; u.onerror=fin; speechSynthesis.speak(u); setTimeout(fin,1500+t.length*130/(rate||1)); }catch(e){ fin(); } }
/* seq: بيقرأ قائمة جمل ورا بعض، وبيقول وين وصل */
function seq(list,o){ o=o||{}; hush(); var my=tok,i=0,parts=[];
  list.forEach(function(t,n){ var id=rec(t); if(id){ parts.push([n,id,t]); return; } var q=(String(t).match(/[^.!?…]+[.!?…]*/g)||[]).map(function(x){ return x.trim(); }).filter(function(x){ return /[A-Za-zÀ-ÿ]/.test(x); }),ids=q.map(rec); if(q.length>1&&ids.indexOf(null)<0) ids.forEach(function(d,z){ parts.push([n,d,q[z]]); }); else parts.push([n,null,t]); });
  seqEnd=o.end||null; if(!el) el=new Audio();
  function next(){ if(my!==tok) return; if(i>=parts.length){ var f=seqEnd; seqEnd=null; if(f) f(false); return; } var q=parts[i++]; if(o.at) o.at(q[0]); var go=function(){ if(my===tok) setTimeout(next,list.length>1?(o.gap||260):0); };
    if(!q[1]){ tts(q[2],o.rate,my,go); return; }
    var rt=o.rate||1,bad=function(){ el.onerror=el.onended=null; wa(q[1],rt,my,go,function(){ tts(q[2],o.rate,my,go); }); }; if(window.FR_LOAD&&rt===1){ bad(); return; }
    var start=function(u){ if(my!==tok) return; el.onended=go; el.onerror=bad; el.src=u; el.defaultPlaybackRate=el.playbackRate=o.rate||1; var pr=el.play(); if(pr&&pr.catch) pr.catch(function(e){ if(e&&e.name==="NotAllowedError"&&my===tok){ var f=seqEnd; seqEnd=null; tok++; if(f) f(true); } }); };
    if(window.FR_LOAD) load(q[1]).then(function(b){ start(URL.createObjectURL(new Blob([b],{type:"audio/mpeg"}))); }).catch(bad); else start("audio/"+q[1]+".mp3"); }
  next(); }
function say(t,rate){ if(t) seq([t],{rate:rate}); }
try{ if(window.speechSynthesis){ speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged=function(){}; } }catch(e){}

/* ---------- الكلمات القابلة للضغط ---------- */
function look(raw){ var k=String(raw).toLowerCase().replace(/’/g,"'").replace(/[.,!?;:«»"()…]/g,"").replace(/\s+/g," ").trim(); return DICT[k]||DICT[k.replace(/^(l'|d'|j'|n'|s'|t'|m'|qu'|c')/,"")]||null; }
var MULTI=["au revoir","à bientôt","bonne nuit","bonne journée","je m'appelle","tu t'appelles","ça va","très bien","pas mal","s'il vous plaît","de la","de l'","beaucoup de","peu de","assez de","trop de","date de naissance","lieu de naissance","situation familiale","ce sont","petit déjeuner","parce que","un peu","se lève","se couche","et toi","merci beaucoup","je ne comprends pas","c'est combien"].map(function(m){ return m.split(" "); });
function w(t){ return '<button type="button" class="w" data-w="'+esc(t)+'">'+esc(t)+"</button>"; }
function words(fr){ var a=fr.split(/\s+/),o=[],i=0; while(i<a.length){ var n=0; MULTI.forEach(function(m){ if(!n&&a.slice(i,i+m.length).join(" ").toLowerCase().replace(/[.,!?;:]/g,"")===m.join(" ")) n=m.length; }); if(n){ o.push(w(a.slice(i,i+n).join(" "))); i+=n; } else { o.push(/[A-Za-zÀ-ÿ]/.test(a[i])?w(a[i]):"<span>"+esc(a[i])+"</span>"); i++; } } return o.join(" ").replace(/ (<span>[?!:;»]+<\/span>)/g,"\u00a0$1"); }
function hear(t,c){ return '<button type="button" class="hear '+(c||"")+'" data-say="'+esc(t)+'" aria-label="اسمع: '+esc(t)+'">'+ic("say")+"</button>"; }
function line(fr,tr,c){ return '<div class="line '+(c||"")+'">'+hear(fr)+'<div><p class="fr s" lang="fr" dir="ltr">'+words(fr)+"</p>"+(tr?'<p class="tr">'+mix(tr)+"</p>":"")+"</div></div>"; }
function openWord(raw){ var d=look(raw),t=raw.replace(/[.,!?;:«»"]/g,"").trim(); say(t);
  var sr=get(SK,{w:{}}),k=t.toLowerCase(),inn=sr.w&&sr.w[k],can=d&&DICT[k];
  sheet('<div class="wd"><p class="wf fr" lang="fr" dir="ltr">'+esc(t)+"</p>"+(d?'<p class="wp">'+esc(d.p)+'</p><p class="wm">'+mix(d.a)+'</p><p class="small">'+esc(d.c)+"</p>":'<p class="wm">معناها واضح من ترجمة الجملة.</p>')+
   '<div class="row c"><button type="button" class="btn pri" data-say="'+esc(t)+'">'+ic("say")+'اسمعها</button><button type="button" class="btn" data-slow="'+esc(t)+'">'+ic("slow")+"أبطأ</button>"+(can?'<button type="button" class="btn" data-add="'+esc(k)+'"'+(inn?" disabled":"")+">"+(inn?ic("ok")+"بكلماتك":ic("plus")+"ضيفها لكلماتي")+"</button>":"")+"</div></div>","معنى كلمة "+t); }
var SK="frSrsV1";
var sheetBack=null;
function sheet(h,label){ var s=$("#sheet"); if(s.hidden) sheetBack=document.activeElement; s.innerHTML='<div class="sheetin" role="dialog" aria-modal="true" aria-label="'+esc(label||"")+'" tabindex="-1"><button type="button" class="iconbtn x" data-close aria-label="سكّر">'+ic("no")+"</button>"+h+"</div>"; s.hidden=false; $(".sheetin",s).focus({preventScroll:true}); }
function unsheet(){ var s=$("#sheet"); if(s.hidden) return; s.hidden=true; s.innerHTML=""; hush(); if(sheetBack&&sheetBack.isConnected) sheetBack.focus({preventScroll:true}); }
document.addEventListener("click",function(e){ var b;
  if(e.target.id==="sheet"||e.target.closest("[data-close]")){ unsheet(); return; }
  if((b=e.target.closest(".w"))){ openWord(b.dataset.w); return; }
  if((b=e.target.closest("[data-say]"))){ say(b.dataset.say); return; }
  if((b=e.target.closest("[data-slow]"))){ say(b.dataset.slow,.65); return; }
  if((b=e.target.closest("[data-add]"))){ var s=get(SK,{w:{}}); if(!s.w) s.w={}; s.w[b.dataset.add]=[0,0]; set(SK,s); b.disabled=true; b.innerHTML=ic("ok")+"بكلماتك"; toast("انضافت لكلماتك بالمخبز"); }
});
document.addEventListener("keydown",function(e){ if($("#sheet").hidden) return; if(e.key==="Escape") unsheet(); if(e.key==="Tab"){ var f=$$("button:not(:disabled),a",$("#sheet")),a=f[0],z=f[f.length-1],on=document.activeElement; if(e.shiftKey&&(on===a||!f.some(function(x){return x===on;}))){ e.preventDefault(); z.focus(); } else if(!e.shiftKey&&on===z){ e.preventDefault(); a.focus(); } } });

/* ---------- محرّك الأسئلة: سؤال سؤال، خيارات مخلوطة ----------
   mcq  {q, o:[], a, ex, say, show, cat, wq, ok}   order {k:"order", fr, tr}   type {k:"type", q, acc, ex}  */
function run(host,items,o){ o=o||{}; var at=0,good=0,res=[],n=items.length;
  if(o.resume){ while(at<n&&o.resume[at]!==undefined){ var g=o.resume[at]===items[at].a; res.push(g); if(g) good++; at++; } }
  function bar(){ return '<div class="qbar"><ol aria-hidden="true">'+items.map(function(_,i){ return '<li class="'+(i<res.length?(res[i]?"g":"b"):i===at?"n":"")+'"></li>'; }).join("")+'</ol><span class="small">'+Math.min(at+1,n)+" من "+n+"</span></div>"; }
  function fin(){ hush(); var bad=items.filter(function(_,i){ return !res[i]; }); host.innerHTML=bar()+'<div class="qend"><p class="big">'+good+" من "+n+"</p><p>"+(good===n?"ولا غلطة. برافو!":good/n>=.7?"شغل مرتّب، وباقي شوي.":"الغلط هون بعلّم. جرّب الغلط مرة ثانية.")+'</p><div class="row c">'+(bad.length&&!o.norepeat?'<button type="button" class="btn pri" data-r="bad">'+ic("redo")+"عيد الغلط بس</button>":"")+(o.again?'<button type="button" class="btn" data-r="all">'+(o.againT||"من الأول")+"</button>":"")+(o.nextT?'<button type="button" class="btn'+(bad.length&&!o.norepeat?"":" pri")+'" data-r="next">'+o.nextT+ic("next")+"</button>":"")+"</div></div>";
    host.onclick=function(e){ var b=e.target.closest("[data-r]"); if(!b) return; if(b.dataset.r==="bad") run(host,bad,{cat:o.cat,nextT:o.nextT,next:o.next,again:o.again,againT:o.againT,nopts:1}); else if(b.dataset.r==="all") o.again(); else o.next(); };
    if(good===n&&n>3) confetti(); if(o.end) o.end(good,n); }
  function after(ok,it,chosen,html){ res[at]=ok; if(ok){ good++; if(!o.nopts) pts(o.pts||5); } else miss(it.cat||o.cat||"تمارين",it.wq?it.wq+" ← "+chosen:chosen,it.ok||(it.o?plain(it.o[it.a]):it.fr||it.acc[0]),plain(it.ex||it.tr||"")); if(o.on) o.on(at,ok,it);
    var f=$(".fb",host); f.className="fb "+(ok?"g":"b"); f.innerHTML="<b>"+ic(ok?"ok":"no")+(ok?pick(["صح!","تمام!","Très bien !","Bravo !"]).replace(/[A-Z].*/,function(m){ return '<bdi class="fr">'+m+"</bdi>"; }):"مش هيك.")+"</b>"+(html||"")+(it.ex?"<p>"+mix(plain(it.ex))+"</p>":"")+(it.show?line(it.show):"")+'<button type="button" class="btn pri nx">'+(at+1<n?"اللي بعده":"شوف نتيجتك")+ic("next")+"</button>"; f.hidden=false; $(".qbar",host).outerHTML=bar(); $(".nx",f).focus({preventScroll:true}); var rr=f.getBoundingClientRect(),lim=innerHeight-(innerWidth<760?84:16); if(rr.bottom>lim) scrollBy({top:rr.bottom-lim,behavior:calm()?"instant":"smooth"}); }
  function draw(){ if(at>=n){ fin(); return; } hush(); var it=items[at],h=bar()+'<div class="q">';
    if(it.top) h+='<p class="qtop">'+it.top+"</p>";
    if(it.k==="order"){ h+="<h3>رتّب الكلمات: "+mix(it.tr)+'</h3><div class="build" dir="ltr" aria-live="polite"></div><div class="bank" dir="ltr"></div><div class="row"><button type="button" class="btn pri ck" disabled>افحص</button>'+hear(it.fr)+"<span class=\"small\">علقت؟ اسمعها.</span></div>"; }
    else if(it.k==="type"){ h+="<h3>"+it.q+'</h3><form class="tform"><input class="inp fr" lang="fr" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="جوابك"><button class="btn pri">افحص</button></form>'+keys(); }
    else { h+="<h3>"+it.q+"</h3>"+(it.say?'<button type="button" class="bigsay" data-say="'+esc(it.say)+'">'+ic("say")+"اسمع مرة ثانية</button>":"")+'<div class="opts">'+shuf(it.o.map(function(x,i){ return i; })).map(function(i,z){ var t=it.o[i],ar=hasAr(plain(t)); return '<button type="button" class="opt'+(ar?"":" fr")+'" data-i="'+i+'"'+(ar?"":' dir="ltr" lang="fr"')+"><kbd>"+(z+1)+"</kbd><span>"+(ar?mix(t):esc(t))+"</span></button>"; }).join("")+"</div>"; }
    host.innerHTML=h+'<div class="fb" aria-live="polite" hidden></div></div>'; if(it.say&&(at>0||o.auto)) say(it.say);
    if(it.k==="order") order(it); if(it.k==="type"){ if(at>0) $("input",host).focus({preventScroll:true}); $("form",host).onsubmit=function(e){ e.preventDefault(); if(res[at]!==undefined) return; var v=$("input",host).value; if(!v.trim()) return; var ok=it.acc.some(function(x){ return norm(x)===norm(v); }); $("input",host).readOnly=true; $("input",host).classList.add(ok?"g":"b"); var exact=it.acc.some(function(x){ return key(x)===key(v); }); after(ok,it,v.trim(),ok&&exact?"":'<p>'+(ok?"انتبه للكتابة: ":"الصح: ")+'<bdi class="fr">'+esc(it.acc[0])+"</bdi></p>"); }; } }
  function order(it){ var t=it.fr.replace(/\s+([?!:;])/g,"$1").split(/\s+/),bank=shuf(t.map(function(x,i){ return i; })),out=[]; if(t.length>2) while(bank.every(function(x,i){return x===i;})) bank=shuf(bank);
    function rd(){ $(".build",host).innerHTML=out.length?out.map(function(i){ return '<button type="button" class="wd2 fr" data-o="'+i+'">'+esc(t[i])+"</button>"; }).join(""):'<span class="small" dir="rtl">اضغط الكلمات بالترتيب</span>'; $(".bank",host).innerHTML=bank.map(function(i){ return '<button type="button" class="wd2 fr" data-b="'+i+'"'+(out.indexOf(i)>=0?' disabled aria-hidden="true"':"")+">"+esc(t[i])+"</button>"; }).join(""); $(".ck",host).disabled=out.length!==t.length; }
    rd(); host._ord=function(e){ if(res[at]!==undefined) return; var b=e.target.closest("[data-b],[data-o]"); if(b){ if(b.dataset.b!==undefined) out.push(+b.dataset.b); else out.splice(out.indexOf(+b.dataset.o),1); rd(); return; } if(e.target.closest(".ck")){ var v=out.map(function(i){ return t[i]; }).join(" "),ok=v===t.join(" "); $$(".build .wd2",host).forEach(function(x,i){ x.classList.add(x.textContent===t[i]?"g":"b"); x.disabled=true; }); $(".ck",host).disabled=true; after(ok,it,v,ok?"":line(it.fr)); if(ok) say(it.fr); } }; }
  host.onclick=function(e){ if(e.target.closest(".nx")){ at++; draw(); var y=host.getBoundingClientRect().top; if(y<70) scrollBy({top:y-90,behavior:"instant"}); return; }
    var k=e.target.closest("[data-k]"); if(k){ ins($("input,textarea",host),k.dataset.k); return; }
    if(items[at]&&items[at].k==="order"){ host._ord(e); return; }
    var b=e.target.closest(".opt"); if(!b||b.disabled||res[at]!==undefined) return; var it=items[at],i=+b.dataset.i,ok=i===it.a; $$(".opt",host).forEach(function(x){ x.disabled=true; if(+x.dataset.i===it.a) x.classList.add("g"); }); if(!ok) b.classList.add("b"); if(o.pickd) o.pickd(at,i); after(ok,it,plain(it.o[i])); };
  host._keys=function(e){ if(!/^[1-4]$/.test(e.key)||/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return; var b=$$(".opt",host)[+e.key-1]; if(b&&!b.disabled) b.click(); };
  KEY=host; draw(); }
var KEY=null; document.addEventListener("keydown",function(e){ if(KEY&&KEY.isConnected&&KEY._keys&&$("#sheet").hidden) KEY._keys(e); });
function plain(h){ return String(h==null?"":h).replace(/<[^>]*>/g,""); }
function keys(){ return '<div class="keys" dir="ltr" aria-label="حروف فرنسية">'+"é è ê à ù ç î ô œ ’".split(" ").map(function(k){ return '<button type="button" class="fr" data-k="'+(k==="’"?"'":k)+'">'+k+"</button>"; }).join("")+"</div>"; }
function ins(i,t){ if(!i||i.readOnly) return; var s=i.selectionStart,e=i.selectionEnd; i.value=i.value.slice(0,s)+t+i.value.slice(e); i.focus(); i.setSelectionRange(s+t.length,s+t.length); i.dispatchEvent(new Event("input",{bubbles:true})); }

/* لعبة توصيل الأزواج */
function pairs(host,list,o){ o=o||{}; var set5=shuf(list).filter(function(){return true;}),used={},ch=[]; set5.forEach(function(x){ if(ch.length<(o.n||5)&&!used[x[1]]&&!used[x[0]]){ used[x[1]]=used[x[0]]=1; ch.push(x); } });
  var L=shuf(ch),R=shuf(ch),a=null,b=null,left=ch.length,bad=0;
  host.innerHTML='<div class="pairs"><div dir="ltr">'+L.map(function(x){ return '<button type="button" class="pr fr" data-l="'+ch.indexOf(x)+'">'+esc(x[0])+"</button>"; }).join("")+"</div><div>"+R.map(function(x){ return '<button type="button" class="pr" data-rr="'+ch.indexOf(x)+'">'+mix(x[1])+"</button>"; }).join("")+'</div></div><p class="pmsg" aria-live="polite">اضغط كلمة ومعناها.</p>';
  host.onclick=function(e){ var t=e.target.closest(".pr"); if(!t||t.disabled) return; if(t.dataset.l!==undefined){ if(a) a.classList.remove("on"); a=t; say(ch[+t.dataset.l][0]); } else { if(b) b.classList.remove("on"); b=t; } t.classList.add("on");
    if(a&&b){ var x=+a.dataset.l,y=+b.dataset.rr,A=a,B=b; a=b=null; if(x===y){ [A,B].forEach(function(q){ q.classList.remove("on"); q.classList.add("g"); q.disabled=true; }); left--; if(!o.free) pts(2); if(!left){ $(".pmsg",host).textContent=bad?"خلّصت، ومعك "+plural(bad,"غلطة","غلطتين","غلطات")+".":"كلها صح من أول مرة!"; if(o.end) o.end(bad); } }
      else { bad++; miss(o.cat||"مطابقة الكلمات",ch[x][0]+" ← "+plain(ch[y][1]),plain(ch[x][1]),""); [A,B].forEach(function(q){ q.classList.remove("on"); q.classList.add("b"); setTimeout(function(){ q.classList.remove("b"); },500); }); $(".pmsg",host).textContent="مش زوج، جرّب غيرها."; if(o.bad) o.bad(); } } }; }

/* مشغّل فقرة: بيضوي الجملة اللي بتنقرأ */
function player(list,o){ o=o||{}; return '<div class="player" data-pl><button type="button" class="pbtn" data-pp aria-label="شغّل">'+ic("play")+'</button><div class="ptrack" aria-hidden="true">'+list.map(function(){ return "<i></i>"; }).join("")+'</div><div class="seg"><button type="button" data-rt="0.7" aria-pressed="false">بطيء</button><button type="button" data-rt="1" aria-pressed="true">عادي</button></div></div>'; }
function wire(host,list,lines){ var pl=$("[data-pl]",host),pb=$("[data-pp]",pl),rate=1,on=false,ti=$$(".ptrack i",pl);
  function mark(n){ ti.forEach(function(x,i){ x.className=i<n?"d":i===n?"n":""; }); if(lines) $$(lines,host).forEach(function(x,i){ x.classList.toggle("now",i===n); }); }
  function go(from){ on=true; pb.innerHTML=ic("stop"); pb.setAttribute("aria-label","وقّف"); seq(list.slice(from),{rate:rate,gap:420,at:function(n){ mark(n+from); },end:function(cut){ on=false; pb.innerHTML=ic("play"); pb.setAttribute("aria-label","شغّل"); mark(cut?-1:list.length); if(!cut) setTimeout(function(){ if(!on) mark(-1); },900); }}); }
  pl.onclick=function(e){ var r=e.target.closest("[data-rt]"); if(r){ rate=+r.dataset.rt; $$("[data-rt]",pl).forEach(function(x){ x.setAttribute("aria-pressed",x===r); }); go(0); return; } if(e.target.closest("[data-pp]")){ if(on) hush(); else go(0); } }; return {go:go}; }

/* تسجيل الصوت والمقارنة */
var SR=window.SpeechRecognition||window.webkitSpeechRecognition,mr=null;
function stopMic(){ if(mr&&mr.state!=="inactive"){ try{ mr.stop(); }catch(e){} } mr=null; if(srx){ try{ srx.abort(); }catch(e){} srx=null; } }
var srx=null;
function align(t,u){ var m=t.length,n=u.length,d=[],i,j; for(i=0;i<=m;i++) d[i]=[i]; for(j=0;j<=n;j++) d[0][j]=j; function s(a,b){ return a===b?0:1; }
  for(i=1;i<=m;i++) for(j=1;j<=n;j++) d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+s(t[i-1],u[j-1])); var o=[]; i=m; j=n; while(i||j){ if(i&&j&&d[i][j]===d[i-1][j-1]+s(t[i-1],u[j-1])){ o.unshift([t[i-1]===u[j-1]?"g":"b",i-1,j-1]); i--; j--; } else if(i&&d[i][j]===d[i-1][j]+1){ o.unshift(["m",i-1,-1]); i--; } else { o.unshift(["x",-1,j-1]); j--; } } return o; }
function shadow(host,list,o){ o=o||{}; var at=0,url=null,mine=null,done={};
  function draw(){ stopMic(); hush(); if(url){ URL.revokeObjectURL(url); url=null; } var s=list[at];
    host.innerHTML='<div class="shadow"><p class="small">جملة '+(at+1)+" من "+list.length+'</p><p class="fr shs" lang="fr" dir="ltr">'+words(s[0])+'</p><p class="tr">'+mix(s[1])+'</p><div class="row c"><button type="button" class="btn" data-x="say">'+ic("say")+'الأصلي</button><button type="button" class="recb" data-x="rec" aria-label="سجّل صوتك">'+ic("mic")+'</button><button type="button" class="btn" data-x="me" disabled>'+ic("play")+"صوتك</button></div>"+(SR?'<div class="row c"><button type="button" class="btn" data-x="sr">'+ic("ear")+'شو سمع المتصفح مني؟</button></div>':"")+'<p class="shm" aria-live="polite">اسمع الأصلي، وبعدها اضغط الميكروفون وقلّده.</p><div class="row between">'+(at?'<button type="button" class="btn" data-x="prev">'+ic("back")+"السابقة</button>":"<span></span>")+'<button type="button" class="btn pri" data-x="next">'+(at+1<list.length?"الجملة الجاي":(o.endT||"خلّصت"))+ic("next")+"</button></div></div>"; }
  function msg(h){ var m=$(".shm",host); if(m) m.innerHTML=h; }
  host.onclick=function(e){ var b=e.target.closest("[data-x]"); if(!b) return; var x=b.dataset.x,s=list[at];
    if(x==="say") say(s[0]);
    if(x==="prev"){ at--; draw(); } if(x==="next"){ if(at+1<list.length){ at++; draw(); } else { stopMic(); hush(); if(o.end) o.end(Object.keys(done).length); } }
    if(x==="me"&&url){ hush(); if(!mine) mine=new Audio(); mine.src=url; mine.play(); mine.onended=function(){ setTimeout(function(){ if(host.isConnected) say(s[0]); },300); }; msg("صوتك وبعده الأصلي. لاحظ الفرق."); }
    if(x==="rec"){ hush(); if(mr){ stopMic(); return; } if(!navigator.mediaDevices||!window.MediaRecorder){ msg("التسجيل مش مدعوم بهاظ المتصفح. قلّد الجملة بصوت عالي وكمّل."); return; }
      navigator.mediaDevices.getUserMedia({audio:true}).then(function(st){ var ch=[],my=new MediaRecorder(st); if(!b.isConnected){ st.getTracks().forEach(function(t){t.stop();}); return; } mr=my; my.ondataavailable=function(q){ ch.push(q.data); }; my.onstop=function(){ st.getTracks().forEach(function(t){ t.stop(); }); if(mr===my) mr=null; if(!b.isConnected) return; b.classList.remove("on"); if(url) URL.revokeObjectURL(url); url=URL.createObjectURL(new Blob(ch,{type:my.mimeType})); $("[data-x=me]",host).disabled=false; done[at]=1; if(o.rec) o.rec(at); msg("تسجّل. اضغط «صوتك» وقارنه بالأصلي."); }; my.start(); b.classList.add("on"); msg("بسجّل… احكي، واضغط مرة ثانية لما تخلّص."); setTimeout(function(){ if(my.state!=="inactive") my.stop(); },12000); }).catch(function(){ msg("ما قدرت أوصل للميكروفون. اسمح للموقع من إعدادات المتصفح."); }); }
    if(x==="sr"){ hush(); if(srx) return; try{ srx=new SR(); }catch(q){ return; } srx.lang="fr-FR"; srx.maxAlternatives=3; b.classList.add("on"); msg("احكي هسا… (المتصفح بيستعمل خدمته للتعرّف على الصوت)"); var got=false; srx.onresult=function(r){ got=true; var t=norm(s[0]).split(" "),best=null; Array.prototype.forEach.call(r.results[0],function(z){ var a=align(t,norm(z.transcript).split(" ")),g=a.filter(function(q){return q[0]==="g";}).length; if(!best||g>best.g) best={a:a,g:g}; }); var raw=s[0].replace(/\s+([?!:;])/g,"$1").split(/\s+/); msg("وصل "+best.g+" من "+t.length+' كلمات:<span class="srw fr" dir="ltr">'+t.map(function(q,i){ var k=best.a.filter(function(z){return z[1]===i;})[0]; return '<i class="'+(k&&k[0]==="g"?"g":"b")+'">'+esc(raw.length===t.length?raw[i]:q)+"</i>"; }).join(" ")+"</span>"); done[at]=1; if(o.rec) o.rec(at); }; srx.onerror=srx.onend=function(){ srx=null; b.classList.remove("on"); if(!got) msg("ما سمعت إشي واضح. قرّب من الميكروفون وجرّب."); }; try{ srx.start(); }catch(q){ srx=null; } } };
  draw(); }

/* ---------- الصفحات ---------- */
var PAGES={},cur=null,ALIAS={"":"home",home:"home",stories:"kiosk",reading:"kiosk",dictation:"cinema",conjugator:"atelier",verbs:"atelier",exam:"metro",quiz:"metro"};
function page(id,fn){ PAGES[id]=fn; }
function head(id,t,sub,extra){ var s=STREET.by[id]; return '<section class="shead s-'+id+'"><div class="wrap"><a class="backl" href="#home">'+ic("back")+'الشارع</a><p class="ssign" lang="fr" dir="ltr">'+s.sign+"</p><h1>"+(t||s.ar)+"</h1>"+(sub?"<p>"+sub+"</p>":"")+(extra||"")+'</div><div class="keep" aria-hidden="true">'+STREET.man()+'</div><div class="awn" aria-hidden="true"></div></section>'; }
function show(h){ unsheet(); hush(); stopMic(); KEY=null; document.dispatchEvent(new Event("leave")); var parts=h.split("/"),id=parts[0]; if(id.indexOf("lesson-")===0){ parts=["lesson",id.slice(7)].concat(parts.slice(1)); id="lesson"; } var via=id; if(ALIAS[id]!==undefined) id=ALIAS[id]; if(!PAGES[id]||(id==="lesson"&&!lesson(parts[1]))){ id="home"; }
  cur=id; app.className="p-"+id; app.innerHTML=""; PAGES[id](app,parts.slice(1),via); if(id!=="home"){ P.last=id==="lesson"||id==="zero"?"lessons":id; save(); }
  var n={home:"home",lesson:"lessons",zero:"lessons",lessons:"lessons",flash:"flash",notebook:"notebook",metro:"metro"}[id]; $$(".mainnav a").forEach(function(a){ if(a.dataset.n===n) a.setAttribute("aria-current","page"); else a.removeAttribute("aria-current"); });
  var t=$("h1",app); document.title=(id==="home"?"شارع الكرواسون — تعلّم الفرنسي":(t?t.textContent:"")+" · شارع الكرواسون"); scrollTo({top:0,behavior:"instant"}); }
function go(h){ if(location.hash.slice(1)===h) show(h); else location.hash=h; }

/* ---------- الرئيسية ---------- */
var DAY=[{k:"lesson",ic:"book",t:function(){ var l=nextLesson(); return l?"خطوة من درس «"+l.ar+"»":"راجع أي درس بتحبه"; },h:function(){ var l=nextLesson(); return l?"lesson-"+l.id:"lessons"; }},{k:"cards",ic:"plus",t:function(){ return "صينية كلمات من المخبز"; },h:function(){ return "flash"; }},{k:"ear",ic:"ear",t:function(){ return "جملة إملاء بالسينما"; },h:function(){ return "cinema"; }},{k:"game",ic:"play",t:function(){ return "لعبة وحدة بالملاهي"; },h:function(){ return "games"; }}];
/* المبتدئ بيشوف بس درس يومه ومراجعة كلماته */
var DAY0=[{k:"lesson",ic:"book",t:function(){ var z=FA.nextZero(); return "اليوم "+z.n+": "+z.t; },h:function(){ return "zero/"+FA.nextZero().n; }},{k:"cards",ic:"plus",t:function(){ return "راجع كلماتك بالمخبز"; },h:function(){ return "flash"; }}];
function dayL(){ return !FA.newbie()?DAY:Object.keys(P.z).length?DAY0:DAY0.slice(0,1); }
page("home",function(m){ touch(); var z=FA.newbie()?FA.nextZero():null,l=nextLesson(),fresh=!Object.keys(P.done).length&&!P.points,nd=LS.filter(function(x){return P.done[x.id];}).length;
  m.innerHTML='<section class="street"><div class="sthead"><div class="wrap"><h1>'+(z&&z.n===1?"أول يوم إلك بالفرنسي؟":"امشِ بالشارع، واحكي فرنسي")+'</h1><p>'+(z&&z.n===1?"ما لازم تعرف ولا كلمة. اكبس الزر، وبنمشي معك خطوة خطوة.":"كل محل بيعلّمك إشي. اضغط عليه وأبو طاقية بيوصّلك.")+'</p><div class="row"><a class="btn pri'+(z?" zgo":"")+'" href="#'+(z?"zero/"+z.n:l?"lesson-"+l.id:"lessons")+'">'+(z?(z.n===1?"ابدأ من هون":"كمّل: اليوم "+z.n):fresh?"ابدأ أول درس":l?"كمّل: "+esc(l.ar):"ارجع للدروس")+ic("next")+'</a>'+(!z&&FA.nextZero()&&!Object.keys(P.z).length?'<a class="btn" href="#zero/1">من الصفر</a>':"")+'<button type="button" class="btn sk"'+(z?" hidden":"")+' id="hunt" aria-pressed="false">'+ic("search")+'<span>كلمات مخبّاية <b id="hn"></b></span></button></div></div></div><div class="stage" id="stage"></div></section>'+
   '<div class="wrap home"><section class="walk"><h2>مشوار اليوم</h2><ol>'+dayL().map(function(d){ var ok=P.day.a[d.k]; return '<li class="'+(ok?"ok":"")+'"><a href="#'+d.h()+'"><i>'+ic(ok?"ok":d.ic)+"</i><span>"+esc(d.t())+(ok?'<span class="vh"> (خلص)</span>':"")+"</span>"+ic("next")+"</a></li>"; }).join("")+'</ol></section><section class="passc"><h2>جوازك</h2><p><b>'+nd+"</b> من 18 درس مختوم</p><div class=\"stamps\">"+LS.map(function(x){ return '<a href="#lesson-'+x.id+'" class="'+(P.done[x.id]?"on":"")+'" aria-label="درس '+x.n+": "+esc(x.ar)+(P.done[x.id]?"، مختوم":"")+'">'+x.n+"</a>"; }).join("")+'</div></section></div><section class="wrap dir"><h2>دليل الشارع</h2><div class="dirg">'+[["learn","تعلّم"],["train","تدرّب"],["review","راجع"],["exam","امتحن حالك"]].map(function(g){ return "<div><h3>"+g[1]+"</h3>"+STREET.SHOPS.filter(function(s){ return s.g===g[0]; }).map(function(s){ return '<a class="plate" href="#'+s.id+'"><span class="fr" lang="fr">'+s.sign+"</span><b>"+s.ar+"</b><small>"+s.d+"</small></a>"; }).join("")+"</div>"; }).join("")+"</div></section>";
  function cnt(){ $("#hn").textContent=STREET.SPOTS.filter(function(s){ return P.found[s[0]]; }).length+"/"+STREET.SPOTS.length; } cnt();
  STREET.mount($("#stage"),{at:P.last||"lessons",found:P.found,open:function(id){ go(id); },onSpot:function(i,b){ var s=STREET.SPOTS[i],nw=!P.found[s[0]]; say(s[0]); b.classList.add("got"); $$(".bub").forEach(function(x){ x.remove(); }); var d=document.createElement("span"); d.className="bub"; d.innerHTML='<b class="fr" dir="ltr">'+s[0]+"</b>"+s[1]; b.appendChild(d); setTimeout(function(){ d.remove(); },3200); if(nw){ P.found[s[0]]=1; pts(3); cnt(); if(Object.keys(P.found).length>=STREET.SPOTS.length){ confetti(); toast("لقيت كل كلمات الشارع!"); pts(30); } } }});
  $("#hunt").onclick=function(){ var on=$("#stage").classList.toggle("hunt"); this.setAttribute("aria-pressed",on); if(on) toast("دوّر على النقط الصفرا بالشارع واضغطها"); }; });

function theme(t){ document.documentElement.setAttribute("data-theme",t); var b=$("#themeBtn"); b.innerHTML=ic(t==="dark"?"sun":"moon"); b.setAttribute("aria-label",t==="dark"?"خلّيها نهار":"خلّيها ليل"); }
function start(){ touch(); chips(); theme(document.documentElement.getAttribute("data-theme")||"light");
  $("#themeBtn").onclick=function(){ var t=document.documentElement.getAttribute("data-theme")==="dark"?"light":"dark"; try{ localStorage.setItem("frA1Theme",t); }catch(e){} theme(t); };
  $("#skip").onclick=function(e){ e.preventDefault(); app.focus(); };
  addEventListener("hashchange",function(){ show(location.hash.slice(1)); });
  document.addEventListener("click",function(e){ var a=e.target.closest('a[href^="#"]'); if(a&&a.id!=="skip"&&a.getAttribute("href")===location.hash) { e.preventDefault(); show(location.hash.slice(1)); } });
  /* الموقع بيفتح دايماً على الشارع، مش على آخر درس */
  try{ history.replaceState(null,"","#home"); }catch(e){} show("home"); }
window.FA={$:$,$$:$$,esc:esc,shuf:shuf,pick:pick,get:get,set:set,day:day,norm:norm,key:key,hasAr:hasAr,mix:mix,plural:plural,ic:ic,toast:toast,confetti:confetti,P:P,save:save,pts:pts,did:did,LS:LS,lesson:lesson,nextLesson:nextLesson,skillN:skillN,nb:nb,NB:NB,SK:SK,miss:miss,rec:rec,seq:seq,say:say,hush:hush,look:look,w:w,words:words,hear:hear,line:line,run:run,pairs:pairs,player:player,wire:wire,shadow:shadow,align:align,keys:keys,ins:ins,plain:plain,page:page,head:head,go:go,sheet:sheet,unsheet:unsheet,calm:calm,SR:SR,start:start};
})();
