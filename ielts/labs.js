/* المحطات: استماع، قراءة، كتابة، محادثة، كلمات، وصفحة ضعفي */
"use strict";
(function(){
var I=IE,D=I.D,ST=I.ST,$=I.$,$$=I.$$,esc=I.esc,app=I.app,QS=I.QS;
var wrap=function(s){return'<div class="wrap">'+s+'</div>';};

/* ---------- الاستماع ---------- */
I.stL=function(s){
  var p=D.listen[s.i];
  app.innerHTML=I.lineHead(s,p.qs.length+" أسئلة. شغّل التسجيل وجاوب وإنت بتسمع.")+wrap('<div class="dock" id="dock"></div>'+I.tabs(["جاوب وإنت بتسمع","سدّ الفراغ من النص"]));
  I.player($("#dock"),p);
  var go=I.bindTabs([listenQs,cloze]);
  function listenQs(P){
    var typed=!!ST.typed,some=p.qs.some(I.canType);
    P.innerHTML=(some?'<div class="modes"><span>كيف بدك تجاوب؟</span><button type="button" aria-pressed="'+!typed+'">اختيار</button><button type="button" aria-pressed="'+typed+'">اكتبها كتابة، أصعب</button></div>':"")+'<form class="qs">'+p.qs.map(function(q,i){return I.qItem(p.id,i,{typed:typed,blank:true});}).join("")+'<div class="row"><button class="btn go l-L">صحّح</button></div></form><div id="res"></div>';
    $$(".modes button",P).forEach(function(b,i){b.onclick=function(){ST.typed=i;I.save();P.innerHTML="";listenQs(P);};});
    $("form",P).onsubmit=function(e){e.preventDefault();
      var none=p.qs.every(function(_,i){var f=$('.q[data-k="'+p.id+"|"+i+'"]',P),g=$(".gap",f);return g?!g.value.trim():!$("input:checked",f);});if(none)return I.toast("جاوب على سؤال واحد عالأقل");
      var sc=I.gradeList(P,p.id);$("form .row",P).remove();
      $("#res").innerHTML=I.ticket(sc,p.qs.length,s,'<button type="button" class="btn ghost" id="again">عيدها</button>')+'<details class="fold"><summary>نص التسجيل كامل</summary><div class="prose script" lang="en" dir="ltr">'+p.script.map(function(x){return"<p>"+x+"</p>";}).join("")+'</div></details>';
      $("#again").onclick=function(){p.qs.forEach(function(_,i){delete I.ORD[p.id+i];});P.innerHTML="";listenQs(P);window.scrollTo({top:0,behavior:"smooth"});};
      $("#res").scrollIntoView({block:"start",behavior:"smooth"});};
  }
  function cloze(P){
    var all=[],stop=/^(about|there|their|would|could|which|these|those|after|before|because|other|where|please|thank|we'll|you're|that's|i'll|i'd|yes|here)$/i;
    p.script.forEach(function(x,pi){var body=x.replace(/^<b>[^<]*<\/b>\s*/,""),re=/[A-Za-z][A-Za-z'’-]{4,}|\b\d+(?::\d+)?/g,m;while(m=re.exec(body))if(!stop.test(m[0]))all.push([pi,m.index,m[0]]);});
    var n=Math.min(12,Math.max(6,Math.floor(all.length/6))),step=all.length/n,off=Math.floor(Math.random()*step),pick=[];for(var i=0;i<n;i++){var c=all[Math.min(all.length-1,Math.floor(i*step+off))];if(pick.indexOf(c)<0)pick.push(c);}
    P.innerHTML='<p class="hint">سمّع التسجيل واكتب الكلمات الناقصة. الإملاء الغلط بالامتحان بينحسب غلط، فانتبه للحروف.</p><div class="cloze" lang="en" dir="ltr">'+p.script.map(function(x,pi){
      var nm=(x.match(/^<b>[^<]*<\/b>/)||[""])[0],body=x.replace(/^<b>[^<]*<\/b>\s*/,""),o="",at=0;pick.filter(function(c){return c[0]===pi;}).forEach(function(c){o+=esc(body.slice(at,c[1]))+'<input type="text" class="gap" data-a="'+esc(c[2])+'" style="width:'+(c[2].length+3)+'ch" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="كلمة ناقصة، '+c[2].length+' حروف">';at=c[1]+c[2].length;});return"<p>"+nm+" "+o+esc(body.slice(at))+"</p>";}).join("")+'</div><div class="row"><button type="button" class="btn go l-L" id="chk">صحّح</button><button type="button" class="btn ghost" id="new">فراغات غيرها</button></div><p class="res" id="cr" aria-live="polite"></p>';
    $$(".gap",P).forEach(function(g,i,a){g.onkeydown=function(e){if(e.key==="Enter"){e.preventDefault();(a[i+1]||$("#chk")).focus();}};});
    $("#chk").onclick=function(){var ok=0,gs=$$(".gap",P);gs.forEach(function(g){var a=g.getAttribute("data-a"),v=g.value.trim(),r=v.toLowerCase().replace("’","'")===a.toLowerCase().replace("’","'");g.classList.remove("ok","no");g.classList.add(r?"ok":"no");if(r)ok++;else{g.value=a;g.title="كتبت: "+(v||"ولا إشي");g.style.width=(a.length+3)+"ch";}g.disabled=true;});I.earn(ok);ST.x["c-"+p.id]=[ok,gs.length];I.save();$("#cr").innerHTML="<b>"+ok+" من "+gs.length+".</b> الأحمر هو اللي راح عليك، وكتبنالك الصح مكانه.";this.hidden=true;};
    $("#new").onclick=function(){P.innerHTML="";cloze(P);};
  }
};

/* ---------- القراءة ---------- */
var ZI='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg>';
function splitHTML(p){return'<div class="split"><div class="pcol"><button type="button" class="mini zoom" aria-label="كبّر النص">'+ZI+'</button>'+I.passage(p)+'</div><div class="qcol"></div></div>';}
function bindSplit(P){I.bindPassage(P);var z=$(".zoom",P);if(z)z.onclick=function(){var on=$(".split",P).classList.toggle("big");z.setAttribute("aria-label",on?"صغّر النص":"كبّر النص");};}
I.splitHTML=splitHTML;I.bindSplit=bindSplit;
I.stR=function(s){
  var p=D.read[s.i];
  app.innerHTML=I.lineHead(s,'<span class="en" dir="ltr">'+esc(p.title)+'</span>')+wrap(I.tabs(["الأسئلة","وصّل العناوين"]));
  var go=I.bindTabs([function(P){
    P.innerHTML=splitHTML(p);bindSplit(P);var q=$(".qcol",P);
    (function run(){I.stepper(q,p.qs.map(function(_,i){return[p.id,i];}),{root:P,done:function(r,n){I.finish(p.id,r);q.innerHTML=I.ticket(r,n,s,'<button type="button" class="btn ghost" id="hd">وصّل العناوين</button><button type="button" class="btn ghost" id="again">عيدها</button>');$("#again").onclick=function(){p.qs.forEach(function(_,i){delete I.ORD[p.id+i];});run();};$("#hd").onclick=function(){go(1);window.scrollTo(0,0);};}});})();
  },heads]);
  function heads(P){
    var H=I.shuffle(p.h[0].concat(p.h[1])),put={},act=0;
    P.innerHTML='<p class="hint">اختار لكل فقرة عنوانها. في عنوانين زيادة ما إلهم مكان.</p><div class="heads"><div class="bank" lang="en" dir="ltr">'+H.map(function(h,i){return'<button type="button" class="hchip" data-h="'+i+'">'+esc(h)+'</button>';}).join("")+'</div><div class="paras" lang="en" dir="ltr">'+p.p.map(function(ss,i){return'<div class="para"><button type="button" class="slot" data-s="'+i+'"></button><p>'+(p.lab?'<b class="lab">'+"ABCDEFG"[i]+"</b>":"")+ss.join(" ")+'</p></div>';}).join("")+'</div></div><div class="row"><button type="button" class="btn go l-R" id="chk" disabled>صحّح العناوين</button></div><div id="res"></div>';
    function draw(){$$(".slot",P).forEach(function(b,i){var h=put[i];b.className="slot"+(h!=null?" full":"")+(act===i?" act":"");b.textContent=h!=null?H[h]:act===i?"Choose a heading for this paragraph":"Tap to choose this paragraph";});$$(".hchip",P).forEach(function(b,i){b.classList.toggle("used",Object.keys(put).some(function(k){return put[k]===i;}));});$("#chk").disabled=Object.keys(put).length<p.p.length;}
    $$(".slot",P).forEach(function(b,i){b.onclick=function(){if(put[i]!=null)delete put[i];act=i;draw();};});
    $$(".hchip",P).forEach(function(b,i){b.onclick=function(){Object.keys(put).forEach(function(k){if(put[k]===i)delete put[k];});put[act]=i;for(var k=0;k<p.p.length;k++)if(put[k]==null){act=k;break;}if(k===p.p.length)act=-1;draw();};});
    $("#chk").onclick=function(){var ok=0;$$(".slot",P).forEach(function(b,i){var r=H[put[i]]===p.h[0][i];b.disabled=true;b.classList.add(r?"ok":"no");if(r)ok++;else b.insertAdjacentHTML("afterend",'<p class="right">'+esc(p.h[0][i])+'</p>');});$$(".hchip",P).forEach(function(b){b.disabled=true;});I.earn(ok*2);var y=ST.ty.main=ST.ty.main||[0,0];y[0]+=ok;y[1]+=p.p.length;ST.x["h-"+p.id]=[ok,p.p.length];I.save();this.hidden=true;$("#res").innerHTML='<p class="res"><b>'+ok+" من "+p.p.length+".</b> "+(ok===p.p.length?"مسكت الفكرة الرئيسية بكل فقرة.":"العنوان الصح مكتوب بالأخضر تحت الغلط. لاحظ إنه بيغطي الفقرة كلها.")+'</p><button type="button" class="btn ghost" id="ah">من جديد</button>';$("#ah").onclick=function(){P.innerHTML="";heads(P);};};
    draw();
  }
};

/* ---------- الكتابة ---------- */
var LINK=["however","moreover","furthermore","in addition","for example","for instance","therefore","as a result","consequently","although","while","whereas","on the other hand","in contrast","nevertheless","in conclusion","overall","firstly","secondly","finally","because","due to","despite","in spite of","such as","by contrast","similarly","admittedly","to sum up"];
var ERR=[[/\b(informations|advices|researches|knowledges|equipments|homeworks|furnitures|evidences)\b/gi,"كلمة ما بتنجمع","$1 ما إلها جمع: احذف الـ s."],[/\bpeople (is|was|has)\b/gi,"people جمع","people بتاخد are / were / have."],[/\bpeoples\b/gi,"people","people لحالها جمع، بدون s."],[/\bin the other hand\b/gi,"حرف جر","الصح: on the other hand."],[/\bdiscuss about\b/gi,"حرف جر زيادة","discuss بدون about."],[/\bdepend (of|in|from)\b/gi,"حرف جر","الصح: depend on."],[/\binterested (on|at|about)\b/gi,"حرف جر","الصح: interested in."],[/\bmore (better|easier|cheaper|bigger|faster|healthier|worse)\b/gi,"مقارنة مضاعفة","احذف more."],[/\baccording to me\b/gi,"ترجمة حرفية","الصح: in my view / in my opinion."],[/\b(don't|can't|won't|isn't|aren't|doesn't|didn't|it's|i'm|there's|that's|wouldn't|couldn't|shouldn't)\b/gi,"اختصار","بالمقال الرسمي اكتبها كاملة، مثل do not."],[/\b(a lot of|lots of|kids|stuff|gonna|wanna|guys|awesome)\b/gi,"كلمة عامية","بدّلها بإشي أكاديمي، مثل many أو children."],[/(^|[.!?]\s+)(and|but|so)\b/gi,"بداية جملة","لا تبدأ جملة أكاديمية بـ And أو But أو So."],[/\bi\b(?!['’.])/g,"حرف كبير","الضمير I دايماً كبير."],[/[.!?]\s+[a-z]/g,"حرف كبير","أول الجملة بحرف كبير."]];
function analyse(t,need){
  var w=I.words(t),low=" "+t.toLowerCase().replace(/\s+/g," ")+" ",ps=t.split(/\n+/).filter(function(x){return x.trim();}).length;
  var lk=LINK.filter(function(l){return new RegExp("\\b"+l+"\\b").test(low);}),cnt={};(t.toLowerCase().match(/[a-z]{5,}/g)||[]).forEach(function(x){cnt[x]=(cnt[x]||0)+1;});
  var rep=Object.keys(cnt).filter(function(k){return cnt[k]>=5&&cnt[k]/w>.02&&!/^(their|there|which|these|would|could|should|because|about|other|people|while)$/.test(k);}).sort(function(a,b){return cnt[b]-cnt[a];}).slice(0,4);
  var sen=t.split(/[.!?]+/).filter(function(x){return I.words(x)>1;}),long=sen.filter(function(x){return I.words(x)>40;}).length,avg=sen.length?Math.round(w/sen.length):0;
  var er=[];ERR.forEach(function(e){(t.match(e[0])||[]).slice(0,3).forEach(function(m){er.push([m.trim(),e[1],e[2].replace("$1",m.trim())]);});});
  return{w:w,need:need,ps:ps,lk:lk,rep:rep.map(function(k){return[k,cnt[k]];}),long:long,avg:avg,er:er.slice(0,8)};
}
function editor(P,key,q,need,mins,extra){
  var left=mins*60,tm=null;
  P.innerHTML='<div class="wq" lang="en" dir="ltr">'+q+'</div>'+(extra||"")+'<div class="wgrid"><div><div class="wbar"><button type="button" class="btn go l-W" id="wt">ابدأ '+mins+' دقيقة</button><b class="clock" id="wc" dir="ltr">'+I.mmss(left)+'</b></div><label class="vh" for="ed">مقالك بالإنجليزي</label><textarea id="ed" lang="en" dir="ltr" spellcheck="false" placeholder="Start with one sentence that puts the question in your own words."></textarea><div class="meter"><i></i><span id="wm"></span></div></div><aside class="coach" aria-live="off"><h2>شو ملاحظ المدقّق</h2><div id="co"></div><p class="small">تنبيهات آلية بسيطة، مش علامة. المصحّح الحقيقي بيقرأ المعنى كمان.</p></aside></div>';
  var ed=$("#ed");ed.value=ST.text[key]||"";
  function run(){
    var r=analyse(ed.value,need);$("#wm").textContent=r.w+" من "+need+" كلمة";$(".meter i").style.width=Math.min(100,r.w/need*100)+"%";$(".meter").classList.toggle("full",r.w>=need);
    var li=function(ok,t){return'<li class="'+(ok?"y":"")+'">'+t+'</li>';};
    $("#co").innerHTML=!r.w?'<p>ابدأ اكتب، وهون بتطلعلك الملاحظات أول بأول.</p>':'<ul class="ck">'+li(r.w>=need,r.w>=need?"الطول كافي":"ناقصك "+(need-r.w)+" كلمة")+li(r.ps>=4,r.ps>=4?"أربع فقرات أو أكثر":"عندك "+r.ps+" من 4 فقرات. افصل بسطر جديد")+li(r.lk.length>=4,"روابط مختلفة: "+r.lk.length+(r.lk.length?' <span class="en" dir="ltr">('+r.lk.slice(0,6).join(", ")+')</span>':"")+(r.lk.length<4?". حاول توصل 4":""))+li(!r.long&&r.avg>=10,r.long?"في "+r.long+" جملة أطول من 40 كلمة. اقسمها":"متوسط الجملة "+r.avg+" كلمة"+(r.avg<10?". ادمج جمل قصيرة بـ which أو because":""))+'</ul>'+(r.rep.length?'<p>كلمات كررتها: '+r.rep.map(function(x){return'<span class="wtag en" dir="ltr">'+x[0]+" ×"+x[1]+'</span>';}).join(" ")+'</p>':"")+(r.er.length?'<ul class="ers">'+r.er.map(function(e){return'<li><b class="en" dir="ltr">'+esc(e[0])+'</b><span class="mix">'+e[2]+'</span></li>';}).join("")+'</ul>':"");
  }
  ed.oninput=function(){ST.text[key]=ed.value;I.save();run();};run();
  $("#wt").onclick=function(){if(tm){clearInterval(tm);tm=null;this.textContent="كمّل";return;}this.textContent="وقّف المؤقّت";ed.focus();var b=this;tm=setInterval(function(){if(!$("#wc"))return clearInterval(tm);left--;$("#wc").textContent=I.mmss(left);if(left<=0){clearInterval(tm);tm=null;b.disabled=true;b.textContent="خلص الوقت";}},1000);};
}
function modelHTML(m,note){return'<div class="model" lang="en" dir="ltr">'+m.map(function(x){return"<p>"+x+"</p>";}).join("")+'</div>'+(note?'<div class="note mix">'+note+'</div>':"");}
function orderGame(P,m){
  var o=I.shuffle(m.map(function(_,i){return i;}));if(o.every(function(x,i){return x===i;}))o.push(o.shift());var pick=[];
  P.innerHTML='<p class="hint">هاي فقرات نموذج باند 9 بس مخربطة. اضغطهم بالترتيب الصح: من المقدمة للخاتمة.</p><div class="ord" lang="en" dir="ltr">'+o.map(function(k){return'<button type="button" data-i="'+k+'"><i></i><span>'+m[k]+'</span></button>';}).join("")+'</div><div class="row"><button type="button" class="btn go l-W" id="chk" disabled>صحّح الترتيب</button><button type="button" class="btn ghost" id="rs">امسح</button></div><p class="res" id="or" aria-live="polite"></p>';
  var dr=function(){$$(".ord button",P).forEach(function(b){var n=pick.indexOf(+b.getAttribute("data-i"));b.classList.toggle("on",n>=0);$("i",b).textContent=n>=0?n+1:"";});$("#chk").disabled=pick.length<m.length;};
  $$(".ord button",P).forEach(function(b){b.onclick=function(){var i=+b.getAttribute("data-i"),n=pick.indexOf(i);if(n>=0)pick.splice(n,1);else pick.push(i);dr();};});
  $("#rs").onclick=function(){P.innerHTML="";orderGame(P,m);};
  $("#chk").onclick=function(){var ok=pick.filter(function(x,i){return x===i;}).length;$$(".ord button",P).forEach(function(b){var i=+b.getAttribute("data-i");b.classList.add(pick.indexOf(i)===i?"ok":"no");});if(ok===m.length){I.earn(4);$("#or").innerHTML="<b>ترتيب كامل.</b> لاحظ كيف كل فقرة بتبدأ بجملة بتقول عن شو رح تحكي.";$("#chk").hidden=true;}else $("#or").innerHTML="<b>"+ok+" من "+m.length+" بمكانهم.</b> دوّر على كلمات الربط بأول كل فقرة: On the other hand، In conclusion.";};
}
I.editor=editor;I.modelHTML=modelHTML;
I.stW=function(s){
  var b=D.bank[s.i],need=b.task===1?150:250,key="bank"+(s.i+1);
  app.innerHTML=I.lineHead(s,esc(b.type)+" · "+need+" كلمة على الأقل")+wrap(I.tabs(["اكتب","رتّب النموذج","النموذج باند 9"]));
  I.bindTabs([function(P){editor(P,key,b.q,need,b.task===1?20:40,b.extra);if(ST.text.essayBox)P.insertAdjacentHTML("beforeend",'<details class="fold"><summary>مقالك القديم عن البلاستيك</summary><div class="model" lang="en" dir="ltr">'+ST.text.essayBox.split(/\n+/).map(function(x){return"<p>"+esc(x)+"</p>";}).join("")+'</div></details>');},function(P){orderGame(P,b.model);},function(P){
    var w=I.words(ST.text[key]);P.innerHTML=(w<40?'<div class="gate"><p>الأفضل تكتب محاولتك أول. النموذج بيفيدك لما تقارنه بكتابتك.</p><button type="button" class="btn ghost" id="sh">ورّيني إياه هلأ</button></div>':"")+'<div id="md"'+(w<40?" hidden":"")+'><div class="wq" lang="en" dir="ltr">'+b.q+"</div>"+(b.extra||"")+modelHTML(b.model,b.note)+'</div>';if($("#sh"))$("#sh").onclick=function(){$("#md").hidden=false;$(".gate").remove();};}]);
};

/* ---------- المحادثة: الغرفة ---------- */
var FACE='<svg class="ex" viewBox="0 0 220 200" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path class="wallp" d="M0 0h220v200H0z"/><path d="M150 22h46v58h-46z" fill="var(--room2)"/><path d="M173 22v58M150 50h46" stroke="var(--room)" stroke-width="4"/><path d="M70 88c-8-52 14-70 40-70s50 18 42 72l4 34H64z" fill="#3A2320"/><path d="M52 200c0-46 22-60 58-60s58 14 58 60z" fill="#0E1440"/><path d="M92 128h36v22l-18 16-18-16z" fill="#C98F6C"/><path d="M86 143l24 26 24-26 8 6-26 51h-12L78 149z" fill="#fff"/><ellipse cx="110" cy="88" rx="33" ry="41" fill="#DDA683"/><path d="M76 82c4-34 24-40 34-40 14 0 32 8 34 40-12-6-20-16-24-26-8 14-26 22-44 26z" fill="#3A2320"/><g class="eyes"><circle cx="97" cy="90" r="3.6" fill="#1B1210"/><circle cx="123" cy="90" r="3.6" fill="#1B1210"/></g><g fill="none" stroke="#0E1440" stroke-width="2.6"><circle cx="97" cy="90" r="11"/><circle cx="123" cy="90" r="11"/><path d="M108 90h4"/></g><path d="M110 94l-3 10h6" fill="none" stroke="#B37653" stroke-width="2.4"/><ellipse class="mouth" cx="110" cy="115" rx="9" ry="2.6" fill="#8E2F33"/></svg>';
var recs=[];
function room(P,qs,o){
  var at=0,media=null,log=[],tm=null,rec=null,ctx=null,phase="",raf=null;
  recs.forEach(function(u){URL.revokeObjectURL(u);});recs=[];
  function stopAll(){clearInterval(tm);cancelAnimationFrame(raf);if(rec&&rec.state!=="inactive"){rec.onstop=null;rec.stop();}rec=null;if(ctx){ctx.close();ctx=null;}if(media){media.getTracks().forEach(function(t){t.stop();});media=null;}}
  I.onLeave(stopAll);
  P.innerHTML='<div class="booth"><div class="scene">'+FACE+'<p class="bubble" id="bb" lang="en" dir="ltr"></p></div><div class="panel" id="pn"></div></div><div id="rv"></div>';
  $("#bb").textContent=o.hello;
  $("#pn").innerHTML='<h2>'+o.title+'</h2><p>'+o.how+'</p><p class="small">التسجيل بيضل على جهازك، وبينمحى لما تطلع من الصفحة.</p><button type="button" class="btn go l-S" id="in">جاهز، ابدأ</button>';
  $("#in").onclick=function(){this.disabled=true;
    var g=navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder?navigator.mediaDevices.getUserMedia({audio:true}):Promise.reject();
    g.then(function(m){media=m;},function(){I.toast("ما قدرنا نفتح الميكروفون. كمّل بالمؤقّت واحكي بصوت عالي.");}).then(function(){if($("#pn"))ask();});};
  function talk(t,then){$("#bb").textContent=t;$(".ex",P).classList.add("talk");I.say(t,.95,function(){var e=$(".ex",P);if(!e||!e.isConnected)return;e.classList.remove("talk");then&&then();});}
  function ask(){
    if(at>=qs.length)return review();var q=qs[at],asked=false;
    var ready=function(){if(asked)return;asked=true;q.prep?prep(q):recPanel(q);};
    $("#pn").innerHTML='<p class="small">'+(qs.length>1?"السؤال "+(at+1)+" من "+qs.length:"")+'</p>'+(q.pts?cue(q):"")+'<p>الممتحِنة بتسأل…</p><button type="button" class="btn ghost" id="sk">قرأته، يلا</button>';
    $("#sk").onclick=function(){I.hush();$(".ex",P).classList.remove("talk");ready();};
    talk(q.t,ready);
  }
  function cue(q){return'<div class="cue" lang="en" dir="ltr"><b>'+esc(q.t)+'</b><p>You should say:</p><ul>'+q.pts.map(function(x){return"<li>"+x+"</li>";}).join("")+'</ul></div>';}
  function count(sec,el,done){var l=sec;$(el).textContent=I.mmss(l);clearInterval(tm);tm=setInterval(function(){if(!$(el))return clearInterval(tm);l--;$(el).textContent=I.mmss(l);if(l<=0){clearInterval(tm);done();}},1000);}
  function prep(q){
    $("#pn").innerHTML=cue(q)+'<div class="wbar"><b class="clock" id="ck" dir="ltr"></b><span>دقيقة تحضير. دوّن رؤوس أقلام بس.</span></div><textarea id="nt" lang="en" dir="ltr" rows="3" aria-label="ملاحظاتك" placeholder="grandfather, piano, 30 min a day"></textarea><button type="button" class="btn go l-S" id="gg">خلص، بدي أحكي</button>';
    var g=function(){clearInterval(tm);q.notes=$("#nt")?$("#nt").value:"";recPanel(q);};count(60,"#ck",g);$("#gg").onclick=g;
  }
  function recPanel(q){
    clearInterval(tm);var t0=Date.now(),chunks=[],mine=null,voiced=0,pauses=0,sil=0,ticks=0,base=.008;
    $("#pn").innerHTML=(q.pts?cue(q)+(q.notes?'<p class="nts" lang="en" dir="ltr">'+esc(q.notes)+'</p>':""):"")+'<div class="onair'+(media?"":" off")+'"><i></i><b class="clock" id="ck" dir="ltr">0:00</b><span>'+(media?"عم نسجّل. احكي":"احكي بصوت عالي")+'</span></div><div class="lv" aria-hidden="true">'+new Array(25).join("<i></i>")+'</div><p class="small">هدفك '+(q.sec>=60?"دقيقة ونص لدقيقتين":q.sec+" ثانية تقريباً")+'</p><button type="button" class="btn go l-S" id="dn">خلّصت</button>';
    if(media){
      try{mine=rec=new MediaRecorder(media);rec.ondataavailable=function(e){if(e.data.size)chunks.push(e.data);};rec.start();}catch(e){mine=rec=null;}
      try{var AC=window.AudioContext||window.webkitAudioContext;ctx=ctx||new AC();var an=ctx.createAnalyser(),src=ctx.createMediaStreamSource(media),buf=new Float32Array(1024);an.fftSize=1024;src.connect(an);var bars=$$(".lv i",P),lastT=0,hist=[];
        (function loop(ts){if(!$("#dn"))return src.disconnect();raf=requestAnimationFrame(loop);if(ts-lastT<100)return;lastT=ts;an.getFloatTimeDomainData(buf);var s=0;for(var i=0;i<1024;i++)s+=buf[i]*buf[i];s=Math.sqrt(s/1024);ticks++;if(s<base)base=base*.9+s*.1;var on=s>Math.max(.012,base*2.5);if(on){voiced++;if(sil>=20&&voiced>5)pauses++;sil=0;}else sil++;hist.push(s);if(hist.length>24)hist.shift();bars.forEach(function(b,i){b.style.height=Math.max(6,Math.min(100,(hist[i]||0)*700))+"%";});})(0);}catch(e){}
    }
    tm=setInterval(function(){var s=Math.floor((Date.now()-t0)/1000);if(!$("#ck"))return clearInterval(tm);$("#ck").textContent=I.mmss(s);$("#ck").classList.toggle("hit",s>=q.sec*.75);if(s>=q.sec*(q.sec>=60?1:2))end();},250);
    var over=false;function end(){if(over)return;over=true;clearInterval(tm);var dur=Math.round((Date.now()-t0)/1000),en={q:q,dur:dur,pauses:pauses,talk:ticks?voiced/ticks:null,url:null};log.push(en);
      var nx=function(){at++;if($("#pn"))ask();};
      if(mine&&mine.state!=="inactive"){mine.onstop=function(){if(chunks.length){en.url=URL.createObjectURL(new Blob(chunks,{type:mine.mimeType}));recs.push(en.url);}nx();};mine.stop();}else nx();}
    $("#dn").onclick=end;
  }
  function review(){
    stopAll();var sf=ST.sp[o.id]||{};
    $("#bb").textContent="Thank you. That is the end of the speaking test.";
    var says=function(e){var a=[];a.push("حكيت "+I.mmss(e.dur)+(e.dur<e.q.sec*.5?". قصيرة: زيد سبب ومثال":e.dur>=e.q.sec*.75?". طول منيح":""));if(e.talk!=null&&e.url)a.push(e.pauses?"وقفت أكثر من ثانيتين "+(e.pauses===1?"مرة":e.pauses===2?"مرتين":e.pauses+" مرات"):"بدون وقفات طويلة");return a.join(" · ");};
    $("#pn").innerHTML='<h2>خلّصت. اسمع حالك</h2><p>لا تستحي من صوتك. اسمع مرة وحدة وركّز على إشي واحد: وين وقفت؟</p>';
    $("#rv").innerHTML='<ol class="recs">'+log.map(function(e){return'<li><p lang="en" dir="ltr"><b>'+esc(e.q.t)+'</b></p>'+(e.url?'<audio controls src="'+e.url+'"></audio>':"")+'<p class="small">'+says(e)+'</p></li>';}).join("")+'</ol><fieldset class="self"><legend>قيّم حالك بصدق</legend>'+["جاوبت أكثر من جملة بكل سؤال","أعطيت سبب أو مثال","ما كررت نفس الكلمة كثير","الأزمنة كانت صح","كان في ناس بتفهم علي من أول مرة"].map(function(t,i){return'<label><input type="checkbox" value="'+i+'"'+((sf.self||[]).indexOf(i)>=0?" checked":"")+'><span>'+t+'</span></label>';}).join("")+'</fieldset><div class="row"><button type="button" class="btn go l-S" id="sv">احفظ وخلّص المحطة</button><button type="button" class="btn ghost" id="ag">جرّب كمان مرة</button></div>'+(o.model?'<details class="fold"><summary>نموذج باند 8. قارن فيه</summary><div class="inside">'+modelHTML(o.model,o.note)+'<button type="button" class="btn ghost" id="sm">اسمع النموذج</button></div></details>':"")+(o.tips||"");
    $("#sv").onclick=function(){var had=!!ST.sp[o.id];ST.sp[o.id]={d:I.dayNo(),n:log.length,t:log.reduce(function(a,e){return a+e.dur;},0),self:$$(".self input",P).map(function(c,i){return c.checked?i:-1;}).filter(function(i){return i>=0;})};I.earn(had?2:8);I.save();var s=I.find(o.id),n=s&&s.l.st[s.i+1];$("#rv").insertAdjacentHTML("afterbegin",'<div class="ticket"><div class="tk-n"><b>'+log.length+'</b><span>إجابات</span></div><div><h3>المحطة صارت على خريطتك</h3><p>بدك تنزّل التسجيل؟ من قائمة مشغّل الصوت، قبل ما تطلع.</p><div class="row">'+(n?'<a class="btn go" href="#'+n.id+'">المحطة الجاي: '+n.n+'</a>':"")+'<a class="btn ghost" href="#overview">الخريطة</a></div></div></div>');this.disabled=true;$(".ticket",P).scrollIntoView({block:"center",behavior:"smooth"});};
    $("#ag").onclick=function(){room(P,qs,o);};
    if($("#sm"))$("#sm").onclick=function(){I.say(o.model.join(" ").replace(/<[^>]+>/g,""),.92);};
  }
}
I.room=room;
var PH='<div class="note mix"><b>عبارات بتفتحلك الجملة:</b><ul lang="en" dir="ltr"><li>That\'s an interesting question. I\'d say…</li><li>It depends to a large extent on…</li><li>A prime example of this is…</li><li>Having said that…</li></ul></div>';
I.cueQs=function(c){return[{t:c.q,pts:c.pts,prep:1,sec:120}].concat(c.p3.map(function(t){return{t:t,sec:45};}));};
I.stS=function(s){
  app.innerHTML=I.lineHead(s,s.part===1?"Part 1 · أربع أسئلة، كل جواب 20 لـ30 ثانية":s.part===2?"Part 2 وبعدها أسئلة Part 3":"Part 3 · ثلاث أسئلة نقاش")+wrap('<div id="pane"></div>');
  var P=$("#pane");
  if(s.part===1)room(P,D.p1.slice(s.i*4,s.i*4+4).map(function(t){return{t:t,sec:25};}),{id:s.id,title:"أربع أسئلة عنك",how:"جاوب بجملتين لثلاث: الجواب، والسبب، وتفصيلة. لا تحفظ.",hello:"Good morning. Please have a seat.",tips:PH});
  else if(s.part===2)room(P,I.cueQs(s.c),{id:s.id,title:s.n,how:"دقيقة تحضير، بعدها دقيقتين كلام، وبعدها ثلاث أسئلة نقاش عن نفس الموضوع.",hello:"Now I'm going to give you a topic.",model:s.c.model,note:s.c.note});
  else room(P,D.p3.slice(s.i===8?0:3,s.i===8?3:6).map(function(t){return{t:t,sec:45};}),{id:s.id,title:"نقاش",how:"رأيك، وسببه، ومثال، وبعدها مقارنة أو نتيجة. حوالي 45 ثانية لكل سؤال.",hello:"Let's discuss some general questions.",tips:PH});
};

/* ---------- الكلمات ---------- */
var GAP=[0,1,3,7,16,35];
function due(set){var t=I.dayNo(),d=[],f=[];set.forEach(function(v){var c=ST.cards[v[0]];if(!c)f.push(v);else if(c[1]<=t)d.push(v);});return{d:d,f:f};}
function cards(P,set,all){
  var q=due(set),t=I.dayNo(),done=ST.newDay===t?ST.newN||0:0,Q=q.d.concat(q.f.slice(0,all?Math.max(0,12-done):12)),tot=Q.length;
  (function draw(){
    var known=set.filter(function(v){return ST.cards[v[0]];}).length;
    if(!Q.length){P.innerHTML='<div class="ticket"><div class="tk-n"><b>'+known+'</b><span>من '+set.length+'</span></div><div><h3>خلّصت بطاقات اليوم</h3><p>اللي عرفتها بترجعلك بعد يوم، وبعدين 3 أيام، وبعدين أسبوع.</p>'+(q.f.length>12||all&&known<set.length?'<button type="button" class="btn go l-V" id="mr">بدي 12 كلمة كمان</button>':"")+'</div></div>';if($("#mr"))$("#mr").onclick=function(){ST.newDay=t;ST.newN=0;I.save();cards(P,set,all);};return;}
    var v=Q[0];
    P.innerHTML='<p class="hint">باقي '+Q.length+'. اضغط البطاقة لتشوف المعنى، وبعدها اسحبها: يمين عرفتها، شمال لأ.</p><div class="deck"><div class="cbg"></div><button type="button" class="fcard" id="fc" aria-expanded="false"><span class="fw" lang="en" dir="ltr">'+esc(v[0])+'</span><span class="fp" lang="en" dir="ltr">'+esc(v[1])+'</span><span class="fm">'+esc(v[2])+'</span><span class="fe" lang="en" dir="ltr">'+esc(v[3])+'</span></button></div><div class="row mid"><button type="button" class="btn yes" data-k="1" disabled>عرفتها</button><button type="button" class="btn ghost" id="sy">اسمعها</button><button type="button" class="btn nope" data-k="0" disabled>ما عرفتها</button></div>';
    var c=$("#fc"),open=false,x0=null,dx=0,moved=false;
    $("#sy").onclick=function(){I.say(v[0],.85);};
    c.onclick=function(){if(moved){moved=false;return;}if(open)return;open=true;c.classList.add("open");c.setAttribute("aria-expanded","true");$$("[data-k]",P).forEach(function(b){b.disabled=false;});};
    c.onpointerdown=function(e){if(!open)return;x0=e.clientX;moved=false;c.setPointerCapture(e.pointerId);};
    c.onpointermove=function(e){if(x0==null)return;dx=e.clientX-x0;if(Math.abs(dx)>6)moved=true;c.style.transform="translateX("+dx+"px) rotate("+dx/18+"deg)";c.classList.toggle("ry",dx>40);c.classList.toggle("rn",dx<-40);};
    c.onpointerup=c.onpointercancel=function(){if(x0==null)return;x0=null;if(Math.abs(dx)>90)ans(dx>0);else{c.style.transform="";c.classList.remove("ry","rn");}dx=0;};
    $$("[data-k]",P).forEach(function(b){b.onclick=function(){ans(b.getAttribute("data-k")==="1");};});
    var went=false;function ans(ok){if(went)return;went=true;var k=ST.cards[v[0]];if(!k){if(ST.newDay!==t){ST.newDay=t;ST.newN=0;}ST.newN=(ST.newN||0)+1;}var lv=ok?Math.min(5,(k?k[0]:0)+1):0;ST.cards[v[0]]=[lv,t+GAP[lv]];I.earn(ok?1:0);c.classList.add(ok?"outy":"outn");setTimeout(function(){if(!c.isConnected)return;Q.shift();if(!ok)Q.push(v);draw();},220);}
  })();
}
function pairs(P,set){
  var w=I.shuffle(set.slice()).slice(0,6),t0=Date.now(),sel=null,left=6,miss=0,col=function(k){return I.shuffle(w.map(function(_,i){return i;})).map(function(i){return'<button type="button" data-i="'+i+'" data-s="'+k+'"'+(k?' lang="en" dir="ltr"':"")+'>'+esc(k?w[i][0]:w[i][2])+'</button>';}).join("");};
  P.innerHTML='<p class="hint">كلمة ومعناها. خلّصهم بأسرع وقت.</p><div class="pairs"><div>'+col(1)+'</div><div>'+col(0)+'</div></div><p class="res" id="pr" aria-live="polite"></p>';
  $$(".pairs button",P).forEach(function(b){b.onclick=function(){if(!sel||sel.getAttribute("data-s")===b.getAttribute("data-s")){if(sel)sel.classList.remove("sel");sel=sel===b?null:b;if(sel)sel.classList.add("sel");return;}
    var a=sel;sel=null;a.classList.remove("sel");if(a.getAttribute("data-i")===b.getAttribute("data-i")){[a,b].forEach(function(x){x.classList.add("ok");x.disabled=true;});if(!--left){var s=Math.round((Date.now()-t0)/1000),bt=ST.x.pair;if(!bt||s<bt)ST.x.pair=s;I.earn(3);$("#pr").innerHTML="<b>خلّصتهم بـ"+s+" ثانية"+(miss?"، و"+miss+" غلطات":" وبدون ولا غلطة")+".</b> "+(bt&&s>=bt?"رقمك القياسي "+bt+" ثانية.":"رقم جديد إلك!")+' <button type="button" class="btn go l-V" id="pa">كمان جولة</button>';$("#pa").onclick=function(){pairs(P,set);};}}
    else{miss++;[a,b].forEach(function(x){x.classList.remove("shake");void x.offsetWidth;x.classList.add("shake");});}};});
}
function spell(P,set){
  var w=I.shuffle(set.filter(function(v){return!/ \/ /.test(v[0]);})).slice(0,8),at=0,ok=0,miss=[];
  (function draw(){
    if(at>=w.length){I.earn(ok);P.innerHTML='<div class="ticket"><div class="tk-n" dir="ltr"><b>'+ok+'</b><span>/ '+w.length+'</span></div><div><h3>'+(ok===w.length?"إملاء نظيف":"هدول راجع تهجئتهم")+'</h3><p class="en" dir="ltr">'+miss.map(function(v){return v[0];}).join(" · ")+'</p><button type="button" class="btn go l-V" id="sa">كمان جولة</button></div></div>';$("#sa").onclick=function(){spell(P,set);};return;}
    var v=w[at];P.innerHTML='<p class="hint">اسمع واكتب. '+(at+1)+' من '+w.length+'</p><form class="spell"><button type="button" class="bigplay l-V" aria-label="اسمع الكلمة"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l6 5V4L8 9zM17 8c2 2 2 6 0 8M19.500 5c4 4 4 10 0 14"/></svg></button><p>'+esc(v[2])+'</p><input type="text" lang="en" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="اكتب الكلمة" placeholder="'+v[0].replace(/[a-z]/gi,"·")+'"><button class="btn go l-V">تأكّد</button><p class="res" aria-live="polite"></p></form>';
    var f=$(".spell",P),inp=$("input",f),chk=false;$(".bigplay",f).onclick=function(){I.say(v[0],.8);};I.say(v[0],.8);inp.focus({preventScroll:true});
    f.onsubmit=function(e){e.preventDefault();if(chk){at++;return draw();}if(!inp.value.trim())return;chk=true;var r=inp.value.trim().toLowerCase()===v[0].toLowerCase();inp.classList.add(r?"ok":"no");if(r)ok++;else miss.push(v);$(".res",f).innerHTML=r?"<b>صح.</b>":'الصح: <b class="en" dir="ltr">'+esc(v[0])+"</b>";$(".btn",f).textContent="اللي بعدها";};
  })();
}
function sent(P,set){
  var pool=set.map(function(v){var m=new RegExp("\\b"+v[0].replace(/[^a-z ]/gi,"").slice(0,Math.max(4,v[0].length-2))+"[a-z]*(?: "+"\\b)?","i").exec(v[3]);return m&&v[0].indexOf(" ")<0?[v,m[0].trim()]:null;}).filter(Boolean),w=I.shuffle(pool.slice()).slice(0,8),at=0,ok=0;
  (function draw(){
    if(at>=w.length){I.earn(ok);P.innerHTML='<div class="ticket"><div class="tk-n" dir="ltr"><b>'+ok+'</b><span>/ '+w.length+'</span></div><div><h3>خلصت الجولة</h3><p>الكلمة بجملتها بتثبت أكثر من الكلمة لحالها.</p><button type="button" class="btn go l-V" id="sa">كمان جولة</button></div></div>';$("#sa").onclick=function(){sent(P,set);};return;}
    var x=w[at],v=x[0],same=pool.filter(function(p){return p[0]!==v&&p[0][1]===v[1];}),op=I.shuffle([v].concat(I.shuffle((same.length>=3?same:pool.filter(function(p){return p[0]!==v;})).slice()).slice(0,3).map(function(p){return p[0];})));
    P.innerHTML='<p class="hint">أي كلمة بتكمّل الجملة؟ '+(at+1)+' من '+w.length+'</p><p class="bigs" lang="en" dir="ltr">'+esc(v[3]).replace(x[1],'<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>')+'</p><div class="opts" lang="en" dir="ltr">'+op.map(function(o,i){return'<button type="button" class="opt" data-i="'+i+'">'+esc(o[0])+'</button>';}).join("")+'</div><p class="res" aria-live="polite"></p>';
    $$(".opt",P).forEach(function(b,i){b.onclick=function(){var r=op[i]===v;if(r)ok++;$$(".opt",P).forEach(function(z,k){z.disabled=true;z.classList.toggle("ok",op[k]===v);});if(!r)b.classList.add("no");$("u",P).textContent=x[1];$(".res",P).innerHTML=(r?"<b>صح.</b> ":"")+'<span class="en" dir="ltr">'+esc(v[0])+"</span>: "+esc(v[2])+' <button type="button" class="btn go l-V" id="sn">كمّل</button>';$("#sn").onclick=function(){at++;draw();};$("#sn").focus({preventScroll:true});};});
  })();
}
function list(P,set){
  P.innerHTML='<label class="vh" for="vs">ابحث</label><input type="search" id="vs" class="search" placeholder="ابحث بالعربي أو الإنجليزي"><ul class="wl" id="wl"></ul>';
  var dr=function(){var q=$("#vs").value.trim().toLowerCase(),r=set.filter(function(v){return!q||v[0].toLowerCase().indexOf(q)>=0||v[2].indexOf(q)>=0;});$("#wl").innerHTML=r.map(function(v){var c=ST.cards[v[0]];return'<li><button type="button" data-w="'+esc(v[0])+'"><b lang="en" dir="ltr">'+esc(v[0])+'</b><span>'+esc(v[2])+'</span><small lang="en" dir="ltr">'+esc(v[3])+'</small><i class="lvl" aria-label="'+(c?"مستوى "+c[0]+" من 5":"جديدة")+'" style="--n:'+(c?c[0]:0)+'"></i></button></li>';}).join("")||"<li>ما في كلمة بهالاسم.</li>";};
  $("#vs").oninput=dr;$("#wl").onclick=function(e){var b=e.target.closest("[data-w]");if(b)I.say(b.getAttribute("data-w"),.85);};dr();
}
var VT=["بطاقات","وصّل","اكتب اللي بتسمعه","كمّل الجملة","كل الكلمات"];
function vtabs(set,all){I.bindTabs([function(P){cards(P,set,all);},function(P){pairs(P,set);},function(P){spell(P,set);},function(P){sent(P,set);},function(P){list(P,set);}]);}
I.stV=function(s){
  if(s.t){app.innerHTML=I.lineHead(s,s.d)+wrap(I.tabs(VT));return vtabs(D.vocab.filter(function(v){return v[4]===s.t;}));}
  app.innerHTML=I.lineHead(s,s.d)+wrap(s.q==="quiz-grammar"?I.tabs(["التمارين","دليل القواعد"]):'<div id="pane"></div>');
  var run=function(P){I.stepper(P,QS[s.q].map(function(_,i){return[s.q,i];}),{done:function(r,n){I.finish(s.q,r);P.innerHTML=I.ticket(r,n,s,'<button type="button" class="btn ghost" id="again">عيدها</button>');$("#again").onclick=function(){QS[s.q].forEach(function(_,i){delete I.ORD[s.q+i];});run(P);};}});};
  if(s.q==="quiz-grammar")I.bindTabs([run,function(P){P.innerHTML='<div class="prose l-V">'+D.guides.grammar+'</div>';}]);else run($("#pane"));
};
I.R.cards=function(){var d=due(D.vocab).d.length;app.innerHTML=I.head("V","بطاقاتي",d?"عندك "+d+" للمراجعة اليوم، وبعدها كلمات جديدة.":"12 كلمة جديدة كل يوم، من كل المواضيع.")+wrap(I.tabs(VT));vtabs(D.vocab,true);};

/* ---------- ضعفي ---------- */
I.R.mistakes=function(){
  var T=I.TYPES,ks=Object.keys(T),wr=Object.keys(ST.wr),seen=ks.filter(function(k){return ST.ty[k]&&ST.ty[k][1];}).sort(function(a,b){return ST.ty[a][0]/ST.ty[a][1]-ST.ty[b][0]/ST.ty[b][1];}),weak=seen.filter(function(k){return ST.ty[k][1]>=3;})[0];
  app.innerHTML=I.head("W","وين ضعفي؟",seen.length?"محسوبة من كل سؤال جاوبته بالموقع، حسب نوع السؤال.":"حل أول تمرين، وهون بيبيّن أي نوع أسئلة بيضيّع علاماتك.")+wrap('<div id="ms">'+
   (weak&&ST.ty[weak][0]<ST.ty[weak][1]?'<section class="weak l-'+T[weak][1]+'"><p>أكثر نوع بيضيّع علاماتك</p><h2 dir="auto">'+T[weak][0]+'</h2><p>'+T[weak][2]+'</p><button type="button" class="btn go" data-type="'+weak+'">تدرّب على 8 أسئلة من هالنوع</button></section>':"")+
   '<section><h2>أغلاطك المعلّقة: '+wr.length+'</h2><p>كل غلطة بتضل هون لحد ما تجاوبها صح.</p>'+(wr.length?'<button type="button" class="btn go" id="fix">صلّح '+(wr.length>10?"10 منها":"أغلاطك")+' هلأ</button>':"")+'</section><section><h2>قوتك بكل نوع</h2><ul class="bars">'+ks.map(function(k){var y=ST.ty[k],pc=y&&y[1]?Math.round(y[0]/y[1]*100):null;return'<li class="l-'+T[k][1]+'"><div><b dir="auto">'+T[k][0]+'</b><span>'+(pc==null?"لسا ما جرّبت":'<b dir="ltr">'+pc+'%</b> من '+y[1])+'</span></div><i class="bar"><i style="width:'+(pc||0)+'%"></i></i><button type="button" class="link" data-type="'+k+'">تدرّب</button></li>';}).join("")+'</ul></section></div>');
  var run=function(items,title){
    if(!items.length)return I.toast("ما في أسئلة هون هلأ");
    var M=$("#ms");M.innerHTML='<h2 dir="auto">'+title+'</h2><div class="split"><div class="pcol"></div><div class="qcol"></div></div>';window.scrollTo({top:0});
    var pc=$(".pcol",M),sp=$(".split",M);
    I.stepper($(".qcol",M),items,{root:M,solo:true,ctx:function(id,p,c){I.hush();pc.innerHTML="";sp.className="split"+(c.k==="V"?" solo":c.k==="L"?" aud":"");if(c.k==="R"){pc.innerHTML=I.passage(p);I.bindPassage(pc);}else if(c.k==="L"){pc.innerHTML='<h3>'+esc(p.name)+'</h3><div></div>';I.player($("div",pc),p);}},done:function(r,n){I.hush();sp.className="split solo";pc.innerHTML="";$(".qcol",M).innerHTML='<div class="ticket"><div class="tk-n" dir="ltr"><b>'+r+'</b><span>/ '+n+'</span></div><div><h3>'+(r===n?"صلّحتهم كلهم":"صلّحت "+r+". الباقي بيضل بالقائمة")+'</h3><button type="button" class="btn go" id="bk">ارجع لصفحة ضعفي</button></div></div>';$("#bk").onclick=I.R.mistakes;I.earn(r);}});
  };
  if($("#fix"))$("#fix").onclick=function(){var by=wr.map(function(k){var a=k.split("|");return[a[0],+a[1]];}).filter(function(a){return QS[a[0]]&&QS[a[0]][a[1]];}).slice(0,10);run(by,"تصليح الأغلاط");};
  $$("[data-type]").forEach(function(b){b.onclick=function(){var k=b.getAttribute("data-type"),A=[];Object.keys(QS).forEach(function(id){QS[id].forEach(function(_,i){if(I.typeOf(id,i)===k&&!(I.CTX[id].ex&&!ST.best[id]))A.push([id,i]);});});I.shuffle(A);A.sort(function(x,y){var r=function(z){var w=ST.wr[z[0]+"|"+z[1]],a=(ST.ans[z[0]]||{})[z[1]];return w?0:a==null?1:2;};return r(x)-r(y);});A=A.slice(0,8).sort(function(x,y){return x[0]<y[0]?-1:x[0]>y[0]?1:x[1]-y[1];});run(A,I.TYPES[k][0]);};});
};
})();
