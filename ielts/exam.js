/* الامتحانات الكاملة واختبار المستوى */
"use strict";
(function(){
var I=IE,D=I.D,ST=I.ST,$=I.$,$$=I.$$,esc=I.esc,app=I.app,QS=I.QS;
I.R.exams=function(){
  app.innerHTML=I.head("X","الامتحانات الكاملة","ثلاث امتحانات بالحجم الحقيقي: 40 سؤال استماع، 40 قراءة، مقال، ومحادثة.")+'<div class="wrap"><div class="doors">'+D.exams.map(function(e){var h=ST.exams.filter(function(x){return +x.n===e.n;}),b=h.length?h[h.length-1]:null,part=e.L.concat(e.R).some(function(p){return Object.keys(ST.ans[p.id]||{}).length;});
    return'<a class="door" href="#exam-'+e.n+'"><span>الامتحان</span><b>'+e.n+'</b><span>'+(b?'آخر علامة <strong dir="ltr">L '+I.band(b.l,I.LB).toFixed(1)+' · R '+I.band(b.r,I.RB).toFixed(1)+'</strong>':part?"بلّشت فيه":"لسا ما دخلته")+'</span></a>';}).join("")+'</div><div class="note">الاستماع بينسمع مرة وحدة، والقراءة إلها 60 دقيقة. إجاباتك بتنحفظ إذا طلعت بالنص. وبدك تعرف مستواك بسرعة؟ <a href="#mock">اختبار المستوى</a> 20 سؤال بربع ساعة.</div>'+
    (ST.exams.length?'<h2>سجل علاماتك</h2><div class="tblwrap"><table><tr><th>التاريخ</th><th>الامتحان</th><th>استماع</th><th>قراءة</th></tr>'+ST.exams.slice().reverse().map(function(x){return'<tr><td dir="ltr">'+x.d+'</td><td>'+x.n+'</td><td dir="ltr">'+x.l+'/40 <b>'+I.band(x.l,I.LB).toFixed(1)+'</b></td><td dir="ltr">'+x.r+'/40 <b>'+I.band(x.r,I.RB).toFixed(1)+'</b></td></tr>';}).join("")+'</table></div>':"")+'</div>';
};
I.exam=function(n){
  var E=D.exams[n-1],heard={},left={R:3600},tm=null,sec=0,all=E.L.concat(E.R);
  var S=E.L.map(function(p,i){return{k:"L",p:p,start:i*10,t:"استماع "+(i+1)};}),off=0;
  E.R.forEach(function(p,i){S.push({k:"R",p:p,start:off,t:"قراءة "+(i+1)});off+=p.qs.length;});
  S.push({k:"W",t:"كتابة"},{k:"S",t:"محادثة"},{k:"X",t:"النتيجة"});
  I.onLeave(function(){clearInterval(tm);});
  var has=all.some(function(p){return Object.keys(ST.ans[p.id]||{}).length;});
  app.innerHTML=I.head("X","الامتحان "+n,"ساعتين وربع تقريباً إذا عملته كامل.",'<a class="back" href="#exams">كل الامتحانات</a>')+'<div class="wrap"><ul class="rules"><li><b>استماع</b> أربع أقسام، كل تسجيل مرة وحدة.</li><li><b>قراءة</b> ثلاث نصوص بـ60 دقيقة.</li><li><b>كتابة</b> '+esc(E.w.name)+'، '+(E.w.task===1?"20":"40")+' دقيقة.</li><li><b>محادثة</b> '+esc(E.s.name)+'، مع الممتحِنة.</li></ul><div class="row"><button type="button" class="btn go l-X" id="st">'+(has?"كمّل من وين وقفت":"ادخل القاعة")+'</button>'+(has?'<button type="button" class="btn ghost" id="nw">ابدأ من جديد</button>':"")+'</div></div>';
  $("#st").onclick=function(){hall(firstOpen());};
  if($("#nw"))$("#nw").onclick=function(){all.forEach(function(p){delete ST.ans[p.id];});I.save();hall(0);};
  function firstOpen(){for(var i=0;i<7;i++)if(Object.keys(ST.ans[S[i].p.id]||{}).length<S[i].p.qs.length)return i;return 7;}
  function hall(i){
    document.body.className="in-ex";
    app.innerHTML='<div class="exbar"><h1 class="vh">الامتحان '+n+'</h1><div class="exnav" role="tablist">'+S.map(function(s,k){return'<button type="button" role="tab" class="l-'+s.k+'" data-i="'+k+'">'+s.t+'</button>';}).join("")+'</div><b class="clock" id="xc" dir="ltr"></b></div><div class="wrap" id="xp"></div>';
    $$(".exnav button").forEach(function(b,k){b.onclick=function(){go(k);};});go(i);
  }
  function go(i){
    I.hush();sec=i;var s=S[i],P=$("#xp"),p=s.p;clearInterval(tm);$("#xc").textContent="";
    $$(".exnav button").forEach(function(b,k){b.setAttribute("aria-selected",k===i);if(k===i)b.scrollIntoView({inline:"center",block:"nearest"});if(S[k].p){var a=Object.keys(ST.ans[S[k].p.id]||{}).length;b.classList.toggle("done",a>=S[k].p.qs.length);}});
    window.scrollTo(0,0);
    var next='<div class="row"><button type="button" class="btn go l-X" id="nx">'+(i<8?"كمّل: "+S[i+1].t:"شوف النتيجة")+'</button></div>';
    var qs=function(){return'<div class="qs">'+p.qs.map(function(_,k){return I.qItem(p.id,k,{start:s.start});}).join("")+'</div>'+next;};
    if(s.k==="L"){
      P.innerHTML='<h2>القسم '+(i+1)+': '+esc(p.name)+'</h2><p class="hint">اقرأ الأسئلة أول، وبعدها شغّل.</p><div class="dock" id="dock"></div>'+qs();
      if(heard[i])$("#dock").innerHTML='<div class="player once"><span class="oncetag">هالقسم انسمع. كمّل من ملاحظاتك</span></div>';else{I.player($("#dock"),p,true);$("#dock .pp").addEventListener("click",function(){heard[i]=1;});}
    }else if(s.k==="R"){
      P.innerHTML='<h2>النص '+(i-3)+': '+esc(p.name)+'</h2>'+I.splitHTML(p);$(".qcol",P).innerHTML=qs();I.bindSplit(P);
      var dr=function(){var c=$("#xc");if(!c)return clearInterval(tm);c.textContent=I.mmss(left.R);if(left.R<=0){clearInterval(tm);I.toast("خلص وقت القراءة");}};dr();tm=setInterval(function(){left.R--;dr();},1000);
    }else if(s.k==="W"){
      P.innerHTML='<div id="wp"></div><details class="fold"><summary>النموذج باند 9. افتحه بعد ما تخلّص</summary><div class="inside">'+I.modelHTML(E.w.model,E.w.note)+'</div></details>'+next;
      I.editor($("#wp"),"ex"+n+"Essay",E.w.q,E.w.task===1?150:250,E.w.task===1?20:40,E.w.data?'<p class="data" dir="ltr">'+E.w.data+'</p>':"");
    }else if(s.k==="S"){P.innerHTML='<div id="sp"></div>'+next;I.room($("#sp"),I.cueQs(E.s),{id:"speaking-"+(n+5),title:E.s.name,how:"دقيقة تحضير، دقيقتين كلام، وبعدها ثلاث أسئلة نقاش.",hello:"Good afternoon. Please have a seat.",model:E.s.model,note:E.s.note});I.onLeave(function(){clearInterval(tm);});}
    else return report(P);
    $$(".q",P).forEach(function(f){f.setAttribute("data-live","");});
    $("#nx").onclick=function(){go(i+1);};
  }
  function sc(L){return L.reduce(function(a,p){return a+p.qs.filter(function(q,i){var v=(ST.ans[p.id]||{})[i];return v!=null&&+v===q[2];}).length;},0);}
  function report(P){
    var un=all.reduce(function(a,p){return a+p.qs.length-Object.keys(ST.ans[p.id]||{}).length;},0);
    if(un===80){P.innerHTML='<h2>لسا ما جاوبت على إشي</h2><p>ارجع لأول قسم وابدأ.</p>';return;}
    P.innerHTML='<h2>'+(un?"باقي "+un+" سؤال فاضي":"جاوبت على كل الأسئلة")+'</h2><p>'+(un?"ما في خصم على الغلط بـIELTS، فلا تترك إشي فاضي. ارجع خمّن، أو سلّم هيك.":"جاهز تشوف علامتك؟")+'</p><button type="button" class="btn go l-X" id="sb">سلّم الورقة</button>';
    $("#sb").onclick=function(){
      var L=sc(E.L),Rr=sc(E.R),t=new Date(),d=t.getDate()+"/"+(t.getMonth()+1)+"/"+t.getFullYear(),last=ST.exams[ST.exams.length-1],lb=I.band(L,I.LB),rb=I.band(Rr,I.RB);
      if(last&&String(last.n)===String(n)&&last.d===d)ST.exams.pop();ST.exams.push({n:String(n),d:d,l:L,r:Rr});ST.exams=ST.exams.slice(-20);
      var by={};all.forEach(function(p){var s=0;p.qs.forEach(function(q,i){var v=(ST.ans[p.id]||{})[i],ok=v!=null&&+v===q[2],k=I.typeOf(p.id,i);if(ok)s++;I.note(p.id,i,ok);by[k]=by[k]||[0,0];by[k][1]++;if(ok)by[k][0]++;});var o=ST.best[p.id];I.earn(Math.max(0,s-(o?o[0]:0))*2);ST.best[p.id]=[Math.max(s,o?o[0]:0),s,p.qs.length];});I.save();
      P.innerHTML='<div class="cert"><h2>نتيجة الامتحان '+n+'</h2><div class="cb"><div class="l-L"><span>Listening</span><b>'+lb.toFixed(1)+'</b><small dir="ltr">'+L+' / 40</small></div><div class="l-R"><span>Reading</span><b>'+rb.toFixed(1)+'</b><small dir="ltr">'+Rr+' / 40</small></div></div><p>تقدير حسب جداول التحويل التقريبية. الكتابة والمحادثة قيّمهم مقابل النماذج.</p></div><h2>علامتك حسب نوع السؤال</h2><ul class="bars">'+Object.keys(by).sort(function(a,b){return by[a][0]/by[a][1]-by[b][0]/by[b][1];}).map(function(k){var pc=Math.round(by[k][0]/by[k][1]*100);return'<li class="l-'+I.TYPES[k][1]+'"><div><b dir="auto">'+I.TYPES[k][0]+'</b><span dir="ltr">'+by[k][0]+" / "+by[k][1]+'</span></div><i class="bar"><i style="width:'+pc+'%"></i></i></li>';}).join("")+'</ul><div class="row"><a class="btn go l-X" href="#mistakes">صلّح أغلاطك</a></div><h2>راجع كل سؤال</h2>'+all.map(function(p){return'<details class="fold rv" data-id="'+p.id+'"><summary>'+esc(p.name)+' <span dir="ltr">'+ST.best[p.id][1]+" / "+p.qs.length+'</span></summary><div class="inside"></div></details>';}).join("");
      window.scrollTo({top:0,behavior:"smooth"});
      $$(".rv",P).forEach(function(x){x.ontoggle=function(){var b=$(".inside",x),p=I.CTX[x.getAttribute("data-id")].p;if(!x.open||b.innerHTML)return;b.innerHTML=(p.p?I.passage(p):'<div class="script" lang="en" dir="ltr">'+p.script.map(function(t){return"<p>"+t+"</p>";}).join("")+"</div>")+p.qs.map(function(_,i){return I.qItem(p.id,i,{pre:"rv"});}).join("");$$(".q",b).forEach(function(f,i){var v=(ST.ans[p.id]||{})[i];I.mark(f,p.id,i,v==null?null:+v);if(p.ev&&p.ev[i]){var e=document.createElement("button");e.type="button";e.className="mini";e.textContent="وين الجواب بالنص؟";e.onclick=function(){I.showEv(b,p.ev[i]);$(".psg",b).scrollIntoView({block:"start",behavior:"smooth"});};$(".fb",f).after(e);}});};});
    };
  }
};
/* اختبار المستوى */
I.R.mock=function(){
  var id="quiz-mock",b=ST.best[id];
  app.innerHTML=I.head("X","وين مستواك؟","20 سؤال بربع ساعة: كلمات وقواعد وفهم.")+'<div class="wrap" id="mk"><p>'+(b?'آخر مرة جبت <b dir="ltr">'+b[1]+" / "+b[2]+'</b>. ':"")+'اعمله أول يوم بدون دراسة، وعيده كل أسبوع وقارن. هاد تشخيص سريع، مش امتحان رسمي.</p><button type="button" class="btn go l-X" id="go">ابدأ العد</button></div>';
  $("#go").onclick=function(){
    var left=900,P=$("#mk"),end=false;QS[id].forEach(function(_,i){delete I.ORD[id+i];});
    P.innerHTML='<b class="clock float" id="mc" dir="ltr">15:00</b><div class="one"></div>';
    var at=0,ans={},box=$(".one",P),tm=setInterval(function(){left--;var c=$("#mc");if(!c)return clearInterval(tm);c.textContent=I.mmss(left);if(left<=0)fin();},1000);I.onLeave(function(){clearInterval(tm);});
    (function draw(){
      if(at>=QS[id].length)return fin();
      box.innerHTML='<div class="pips">'+QS[id].map(function(_,k){return'<i class="'+(k<at?"past":k===at?"now":"")+'"></i>';}).join("")+'</div>'+I.qItem(id,at,{blank:true,pre:"mk"})+'<div class="row"><button type="button" class="link" id="ps">ما بعرف، اللي بعده</button></div>';
      $$("input",box).forEach(function(x){x.onchange=function(){ans[at]=+x.value;setTimeout(function(){if(!end){at++;draw();}},220);};});
      $("#ps").onclick=function(){at++;draw();};
    })();
    function fin(){
      if(end)return;end=true;clearInterval(tm);var sc=0;ST.ans[id]={};QS[id].forEach(function(q,i){var ok=ans[i]===q[2];if(ok)sc++;if(ans[i]!=null)ST.ans[id][i]=ans[i];I.note(id,i,ok);});I.finish(id,sc);
      var m=sc>=18?["7 وفوق","ممتاز. ركّز على الامتحانات الكاملة والسرعة.","exams"]:sc>=15?["حول 6.5","قوي. ادفع بالمفردات والجمل المركّبة بالكتابة.","writing"]:sc>=12?["حول 6","أساس منيح. اشتغل على القواعد وأنواع أسئلة القراءة.","reading"]:sc>=9?["حول 5.5","امشي على أول أسبوعين بالخطة قبل أي امتحان كامل.","plan"]:["تحت 5.5","لا تستعجل. ابنِ كلمات وقواعد أول إشي.","vocab"];
      P.innerHTML='<div class="cert"><h2>مستواك التقريبي</h2><div class="cb"><div class="l-V"><span dir="ltr">'+sc+' / 20</span><b class="ar">'+m[0]+'</b></div></div><p>'+m[1]+'</p><div class="row"><a class="btn go l-X" href="#'+m[2]+'">ابدأ من هون</a><button type="button" class="btn ghost" id="ra">عيده</button></div></div><h2>راجع إجاباتك</h2>'+QS[id].map(function(_,i){return I.qItem(id,i,{pre:"rv"});}).join("");
      $$(".q",P).forEach(function(f,i){I.mark(f,id,i,ans[i]==null?null:ans[i]);});$("#ra").onclick=I.R.mock;window.scrollTo({top:0});
    }
  };
};
})();
