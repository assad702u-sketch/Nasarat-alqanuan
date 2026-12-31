/* المدرسة: شبابيك الدروس، والدرس خطوة خطوة */
(function(){
"use strict";
var F=FA,$=F.$,$$=F.$$,esc=F.esc,ic=F.ic,mix=F.mix,P=F.P;
var NAMES={listen:"اسمع",read:"اقرأ",write:"اكتب",speak:"احكي"},ICO={listen:"ear",read:"book",write:"pen",speak:"mic"};

F.page("lessons",function(m){
  var nx=F.nextLesson();
  m.innerHTML=F.head("lessons","المدرسة",F.newbie()?"أول مرة؟ ابدأ من اليوم 1. دروس A1 تحت، وبتيجي بعدها.":"كل شباك درس، وكلها مفتوحة. خلّص الدرس وبينفتح الشباك وبيطلع عليه ورد.")+'<div class="wrap">'+(F.nextZero()&&F.newbie()?F.zeroList():"")+'<h2 class="zh2">دروس A1</h2><div class="facade">'+F.LS.map(function(l){ var d=!!P.done[l.id],n=F.skillN(l.id),half=!d&&(n||P.step[l.id]),me=nx&&nx.id===l.id&&!F.newbie();
    return '<a class="wn'+(d?" open":half?" half":"")+(me?" me":"")+'" href="#lesson-'+l.id+'"><span class="wnf" aria-hidden="true"><i class="gl"></i><i class="sh a"></i><i class="sh b"></i><i class="box"></i><em>'+l.n+'</em></span><b>'+mix(l.ar)+'</b><small class="fr" lang="fr">'+esc(l.fr)+'</small><span class="small">'+(d?"خلص":me?"دورك هون":half?"ناقصه شوي":"")+"</span></a>"; }).join("")+"</div>"+(F.newbie()?"":F.zeroList())+"</div>"; });

/* ---------- خطوات الدرس ---------- */
function cut(t){ return t.replace(/\s*[(（].*$/,"").replace(/\s+—\s.*$/,"").trim(); }
function wc(s){ return s.split(/\s+/).filter(function(x){ return /[A-Za-zÀ-ÿ]/.test(x); }).length; }
function sents(l){ var s=[]; l.b.forEach(function(b){ if(b.k==="x") s.push([b.fr,cut(b.tr)]); }); if(l.help) l.help.s.forEach(function(x){ s.push([x.fr,cut(x.tr)]); }); var u={}; return s.filter(function(x){ if(u[x[0]]||!x[1]) return false; u[x[0]]=1; return true; }); }
function rows(l){ var a=[]; l.b.forEach(function(b){ if(b.k==="t") b.r.forEach(function(r){ if(r[0].length<34&&r[1].length<44) a.push([r[0],cut(r[1])||r[1]]); }); }); return a; }
function challenge(l){ var s=sents(l),mid=s.filter(function(x){ return wc(x[0])>=3&&wc(x[0])<=9&&!/\d/.test(x[0])&&(x[0].match(/[.?!]/g)||[]).length<2; }),q=[],i;
  var short=s.filter(function(x){ return x[0].length<70; }),used={};
  function opts(right,all){ var o=F.shuf(all.filter(function(x){ return x!==right; })).filter(function(x,i,a){ return a.indexOf(x)===i; }).slice(0,2); return [right].concat(o); }
  F.shuf(mid).slice(0,3).forEach(function(x){ used[x[0]]=1; q.push({k:"order",fr:x[0],tr:x[1]}); });
  F.shuf(short).filter(function(x){ return !used[x[0]]&&F.rec(x[0]); }).slice(0,3).forEach(function(x){ used[x[0]]=1; var a=opts(x[0],short.map(function(y){return y[0];})); if(a.length>2) q.push({q:"شو سمعت؟",say:x[0],o:a,a:0,ex:x[1]}); });
  F.shuf(short).filter(function(x){ return !used[x[0]]; }).slice(0,2).forEach(function(x){ var a=opts(x[1],short.map(function(y){return y[1];})); if(a.length>2) q.push({q:'شو معنى <bdi class="fr">'+esc(x[0])+"</bdi>",o:a,a:0,ok:x[1]}); });
  F.shuf(rows(l)).slice(0,Math.max(2,8-q.length)).forEach(function(r){ var a=opts(r[0],rows(l).filter(function(y){ return y[1]!==r[1]; }).map(function(y){return y[0];})); if(a.length>2) q.push({q:"كيف بتقول: "+mix(r[1]),o:a,a:0,ex:r[0]+" = "+r[1]}); });
  return F.shuf(q); }
function ex2q(l){ return l.ex.i.map(function(x){ return {q:F.hasAr(x[0])?mix(x[0]):'<bdi class="fr">'+esc(x[0])+"</bdi>",o:[x[1],x[2],x[3]].filter(function(v,i,a){ return a.indexOf(v)===i&&(i===0||v!==x[1]); }),a:0,ex:x[4],show:x[5],ok:x[5]||x[1],wq:x[0]}; }); }
function block(b){
  if(b.k==="h") return "<h3>"+mix(b.t)+"</h3>";
  if(b.k==="p") return '<p class="note2">'+mixp(b.h)+"</p>";
  if(b.k==="x") return F.line(b.fr,b.tr);
  if(b.k==="c") return '<div class="cmp">'+b.r.map(function(c){ return "<div><small>"+esc(c[0])+"</small>"+F.w(c[2])+"</div>"; }).join("")+"</div>";
  if(b.k==="t") return '<section class="tbl"><header><h3>'+mix(b.t)+'</h3><div class="row"><button type="button" class="btn sm" data-hide aria-pressed="false">'+ic("eye")+'خبّي العربي</button>'+(b.r.length>3?'<button type="button" class="btn sm" data-pairs>اختبرني</button>':"")+'</div></header><div class="tb">'+b.r.map(function(r){ return '<div class="tr2">'+F.hear(r[0])+'<p class="fr s" lang="fr" dir="ltr">'+F.words(r[0])+'</p><button type="button" class="ar2" tabindex="-1">'+mix(r[1])+"</button></div>"; }).join("")+"</div></section>"; return ""; }
function mixp(h){ return mix(h.replace(/<[^>]+>/g,"")); }

F.page("lesson",function(m,a){ var id=a[0],l=F.lesson(id),i=F.LS.indexOf(l),S=[],B=l.b;
  var tb=B.filter(function(b,k){ return b.k==="t"; }),rest=B.filter(function(b){ return b.k!=="t"; });
  var hasX=rest.map(function(b){return b.k;}).lastIndexOf("x"),exs=rest.slice(0,hasX+1),tail=rest.slice(hasX+1);
  S.push(["idea","الفكرة"]); if(tb.length) S.push(["table","الجداول"]); if(exs.length) S.push(["ex","الأمثلة"]); S.push(["para","فقرة"]); if(l.ex) S.push(["drill","تمارين"]); S.push(["chal","تحدّي"]); S.push(["skills","ثبّتها"]);
  var ids=S.map(function(s){return s[0];}),at=Math.max(0,ids.indexOf(a[1]));
  if(!a[1]&&P.step[id]&&!P.done[id]) at=Math.min(P.step[id],S.length-1);
  m.innerHTML='<section class="lhead s-lessons"><div class="wrap"><a class="backl" href="#lessons">'+ic("back")+'المدرسة</a><h1><span class="ln">'+l.n+"</span><span>"+mix(l.ar)+'</span></h1><p class="fr" lang="fr">'+esc(l.fr)+'</p></div></section><nav class="steps" aria-label="خطوات الدرس"><ol class="wrap">'+S.map(function(s,k){ return '<li><button type="button" data-st="'+k+'">'+s[1]+"</button></li>"; }).join("")+'</ol></nav><div class="wrap lbody" id="lb"></div><div class="wrap"><div class="lnav" id="ln"></div></div>';
  var lb=$("#lb");
  function open(k,first){ at=k; var s=S[k][0]; F.hush(); if(!P.done[id]&&k>(P.step[id]||0)){ P.step[id]=k; F.save(); } if(k>0) F.did("lesson");
    $$(".steps button").forEach(function(b,z){ if(z===k) b.setAttribute("aria-current","step"); else b.removeAttribute("aria-current"); b.classList.toggle("d",z<k); }); var cb=$$(".steps button")[k],ol=$(".steps ol"); if(!first||k) { var r1=cb.getBoundingClientRect(),r2=ol.getBoundingClientRect(); ol.scrollLeft+=r1.left-r2.left-(r2.width-r1.width)/2; }
    lb.onclick=null; lb.innerHTML=""; STEP[s](lb);
    $("#ln").innerHTML=(k?'<button type="button" class="btn" data-mv="-1">'+ic("back")+S[k-1][1]+"</button>":"<span></span>")+(k<S.length-1?'<button type="button" class="btn pri" data-mv="1">'+S[k+1][1]+ic("next")+"</button>":finBtn());
    if(!first){ var y=$(".steps").offsetTop-64; if(scrollY>y) scrollTo({top:y,behavior:"instant"}); } }
  function finBtn(){ var d=P.done[id],n=F.LS[i+1]; return '<span class="row">'+(d?'<span class="donet">'+ic("ok")+"الدرس مختوم</span>":'<button type="button" class="btn" data-fin>'+ic("ok")+"اختم الدرس</button>")+(n?'<a class="btn'+(d?" pri":"")+'" href="#lesson-'+n.id+'">'+mix(n.ar)+ic("next")+"</a>":'<a class="btn" href="#lessons">كل الدروس'+ic("next")+"</a>")+"</span>"; }
  function finish(){ if(P.done[id]) return; P.done[id]=Date.now(); F.pts(50); F.confetti(); F.toast("انختم الدرس بجوازك، +50 نقطة"); $("#ln").innerHTML='<button type="button" class="btn" data-mv="-1">'+ic("back")+S[at-1][1]+"</button>"+finBtn(); }
  $(".steps",m).onclick=function(e){ var b=e.target.closest("[data-st]"); if(b) open(+b.dataset.st); };
  $("#ln").onclick=function(e){ var b=e.target.closest("[data-mv]"); if(b) open(at+ +b.dataset.mv); if(e.target.closest("[data-fin]")) finish(); };
  var STEP={
   idea:function(h){ var x=sents(l),d=x.filter(function(s){ return F.rec(s[0])&&wc(s[0])<9; })[0]||x[0];
     h.innerHTML='<p class="lead">'+mix(l.goal)+'</p><div class="hero1"><button type="button" class="bigplay" data-say="'+esc(d[0])+'" aria-label="اسمع">'+ic("say")+'</button><div><p class="fr shs" lang="fr" dir="ltr">'+F.words(d[0])+'</p><p class="tr">'+mix(d[1])+'</p><p class="small">اضغط أي كلمة لحالها.</p></div></div><section class="rule"><h3>القاعدة</h3><p>'+mix(l.rule)+"</p></section>"+F.terms(l)+tail.map(block).join(""); },
   table:function(h){ h.innerHTML=tb.map(block).join(""); tabs(h,tb); },
   ex:function(h){ h.innerHTML='<p class="small">اضغط أي كلمة: معناها ولفظها وصوتها.</p><div class="lines">'+exs.map(block).join("")+"</div>"; },
   para:function(h){ var s=l.help.s; h.innerHTML='<p class="lead">'+mix(l.help.note)+"</p>"+F.player(s)+'<div class="lines kara">'+s.map(function(x){ return F.line(x.fr,x.tr); }).join("")+"</div>"; F.wire(h,s.map(function(x){return x.fr;}),".kara .line"); },
   drill:function(h){ var box=document.createElement("div"); h.appendChild(box); var q=ex2q(l),p=0,n=10; function part(){ F.run(box,q.slice(p*n,(p+1)*n),{cat:l.ex.s,again:part,nextT:(p+1)*n<q.length?"المجموعة الجاي":"للتحدّي",next:function(){ if((p+1)*n<q.length){ p++; part(); } else open(at+1); }}); } if(q.length>n){ var g=document.createElement("div"); g.className="chips"; h.insertBefore(g,box); var N=Math.ceil(q.length/n); g.innerHTML=Array.apply(null,Array(N)).map(function(_,z){ return '<button type="button" class="ch" data-p="'+z+'">مجموعة '+(z+1)+"</button>"; }).join(""); g.onclick=function(e){ var b=e.target.closest("[data-p]"); if(b){ p=+b.dataset.p; part(); } }; var old=part; part=function(){ $$(".ch",g).forEach(function(x,z){ x.setAttribute("aria-pressed",z===p); }); old(); }; } part(); },
   chal:function(h){ h.innerHTML='<p class="small">أسئلة جديدة كل مرة، من جمل الدرس نفسه.</p><div></div>'; var box=h.lastChild; (function go(){ F.run(box,challenge(l),{cat:"درس "+l.n+": "+l.ar,again:go,againT:"تحدّي جديد",nextT:"ثبّتها",next:function(){ open(at+1); }}); })(); },
   skills:function(h){ skills(h,l,a[2],function(){ $("#ln").innerHTML='<button type="button" class="btn" data-mv="-1">'+ic("back")+S[at-1][1]+"</button>"+finBtn(); }); }
  };
  open(at,true); });

function tabs(h,tb){ h.addEventListener("click",function(e){ var s=e.target.closest(".tbl"); if(!s) return; var b=e.target.closest("[data-hide]"),t=tb[F.$$(".tbl",h).indexOf(s)];
  if(b){ if(!$(".tr2",s)){ redraw(s,t); b=$("[data-hide]",s); } var on=!s.classList.contains("hid"); s.classList.toggle("hid",on); b.setAttribute("aria-pressed",on); b.innerHTML=ic("eye")+(on?"بيّن العربي":"خبّي العربي"); F.$$(".ar2",s).forEach(function(x){ x.classList.remove("sh"); x.tabIndex=on?0:-1; }); }
  var x=e.target.closest(".ar2"); if(x&&s.classList.contains("hid")) x.classList.toggle("sh");
  if(e.target.closest("[data-pairs]")){ var box=$(".tb",s); (function go(){ F.pairs(box,t.r,{cat:"جدول: "+t.t,end:function(){ box.insertAdjacentHTML("beforeend",'<div class="row c"><button type="button" class="btn pri" data-ag>'+ic("redo")+'كمان جولة</button><button type="button" class="btn" data-bk>رجّع الجدول</button></div>'); $("[data-ag]",box).onclick=function(q){ q.stopPropagation(); go(); }; $("[data-bk]",box).onclick=function(q){ q.stopPropagation(); redraw(s,t); }; }}); })(); }
}); }
function redraw(s,t){ var d=document.createElement("div"); d.innerHTML=block(t); s.innerHTML=d.firstChild.innerHTML; s.classList.remove("hid"); }

/* ---------- ثبّتها: اسمع، اقرأ، اكتب، احكي ---------- */
function mark(l,k,upd){ var S=P.skills[l.id]=P.skills[l.id]||{}; if(S[k]) return; S[k]=Date.now(); F.pts(10); var all=F.skillN(l.id)===3&&k!=="speak"; if(all){ F.pts(20); if(!P.done[l.id]) P.done[l.id]=Date.now(); F.save(); F.confetti(); F.toast("كمّلت المهارات، وانختم الدرس بجوازك"); } else F.toast("خلّصت «"+NAMES[k]+"»، +10 نقاط"); upd(); }
function skills(h,l,k0,upd){ var D=FR.SKILLS[l.id],ks=["listen","read","write","speak"],k=ks.indexOf(k0)>=0?k0:ks.filter(function(x){ return !(P.skills[l.id]&&P.skills[l.id][x]); })[0]||"listen";
  h.innerHTML='<div class="sktabs" role="tablist"></div><div class="skb"></div>'; var tb=$(".sktabs",h),bx=$(".skb",h);
  function tabs(){ tb.innerHTML=ks.map(function(x){ var ok=P.skills[l.id]&&P.skills[l.id][x]; return '<button type="button" role="tab" aria-selected="'+(x===k)+'" data-sk="'+x+'">'+ic(ok?"ok":ICO[x])+NAMES[x]+(ok?'<span class="vh"> خلصت</span>':"")+"</button>"; }).join(""); }
  function done(x){ mark(l,x,function(){ tabs(); upd(); }); }
  function q(d){ return d.q.map(function(z){ return {q:mix(z[0]),o:z[1],a:z[2],ex:z[3],wq:z[0]}; }); }
  var cat={listen:"استماع",read:"قراءة",write:"كتابة"};
  function nextK(){ k=ks[(ks.indexOf(k)+1)%4]; draw(); }
  function draw(){ F.hush(); tabs(); var d=D[k==="speak"?"listen":k]; bx.onclick=null; bx.innerHTML="";
    if(k==="listen"){ var s=d.s; bx.innerHTML="<h3>"+mix(d.t)+'</h3><p class="small">اسمع قد ما بدك وجاوب. النص بيطلع بعد الأسئلة.</p>'+F.player(s)+'<div class="rq"></div><div class="tx" hidden><h3>النص</h3><div class="lines">'+s.map(function(x){ return F.line(x[0],x[1]); }).join("")+"</div></div>"; F.wire(bx,s.map(function(x){return x[0];})); (function go(){ F.run($(".rq",bx),q(d),{cat:"استماع — درس "+l.n+": "+l.ar,again:go,nextT:"اقرأ",next:nextK,end:function(){ $(".tx",bx).hidden=false; done("listen"); }}); })(); }
    if(k==="read"){ var r=d.s; bx.innerHTML="<h3>"+mix(d.t)+"</h3>"+F.player(r)+'<div class="lines kara hidtr">'+r.map(function(x){ return F.line(x[0],x[1]); }).join("")+'</div><button type="button" class="btn sm trb">'+ic("eye")+'بيّن الترجمة</button><div class="rq"></div>'; F.wire(bx,r.map(function(x){return x[0];}),".kara .line"); $(".trb",bx).onclick=function(){ var on=$(".kara",bx).classList.toggle("hidtr"); this.innerHTML=ic("eye")+(on?"بيّن الترجمة":"خبّي الترجمة"); }; (function go(){ F.run($(".rq",bx),q(d),{cat:"قراءة — درس "+l.n+": "+l.ar,again:go,nextT:"اكتب",next:nextK,end:function(){ done("read"); }}); })(); }
    if(k==="write"){ var W={}; bx.innerHTML=d.map(function(t,i){ return '<section class="wt" data-i="'+i+'"><h3>'+mix(t[0])+'</h3><p class="small">ابدأ هيك: <bdi class="fr">'+esc(t[1])+'</bdi></p><textarea class="inp fr" lang="fr" dir="ltr" rows="2" spellcheck="false" autocapitalize="sentences" aria-label="اكتب جملتك"></textarea>'+F.keys()+'<button type="button" class="btn pri ckw">صلّحلي</button><div class="wfb" aria-live="polite"></div></section>'; }).join("");
      bx.onclick=function(e){ var s=e.target.closest(".wt"); if(!s) return; var kk=e.target.closest("[data-k]"); if(kk){ F.ins($("textarea",s),kk.dataset.k); return; } if(!e.target.closest(".ckw")) return; var t=d[+s.dataset.i],v=$("textarea",s).value.trim(); if(!v){ $("textarea",s).focus(); return; } var r=FAfix(v,"كتابة — درس "+l.n+": "+l.ar),hit=t[3].some(function(x){ return F.norm(v).indexOf(F.norm(x))>=0||F.norm(r.fixed).indexOf(F.norm(x))>=0; }); $(".wfb",s).innerHTML=r.html+(hit?"<h4>جملة من الدرس للمقارنة</h4>"+F.line(t[2]):'<p class="fb b">الجملة لازم يكون فيها إشي من الدرس. جرّب تبدأ بـ <bdi class="fr">'+esc(t[1])+"</bdi></p>"); if(hit){ W[s.dataset.i]=1; if(Object.keys(W).length===d.length) done("write"); } }; }
    if(k==="speak"){ bx.innerHTML='<p class="small">اسمع الجملة، سجّل حالك، وقارن. التسجيل ما بيطلع من جهازك.</p><div class="shb"></div>'; F.shadow($(".shb",bx),D.listen.s.slice(0,4),{rec:function(){},end:function(n){ if(n) done("speak"); else F.toast("سجّل جملة وحدة ع الأقل عشان تنحسب"); }}); } }
  tb.onclick=function(e){ var b=e.target.closest("[data-sk]"); if(b){ k=b.dataset.sk; draw(); } }; draw(); }

/* تصحيح جملة: النقطة والحرف الكبير تذكير، مش غلطة */
function FAfix(v,cat){ var r=GR.correctSentence(v),soft=[],hard=[]; r.errors.forEach(function(e){ (/^بداية الجملة|^الجملة بتنتهي/.test(e.exp)?soft:hard).push(e); }); hard.forEach(function(e){ F.miss(cat,e.wrong,e.correct,e.exp); });
  var h=hard.length?'<p class="fb b"><b>'+ic("no")+F.plural(hard.length,"غلطة وحدة","غلطتين","غلطات")+"</b></p>"+F.line(r.corrected)+'<ul class="errs">'+hard.map(function(e){ return '<li><p dir="ltr" class="fr"><s>'+esc(e.wrong)+"</s> <b>"+esc(e.correct)+"</b></p><p>"+mix(e.exp)+"</p></li>"; }).join("")+"</ul>":'<p class="fb g"><b>'+ic("ok")+"ما لقيت فيها غلط.</b></p>"+F.line(r.corrected);
  if(soft.length) h+='<p class="small">تذكير: '+soft.map(function(e){ return mix(e.exp); }).join(" ")+"</p>"; return {html:h,fixed:r.corrected,hard:hard}; }
window.FAfix=FAfix; window.FAdata={sents:sents};
})();
