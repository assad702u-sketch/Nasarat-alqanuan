/* محرّك القواعد: تصريف الأفعال وتصحيح الجمل */
(function(){
var DICT=FR.DICT,VERBS1=FR.V1,VERBS2=FR.V2,VERBS3=FR.V3;
var PRONOUNS=["je","tu","il / elle","nous","vous","ils / elles"];
var PRONOUNS_AR=["أنا","أنت","هو / هي","نحن","أنتم","هم / هنّ"];
function conj1(v){
  var inf=v[0], stem=inf.slice(0,-2), o=v[3]||{};
  var sing=stem, nous, ils;
  if(inf==="appeler"||inf==="épeler"){ sing=stem+"l"; ils=stem+"lent"; nous=stem+"ons"; }
  else if(inf==="acheter"){ sing=stem.replace(/e([^e]*)$/,"è$1"); ils=sing+"ent"; nous=stem+"ons"; }
  else if(/(préférer|répéter|compléter)$/.test(inf)){ sing=stem.replace(/é([^é]*)$/,"è$1"); ils=sing+"ent"; nous=stem+"ons"; }
  else if(inf==="payer"||inf==="employer"){ sing=stem.slice(0,-1)+"i"; ils=sing+"ent"; nous=stem+"ons"; }
  else if(/ger$/.test(inf)){ ils=stem+"ent"; nous=stem+"eons"; }
  else if(/cer$/.test(inf)){ ils=stem+"ent"; nous=stem.slice(0,-1)+"çons"; }
  else { ils=stem+"ent"; nous=stem+"ons"; }
  var forms=[sing+"e",sing+"es",sing+"e",nous,stem+"ez",ils];
  var stemPron=o.stem||(v[2].slice(-2)==="يه"?v[2].slice(0,-2):v[2]);
  var prons=[stemPron,stemPron,stemPron,o.nous||(stemPron+"ون"),v[2],stemPron];
  return {forms:forms,prons:prons,refl:!!o.r,disp:o.disp||inf};
}
function conj2(v){
  var stem=v[0].slice(0,-2);
  var forms=[stem+"is",stem+"is",stem+"it",stem+"issons",stem+"issez",stem+"issent"];
  var sp=v[2].slice(0,-2);
  var prons=[sp+"ي",sp+"ي",sp+"ي",sp+"يسون",sp+"يسيه",sp+"يس"];
  return {forms:forms,prons:prons,refl:false,disp:v[0]};
}
function conj3(v){
  return {forms:v[3].split(" "),prons:v[4].split(" "),refl:false,disp:v[0]};
}
function reflTok(i,form){
  var base=["me","te","se","nous","vous","se"][i];
  if(/^[aeiouyàâéèêëîïôùûh]/i.test(form)&&i!==3&&i!==4) return base.charAt(0)+"'"+form;
  return base+" "+form;
}
/* ---------- مصرّف الأفعال ---------- */
var ETRE_AUX={"aller":1,"arriver":1,"entrer":1,"rentrer":1,"rester":1,"retourner":1,"tomber":1,"monter":1,"descendre":1,"partir":1,"sortir":1,"venir":1,"revenir":1,"devenir":1,"convenir":1,"naître":1,"mourir":1,"passer":1};
var PP_MAP={"accueillir":"accueilli","aller":"allé","apprendre":"appris","attendre":"attendu","avoir":"eu","boire":"bu","comprendre":"compris","confondre":"confondu","connaître":"connu","convenir":"convenu","courir":"couru","croire":"cru","découvrir":"découvert","devenir":"devenu","devoir":"dû","dire":"dit","dormir":"dormi","écrire":"écrit","être":"été","faire":"fait","falloir":"fallu","lire":"lu","mettre":"mis","mourir":"mort","naître":"né","neiger":"neigé","offrir":"offert","ouvrir":"ouvert","partir":"parti","peindre":"peint","permettre":"permis","plaire":"plu","pleuvoir":"plu","pouvoir":"pu","prendre":"pris","recevoir":"reçu","répondre":"répondu","revenir":"revenu","savoir":"su","servir":"servi","sortir":"sorti","venir":"venu","vivre":"vécu","voir":"vu","vouloir":"voulu",
"envoyer":"envoyé","suivre":"suivi","tenir":"tenu","obtenir":"obtenu","appartenir":"appartenu","souffrir":"souffert","cueillir":"cueilli","rire":"ri","sourire":"souri","conduire":"conduit","construire":"construit","traduire":"traduit","produire":"produit","décrire":"décrit","promettre":"promis","battre":"battu","craindre":"craint","éteindre":"éteint","joindre":"joint","paraître":"paru","disparaître":"disparu","valoir":"valu","apercevoir":"aperçu","décevoir":"déçu","suffire":"suffi","vendre":"vendu","perdre":"perdu","entendre":"entendu","descendre":"descendu","défendre":"défendu","rendre":"rendu","monter":"monté","tomber":"tombé","retourner":"retourné"};
var FUT_MAP={"être":"ser","avoir":"aur","aller":"ir","faire":"fer","pouvoir":"pourr","vouloir":"voudr","venir":"viendr","revenir":"reviendr","devenir":"deviendr","convenir":"conviendr","voir":"verr","savoir":"saur","devoir":"devr","recevoir":"recevr","apercevoir":"apercevr","décevoir":"décevr","mourir":"mourr","courir":"courr","envoyer":"enverr","falloir":"faudr","pleuvoir":"pleuvr","valoir":"vaudr","tenir":"tiendr","obtenir":"obtiendr","appartenir":"appartiendr","cueillir":"cueiller","accueillir":"accueiller","connaître":"connaîtr","paraître":"paraîtr","disparaître":"disparaîtr","naître":"naîtr","plaire":"plair","suffire":"suffir"};
/* أفعال شاذة إضافية: [المصدر, المعنى, اللفظ, الحاضر, اسم المفعول] */
var EXTRA_IRREG=[
["envoyer","يرسل","أونڤواييه","envoie envoies envoie envoyons envoyez envoient","envoyé"],
["suivre","يتبع","سويڤر","suis suis suit suivons suivez suivent","suivi"],
["tenir","يمسك / يمسك بـ","تونير","tiens tiens tient tenons tenez tiennent","tenu"],
["obtenir","يحصل على","أوبتونيـر","obtiens obtiens obtient obtenons obtenez obtiennent","obtenu"],
["appartenir","ينتمي إلى","آبارتونير","appartiens appartiens appartient appartenons appartenez appartiennent","appartenu"],
["souffrir","يعاني","سوفْرير","souffre souffres souffre souffrons souffrez souffrent","souffert"],
["cueillir","يقطف","كويير","cueille cueilles cueille cueillons cueillez cueillent","cueilli"],
["rire","يضحك","رير","ris ris rit rions riez rient","ri"],
["sourire","يبتسم","سورير","souris souris sourit sourions souriez sourient","souri"],
["conduire","يقود","كوندوير","conduis conduis conduit conduisons conduisez conduisent","conduit"],
["construire","يبني","كونسترْوير","construis construis construit construisons construisez construisent","construit"],
["traduire","يترجم","ترادوير","traduis traduis traduit traduisons traduisez traduisent","traduit"],
["produire","يُنتج","برودوير","produis produis produit produisons produisez produisent","produit"],
["décrire","يصف","ديكرير","décris décris décrit décrivons décrivez décrivent","décrit"],
["promettre","يَعِد","برومِيتر","promets promets promet promettons promettez promettent","promis"],
["battre","يضرب / يهزم","باتر","bats bats bat battons battez battent","battu"],
["craindre","يخشى","كرانْدر","crains crains craint craignons craignez craignent","craint"],
["éteindre","يطفئ","إيتانْدر","éteins éteins éteint éteignons éteignez éteignent","éteint"],
["joindre","يصل / ينضمّ إلى","جوانْدر","joins joins joint joignons joignez joignent","joint"],
["paraître","يبدو","باريتر","parais parais paraît paraissons paraissez paraissent","paru"],
["disparaître","يختفي","ديسباريتر","disparais disparais disparaît disparaissons disparaissez disparaissent","disparu"],
["valoir","يساوي / يستحق","ڤالوار","vaux vaux vaut valons valez valent","valu"],
["apercevoir","يلمح / يرى","آبيرسوڤوار","aperçois aperçois aperçoit apercevons apercevez aperçoivent","aperçu"],
["décevoir","يخيّب الأمل","ديسوڤوار","déçois déçois déçoit décevons décevez déçoivent","déçu"],
["suffire","يكفي","سوفير","suffis suffis suffit suffisons suffisez suffisent","suffi"]
];
/* أفعال منتظمة إضافية معروفة: [المصدر, المعنى, اللفظ, مجموعة] */
var EXTRA_REG=[
["bavarder","يدردش","باڤارديه","er"],["casser","يكسر","كاسيه","er"],["commander","يطلب","كومونديه","er"],
["comparer","يقارن","كومباريه","er"],["décider","يقرّر","ديسيديه","er"],["demander","يسأل / يطلب","دومونديه","er"],
["dépenser","يصرف","ديبونسيه","er"],["désirer","يرغب","ديزيريه","er"],["dessiner","يرسم","ديسينيه","er"],
["donner","يعطي","دونيه","er"],["espérer","يأمل","إيسبيريه","er"],["essayer","يحاول / يجرّب","إيساييه","er"],
["fumer","يدخّن","فوميه","er"],["garder","يحفظ / يحرس","غارديه","er"],["imaginer","يتخيّل","إيماجينيه","er"],
["jeter","يرمي","جوتيه","er"],["laver","يغسل","لاڤيه","er"],["lever","يرفع","لوڤيه","er"],
["monter","يصعد","مونتيه","er"],["montrer","يُري","مونتريه","er"],["nettoyer","ينظّف","نيتواييه","er"],
["oublier","ينسى","أوبلييه","er"],["porter","يحمل / يلبس","بورتيه","er"],["pousser","يدفع","بوسيه","er"],
["promener","ينزّه","برومُنيه","er"],["proposer","يقترح","بروبوزيه","er"],["quitter","يغادر / يترك","كيتيه","er"],
["raconter","يحكي","راكونتيه","er"],["réparer","يُصلح","ريباريه","er"],["réserver","يحجز","ريزيرڤيه","er"],
["retourner","يعود / يرجع","روتورنيه","er"],["rêver","يحلم","ريڤيه","er"],["sauter","يقفز","سوتيه","er"],
["sembler","يبدو","سومبليه","er"],["signer","يوقّع","سينييه","er"],["sonner","يرنّ","سونييه","er"],
["souhaiter","يتمنّى","سويتيه","er"],["tomber","يسقط / يقع","تومبيه","er"],["toucher","يلمس","توشيه","er"],
["tourner","يدور / يلفّ","تورنيه","er"],["traverser","يعبر","تراڤيرسيه","er"],["voler","يطير / يسرق","ڤوليه","er"],
["voter","يصوّت","ڤوتيه","er"],["dîner","يتعشّى","دينيه","er"],["déjeuner","يتناول الغداء","ديجونيه","er"],
["applaudir","يصفّق","آبلودير","ir"],["atterrir","يهبط (طائرة)","آتيرير","ir"],["avertir","يحذّر","آڤيرتير","ir"],
["bâtir","يبني","باتير","ir"],["bondir","يقفز","بوندير","ir"],["désobéir","يعصي","ديزوبيير","ir"],
["divertir","يسلّي","ديڤيرتير","ir"],["établir","يؤسّس","إيتابلير","ir"],["fleurir","يُزهر","فلورير","ir"],
["fournir","يوفّر","فورنير","ir"],["garantir","يضمن","غارونتير","ir"],["grandir","يكبر","غروندير","ir"],
["grossir","يسمن","غروسير","ir"],["guérir","يشفى / يشفي","غيرير","ir"],["maigrir","ينحف","ميغرير","ir"],
["nourrir","يغذّي","نورير","ir"],["obéir","يطيع","أوبيير","ir"],["punir","يعاقب","بونير","ir"],
["ralentir","يبطئ","رالونتير","ir"],["réagir","يتفاعل","رياجير","ir"],["réfléchir","يفكّر ملياً","ريفليشير","ir"],
["réussir","ينجح","ريوسير","ir"],["rougir","يحمرّ خجلاً","روجير","ir"],["saisir","يمسك / يقبض","سيزير","ir"],
["salir","يوسّخ","سالير","ir"],["vieillir","يشيخ","ڤييير","ir"],["vomir","يتقيّأ","ڤومير","ir"],
["vendre","يبيع","ڤونْدر","re"],["perdre","يخسر / يفقد","بيردر","re"],["entendre","يسمع","أونتونْدر","re"],
["descendre","ينزل","ديسونْدر","re"],["défendre","يدافع / يمنع","ديفونْدر","re"],["rendre","يعيد / يرجع شيئاً","رونْدر","re"],
["mordre","يعضّ","موردر","re"],["fondre","يذوب","فونْدر","re"],["dépendre","يعتمد على","ديبونْدر","re"]
];
var REFL_EXTRA=[["se lever","يستيقظ / ينهض","سو لوڤيه","lever"],["se coucher","ينام / يذهب للنوم","سو كوشيه","coucher"],["se laver","يغتسل","سو لاڤيه","laver"],["s'habiller","يلبس ملابسه","سابييه","habiller"],["se promener","يتنزّه","سو برومُنيه","promener"],["se dépêcher","يستعجل","سو ديبيشيه","dépêcher"]];
function frPron(w){
  var s=String(w).toLowerCase().replace(/[()]/g,"");
  s=s.replace(/eau/g,"أو").replace(/au/g,"أو").replace(/ou/g,"أو").replace(/oi/g,"وا")
     .replace(/ai|ei|è|ê/g,"يه").replace(/é/g,"يه").replace(/eu/g,"أو")
     .replace(/an|en/g,"ون").replace(/on/g,"ون").replace(/in|ain|ein/g,"ان").replace(/un/g,"ان")
     .replace(/ch/g,"ش").replace(/gn/g,"ني").replace(/ill/g,"يي").replace(/qu/g,"ك").replace(/gu/g,"غ")
     .replace(/c(?=[eiéèy])/g,"س").replace(/g(?=[eiéèy])/g,"ج")
     .replace(/a/g,"ا").replace(/i|y/g,"ي").replace(/o/g,"و").replace(/u/g,"و")
     .replace(/e$/,"").replace(/e/g,"و")
     .replace(/b/g,"ب").replace(/c/g,"ك").replace(/d/g,"د").replace(/f/g,"ف").replace(/g/g,"غ")
     .replace(/h/g,"").replace(/j/g,"ج").replace(/k/g,"ك").replace(/l/g,"ل").replace(/m/g,"م")
     .replace(/n/g,"ن").replace(/p/g,"ب").replace(/q/g,"ك").replace(/r/g,"ر").replace(/s/g,"س")
     .replace(/t/g,"ت").replace(/v/g,"ڤ").replace(/w/g,"و").replace(/x/g,"كس").replace(/z/g,"ز")
     .replace(/ç/g,"س").replace(/à|â/g,"ا").replace(/î|ï/g,"ي").replace(/ô/g,"و").replace(/ù|û/g,"و").replace(/ë/g,"يه").replace(/'/g,"");
  s=s.replace(/([stdx])$/,"").replace(/رر/g,"ر").replace(/وو/g,"و");
  return s||"اسمعها بالسماعة";
}
function presentEr(inf){
  var stem=inf.slice(0,-2), sing=stem, nous, ils;
  if(/(appeler|épeler|jeter)$/.test(inf)){ sing=stem+stem.slice(-1); ils=sing+"ent"; nous=stem+"ons"; }
  else if(/(acheter|lever|promener|mener)$/.test(inf)){ sing=stem.replace(/e([^e]*)$/,"è$1"); ils=sing+"ent"; nous=stem+"ons"; }
  else if(/é[^é]*er$/.test(inf)){ sing=stem.replace(/é([^é]*)$/,"è$1"); ils=sing+"ent"; nous=stem+"ons"; }
  else if(/yer$/.test(inf)){ sing=stem.slice(0,-1)+"i"; ils=sing+"ent"; nous=stem+"ons"; }
  else if(/ger$/.test(inf)){ ils=stem+"ent"; nous=stem+"eons"; }
  else if(/cer$/.test(inf)){ ils=stem+"ent"; nous=stem.slice(0,-1)+"çons"; }
  else { ils=stem+"ent"; nous=stem+"ons"; }
  return [sing+"e",sing+"es",sing+"e",nous,stem+"ez",ils];
}
function presentIr2(inf){ var st=inf.slice(0,-2); return [st+"is",st+"is",st+"it",st+"issons",st+"issez",st+"issent"]; }
function presentRe(inf){ var st=inf.slice(0,-2); return [st+"s",st+"s",st,st+"ons",st+"ez",st+"ent"]; }
function verbInfo(raw){
  var inf=String(raw||"").trim().toLowerCase().replace(/\s+/g," ");
  if(!inf) return null;
  var refl=false, base=inf;
  var m=inf.match(/^(se |s')(.+)$/);
  if(m){ refl=true; base=m[2]; }
  var i, v;
  for(i=0;i<VERBS1.length;i++){ v=VERBS1[i]; if(v[0]===base){ var c1=conj1(v); return {inf:inf,base:base,meaning:v[1],pron:v[2],present:c1.forms,refl:refl||c1.refl,known:true,group:"المجموعة الأولى (-er) من أفعال الموقع"}; } }
  for(i=0;i<VERBS2.length;i++){ v=VERBS2[i]; if(v[0]===base){ return {inf:inf,base:base,meaning:v[1],pron:v[2],present:conj2(v).forms,refl:refl,known:true,group:"المجموعة الثانية (-ir) من أفعال الموقع"}; } }
  for(i=0;i<VERBS3.length;i++){ v=VERBS3[i]; if(v[0]===base){ return {inf:inf,base:base,meaning:v[1],pron:v[2],present:conj3(v).forms,refl:refl,known:true,group:"المجموعة الثالثة (شاذ) من أفعال الموقع"}; } }
  for(i=0;i<EXTRA_IRREG.length;i++){ v=EXTRA_IRREG[i]; if(v[0]===base){ return {inf:inf,base:base,meaning:v[1],pron:v[2],present:v[3].split(" "),pp:v[4],refl:refl,known:true,group:"فعل شاذ شائع (قائمة مدمجة)"}; } }
  for(i=0;i<EXTRA_REG.length;i++){ v=EXTRA_REG[i]; if(v[0]===base){
    var pres=v[3]==="er"?presentEr(base):(v[3]==="ir"?presentIr2(base):presentRe(base));
    return {inf:inf,base:base,meaning:v[1],pron:v[2],present:pres,refl:refl,known:true,group:"منتظم -"+v[3]+" (قائمة A1 مدمجة)"};
  } }
  for(i=0;i<REFL_EXTRA.length;i++){ v=REFL_EXTRA[i]; if(inf===v[0]||base===v[3]&&refl){ return {inf:v[0],base:v[3],meaning:v[1],pron:v[2],present:presentEr(v[3]),refl:true,known:true,group:"فعل منعكس منتظم -er"}; } }
  /* فعل جديد منتظم الشكل */
  if(/^[a-zàâéèêëîïôùûç'-]+$/.test(base)&&base.length>=4){
    if(/er$/.test(base)&&base!=="aller") return {inf:inf,base:base,meaning:"(فعل منتظم -er — معناه غير موجود بقاموس الموقع)",pron:frPron(base),present:presentEr(base),refl:refl,known:false,regular:"er",group:"منتظم -er حسب القاعدة"};
    if(/ir$/.test(base)) return {inf:inf,base:base,meaning:"(فعل -ir — صرّفناه كمنتظم مجموعة ثانية حسب القاعدة، ومعناه غير موجود بقاموس الموقع)",pron:frPron(base),present:presentIr2(base),refl:refl,known:false,regular:"ir",group:"منتظم -ir (مجموعة ثانية) حسب القاعدة"};
    if(/re$/.test(base)) return {inf:inf,base:base,meaning:"(فعل منتظم -re — معناه غير موجود بقاموس الموقع)",pron:frPron(base),present:presentRe(base),refl:refl,known:false,regular:"re",group:"منتظم -re حسب القاعدة"};
  }
  return {unknown:true,inf:inf};
}
function ppOf(info){
  if(info.pp) return info.pp;
  if(PP_MAP[info.base]) return PP_MAP[info.base];
  if(/er$/.test(info.base)) return info.base.slice(0,-2)+"é";
  if(/ir$/.test(info.base)) return info.base.slice(0,-2)+"i";
  if(/re$/.test(info.base)) return info.base.slice(0,-2)+"u";
  return info.base;
}
function futStemOf(info){
  if(FUT_MAP[info.base]) return FUT_MAP[info.base];
  if(/re$/.test(info.base)) return info.base.slice(0,-1);
  /* se lever ← lèver-، appeler ← appeller-، payer ← paier-، بس préférer بتضل é */
  if(/er$/.test(info.base)&&!/é[^aeiouyàâéèêëîïôùû]+er$/.test(info.base)&&info.present[0]!=="-"&&info.present[0]!==info.base.slice(0,-1)) return info.present[0]+"r";
  return info.base;
}
function impStemOf(info){
  if(info.base==="être") return "ét";
  var nous=info.present[3];
  if(!nous||nous==="-") return info.base.replace(/er$|ir$|re$/,"");
  return nous.replace(/ons$/,"");
}
var AVOIR_PRES=["ai","as","a","avons","avez","ont"];
var ETRE_PRES=["suis","es","est","sommes","êtes","sont"];
var FUT_END=["ai","as","a","ons","ez","ont"];
var IMP_END=["ais","ais","ait","ions","iez","aient"];
var REFL_PRON=["me","te","se","nous","vous","se"];
function joinElide(a,b){ if(/^[aeiouyàâéèêëîïôùûh]/i.test(b)&&/^(me|te|se|je|ne|le|la)$/.test(a)) return a.charAt(0)+"'"+b; return a+" "+b; }
function tenseForms(info){
  var pp=ppOf(info), auxEtre=info.refl||!!ETRE_AUX[info.base];
  var pres=info.present.map(function(f,i){ if(f==="-") return "-"; return info.refl?joinElide(REFL_PRON[i],f):f; });
  var passe=info.present.map(function(f,i){
    if(f==="-"&&!(info.base==="falloir"||info.base==="pleuvoir"||info.base==="neiger")) return "-";
    if(info.present[0]==="-"&&i!==2) return "-";
    var aux=auxEtre?ETRE_PRES[i]:AVOIR_PRES[i];
    var part=pp;
    if(auxEtre){
      if(i===0||i===1) part=pp+"(e)";
      else if(i===2) part=pp+" / "+pp+"e";
      else if(i===3) part=pp+"(e)s";
      else if(i===4) part=pp+"(e)(s)";
      else part=pp+"s / "+pp+"es";
    }
    var core=aux+" "+part;
    return info.refl?joinElide(REFL_PRON[i],core):core;
  });
  var fs=futStemOf(info);
  var fut=info.present.map(function(f,i){
    if(info.present[0]==="-"&&i!==2) return "-";
    var form=fs+FUT_END[i];
    return info.refl?joinElide(REFL_PRON[i],form):form;
  });
  var is=impStemOf(info);
  var imp=info.present.map(function(f,i){
    if(info.present[0]==="-"&&i!==2) return "-";
    var form=is+IMP_END[i];
    if(info.base==="manger"&&i===3) form="mangions";
    if(info.base==="commencer"&&i===3) form="commencions";
    return info.refl?joinElide(REFL_PRON[i],form):form;
  });
  return {pres:pres,passe:passe,fut:fut,imp:imp,pp:pp,auxEtre:auxEtre};
}
var VERB_EXAMPLES={
"être":["Je suis étudiant.","Hier, j'ai été malade.","Demain, je serai à Paris.","Quand j'étais enfant, j'étais timide."],
"avoir":["J'ai un livre.","Hier, j'ai eu un examen.","Demain, j'aurai du temps.","Quand j'étais enfant, j'avais un chien."],
"aller":["Je vais à l'école.","Hier, je suis allé au marché.","Demain, j'irai à Paris.","Quand j'étais enfant, j'allais à pied."],
"faire":["Je fais mes devoirs.","Hier, j'ai fait du sport.","Demain, je ferai un gâteau.","Quand j'étais enfant, je faisais du vélo."],
"pouvoir":["Je peux parler français.","Hier, je n'ai pas pu venir.","Demain, je pourrai t'aider.","Quand j'étais enfant, je pouvais courir vite."],
"vouloir":["Je veux un café.","Hier, j'ai voulu partir tôt.","Demain, je voudrai voyager.","Quand j'étais enfant, je voulais un chat."],
"venir":["Je viens de Amman.","Hier, je suis venu chez toi.","Demain, je viendrai avec Marie.","Quand j'étais enfant, je venais ici souvent."],
"prendre":["Je prends le train.","Hier, j'ai pris le bus.","Demain, je prendrai un taxi.","Quand j'étais enfant, je prenais le bus."],
"voir":["Je vois la mer.","Hier, j'ai vu un beau film.","Demain, je verrai mes amis.","Quand j'étais enfant, je voyais la montagne."],
"savoir":["Je sais parler français.","Hier, j'ai su la réponse.","Demain, je saurai le résultat.","Quand j'étais enfant, je savais nager."],
"dire":["Je dis la vérité.","Hier, j'ai dit bonjour.","Demain, je dirai merci.","Quand j'étais enfant, je disais toujours oui."],
"mettre":["Je mets le livre sur la table.","Hier, j'ai mis les fleurs ici.","Demain, je mettrai une robe rouge.","Quand j'étais enfant, je mettais un chapeau."],
"partir":["Je pars demain matin.","Hier, je suis parti tôt.","Demain, je partirai à huit heures.","Quand j'étais enfant, je partais en été."],
"sortir":["Je sors avec mes amis.","Hier, je suis sorti le soir.","Demain, je sortirai après le dîner.","Quand j'étais enfant, je sortais dans le jardin."],
"dormir":["Je dors huit heures.","Hier, j'ai dormi tard.","Demain, je dormirai chez Marie.","Quand j'étais enfant, je dormais tôt."],
"lire":["Je lis un beau livre.","Hier, j'ai lu une histoire.","Demain, je lirai le journal.","Quand j'étais enfant, je lisais chaque soir."],
"écrire":["J'écris une lettre.","Hier, j'ai écrit à ma mère.","Demain, j'écrirai une carte.","Quand j'étais enfant, j'écrivais des histoires."],
"boire":["Je bois du thé.","Hier, j'ai bu du café.","Demain, je boirai de l'eau.","Quand j'étais enfant, je buvais du lait."],
"recevoir":["Je reçois une lettre.","Hier, j'ai reçu un cadeau.","Demain, je recevrai mes amis.","Quand j'étais enfant, je recevais des cartes."],
"devoir":["Je dois travailler.","Hier, j'ai dû partir tôt.","Demain, je devrai étudier.","Quand j'étais enfant, je devais dormir tôt."],
"connaître":["Je connais Marie.","Hier, j'ai connu un nouvel ami.","Demain, je connaîtrai Paris.","Quand j'étais enfant, je connaissais ce village."],
"parler":["Je parle français.","Hier, j'ai parlé avec Marie.","Demain, je parlerai au professeur.","Quand j'étais enfant, je parlais arabe."],
"finir":["Je finis mon travail.","Hier, j'ai fini mes devoirs.","Demain, je finirai le livre.","Quand j'étais enfant, je finissais tôt."],
"vendre":["Je vends ma voiture.","Hier, j'ai vendu mon vélo.","Demain, je vendrai la maison.","Quand j'étais enfant, je vendais des fleurs."],
"manger":["Je mange du pain.","Hier, j'ai mangé une pomme.","Demain, je mangerai au restaurant.","Quand j'étais enfant, je mangeais du fromage."],
"regarder":["Je regarde la télévision.","Hier, j'ai regardé un film.","Demain, je regarderai les étoiles.","Quand j'étais enfant, je regardais les dessins animés."],
"habiter":["J'habite à Amman.","Hier, j'ai habité chez Marie.","Demain, j'habiterai à Paris.","Quand j'étais enfant, j'habitais dans un village."],
"aimer":["J'aime la musique.","Hier, j'ai aimé ce film.","Demain, j'aimerai ce voyage.","Quand j'étais enfant, j'aimais les chats."],
"travailler":["Je travaille à l'école.","Hier, j'ai travaillé beaucoup.","Demain, je travaillerai à la maison.","Quand j'étais enfant, je travaillais avec mon père."],
"étudier":["J'étudie le français.","Hier, j'ai étudié la leçon.","Demain, j'étudierai les verbes.","Quand j'étais enfant, j'étudiais le soir."]
};
function verbExamples(info,tf){
  if(VERB_EXAMPLES[info.base]) return VERB_EXAMPLES[info.base];
  if(info.present[0]==="-"){
    var ilPres=tf.pres[2], ilPasse=tf.passe[2], ilFut=tf.fut[2], ilImp=tf.imp[2];
    return ["Il "+ilPres+" aujourd'hui.","Hier, il "+ilPasse+".","Demain, il "+ilFut+".","Quand j'étais enfant, il "+ilImp+" souvent."];
  }
  function subj(form){ return joinElide("je",form); }
  var pres1=info.refl?tf.pres[0]:tf.pres[0];
  return [
    capFirst(subj(pres1))+" souvent.",
    "Hier, "+subj(tf.passe[0])+".",
    "Demain, "+subj(tf.fut[0])+".",
    "Quand j'étais enfant, "+subj(tf.imp[0])+" souvent."
  ];
}
function capFirst(s){ return s.charAt(0).toUpperCase()+s.slice(1); }
function levenshtein(a,b){
  var m=a.length,n=b.length,d=[],i,j;
  for(i=0;i<=m;i++){ d[i]=[i]; }
  for(j=0;j<=n;j++){ d[0][j]=j; }
  for(i=1;i<=m;i++) for(j=1;j<=n;j++){
    d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
  }
  return d[m][n];
}
function knownInfinitives(){
  var list=[];
  VERBS1.forEach(function(v){list.push(v[0]);});
  VERBS2.forEach(function(v){list.push(v[0]);});
  VERBS3.forEach(function(v){list.push(v[0]);});
  EXTRA_IRREG.forEach(function(v){list.push(v[0]);});
  EXTRA_REG.forEach(function(v){list.push(v[0]);});
  REFL_EXTRA.forEach(function(v){list.push(v[0]);});
  return list;
}
var NOUN_GENDER={
"livre":"m","pain":"m","café":"m","thé":"m","film":"m","train":"m","chocolat":"m","fromage":"m","jardin":"m","marché":"m","restaurant":"m","musée":"m","bureau":"m","sac":"m","chat":"m","chien":"m","arbre":"m","village":"m","billet":"m","voyage":"m","cadeau":"m","anniversaire":"m","père":"m","frère":"m","oncle":"m","professeur":"m","directeur":"m","étudiant":"m","garçon":"m","homme":"m","enfant":"m","ami":"m","soleil":"m","vent":"m","lait":"m","sucre":"m","riz":"m","poulet":"m","poisson":"m","vin":"m","travail":"m","cours":"m","examen":"m","stylo":"m","cahier":"m","journal":"m","téléphone":"m","ordinateur":"m","hôtel":"m","cinéma":"m","théâtre":"m","magasin":"m","parc":"m","pont":"m","quartier":"m","pays":"m","monde":"m","temps":"m","matin":"m","soir":"m","jour":"m","mois":"m","an":"m","âge":"m","nom":"m","prénom":"m","métier":"m","sport":"m","football":"m","tennis":"m","vélo":"m","bus":"m","avion":"m","bateau":"m","lit":"m","sourire":"m","fruit":"m",
"voiture":"f","maison":"f","école":"f","université":"f","télévision":"f","radio":"f","lettre":"f","histoire":"f","carte":"f","valise":"f","fenêtre":"f","porte":"f","table":"f","chaise":"f","clé":"f","ville":"f","gare":"f","rue":"f","place":"f","plage":"f","mer":"f","montagne":"f","rivière":"f","fleur":"f","pomme":"f","fraise":"f","salade":"f","soupe":"f","viande":"f","eau":"f","famille":"f","mère":"f","sœur":"f","fille":"f","femme":"f","amie":"f","étudiante":"f","professeure":"f","directrice":"f","vendeuse":"f","musique":"f","langue":"f","leçon":"f","question":"f","réponse":"f","phrase":"f","chanson":"f","photo":"f","robe":"f","jupe":"f","chemise":"f","veste":"f","montre":"f","lunettes":"f","semaine":"f","journée":"f","nuit":"f","heure":"f","minute":"f","année":"f","vacances":"f","pluie":"f","neige":"f","couleur":"f","liste":"f","boulangerie":"f","pharmacie":"f","banque":"f","piscine":"f","bibliothèque":"f","cuisine":"f","chambre":"f","salle":"f","classe":"f","fête":"f","idée":"f","chose":"f","vie":"f","santé":"f","chance":"f"
};
var SPELL_FIX={
"bonjor":"bonjour","sui":"suis","suiis":"suis","vou":"vous","nou":"nous","ele":"elle","jai":"j'ai","jhabite":"j'habite","jaime":"j'aime","mappelle":"m'appelle","studi":"étudie","veut":"veut","bonjourr":"bonjour","mercie":"merci","mersi":"merci","salus":"salut","francais":"français","francaise":"française","ecole":"école","etudiant":"étudiant","etudiante":"étudiante","tres":"très","cafe":"café","the":"thé","garcon":"garçon","frere":"frère","mere":"mère","pere":"père","soeur":"sœur","hotel":"hôtel","universite":"université","television":"télévision","eleve":"élève","professeur":"professeur","hopital":"hôpital","musee":"musée","theatre":"théâtre","cinema":"cinéma","bibliotheque":"bibliothèque","pharmacie":"pharmacie","boulangerie":"boulangerie","gateau":"gâteau","chateau":"château","foret":"forêt","ile":"île","cote":"côte","fenetre":"fenêtre","vetement":"vêtement","bientot":"bientôt","deja":"déjà","apres":"après","pres":"près","tresbien":"très bien","aujourdhui":"aujourd'hui","s il":"s'il","m appelle":"m'appelle","j habite":"j'habite","j aime":"j'aime","l ecole":"l'école","d accord":"d'accord","peut etre":"peut-être","aussi":"aussi","beaucoup":"beaucoup","bocoup":"beaucoup","beaucop":"beaucoup","toujours":"toujours","souvent":"souvent","maintenant":"maintenant","demain":"demain","hier":"hier","matin":"matin","soir":"soir","famille":"famille","voiture":"voiture","maison":"maison","livre":"livre","pomme":"pomme","fromage":"fromage","chocolat":"chocolat","restaurant":"restaurant","jardin":"jardin","marche":"marché","etudie":"étudie","travaille":"travaille","habite":"habite","appelle":"appelle","aime":"aime","parle":"parle","regarde":"regarde","ecoute":"écoute","mange":"mange","bois":"bois","vais":"vais","suis":"suis","es":"es","est":"est","sommes":"sommes","etes":"êtes","sont":"sont","ai":"ai","as":"as","avons":"avons","avez":"avez","ont":"ont","veux":"veux","veut":"veut","peux":"peux","peut":"peut","fais":"fais","fait":"fait","dis":"dis","dit":"dit","sais":"sais","sait":"sait","connais":"connais","connait":"connaît","viens":"viens","vient":"vient","prends":"prends","prend":"prend","mets":"mets","met":"met","lis":"lis","lit":"lit","ecris":"écris","ecrit":"écrit","dors":"dors","dort":"dort","pars":"pars","part":"part","sors":"sors","sort":"sort","dois":"dois","doit":"doit","recois":"reçois","recoit":"reçoit","boire":"boire","lire":"lire","ecrire":"écrire","etre":"être","connaitre":"connaître","repondre":"répondre","prefere":"préfère","repete":"répète","achete":"achète","espere":"espère","leve":"lève","couche":"couche","reveille":"réveille","depeche":"dépêche","promene":"promène","interesse":"intéresse","gouter":"goûter","couter":"coûter","epeler":"épeler","completer":"compléter","preparer":"préparer","presenter":"présenter","recommander":"recommander","remercier":"remercier","telephoner":"téléphoner","etudier":"étudier","ecouter":"écouter","detester":"détester","deguster":"déguster","dejeuner":"déjeuner","diner":"dîner","arriver":"arriver","rentrer":"rentrer","rester":"rester","tomber":"tomber","monter":"monter","descendre":"descendre","vendre":"vendre","perdre":"perdre","entendre":"entendre"
};
function stripAccents(s){ return s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/œ/g,"oe").replace(/ç/g,"c"); }
var FORM_TO_VERB={}; /* صيغة حاضر -> {inf, person} */
var INF_TO_PRES={};
(function(){
  knownInfinitives().forEach(function(inf){
    var info=verbInfo(inf);
    if(!info||info.unknown) return;
    INF_TO_PRES[info.base]=info.present;
    info.present.forEach(function(f,i){ if(f&&f!=="-"&&!FORM_TO_VERB[f]) FORM_TO_VERB[f]={inf:info.base,person:i}; });
  });
})();
var SUBJECTS={"je":0,"tu":1,"il":2,"elle":2,"on":2,"nous":3,"vous":4,"ils":5,"elles":5};
function tokenizeFr(text){
  return text.replace(/[’]/g,"'").replace(/\s+/g," ").trim().split(" ").filter(function(t){return t.length;});
}
function splitPunct(tok){
  var m=tok.match(/^([A-Za-zÀ-ÿ'’-]+)([.,!?;:]*)$/);
  if(!m) return {core:tok,punct:""};
  return {core:m[1],punct:m[2]||""};
}
function correctSentence(input){
  var errors=[];
  function err(wrong,correct,exp){ if(wrong!==correct) errors.push({wrong:wrong,correct:correct,exp:exp}); }
  var text=input.replace(/[’]/g,"'").trim();
  if(!text) return {corrected:"",errors:errors};
  /* عبارات ملتصقة شائعة */
  [["m appelle","m'appelle"],["j habite","j'habite"],["j aime","j'aime"],["l ecole","l'école"],["aujourdhui","aujourd'hui"],["tres bien","très bien"]].forEach(function(p){
    var re=new RegExp("\\b"+p[0]+"\\b","gi");
    if(re.test(text)){ err(p[0],p[1],"فاصلة علوية (apostrophe) أو لكنة ناقصة: الصواب «"+p[1]+"»."); text=text.replace(re,p[1]); }
  });
  var toks=tokenizeFr(text).map(splitPunct);
  var words=toks.map(function(t){return t.core;});
  var lower=words.map(function(w){return w.toLowerCase();});
  /* ١) إملاء و لكنات */
  var knownWords={};
  Object.keys(DICT).forEach(function(k){ if(k.indexOf(" ")<0) knownWords[stripAccents(k)]=k; });
  knownInfinitives().forEach(function(k){ knownWords[stripAccents(k)]=k; });
  Object.keys(FORM_TO_VERB).forEach(function(k){ knownWords[stripAccents(k)]=k; });
  Object.keys(NOUN_GENDER).forEach(function(k){ knownWords[stripAccents(k)]=k; });
  /* كلمة سليمة ولو مش بالقاموس: جمع، تأنيث، اسم مفعول، أو ملزوقة بفاصلة علوية */
  function fine(x){
    if(!x||/^(votre|notre|vos|nos|quels?|quelles?|cette|ces|leurs?)$/.test(x)) return true;
    var k=function(y){return !!(DICT[y]||FORM_TO_VERB[y]||INF_TO_PRES[y]||NOUN_GENDER[y]);};
    if(k(x)||/^(vend|perd|attend|entend|répond|descend|rend)ue?s?$/.test(x)) return true;
    var ap=/^(?:[jlmtsdnc]|qu)'(.+)$/.exec(x); if(ap) return fine(ap[1]);
    if(/s$/.test(x)&&k(x.slice(0,-1))) return true;
    if(/es?$/.test(x)&&k(x.replace(/es?$/,""))) return true;
    var pp=/^(.+)ée?s?$/.exec(x); return !!(pp&&k(pp[1]+"er"));
  }
  for(var i=0;i<words.length;i++){
    var w=words[i], lw=lower[i];
    if(/^[A-ZÀ-Þ]/.test(w)&&(i>0||/^Mari[ae]$/.test(w))) continue; /* اسم علم */
    if(lw==="marche"&&!/^(au|le|du|un|ce)$/.test(lower[i-1]||"")) continue; /* ça marche */
    if(!SPELL_FIX[lw]&&fine(lw)) continue;
    if(SPELL_FIX[lw]&&SPELL_FIX[lw]!==lw){
      var fixed=SPELL_FIX[lw];
      err(w,fixed,"إملاء/لكنة: «"+w+"» تُكتب «"+fixed+"» — انتبه للكنات é/è/ê/à/ç.");
      words[i]=fixed; lower[i]=fixed;
    } else if(!DICT[lw]&&!FORM_TO_VERB[lw]&&!INF_TO_PRES[lw]){
      var noAcc=stripAccents(lw);
      if(knownWords[noAcc]&&knownWords[noAcc]!==lw){
        err(w,knownWords[noAcc],"لكنة ناقصة: «"+w+"» صوابها «"+knownWords[noAcc]+"».");
        words[i]=knownWords[noAcc]; lower[i]=words[i];
      } else if(lw.length>=5&&/^[a-zàâéèêëîïôùûç'-]+$/.test(lw)){
        var best=null,bestD=3;
        Object.keys(knownWords).forEach(function(k){
          if(Math.abs(k.length-noAcc.length)>1||k[0]!==noAcc[0]) return;
          var d=levenshtein(noAcc,k);
          if(d<bestD){ bestD=d; best=knownWords[k]; }
        });
        if(best&&bestD===1){
          err(w,best,"إملاء مقترح من مفردات الموقع: «"+w+"» الأقرب صواباً «"+best+"».");
          words[i]=best; lower[i]=best;
        }
      }
    }
  }
  /* حرف الجر à بدون لكنة بعد أفعال الذهاب والسكن والكون */
  for(i=1;i<words.length;i++){
    if(lower[i]==="a"){
      var prevInf=FORM_TO_VERB[lower[i-1]]?FORM_TO_VERB[lower[i-1]].inf:"";
      if(["aller","habiter","partir","rentrer","arriver","être","venir","retourner","monter","descendre"].indexOf(prevInf)>=0){
        err(words[i-1]+" a",words[i-1]+" à","حرف الجر «إلى/في» يُكتب à بلكنة، أما a بدون لكنة فهي فعل avoir مع il/elle.");
        words[i]="à"; lower[i]="à";
      }
    }
  }
  /* ٢) حروف جر مركّبة: à le -> au إلخ */
  function replacePair(a,b,rep,exp){
    for(var j=0;j<words.length-1;j++){
      if(lower[j]===a&&lower[j+1]===b){
        err(words[j]+" "+words[j+1],rep,exp);
        words.splice(j,2,rep); lower.splice(j,2,rep); toks.splice(j,2,{core:rep,punct:""});
        j--;
      }
    }
  }
  replacePair("à","le","au","حرف الجر à + le يندمجان: au (لا نقول à le).");
  replacePair("à","les","aux","حرف الجر à + les يندمجان: aux.");
  replacePair("de","le","du","حرف الجر de + le يندمجان: du.");
  replacePair("de","les","des","حرف الجر de + les يندمجان: des.");
  replacePair("en","paris","à Paris","المدينة يسبقها à: à Paris (و en للبلدان المؤنثة: en France).");
  replacePair("en","amman","à Amman","المدينة يسبقها à: à Amman.");
  /* ٣) أدوات التعريف واتفاقها مع أسماء معروفة الجنس */
  var ART={ "le":{m:"le",f:"la",pl:"les"},"la":{m:"le",f:"la",pl:"les"},"un":{m:"un",f:"une",pl:"des"},"une":{m:"un",f:"une",pl:"des"},"mon":{m:"mon",f:"ma",pl:"mes"},"ma":{m:"mon",f:"ma",pl:"mes"},"ton":{m:"ton",f:"ta",pl:"tes"},"ta":{m:"ton",f:"ta",pl:"tes"},"son":{m:"son",f:"sa",pl:"ses"},"sa":{m:"son",f:"sa",pl:"ses"},"ce":{m:"ce",f:"cette",pl:"ces"},"cette":{m:"ce",f:"cette",pl:"ces"} };
  for(i=0;i<words.length-1;i++){
    var art=lower[i], noun=lower[i+1];
    if(ART[art]&&NOUN_GENDER[noun]){
      var g=NOUN_GENDER[noun];
      var want=ART[art][g];
      if((art==="le"||art==="la")&&/^[aeiouyàâéèêëîïôùûh]/i.test(noun)) want="l'";
      if((art==="ma"||art==="ta"||art==="sa")&&/^[aeiouyàâéèêëîïôùûh]/i.test(noun)) want=art==="ma"?"mon":(art==="ta"?"ton":"son");
      if((art==="mon"||art==="ton"||art==="son")&&/^[aeiouyàâéèêëîïôùûh]/i.test(noun)) want=art; /* mon amie لا ma amie */
      if(art==="ce"&&g==="m"&&/^[aeiouyàâéèêëîïôùûh]/i.test(noun)) want="cet";
      if(art!==want){
        err(words[i]+" "+words[i+1],want+" "+words[i+1],"اتفاق الأداة: «"+noun+"» "+(g==="f"?"مؤنث":"مذكر")+"، فالأداة الصحيحة «"+want+"» لا «"+art+"».");
        words[i]=want; lower[i]=want;
      }
    }
    if((art==="les"||art==="des")&&NOUN_GENDER[noun]&&!/s$/.test(noun)){
      err(words[i]+" "+words[i+1],words[i]+" "+words[i+1]+"s","جمع: مع «"+art+"» الاسم بيكون جمعاً وغالباً بينتهي بـ s.");
      words[i+1]=words[i+1]+"s"; lower[i+1]=words[i+1];
    }
  }
  /* ٤) تصريف الحاضر مع الضمائر + العمر مع avoir */
  for(i=0;i<words.length-1;i++){
    var subj=lower[i].replace(/'$/,"");
    if(subj==="j") subj="je";
    /* «il vous plaît»، «elle nous connaît»: هون nous/vous مفعول مش فاعل */
    if((subj==="nous"||subj==="vous")&&i>0&&(SUBJECTS[lower[i-1].replace(/^s'/,"")]!==undefined||["ne","qui"].indexOf(lower[i-1])>=0||NOUN_GENDER[lower[i-1]]||NOUN_GENDER[lower[i-1].replace(/s$/,"")])) continue;
    if(SUBJECTS[subj]!==undefined){
      var person=SUBJECTS[subj], next=lower[i+1];
      var inf=null;
      if(INF_TO_PRES[next]&&i>0&&(subj==="nous"||subj==="vous")) continue; /* vous aider */
      if(INF_TO_PRES[next]) inf=next;
      else if(FORM_TO_VERB[next]&&FORM_TO_VERB[next].person!==person) inf=FORM_TO_VERB[next].inf;
      if(inf){
        var wantForm=INF_TO_PRES[inf][person];
        if(wantForm&&wantForm!=="-"&&next!==wantForm){
          err(words[i]+" "+words[i+1],words[i]+" "+wantForm,"تصريف الحاضر: مع «"+subj+"» الفعل «"+inf+"» بيصير «"+wantForm+"».");
          words[i+1]=wantForm; lower[i+1]=wantForm;
        }
      }
      if((subj==="je")&&lower[i+1]==="suis"&&words[i+2]&&/^\d+$/.test(words[i+2])){
        err("je suis "+words[i+2],"j'ai "+words[i+2]+" ans","العمر دايماً مع avoir لا être: J'ai … ans.");
        words[i]="j'ai"; lower[i]="j'ai"; words.splice(i+1,1); lower.splice(i+1,1); toks.splice(i+1,1);
        if(!lower[i+2]||lower[i+2]!=="ans"){ words.splice(i+2,0,"ans"); lower.splice(i+2,0,"ans"); toks.splice(i+2,0,{core:"ans",punct:""}); }
      }
    }
  }
  /* ٥) ضمير COD قبل الفعل لا بعده، والضمير المنفصل بعد الفعل */
  var COD=["me","te","le","la","les","nous","vous"];
  var TONIC_TO_COD={"moi":"me","toi":"te"};
  for(i=0;i<words.length-1;i++){
    var isVerb=!!FORM_TO_VERB[lower[i]]||!!INF_TO_PRES[lower[i]];
    var after=lower[i+1];
    if(isVerb&&(COD.indexOf(after)>=0||TONIC_TO_COD[after])){
      var cod=TONIC_TO_COD[after]||after;
      var atEnd=(i+2>=words.length);
      var beforeAdv=words[i+2]&&["souvent","toujours","bien","beaucoup","demain","hier","aujourd'hui"].indexOf(lower[i+2])>=0;
      if(atEnd||beforeAdv||TONIC_TO_COD[after]){
        err(words[i]+" "+words[i+1],cod+" "+words[i],"مكان ضمير COD: بيجي قبل الفعل المصرّف (أو قبل المصدر)، لا بعده — و moi/toi بعد الفعل بتصير me/te قبل الفعل.");
        var verbTok=words[i];
        words.splice(i,2,joinElide(cod,verbTok)); lower.splice(i,2,words[i].toLowerCase()); toks.splice(i,2,{core:words[i],punct:""});
      }
    }
  }
  /* ٦) النفي ne…pas */
  var hasNe=lower.some(function(w){return w==="ne"||w==="n'";});
  var hasPas=lower.indexOf("pas")>=0;
  if(hasPas&&!hasNe){
    for(i=0;i<words.length;i++){
      if(FORM_TO_VERB[lower[i]]||lower[i]==="suis"||lower[i]==="est"){
        var neForm=/^[aeiouyàâéèêëîïôùûh]/i.test(words[i])?"n'":"ne";
        err(words[i]+" … pas",neForm+" "+words[i]+" … pas","النفي جزآن: ne قبل الفعل و pas بعده (ne…pas) — ناقصك ne.");
        words.splice(i,0,neForm); lower.splice(i,0,neForm); toks.splice(i,0,{core:neForm,punct:""});
        break;
      }
    }
  } else if(hasNe&&!hasPas&&!lower.some(function(w){return ["plus","jamais","rien","personne"].indexOf(w)>=0;})){
    for(i=0;i<words.length-1;i++){
      if((lower[i]==="ne"||lower[i]==="n'")&&(FORM_TO_VERB[lower[i+1]]||INF_TO_PRES[lower[i+1]])){
        err(words[i]+" "+words[i+1],words[i]+" "+words[i+1]+" pas","النفي جزآن: ne قبل الفعل و pas بعده — ناقصك pas بعد الفعل.");
        words.splice(i+2,0,"pas"); lower.splice(i+2,0,"pas"); toks.splice(i+2,0,{core:"pas",punct:""});
        break;
      }
    }
  }
  /* ne pas + فعل -> ne + فعل + pas */
  for(i=0;i<words.length-2;i++){
    if((lower[i]==="ne"||lower[i]==="n'")&&lower[i+1]==="pas"&&FORM_TO_VERB[lower[i+2]]){
      err(words[i]+" pas "+words[i+2],words[i]+" "+words[i+2]+" pas","ترتيب النفي: ne + فعل + pas، لا ne pas + فعل.");
      var tmp=words[i+1]; words[i+1]=words[i+2]; words[i+2]=tmp;
      lower[i+1]=words[i+1].toLowerCase(); lower[i+2]="pas";
    }
  }
  /* ٧) حذف الهمزة قبل متحرك: je aime -> j'aime ، le école -> l'école */
  for(i=0;i<words.length-1;i++){
    if(["je","le","la","me","te","se","ne"].indexOf(lower[i])>=0&&/^[aeiouyàâéèêëîïôùûh]/i.test(words[i+1])&&["à","et","ou","hier","huit","onze"].indexOf(lower[i+1])<0){
      var elided=lower[i].charAt(0)+"'"+words[i+1];
      err(words[i]+" "+words[i+1],elided,"حذف (élision): قبل حرف متحرك الأداة/الضمير بيختصر مع apostrophe: «"+elided+"».");
      words.splice(i,2,elided); lower.splice(i,2,elided.toLowerCase()); toks.splice(i,2,{core:elided,punct:""});
      i--;
    }
  }
  /* ٨) حرف كبير ونقطة أخيرة */
  var corrected=words.map(function(w,j){return w+(j<words.length-1&&toks[j]?toks[j].punct:"");}).join(" ");
  if(corrected&&/^[a-zàâéèêëîïôùûç]/.test(corrected)){
    err(words[0],capFirst(words[0]),"بداية الجملة بحرف كبير.");
    corrected=capFirst(corrected);
  }
  var fp=/\s*([.?!…]+)[»"\s]*$/.exec(text),finalPunct=fp?(/^[?!]/.test(fp[1])?" ":"")+fp[1]:"";
  corrected=corrected.replace(/\s*[.?!…]+$/,"");
  if(!finalPunct){ corrected+="."; err("(بدون نقطة)",".","الجملة بتنتهي بنقطة (أو ؟ للسؤال)."); }
  else corrected+=finalPunct;
  corrected=corrected.replace(/\s+([!?;:])/g," $1").replace(/\s+([.,])/g,"$1").replace(/ \./g,".").replace(/ ,/g,",");
  return {corrected:corrected,errors:errors};
}
/* «j'ai mange» ← «j'ai mangé»: بعد المساعد avoir لازم اسم مفعول */
var _cs=correctSentence;
correctSentence=function(input){
  var extra=[],t=String(input||"").replace(/[’]/g,"'").replace(/(^|[\s'])(ai|as|avons|avez|ont|a)((?:\s+pas)?\s+)([a-zà-ÿ]+)(?![a-zà-ÿ'])/gi,function(m,b,aux,sp,w){
    var l=w.toLowerCase(),inf=/er$/.test(l)?l:/ez$/.test(l)?l.slice(0,-1)+"r":/e$/.test(l)?l+"r":"";
    if(!inf||inf==="aller"||(!INF_TO_PRES[inf]&&(l!==inf||l.length<6||NOUN_GENDER[l]))||(DICT[l]&&!/فعل|أفعال/.test(DICT[l].c)&&l!==inf)) return m;
    var pp=inf.slice(0,-2)+"é"; extra.push({wrong:aux+sp+w,correct:aux+sp+pp,exp:"بعد المساعد avoir بييجي اسم المفعول: "+inf+" ← "+pp+"."});
    return b+aux+sp+pp; });
  var r=_cs(t); r.errors=extra.concat(r.errors); return r;
};
window.GR={conj1:conj1,conj2:conj2,conj3:conj3,reflTok:reflTok,verbInfo:verbInfo,tenseForms:tenseForms,verbExamples:verbExamples,knownInfinitives:knownInfinitives,levenshtein:levenshtein,stripAccents:stripAccents,correctSentence:correctSentence,NOUN_GENDER:NOUN_GENDER,joinElide:joinElide};
})();
