/* آيلتس مكثّف: الخريطة، التنقل، محرّك الأسئلة، الصوت */
"use strict";
var IE=(function(){
var D=window.IELTS,KEY="ielts-progress-v1";
var $=function(s,r){return(r||document).querySelector(s);},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s));};
var esc=function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});};
var app=$("#app");

/* ---------- التقدّم المحفوظ: نفس المفتاح القديم، ومعه خانات جديدة ---------- */
var ST={day:1,tasks:{},ans:{},best:{},exams:[],cards:{},text:{}};
try{var s0=JSON.parse(localStorage.getItem(KEY)||"{}");Object.keys(s0).forEach(function(k){ST[k]=s0[k];});}catch(e){}
["x","sp","ty"].forEach(function(k){if(!ST[k])ST[k]={};});
function save(){try{localStorage.setItem(KEY,JSON.stringify(ST));}catch(e){}}
function dayNo(){var d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*60000)/86400000);}
function chips(){var t=dayNo(),live=ST.lastDay===t||ST.lastDay===t-1,n=live?ST.streak||0:0;$("#streakChip").textContent=n===1?"أول يوم":n?(n===2?"يومين":n+(n<11?" أيام":" يوم"))+" ورا بعض":(ST.points||0)+" نقطة";}
function earn(n){var t=dayNo();if(ST.lastDay!==t){ST.streak=ST.lastDay===t-1?(ST.streak||0)+1:1;ST.lastDay=t;}ST.points=Math.max(0,(ST.points||0)+n);save();chips();}
var toastT;function toast(t){var e=$("#toast");e.textContent=t;e.classList.add("on");clearTimeout(toastT);toastT=setTimeout(function(){e.classList.remove("on");},2600);}

/* ---------- كل الأسئلة بفهرس واحد ---------- */
var QS={},CTX={};
D.listen.forEach(function(p){QS[p.id]=p.qs;CTX[p.id]={k:"L",p:p};});
D.read.forEach(function(p){QS[p.id]=p.qs;CTX[p.id]={k:"R",p:p};});
D.exams.forEach(function(e){e.L.forEach(function(p){QS[p.id]=p.qs;CTX[p.id]={k:"L",p:p,ex:e.n};});e.R.forEach(function(p){QS[p.id]=p.qs;CTX[p.id]={k:"R",p:p,ex:e.n};});});
Object.keys(D.quiz).forEach(function(k){QS[k]=D.quiz[k];CTX[k]={k:"V",p:{id:k,name:{"quiz-vocab":"اختبار المفردات","quiz-grammar":"القواعد","quiz-mock":"اختبار المستوى"}[k],qs:D.quiz[k]}};});

var TYPES={
 tf:["True / False / Not Given","R","قبل ما تختار FALSE اسأل: وين الجملة اللي بتقول العكس؟ إذا ما لقيتها، فهي NOT GIVEN."],
 main:["الفكرة الرئيسية والعناوين","R","اقرأ أول جملة وآخر جملة بالفقرة. العنوان الغلط بيحكي عن تفصيلة وحدة منها."],
 rdet:["تفاصيل النص","R","دوّر على اسم أو رقم من السؤال بالنص، وبعدها اقرأ الجملة اللي قبلها وبعدها."],
 lnum:["أرقام ومواعيد وأسماء بالصوت","L","اكتب كل رقم بتسمعه، واستنى: كثير مرات بيتغيّر بعد كلمة sorry أو actually."],
 ldet:["تفاصيل الحوار والمحاضرة","L","الخيارات الثلاثة ممكن تنذكر. الصح هو اللي بيثبت بالآخر، مش أول واحد تسمعه."],
 not:["مين مش مذكور؟","R","اشطب الخيارات اللي بتلاقيها بالنص. اللي بيضل هو الجواب."],
 voc:["معاني الكلمات","V","راجع بطاقات اليوم، واحفظ الكلمة مع جملتها."],
 gram:["القواعد","V","ارجع لدليل القواعد بمحطة «قواعد الباند العالي»."]};
function typeOf(id,i){
  var q=QS[id][i],c=CTX[id].k,a=q[1][q[2]];
  if(id==="quiz-vocab")return"voc";if(id==="quiz-grammar")return"gram";
  if(id==="quiz-mock")return/correct|Complete|___/.test(q[0])?"gram":"voc";
  if(/^(TRUE|FALSE|NOT GIVEN)$/.test(a))return"tf";
  if(/\bNOT\b/.test(q[0]))return"not";
  if(c==="R")return/heading|mainly about|main point|main message|overall|concludes|writer (presents|says)/i.test(q[0])?"main":"rdet";
  return/\d|£|\$|half|quarter|per cent|hundred|name is|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|February|March|April|May|June|July|August|September|October|November|December/.test(a+(/name/.test(q[0])?"name is":""))?"lnum":"ldet";
}
/* الأغلاط: أول مرة منبنيها من الإجابات القديمة */
if(!ST.wr){ST.wr={};Object.keys(ST.best).forEach(function(id){if(QS[id])QS[id].forEach(function(q,i){var a=(ST.ans[id]||{})[i];if(a!=null){note(id,i,+a===q[2]);}});});}
function note(id,i,ok){var k=id+"|"+i,t=typeOf(id,i);if(ok)delete ST.wr[k];else ST.wr[k]=1;var y=ST.ty[t]=ST.ty[t]||[0,0];y[1]++;if(ok)y[0]++;}
var ORD={};
function order(id,i){var k=id+i;if(ORD[k])return ORD[k];var o=QS[id][i][1].map(function(_,n){return n;});if(!/^(TRUE|FALSE|NOT GIVEN)$/.test(QS[id][i][1][0]))shuffle(o);return ORD[k]=o;}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
function qText(q){return q.replace(/^TRUE \/ FALSE \/ NOT GIVEN:\s*/,"");}

/* ---------- المحطات ---------- */
var LINES=[
 {k:"L",id:"listening",ar:"الاستماع",en:"Listening",st:D.listen.map(function(p){return{n:p.name,q:p.id,d:"القسم "+p.sec+" · "+p.qs.length+" أسئلة وتسجيل بريطاني"};})},
 {k:"R",id:"reading",ar:"القراءة",en:"Reading",st:D.read.map(function(p){return{n:p.name,q:p.id,d:p.title};})},
 {k:"W",id:"writing",ar:"الكتابة",en:"Writing",st:D.bank.map(function(b){return{n:b.name.replace(/ \(.*\)/,""),d:b.type+(b.task===1&&!/Task/.test(b.type)?" · Task 1":"")};})},
 {k:"S",id:"speaking",ar:"المحادثة",en:"Speaking",st:[0,1,2,3].map(function(i){return{n:["عن حالك","يومك ومزاجك","عاداتك","ذوقك"][i],d:"Part 1 · أربع أسئلة تعارف",part:1,i:i};})
  .concat([D.skill,D.exams[0].s,D.exams[1].s,D.exams[2].s].map(function(c,i){return{n:c.name,d:"Part 2 · "+c.q.replace(/\.$/,""),part:2,c:c};}))
  .concat([0,1].map(function(i){return{n:["المهارات والتعليم","مستقبل الشغل"][i],d:"Part 3 · نقاش",part:3,i:i};}))},
 {k:"V",id:"vocab",ar:"الكلمات",en:"Vocabulary",st:[["education","التعليم"],["environment","البيئة"],["technology","التكنولوجيا"],["health","الصحة"],["society","المجتمع والشغل"],["academic","أكاديمية عامة"]].map(function(t){var n=D.vocab.filter(function(v){return v[4]===t[0];}).length;return{n:t[1],t:t[0],d:n+" كلمة · بطاقات وثلاث ألعاب"};}).concat([{n:"اختبار المفردات",q:"quiz-vocab",d:D.quiz["quiz-vocab"].length+" سؤال"},{n:"قواعد الباند العالي",q:"quiz-grammar",d:D.quiz["quiz-grammar"].length+" سؤال ودليل"}])}
];
var LINE={};LINES.forEach(function(l){LINE[l.id]=l;l.st.forEach(function(s,i){s.l=l;s.i=i;s.id=l.id+"-"+(i+1);});});
function words(t){t=(t||"").trim();return t?t.split(/\s+/).length:0;}
/* 0 فاضية، 1 بلّشت، 2 خلصت */
function state(s){
  if(s.q){var b=ST.best[s.q];return b?(b[0]/b[2]>=.6?2:1):Object.keys(ST.ans[s.q]||{}).length?1:0;}
  if(s.l.k==="W"){var w=words(ST.text["bank"+(s.i+1)]),need=D.bank[s.i].task===1?150:250;return w>=need?2:w?1:0;}
  if(s.l.k==="S")return ST.sp[s.id]?2:0;
  var v=D.vocab.filter(function(v){return v[4]===s.t;}),n=v.filter(function(v){return ST.cards[v[0]]&&ST.cards[v[0]][0]>=1;}).length;return n>=v.length*.6?2:n?1:0;
}
function nextOf(l){for(var i=0;i<l.st.length;i++)if(state(l.st[i])<2)return l.st[i];return l.st[0];}

/* ---------- الصوت ---------- */
var AU=null,onStop=null;
function mmss(x){x=Math.max(0,Math.floor(x||0));return Math.floor(x/60)+":"+(x%60<10?"0":"")+x%60;}
function voice(){var v=[];try{v=speechSynthesis.getVoices();}catch(e){}for(var i=0;i<v.length;i++)if(v[i].lang.replace("_","-").indexOf("en-GB")===0)return v[i];return null;}
function say(text,rate,done){
  try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(text);u.lang="en-GB";u.rate=rate||.95;var v=voice();if(v)u.voice=v;var f=false,end=function(){if(!f){f=true;done&&done();}};u.onend=u.onerror=end;speechSynthesis.speak(u);if(done)setTimeout(end,3500+text.length*95);}
  catch(e){done&&done();}
}
function hush(){try{speechSynthesis.cancel();}catch(e){}if(AU){AU.onerror=null;AU.pause();AU=null;}if(onStop){var f=onStop;onStop=null;f();}}
function plain(p){return p.map(function(x){return x.replace(/<b>[^<]*:<\/b>\s*/g,"").replace(/<[^>]+>/g,"");}).join(" ... ");}
function player(box,p,once){
  var seed=0,bars="";for(var c=0;c<p.audio.length;c++)seed=seed*31+p.audio.charCodeAt(c);
  for(var i=0;i<56;i++){seed=(seed*1103515245+12345)&0x7fffffff;bars+='<i style="height:'+(18+seed%82)+'%"></i>';}
  box.innerHTML='<div class="player'+(once?" once":"")+'"><button type="button" class="pp" aria-label="شغّل التسجيل"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg></button><div class="wave" dir="ltr"><div class="bars">'+bars+'</div>'+(once?"":'<input type="range" min="0" max="1000" value="0" aria-label="مكانك بالتسجيل">')+'</div><span class="time" dir="ltr">0:00</span>'+(once?'<span class="oncetag">مرة وحدة، زي الامتحان</span>':'<button type="button" class="mini" data-b>رجّع 5 ثواني</button><button type="button" class="mini" data-r dir="ltr">1×</button>')+'</div>';
  var a=null,pp=$(".pp",box),bs=$$(".bars i",box),r=$("input",box),t=$(".time",box);
  var ic=function(on){pp.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(on?"M6 4h4v16H6zM14 4h4v16h-4z":"M7 4l13 8-13 8z")+'"/></svg>';pp.setAttribute("aria-label",on?"وقّف":"شغّل التسجيل");};
  function mk(){
    hush();a=AU=new Audio("audio/"+p.audio+".mp3");
    a.ontimeupdate=function(){if(!a||!a.duration)return;var f=a.currentTime/a.duration;t.textContent=mmss(a.currentTime)+" / "+mmss(a.duration);if(r)r.value=f*1000;bs.forEach(function(b,i){b.classList.toggle("on",i/56<f);});};
    a.onplay=function(){ic(true);};a.onpause=function(){ic(false);};
    a.onended=function(){ic(false);if(once)lock();};
    a.onerror=function(){if(AU!==a)return;AU=null;t.textContent="قراءة آلية";say(plain(p.script),.95);};
    onStop=function(){a=null;ic(false);};
    a.play().catch(function(e){if(e&&e.name==="NotSupportedError"&&a&&a.onerror)a.onerror();});
  }
  function lock(){pp.disabled=true;$(".oncetag",box).textContent="انسمع. كمّل من ملاحظاتك";}
  pp.onclick=function(){if(!a||AU!==a)return mk();if(once&&!a.paused)return toast("التسجيل ما بيوقف بالامتحان");a.paused?a.play():a.pause();};
  if(r)r.oninput=function(){if(a&&a.duration)a.currentTime=r.value/1000*a.duration;};
  var b=$("[data-b]",box),s=$("[data-r]",box);
  if(b)b.onclick=function(){if(a)a.currentTime=Math.max(0,a.currentTime-5);};
  if(s)s.onclick=function(){if(!a)return;a.playbackRate=a.playbackRate===1?.8:1;s.textContent=a.playbackRate+"×";};
}

/* ---------- النص مع التظليل ---------- */
function passage(p,hl){
  return'<article class="psg" lang="en" dir="ltr"><h2>'+esc(p.title)+'</h2>'+p.p.map(function(ss,pi){return'<p data-p="'+pi+'">'+(p.lab?'<b class="lab">'+"ABCDEFG"[pi]+'</b>':"")+ss.map(function(s,si){return'<span class="s'+(hl&&hl[0]===pi&&hl[1]===si?" ev":"")+'" data-s="'+pi+"."+si+'">'+s+'</span>';}).join(" ")+'</p>';}).join("")+'</article>';
}
function bindPassage(root){$$(".psg .s",root).forEach(function(s){s.onclick=function(){if(String(getSelection&&getSelection()))return;s.classList.toggle("mark");};});}
function showEv(root,ev){$$(".psg .ev",root).forEach(function(x){x.classList.remove("ev");});if(!ev)return;var s=$('.psg .s[data-s="'+ev[0]+"."+ev[1]+'"]',root);if(!s)return;s.classList.add("ev");var b=$(".psg",root);if(b.scrollHeight>b.clientHeight+4)b.scrollTo({top:s.offsetTop-b.offsetTop-40,behavior:"smooth"});}

/* ---------- إجابة مكتوبة بدل الخيارات ---------- */
var NUM={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fifteen:15,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90,hundred:100};
function canType(q){var a=q[1][q[2]];return/…/.test(q[0])&&!/\bNOT\b/.test(q[0])&&a.replace(/\(.*?\)/g,"").trim().split(/\s+/).length<=3&&!/[\/,]/.test(a.replace(/\d,\d/g,""));}
function norm(s){return s.toLowerCase().replace(/\(.*?\)/g," ").replace(/£|\$|pounds?|dollars?/g," ").replace(/per ?cent/g,"%").replace(/(\d),(\d)/g,"$1$2").replace(/(\d)(st|nd|rd|th)\b/g,"$1").replace(/p\.m\.|pm\b/g," pm").replace(/a\.m\.|am\b/g," am").replace(/[^a-z0-9%:.' -]/g," ").replace(/-/g," ").split(/\s+/).filter(function(w){return w&&!/^(a|an|the|in|at|on|of|about)$/.test(w);}).map(function(w){w=w.replace(/\.$/,"");return NUM[w]!=null?NUM[w]:w;}).join(" ").replace(/ %/g,"%").trim();}
function matches(txt,ans){var a=norm(txt),b=norm(ans);if(!a)return false;return a===b||a.replace(/ (pm|am)$/,"")===b.replace(/ (pm|am)$/,"")&&/\d/.test(a)||a.replace(/%$/,"")===b.replace(/%$/,"")&&/\d/.test(a)||a.replace(/:00/,"")===b.replace(/:00/,"");}

/* ---------- قائمة أسئلة ---------- */
function qItem(id,i,o){
  var q=QS[id][i],sel=(ST.ans[id]||{})[i],n=(o.start||0)+i+1,tf=typeOf(id,i)==="tf",typed=o.typed&&canType(q);
  var h='<fieldset class="q" data-k="'+id+"|"+i+'"><legend><span class="qn">'+n+'</span><span lang="en" dir="ltr" class="qt">'+(tf?'<small>True, False or Not Given?</small>':"")+(typed?esc(qText(q[0])).replace("…",'<input type="text" class="gap" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="اكتب الجواب">'):esc(qText(q[0])))+'</span></legend>';
  if(!typed)h+='<div class="opts'+(tf?" tf":"")+'" dir="ltr" lang="en">'+order(id,i).map(function(k){return'<label class="opt"><input type="radio" name="'+(o.pre||"")+id+"-"+i+'" value="'+k+'"'+(sel!=null&&+sel===k&&!o.blank?" checked":"")+'><span>'+esc(q[1][k])+'</span></label>';}).join("")+'</div>';
  return h+'<div class="fb" hidden></div></fieldset>';
}
function mark(f,id,i,val,typedTxt){
  var q=QS[id][i],ok=val===q[2];
  $$(".opt",f).forEach(function(l){var v=+$("input",l).value;l.classList.toggle("ok",v===q[2]);l.classList.toggle("no",v===val&&!ok);$("input",l).disabled=true;});
  var g=$(".gap",f);if(g){g.disabled=true;g.classList.add(ok?"ok":"no");}
  var fb=$(".fb",f);fb.hidden=false;fb.className="fb "+(ok?"good":"bad");
  fb.innerHTML='<b>'+(ok?"صح":val==null?"ما جاوبت":"مش هاي")+'.</b> '+(ok?"":'الجواب: <span class="en" dir="ltr">'+esc(q[1][q[2]])+'</span>. ')+esc(q[3]);
  return ok;
}
function finish(id,sc){var n=QS[id].length,o=ST.best[id];earn(Math.max(0,sc-(o?o[0]:0))*2);ST.best[id]=[Math.max(sc,o?o[0]:0),sc,n];save();}
function gradeList(root,id){
  var sc=0;QS[id].forEach(function(q,i){
    var f=$('.q[data-k="'+id+"|"+i+'"]',root),g=$(".gap",f),v=null;
    if(g)v=g.value.trim()?(matches(g.value,q[1][q[2]])?q[2]:-1):null;else{var c=$("input:checked",f);v=c?+c.value:null;}
    if(v!=null)(ST.ans[id]=ST.ans[id]||{})[i]=v;
    if(mark(f,id,i,v))sc++;note(id,i,v===q[2]);
  });
  finish(id,sc);return sc;
}
document.addEventListener("change",function(e){
  var f=e.target.closest&&e.target.closest(".q[data-live]");if(!f||e.target.type!=="radio")return;
  var k=f.getAttribute("data-k").split("|");(ST.ans[k[0]]=ST.ans[k[0]]||{})[k[1]]=+e.target.value;save();
});

/* ---------- سؤال سؤال مع جواب فوري ---------- */
function stepper(box,items,o){
  var at=0,right=0,log=[],last=null;
  function draw(){
    if(at>=items.length)return o.done(right,items.length,log);
    var it=items[at],id=it[0],i=it[1],c=CTX[id],p=c.p;
    if(o.ctx&&last!==id){last=id;o.ctx(id,p,c);}
    if(o.root)showEv(o.root,null);
    box.innerHTML='<div class="pips" aria-label="السؤال '+(at+1)+' من '+items.length+'">'+items.map(function(_,n){return'<i class="'+(n<at?(log[n]?"ok":"no"):n===at?"now":"")+'"></i>';}).join("")+'</div>'+qItem(id,i,{blank:true,start:o.solo?0:at-i,pre:"st"})+'<div class="row"><button type="button" class="btn go" data-next hidden>'+(at===items.length-1?"شوف النتيجة":"السؤال اللي بعده")+'</button>'+(p.ev&&p.ev[i]?'<button type="button" class="btn ghost" data-ev hidden>وريني وين الجواب بالنص</button>':"")+'</div>';
    var f=$(".q",box),nx=$("[data-next]",box),ev=$("[data-ev]",box);
    $$("input",f).forEach(function(inp){inp.onchange=function(){
      var v=+inp.value,ok=mark(f,id,i,v);log.push(ok);if(ok)right++;
      (ST.ans[id]=ST.ans[id]||{})[i]=v;note(id,i,ok);save();o.each&&o.each(id,i,ok);
      f.classList.add(ok?"pop":"shake");nx.hidden=false;if(ev)ev.hidden=false;$$(".pips i",box)[at].className=ok?"ok":"no";
      nx.focus({preventScroll:true});nx.scrollIntoView({block:"nearest",behavior:"smooth"});
    };});
    nx.onclick=function(){at++;draw();};
    if(ev)ev.onclick=function(){showEv(o.root,p.ev[i]);};
  }
  draw();
}

/* تذكرة النتيجة */
function ticket(sc,n,s,more){
  var f=sc/n,nx=s&&s.l.st[s.i+1];
  return'<div class="ticket"><div class="tk-n" dir="ltr"><b>'+sc+'</b><span>/ '+n+'</span></div><div><h3>'+(f===1?"كاملة، ولا غلطة":f>=.8?"قوي. قريب من الكامل":f>=.6?"عدّيت المحطة":"لسا بدها جولة")+'</h3><p>'+(f>=.6?"المحطة صارت معبّاة على خريطتك.":"راجع الشرح تحت كل سؤال، وعيدها. بدك 60% عشان تعدّي.")+'</p><div class="row">'+(nx?'<a class="btn go" href="#'+nx.id+'">المحطة الجاي: '+nx.n+'</a>':"")+(more||"")+'<a class="btn ghost" href="#overview">الخريطة</a></div></div></div>';
}

/* ---------- الخريطة ---------- */
function mapHTML(){
  return'<section class="map" id="map"><div class="maphead"><h1>من وين بدك تركب اليوم؟</h1><p>كل خط مهارة، وكل محطة تدريب. وصّلهم كلهم ليوم الامتحان.</p></div><div class="mapbox" id="mapbox"></div></section>';
}
function drawMap(){
  var box=$("#mapbox");if(!box)return;
  var W=box.clientWidth,desk=W>=900,EX=D.exams,nl=LINES.length,H,x0,gap,ly,lx,g,seg,y1;
  var perm=[[0,1,2,3,4],[1,0,2,4,3],[1,2,0,4,3]]; /* مسار كل خط بكل مقطع */
  var paths=[],st=[];
  if(desk){
    H=640;x0=W-84,gap=(W-84-170-190)/9.56,ly=function(n){return 74+n*112;};
    LINES.forEach(function(l,n){
      var pts=[[x0,H/2-22]],x;
      var y=ly(perm[0][n]);pts.push([x0-18-Math.abs(y-(H/2-22))*.12,y]);
      l.st.forEach(function(s,i){var seg=i<3?0:i<7?1:2,yy=ly(perm[seg][n]);x=x0-190-i*gap-seg*gap*.28;
        if(i===3||i===7){var py=ly(perm[seg-1][n]),px=x+gap*1.28;var dy=Math.min(Math.abs(yy-py),gap*.9);pts.push([px-16,py]);pts.push([px-16-gap*.95,yy]);}
        st.push({s:s,x:x,y:yy});});
      var yy=ly(perm[2][n]);pts.push([112+Math.abs(yy-(H/2-22))*.12,yy]);pts.push([84,H/2-22]);
      paths.push({l:l,p:pts});
    });
    st.push({mock:1,x:x0,y:H/2-22});
    st.push({exam:1,x:84,y:H/2-22});
  }else{
    lx=function(n){return W-(W/nl)*(n+.5);},g=46,seg=54,y1=182;H=y1+9*g+2*seg+118;
    LINES.forEach(function(l,n){
      var pts=[[W/2,38]],x=lx(perm[0][n]);pts.push([W/2+(x-W/2)*.25,64]);pts.push([x,122]);var y=y1;
      l.st.forEach(function(s,i){var sg=i<3?0:i<7?1:2,xx=lx(perm[sg][n]);y=y1+i*g+sg*seg;
        if(i===3||i===7){var px=lx(perm[sg-1][n]);pts.push([px,y-g-seg+20]);pts.push([xx,y-20]);}
        st.push({s:s,x:xx,y:y});});
      var xx=lx(perm[2][n]);pts.push([xx,y1+9*g+2*seg+18]);pts.push([W/2,H-44]);paths.push({l:l,p:pts});
    });
    st.push({mock:1,x:W/2,y:38});st.push({exam:1,x:W/2,y:H-44});
  }
  var rd=function(p){var d="M"+p[0];for(var i=1;i<p.length;i++){if(i<p.length-1){var a=p[i-1],b=p[i],c=p[i+1],u=function(m,n,r){var L=Math.hypot(n[0]-m[0],n[1]-m[1])||1,k=Math.min(r,L/2)/L;return[m[0]+(n[0]-m[0])*k,m[1]+(n[1]-m[1])*k];},s=u(b,a,16),e=u(b,c,16);d+="L"+s+"Q"+b+" "+e;}else d+="L"+p[i];}return d;};
  var now=todayStation(),h='<svg viewBox="0 0 '+W+" "+H+'" width="'+W+'" height="'+H+'" aria-hidden="true">';
  h+=desk?'<rect class="zone" x="'+W*.655+'" width="'+W*.36+'" height="'+H+'"/><rect class="zone z2" x="0" width="'+W*.32+'" height="'+H+'"/>':'<rect class="zone" y="0" width="'+W+'" height="'+(H*.36)+'"/><rect class="zone z2" y="'+H*.67+'" width="'+W+'" height="'+H*.33+'"/>';
  paths.forEach(function(p){h+='<path class="ln" id="ln-'+p.l.k+'" d="'+rd(p.p)+'" style="stroke:var(--'+p.l.k+')"/>';});
  h+='</svg>';
  paths.forEach(function(p){var a=desk?[x0-108,p.p[1][1]]:[p.p[2][0],p.p[2][1]+16];h+='<a class="lname l-'+p.l.k+'" href="#'+p.l.id+'" style="left:'+a[0]+'px;top:'+a[1]+'px">'+p.l.ar+'</a>';});
  st.forEach(function(o){
    if(o.mock)h+='<a class="hub" href="#mock" style="left:'+o.x+'px;top:'+o.y+'px"><span>وين مستواك؟</span></a>';
    else if(o.exam)h+='<a class="hub end" href="#exams" style="left:'+o.x+'px;top:'+o.y+'px"><span>يوم الامتحان</span></a>';
    else{var z=state(o.s),me=now&&now.id===o.s.id;h+='<a class="stn l-'+o.s.l.k+" z"+z+(me?" me":"")+'" href="#'+o.s.id+'" data-st="'+o.s.id+'" style="left:'+o.x+'px;top:'+o.y+'px" aria-label="'+o.s.l.ar+": "+esc(o.s.n)+(z===2?"، خلصت":z?"، بلّشت فيها":"")+'"><i></i>'+(desk?'<span>'+esc(o.s.n)+'</span>':"")+'</a>';}
  });
  box.style.height=H+"px";box.innerHTML=h;box.classList.toggle("desk",desk);
  if(!desk)$$("[data-st]",box).forEach(function(a){a.onclick=function(e){e.preventDefault();stationSheet(a.getAttribute("data-st"));};});
  if(now)train(now,st.filter(function(o){return o.s===now;})[0]);
}
function train(s,o){
  var path=$("#ln-"+s.l.k),box=$("#mapbox"),t=document.createElement("div");if(!o||!path)return;
  t.className="train l-"+s.l.k;t.innerHTML='<svg viewBox="0 0 44 26" aria-hidden="true"><rect x="1" y="1" width="42" height="20" rx="6"/><path d="M6 6h8v7H6zM18 6h8v7h-8zM30 6h8v7h-8z"/><circle cx="12" cy="23" r="3"/><circle cx="32" cy="23" r="3"/></svg>';box.appendChild(t);
  var L=path.getTotalLength(),best=0,bd=1e9;for(var d=0;d<=L;d+=4){var q=path.getPointAtLength(d),e=Math.hypot(q.x-o.x,q.y-o.y);if(e<bd){bd=e;best=d;}}
  var put=function(d){var q=path.getPointAtLength(d);t.style.left=q.x+"px";t.style.top=q.y+"px";};
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return put(best);
  var t0=null,go=function(ts){if(!t.isConnected)return;t0=t0||ts;var f=Math.min(1,(ts-t0)/1700);put(best*(1-Math.pow(1-f,3)));if(f<1)requestAnimationFrame(go);};put(0);requestAnimationFrame(go);setTimeout(function(){put(best);},1900);
}
function find(id){var m=/^(\w+)-(\d+)$/.exec(id);return m&&LINE[m[1]]?LINE[m[1]].st[m[2]-1]:null;}
function openSheet(html){var s=$("#sheet"),back=document.activeElement;s.innerHTML='<div class="sheetbg" data-close></div><div class="sheetin" role="dialog" aria-modal="true" tabindex="-1">'+html+'</div>';s.hidden=false;$(".sheetin",s).focus();s.onclick=function(e){if(e.target.closest("[data-close],a"))closeSheet();};openSheet.back=back;}
function closeSheet(){var s=$("#sheet");if(s.hidden)return;s.hidden=true;s.innerHTML="";if(openSheet.back&&openSheet.back.isConnected)openSheet.back.focus({preventScroll:true});}
document.addEventListener("keydown",function(e){if(e.key==="Escape")closeSheet();});
function stationSheet(id){var s=find(id),b=s.q&&ST.best[s.q];openSheet('<p class="tagline l-'+s.l.k+'">خط '+s.l.ar+' · محطة '+(s.i+1)+'</p><h2>'+esc(s.n)+'</h2><p class="mix">'+esc(s.d)+'</p>'+(b?'<p>أحسن علامة إلك: <b dir="ltr">'+b[0]+" / "+b[2]+'</b></p>':"")+'<div class="row"><a class="btn go l-'+s.l.k+'" href="#'+s.id+'">انزل هون</a><button type="button" class="btn ghost" data-close>لا، رجّعني</button></div>');}

/* ---------- الخطة ---------- */
function target(t,p){
  p=p.slice(2);if(p==="overview")return null;if(p==="mock")return"mock";if(p==="exams"){var e=/الامتحان (\d)/.exec(t);return e?"exam-"+e[1]:"exams";}
  if(p==="about")return"about";if(p==="vocab")return/بطاقات/.test(t)?"cards":/القواعد|الشرطيات/.test(t)?"vocab-8":"vocab-7";
  var ns=/^(تدريب|نص) \d/.test(t)?(t.match(/\d+/g)||[]).map(Number):[];if(/بـ15/.test(t))ns=ns.filter(function(n){return n!==15;});
  if(/التدريب الكامل/.test(t))ns=[1];
  if(ns.length){for(var i=0;i<ns.length;i++)if(state(LINE[p].st[ns[i]-1])<2)return p+"-"+ns[i];return p+"-"+ns[0];}
  if(p==="speaking"){var pick=function(a,b){for(var i=a;i<=b;i++)if(!ST.sp["speaking-"+i])return"speaking-"+i;return"speaking-"+a;};if(/Part 1/.test(t))return pick(1,4);if(/بطاقتين|سجّل/.test(t))return pick(5,8);if(/Part 3/.test(t))return pick(9,10);if(/اقرأ/.test(t))return"speaking-guide";return pick(1,10);}
  if(/اقرأ|بنية|حلّل|دوّن/.test(t))return p+"-guide";
  if(p==="writing"&&/Task 1/.test(t))return"writing-9";
  if(p==="listening"&&/أغلاطك|أخطاءك/.test(t))return"mistakes";
  return nextOf(LINE[p]).id;
}
function todayStation(){var d=Math.max(1,Math.min(30,ST.day||1)),T=D.plan[d-1][1];for(var i=0;i<T.length;i++)if(!ST.tasks[d+"-"+i]){var s=find(target(T[i][0],T[i][1])||"");if(s)return s;}var best=null;LINES.forEach(function(l){var n=l.st.filter(function(s){return state(s)===2;}).length;if(n<l.st.length&&(!best||n<best[0]))best=[n,nextOf(l)];});return best&&best[1];}
function todayHTML(){
  var d=Math.max(1,Math.min(30,ST.day||1)),P=D.plan[d-1],all=P[1].every(function(_,k){return ST.tasks[d+"-"+k];});
  return'<div class="today"><div class="dayno"><button type="button" class="iconbtn" data-day="-1" aria-label="اليوم اللي قبل"'+(d===1?" disabled":"")+'><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button><div><span>يوم</span><b>'+d+'</b><span>من 30</span></div><button type="button" class="iconbtn" data-day="1" aria-label="اليوم اللي بعد"'+(d===30?" disabled":"")+'><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button></div><div class="tasks"><h2>'+P[0]+'</h2>'+P[1].map(function(t,k){var id=d+"-"+k,g=target(t[0],t[1]);return'<div class="task"><label><input type="checkbox" data-task="'+id+'"'+(ST.tasks[id]?" checked":"")+'><span>'+t[0]+'</span></label>'+(g?'<a href="#'+g+'">افتح</a>':"")+'</div>';}).join("")+(all&&d<30?'<button type="button" class="btn go" data-day="1">خلّصت اليوم. على بكرا</button>':"")+(all&&d===30?"<p><b>خلّصت الخطة كلها. موفق بالامتحان.</b></p>":"")+'</div></div>';
}
function bindToday(root,re){
  $$("[data-day]",root).forEach(function(b){b.onclick=function(){ST.day=Math.max(1,Math.min(30,(ST.day||1)+(+b.getAttribute("data-day"))));save();re();};});
  $$("[data-task]",root).forEach(function(c){c.onchange=function(){var i=c.getAttribute("data-task");if(c.checked)ST.tasks[i]=1;else delete ST.tasks[i];earn(c.checked?5:-5);re();var n=$('[data-task="'+i+'"]');if(n)n.focus({preventScroll:true});};});
}

/* ---------- الصفحات ---------- */
var R={};
R.overview=function(){
  var due=D.vocab.filter(function(v){var c=ST.cards[v[0]];return c&&c[1]<=dayNo();}).length,wr=Object.keys(ST.wr).length;
  var left=ST.date?Math.round((new Date(ST.date+"T00:00").getTime()-new Date(new Date().toDateString()).getTime())/864e5):null;
  app.innerHTML=mapHTML()+'<div class="wrap home"><div id="todayBox">'+todayHTML()+'</div><div class="side"><a class="slab v" href="#cards"><b>'+(due||12)+'</b><span>'+(due?(due>10||due===1?"كلمة":due===2?"كلمتين":"كلمات")+" لازم تراجعها اليوم":"كلمة جديدة بتستناك اليوم")+'</span></a><a class="slab w" href="#mistakes"><b>'+wr+'</b><span>'+(wr?(wr>10||wr===1?"غلطة":wr===2?"غلطتين":"غلطات")+" لسا ما صلّحتها":"ولا غلطة معلّقة. شوف قوتك بكل نوع")+'</span></a><div class="slab d"><label for="exDate">'+(left==null?"متى امتحانك؟":left>0?"باقي لامتحانك <b>"+left+"</b> يوم":left===0?"امتحانك <b>اليوم</b>. موفق":"مرّ موعد امتحانك. غيّر التاريخ")+'</label><input type="date" id="exDate" value="'+(ST.date||"")+'"></div></div></div>';
  drawMap();
  var re=function(){$("#todayBox").innerHTML=todayHTML();bindToday($("#todayBox"),re);drawMap();};bindToday($("#todayBox"),re);
  $("#exDate").onchange=function(){ST.date=this.value;save();R.overview();$("#exDate").focus({preventScroll:true});};
};
R.plan=function(){
  var ph=[[1,7,"افهم الامتحان","L"],[8,16,"مهارة مهارة","R"],[17,24,"تحت الضغط","S"],[25,30,"محاكاة كاملة","W"]];
  var ds=function(d){return D.plan[d-1][1].every(function(_,k){return ST.tasks[d+"-"+k];});},full=D.plan.filter(function(_,i){return ds(i+1);}).length;
  app.innerHTML=head("X","خطة الـ30 يوم",full?"خلّصت "+full+" من 30 يوم.":"يوم بيوم. كل يوم إله هدف واحد وتدريب بينقاس.")+'<div class="wrap"><div id="todayBox">'+todayHTML()+'</div><div class="phases">'+ph.map(function(p){var h="";for(var d=p[0];d<=p[1];d++)h+='<button type="button" class="dayb'+(ds(d)?" done":"")+(d===(ST.day||1)?" now":"")+'" data-go="'+d+'"><b>'+d+'</b><span>'+D.plan[d-1][0]+'</span></button>';return'<section class="l-'+p[3]+'"><h2>'+p[2]+' <small>أيام '+p[0]+" إلى "+p[1]+'</small></h2><div class="days">'+h+'</div></section>';}).join("")+'</div><details class="fold"><summary>تفاصيل كل مرحلة، وليش هيك</summary><div class="prose">'+D.guides.plan+'</div></details></div>';
  bindToday($("#todayBox"),R.plan);$$("[data-go]").forEach(function(b){b.onclick=function(){ST.day=+b.getAttribute("data-go");save();R.plan();window.scrollTo({top:0,behavior:"smooth"});};});
};
R.about=function(){
  var L=[[39,9],[37,8.5],[35,8],[32,7.5],[30,7],[26,6.5],[23,6],[18,5.5],[16,5],[13,4.5],[10,4],[6,3.5],[0,3]];
  app.innerHTML=head("X","عن الامتحان","شو هو، كيف بينقاس، وكم بدك تجيب.")+'<div class="wrap"><section class="calc"><h2>حرّك وشوف الباند تبعك</h2><div class="sl"><label for="cL">Listening <b id="oL" dir="ltr"></b></label><input class="l-L" id="cL" type="range" min="0" max="40" value="30"></div><div class="sl"><label for="cR">Reading <b id="oR" dir="ltr"></b></label><input class="l-R" id="cR" type="range" min="0" max="40" value="27"></div><div class="sl"><label for="cW">Writing <b id="oW" dir="ltr"></b></label><input class="l-W" id="cW" type="range" min="4" max="9" step="0.5" value="6"></div><div class="sl"><label for="cS">Speaking <b id="oS" dir="ltr"></b></label><input class="l-S" id="cS" type="range" min="4" max="9" step="0.5" value="6.5"></div><p class="overall">المعدل العام <b id="oA" dir="ltr"></b></p><p class="small">جداول تحويل تقريبية للأكاديمي. الدقيق بيختلف شوي من امتحان لامتحان.</p></section><details class="fold"><summary>جدول التحويل كامل</summary><div class="prose"><div class="tblwrap">'+D.guides.calc+'</div></div></details><div class="prose">'+D.guides.about+D.guides.errors+'</div></div>';
  var up=function(){var l=band(+$("#cL").value,LB),r=band(+$("#cR").value,RB),w=+$("#cW").value,s=+$("#cS").value;$("#oL").textContent=$("#cL").value+"/40 → "+l.toFixed(1);$("#oR").textContent=$("#cR").value+"/40 → "+r.toFixed(1);$("#oW").textContent=w.toFixed(1);$("#oS").textContent=s.toFixed(1);$("#oA").textContent=(Math.floor((l+r+w+s)/4*2+.5)/2).toFixed(1);};
  $$(".calc input").forEach(function(i){i.oninput=up;});up();
};
var LB=[[39,9],[37,8.5],[35,8],[32,7.5],[30,7],[26,6.5],[23,6],[18,5.5],[16,5],[13,4.5],[10,4],[6,3.5],[0,3]],RB=[[39,9],[37,8.5],[35,8],[33,7.5],[30,7],[27,6.5],[23,6],[19,5.5],[15,5],[13,4.5],[10,4],[8,3.5],[0,3]];
function band(s,t){for(var i=0;i<t.length;i++)if(s>=t[i][0])return t[i][1];return 3;}
function head(k,t,sub,back){return'<header class="phead l-'+k+'"><div class="wrap">'+(back||"")+'<h1>'+t+'</h1>'+(sub?'<p>'+sub+'</p>':"")+'</div></header>';}
function lineHead(s,sub){return'<header class="phead slim l-'+s.l.k+'"><div class="wrap"><a class="back" href="#'+s.l.id+'">خط '+s.l.ar+'</a><h1>'+esc(s.n)+'</h1>'+(sub?'<p class="mix">'+sub+'</p>':"")+'<div class="strip">'+s.l.st.map(function(x){return'<a href="#'+x.id+'" class="z'+state(x)+(x===s?" me":"")+'" aria-label="محطة '+(x.i+1)+": "+esc(x.n)+'"><i></i></a>';}).join("")+'</div></div></header>';}
function tabs(list,on){return'<div class="tabs" role="tablist">'+list.map(function(t,i){return'<button type="button" role="tab" aria-selected="'+(i===(on||0))+'" data-tab="'+i+'">'+t+'</button>';}).join("")+'</div><div id="pane"></div>';}
function bindTabs(fns,on){var P=$("#pane"),go=function(i){hush();$$("[data-tab]").forEach(function(b,k){b.setAttribute("aria-selected",k===i);});P.innerHTML="";fns[i](P);};$$("[data-tab]").forEach(function(b,i){b.onclick=function(){go(i);};});go(on||0);return go;}
var SUB={listening:"عشر تسجيلات بلهجة بريطانية، من حجز بسيط لمحاضرة كاملة.",reading:"عشر نصوص. اضغط أي جملة لتظلّلها، وبعد ما تجاوب بورّيك وين كان الجواب.",writing:"اكتب بالمؤقّت، وشوف شو بيلاحظ المدقّق، وبعدها رتّب النموذج.",speaking:"غرفة امتحان: الممتحِنة بتسأل، وإنت بتسجّل وبتسمع حالك.",vocab:"310 كلمة بست مواضيع، ومعها ثلاث ألعاب."};
LINES.forEach(function(l){R[l.id]=function(g){
  var gd=l.id==="vocab"?D.guides.grammar:D.guides[l.id];
  app.innerHTML=head(l.k,l.ar+' <span class="en" dir="ltr">'+l.en+'</span>',SUB[l.id])+'<div class="wrap">'+tabs(["المحطات",l.id==="vocab"?"دليل القواعد":"كيف بينحل هالقسم"],g?1:0)+'</div>';
  bindTabs([function(P){P.innerHTML='<ol class="stops l-'+l.k+'">'+l.st.map(function(s){var z=state(s),b=s.q&&ST.best[s.q];return'<li class="z'+z+'"><a href="#'+s.id+'"><i></i><span><b>'+esc(s.n)+'</b><small class="mix">'+esc(s.d)+'</small></span>'+(b?'<em dir="ltr">'+b[0]+"/"+b[2]+'</em>':z===2?"<em>خلصت</em>":"")+'</a></li>';}).join("")+'</ol>';},
   function(P){P.innerHTML='<div class="prose l-'+l.k+'">'+gd+'</div>';$$("[data-say]",P).forEach(function(b){b.type="button";b.className="btn ghost";b.onclick=function(){say(b.getAttribute("data-say"),.92);};});}],g?1:0);
};});

/* توجيه */
var cur="",leave=null;
function route(){
  var h=decodeURIComponent(location.hash.slice(1))||"overview",m;if(h==="app")return;
  hush();closeSheet();if(leave){leave();leave=null;}
  cur=h;document.body.className="";
  if(m=/^(\w+)-guide$/.exec(h)&&LINE[h.split("-")[0]])R[h.split("-")[0]](true);
  else if(find(h)){var s=find(h);document.body.className="in-st";IE["st"+s.l.k](s);}
  else if(/^exam-[123]$/.test(h))IE.exam(+h.slice(5));
  else(R[h]||(h="overview",R.overview))();
  $$(".mainnav a").forEach(function(a){var n=a.getAttribute("data-n"),on=n===h||(n==="exams"&&/^exam|mock/.test(h));if(on)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});
  var t=$("h1",app);document.title=(h==="overview"||!t?"آيلتس مكثّف":t.textContent+" | آيلتس مكثّف");
  window.scrollTo(0,0);
}
function theme(){var d=document.documentElement.getAttribute("data-theme")==="dark",b=$("#themeBtn");b.innerHTML=d?'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></svg>':'<svg viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>';b.setAttribute("aria-label",d?"الوضع الفاتح":"الوضع الليلي");}
return{D:D,ST:ST,$:$,$$:$$,esc:esc,app:app,R:R,QS:QS,CTX:CTX,TYPES:TYPES,LINES:LINES,LINE:LINE,save:save,earn:earn,dayNo:dayNo,toast:toast,shuffle:shuffle,say:say,hush:hush,player:player,passage:passage,bindPassage:bindPassage,showEv:showEv,qItem:qItem,mark:mark,gradeList:gradeList,note:note,finish:finish,stepper:stepper,ticket:ticket,typeOf:typeOf,head:head,lineHead:lineHead,tabs:tabs,bindTabs:bindTabs,words:words,mmss:mmss,plain:plain,canType:canType,matches:matches,norm:norm,band:band,LB:LB,RB:RB,openSheet:openSheet,closeSheet:closeSheet,find:find,state:state,ORD:ORD,
 onLeave:function(f){leave=f;},
 start:function(){
  theme();chips();
  $("#themeBtn").onclick=function(){var n=document.documentElement.getAttribute("data-theme")==="dark"?"light":"dark";document.documentElement.setAttribute("data-theme",n);try{localStorage.setItem("ielts-theme",n);}catch(e){}theme();};
  $("#skip").onclick=function(e){e.preventDefault();app.focus();};
  $("#resetAll").onclick=function(){openSheet('<h2>نمسح كل تقدّمك؟</h2><p>العلامات والبطاقات والمقالات على هالجهاز رح تروح، وما بترجع.</p><div class="row"><button type="button" class="btn danger" id="yesReset">امسح كل إشي</button><button type="button" class="btn ghost" data-close>لا، خلّيه</button></div>');$("#yesReset").onclick=function(){try{localStorage.removeItem(KEY);}catch(e){}location.hash="";location.reload();};};
  window.addEventListener("hashchange",route);
  var w=innerWidth,rt;window.addEventListener("resize",function(){if(innerWidth===w)return;w=innerWidth;clearTimeout(rt);rt=setTimeout(drawMap,150);});
  route();
 }};
})();
