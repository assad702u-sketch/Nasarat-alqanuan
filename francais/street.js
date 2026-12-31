/* الشارع: رسم المحلات والشخصية، والمشي بينها */
(function(){
"use strict";
var H=720,G=600;
/* الترتيب من يمين الشارع لشماله */
var SHOPS=[
 {id:"lessons",w:392,sign:"ÉCOLE",ar:"المدرسة",d:"18 درس، من التحية ليوم كامل",c:"#1D57A5",g:"learn"},
 {id:"flash",w:318,sign:"BOULANGERIE",ar:"المخبز",d:"كلماتك الطازة كل يوم",c:"#A84B00",g:"review"},
 {id:"corrector",w:372,sign:"CAFÉ DE PAUL",ar:"المقهى",d:"احكي مع بول وبيصلّحلك",c:"#B5123E",g:"train"},
 {id:"kiosk",w:236,sign:"JOURNAUX",ar:"الكشك",d:"فقرات وقصص بتنقرأ وبتنسمع",c:"#0B5D47",g:"learn"},
 {id:"vocab",w:380,sign:"MARCHÉ",ar:"السوق",d:"كل كلمات الموقع بصوتها",c:"#3B7210",g:"learn"},
 {id:"cinema",w:352,sign:"CINÉMA REX",ar:"السينما",d:"إملاء ودبلجة بصوتك",c:"#7C1C5B",g:"train"},
 {id:"games",w:300,sign:"SALLE DE JEUX",ar:"الملاهي",d:"6 ألعاب فيها نقاط",c:"#0A6A86",g:"train"},
 {id:"atelier",w:324,sign:"ATELIER DES VERBES",ar:"ورشة الأفعال",d:"أي فعل بأربع أزمنة",c:"#3C4796",g:"train"},
 {id:"metro",w:300,sign:"MÉTRO",ar:"محطة الامتحان",d:"74 سؤال، وامتحان من 60",c:"#1C6B4C",g:"exam"},
 {id:"notebook",w:420,sign:"BOUQUINISTE",ar:"دفتر أخطائي",d:"غلطاتك بتستنّاك هون",c:"#5D4A12",g:"review"}
];
var W=SHOPS.reduce(function(a,s){return a+s.w;},0)+130;
(function(){ var x=W-70; SHOPS.forEach(function(s){ x-=s.w; s.x=x; s.cx=x+s.w/2; }); })();
var by={}; SHOPS.forEach(function(s){ by[s.id]=s; });

function r(x,y,w,h,f,e){ return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'"'+(e||"")+'/>'; }
function p(d,f,e){ return '<path d="'+d+'" fill="'+(f||"none")+'"'+(e||"")+'/>'; }
function c(x,y,q,f,e){ return '<circle cx="'+x+'" cy="'+y+'" r="'+q+'" fill="'+f+'"'+(e||"")+'/>'; }
function txt(x,y,s,t,f,e){ return '<text x="'+x+'" y="'+y+'" font-size="'+s+'" fill="'+f+'" text-anchor="middle" class="sgn"'+(e||"")+'>'+t+'</text>'; }
function st(w,s){ return ' stroke="'+(s||"var(--iron)")+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"'; }
var seed=7; function rnd(){ seed=(seed*16807)%2147483647; return seed/2147483647; }

function win(x,y,w,h,o){ /* شباك باريسي بدرابزين */
  o=o||{}; var lit=rnd()<.55, s="";
  if(o.shut){ s+=r(x-13,y,12,h,"var(--shut)")+r(x+w+1,y,12,h,"var(--shut)")+p("M"+(x-11)+" "+(y+12)+"h8M"+(x-11)+" "+(y+22)+"h8M"+(x-11)+" "+(y+32)+"h8M"+(x+w+3)+" "+(y+12)+"h8M"+(x+w+3)+" "+(y+22)+"h8M"+(x+w+3)+" "+(y+32)+"h8","none",' stroke="var(--shut2)" stroke-width="2"'); }
  s+=r(x-3,y-3,w+6,h+3,"var(--trim)")+r(x,y,w,h,lit?"var(--lit)":"var(--glass)")+p("M"+(x+w/2)+" "+y+"v"+h+"M"+x+" "+(y+h*.36)+"h"+w,"none",' stroke="var(--trim)" stroke-width="3"');
  if(o.curt) s+=p("M"+x+" "+y+"h"+(w/2-4)+"q-4 "+(h*.5)+" -"+(w/2-6)+" "+(h*.62)+"zM"+(x+w)+" "+y+"h-"+(w/2-4)+"q4 "+(h*.5)+" "+(w/2-6)+" "+(h*.62)+"z","#fff",' opacity=".55"');
  if(o.bal) s+=r(x-10,y+h,w+20,4,"var(--iron)")+p("M"+(x-7)+" "+(y+h)+"v-16h"+(w+14)+"v16"+Array.apply(null,Array(5)).map(function(_,i){return "M"+(x-7+(i+1)*(w+14)/6)+" "+(y+h-16)+"v16";}).join(""),"none",st(2));
  if(o.fl) s+=[0,1,2,3].map(function(i){ return c(x+4+i*(w-8)/3,y+h-13,5.5,["#E23B63","#FF9EB5","#E23B63","#FFC93C"][i]); }).join("")+r(x-4,y+h-10,w+8,9,"#7A4B2B",' rx="2"');
  return s;
}
function upper(s,o){ /* الطوابق فوق المحل */
  var x=s.x+(o.in||0),w=s.w-2*(o.in||0),f=o.f,top=G-168-f*78,n=o.n||Math.round(w/86),gap=w/n,a="",i,j;
  a+=r(x,top,w,f*78+4,o.st||"var(--stone)");
  a+=r(x-5,top-7,w+10,9,"var(--trim)")+r(x-5,G-172,w+10,8,"var(--trim)");
  for(j=0;j<f;j++) for(i=0;i<n;i++) a+=win(x+gap*i+gap/2-17,top+14+j*78,34,48,{shut:o.shut,bal:j===f-1&&o.bal,fl:o.fl&&(i+j)%2===0,curt:(i+j)%3===0});
  if(o.roof!==0){ var rt=top-7; a+=p("M"+x+" "+rt+"l16-58h"+(w-32)+"l16 58z","var(--roof)")+p("M"+(x+16)+" "+(rt-58)+"h"+(w-32),"none",st(5,"var(--roof2)"));
    for(i=0;i<n;i++) if((i+(o.dz||0))%2===0){ var dx=x+gap*i+gap/2; a+=p("M"+(dx-17)+" "+(rt-6)+"v-28a17 14 0 0 1 34 0v28z","var(--trim)")+p("M"+(dx-11)+" "+(rt-6)+"v-26a11 9 0 0 1 22 0v26z",rnd()<.6?"var(--lit)":"var(--glass)"); }
    [.16,.84].forEach(function(k){ var hx=x+w*k; a+=r(hx-13,rt-84,26,28,"var(--brick)")+r(hx-10,rt-94,7,11,"var(--pot)")+r(hx+2,rt-94,7,11,"var(--pot)"); }); }
  return a;
}
function awn(x,y,w,h,col,alt,n){ var a="",g=w/n,i; for(i=0;i<n;i++) a+=p("M"+(x+i*g)+" "+y+"h"+g+"v"+h+"a"+g/2+" "+g/2.6+" 0 0 1 -"+g+" 0z",i%2?alt:col); return a+r(x-2,y-3,w+4,5,col); }
function front(s,o){ /* واجهة المحل */
  var x=s.x,w=s.w,col="var(--f-"+s.id+")";
  return r(x+4,G-164,w-8,164,col)+r(x+10,G-158,w-20,34,"var(--signbg)",' rx="3"')+txt(x+w/2,G-134,o.fs||24,s.sign,"var(--signtx)");
}
function door(x,y,h,col,w){ w=w||46; return r(x-4,y-4,w+8,h+4,"var(--trim)")+r(x,y,w,h,col)+r(x+7,y+8,w-14,h*.5,"var(--lit2)")+c(x+w-8,y+h*.68,3,"#FFD35A"); }
function tree(x,y,k){ k=k||1; return '<g transform="translate('+x+' '+y+') scale('+k+')">'+r(-6,-86,12,86,"var(--trunk)")+p("M-6-60l-20-24M6-52l22-28","none",st(6,"var(--trunk)"))+'<g class="sway">'+c(-30,-112,30,"var(--leaf2)")+c(30,-108,32,"var(--leaf2)")+c(0,-138,38,"var(--leaf)")+c(-16,-104,26,"var(--leaf)")+c(20,-116,24,"var(--leaf)")+'</g></g>'; }
function lamp(x){ return '<g>'+c(x,G-176,46,"var(--halo)")+r(x-3,G-150,6,162,"var(--iron)")+r(x-9,G+4,18,10,"var(--iron)",' rx="3"')+p("M"+(x-11)+" "+(G-188)+"h22l-5 34h-12z","var(--bulb)")+p("M"+(x-14)+" "+(G-188)+"h28l-9-13h-10z","var(--iron)")+c(x,G-204,3.5,"var(--iron)")+'</g>'; }

var D={};
D.lessons=function(s){ var x=s.x,cx=s.cx,a=upper(s,{f:2,n:4,shut:1,fl:1,dz:1});
  a+=front(s,{fs:28});
  a+=r(x+22,G-112,96,72,"var(--trim)")+r(x+27,G-107,86,62,"#1F4A3D")+txt(x+70,G-68,26,"A b c","#EAF7F0",' style="letter-spacing:0"')+r(x+22,G-36,96,8,"var(--trim)");
  a+=r(x+s.w-118,G-112,96,72,"var(--trim)")+r(x+s.w-113,G-107,86,62,"var(--lit2)")+c(x+s.w-88,G-66,13,"#F2C6A0")+p("M"+(x+s.w-104)+" "+(G-46)+"q16-22 32 0z","#C8174A")+c(x+s.w-54,G-66,13,"#8A5A3B")+p("M"+(x+s.w-70)+" "+(G-46)+"q16-22 32 0z","#FFC93C")+r(x+s.w-118,G-36,96,8,"var(--trim)");
  a+=r(cx-46,G-114,92,114,"var(--trim)")+r(cx-40,G-108,38,108,"#143F78")+r(cx+2,G-108,38,108,"#143F78")+r(cx-33,G-100,24,44,"var(--lit2)")+r(cx+9,G-100,24,44,"var(--lit2)");
  a+=c(cx,G-352,25,"var(--trim)")+c(cx,G-352,20,"#fff")+p("M"+cx+" "+(G-352)+"v-13M"+cx+" "+(G-352)+"l9 5","none",st(3,"#17302B"));
  a+=p("M"+cx+" "+(G-376)+"v-40","none",st(4))+'<g class="flag">'+r(cx+2,G-416,14,25,"#1D57A5")+r(cx+16,G-416,14,25,"#fff")+r(cx+30,G-416,14,25,"#E0304E")+'</g>';
  return a; };
D.flash=function(s){ var x=s.x,a=upper(s,{f:2,n:3,bal:1,st:"var(--stone2)"})+front(s,{fs:26}),i;
  a+=r(x+18,G-112,176,92,"var(--trim)")+r(x+23,G-107,166,82,"var(--lit2)");
  for(i=0;i<6;i++) a+='<g transform="rotate('+(-8+i*3)+' '+(x+40+i*13)+' '+(G-60)+')">'+r(x+36+i*13,G-98,10,52,"#D98B3A",' rx="5"')+p("M"+(x+38+i*13)+" "+(G-88)+"l6 5m-6 8l6 5m-6 8l6 5","none",st(1.6,"#8A4B12"))+'</g>';
  a+=r(x+30,G-52,90,22,"#8A5327",' rx="4"');
  a+=crois(x+152,G-72,1.05)+crois(x+148,G-42,.95)+c(x+172,G-42,9,"#E0304E")+p("M"+(x+128)+" "+(G-62)+"h54","none",st(3,"#8A5327"));
  a+=door(x+218,G-112,112,"#7A3300",60);
  a+=awn(x+8,G-124,s.w-16,18,"#A84B00","#FFF4E0",12);
  a+='<g transform="translate('+(x+s.w-6)+' '+(G-196)+')">'+p("M0 0h-22","none",st(4))+c(-34,16,21,"#FFF4E0")+crois(-34,16,.7)+'</g>';
  return a; };
D.corrector=function(s){ var x=s.x,a=upper(s,{f:1,n:4,bal:1})+front(s,{fs:28});
  a+=r(x+20,G-110,120,90,"var(--trim)")+r(x+25,G-105,110,80,"var(--lit2)")+door(x+158,G-110,110,"#7A0E2B",54)+r(x+232,G-110,120,90,"var(--trim)")+r(x+237,G-105,110,80,"var(--lit2)");
  a+=p("M"+(x+60)+" "+(G-105)+"v14M"+(x+290)+" "+(G-105)+"v14","none",st(2))+p("M"+(x+46)+" "+(G-78)+"a14 14 0 0 1 28 0zM"+(x+276)+" "+(G-78)+"a14 14 0 0 1 28 0z","#0B5D47");
  a+=awn(x+2,G-126,s.w-4,30,"#B5123E","#fff",14);
  /* طاولات */
  [x+52,x+318].forEach(function(t,i){ a+=p("M"+(t-24)+" "+(G-26)+"h48M"+t+" "+(G-26)+"v34M"+(t-12)+" "+(G+10)+"h24","none",st(4))+p("M"+(t+38*(i?1:-1))+" "+(G-46)+"v56M"+(t+38*(i?1:-1))+" "+(G-14)+"h"+(i?-20:20)+"v24","none",st(4,"#B5123E"))+p("M"+(t-8)+" "+(G-38)+"h14v7a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5z","#fff"); });
  return a; };
D.kiosk=function(s){ var x=s.cx,a=tree(s.x+20,G+4,1.12);
  a+=p("M"+(x-66)+" "+(G-190)+"q14-46 66-52q52 6 66 52z","var(--f-kiosk)")+c(x,G-246,7,"#FFD35A")+p("M"+(x-66)+" "+(G-190)+"q14-46 66-52q52 6 66 52","none",st(3,"var(--kedge)"))+r(x-80,G-192,160,12,"var(--kedge)",' rx="4"');
  a+=r(x-72,G-180,144,180,"var(--f-kiosk)")+r(x-64,G-174,128,28,"var(--signbg)",' rx="3"')+txt(x,G-153,19,s.sign,"var(--signtx)");
  a+=r(x-60,G-138,120,62,"var(--lit2)")+c(x,G-104,14,"#F2C6A0")+p("M"+(x-24)+" "+(G-76)+"q24-34 48 0z","#1D57A5")+p("M"+(x-15)+" "+(G-110)+"q15-20 30 0z","#5B3A22");
  [["#E0304E",-58],["#FFC93C",-28],["#1D57A5",2],["#fff",32]].forEach(function(m){ a+=r(x+m[1],G-66,26,34,m[0],' stroke="var(--kedge)" stroke-width="1.5"')+r(x+m[1]+4,G-60,18,5,"#17302B",' opacity=".65"')+r(x+m[1]+4,G-50,18,12,"#17302B",' opacity=".25"'); });
  a+=r(x-76,G-76,152,8,"var(--kedge)")+r(x-60,G-24,120,16,"var(--kedge)",' opacity=".7"');
  return a; };
D.vocab=function(s){ var x=s.x,a=upper({x:x,w:s.w},{f:1,n:4,in:26,st:"var(--stone2)",shut:1})+r(x+26,G-168,s.w-52,168,"var(--stone3)");
  a+=r(x+s.w/2-88,G-160,176,36,"var(--signbg)",' rx="3"')+txt(x+s.w/2,G-134,27,s.sign,"var(--signtx)");
  [[x+8,"#3B7210",["#E0304E","#FFC93C","#3B7210"]],[x+196,"#D9480F",["#FF8A1F","#7C1C5B","#C8E05A"]]].forEach(function(t){ var q=t[0],i,j;
    a+=r(q+8,G-112,6,112,"#7A4B2B")+r(q+162,G-112,6,112,"#7A4B2B")+awn(q,G-122,176,26,t[1],"#fff",8);
    for(i=0;i<3;i++){ a+=p("M"+(q+16+i*49)+" "+(G-46)+"h46l-5 30h-36z","#A06A3A"); for(j=0;j<7;j++) a+=c(q+24+i*49+(j%4)*10+(j>3?5:0),G-50-(j>3?9:0),6.6,t[2][i]); }
    a+=r(q+6,G-16,164,16,"#7A4B2B"); });
  return a; };
D.cinema=function(s){ var x=s.x,cx=s.cx,a=r(x+10,G-340,s.w-20,340,"var(--f-cinema)")+p("M"+(cx-54)+" "+(G-340)+"v-46h108v46z","var(--f-cinema)")+r(cx-40,G-430,80,46,"var(--f-cinema)"),i;
  a+=p("M"+(cx-92)+" "+(G-340)+"v180M"+(cx+92)+" "+(G-340)+"v180M"+(cx-108)+" "+(G-340)+"v180M"+(cx+108)+" "+(G-340)+"v180","none",st(4,"#FFD35A"));
  a+='<g class="neon">'+txt(cx,G-392,40,"★","#FFD35A")+'</g>'+r(cx-66,G-322,132,110,"var(--trim)")+r(cx-60,G-316,120,98,"#17302B")+p("M"+(cx-16)+" "+(G-292)+"l40 25l-40 25z","#FFD35A");
  a+=win(x+28,G-306,34,60)+win(x+s.w-62,G-306,34,60);
  a+=r(x-4,G-196,s.w+8,58,"#FFF6D8",' rx="4"')+r(x-4,G-196,s.w+8,58,"none",' rx="4" stroke="#FFD35A" stroke-width="6"')+txt(cx,G-156,34,s.sign,"#7C1C5B");
  for(i=0;i<18;i++) a+='<circle class="bulb b'+(i%3)+'" cx="'+(x+8+i*(s.w-16)/17)+'" cy="'+(G-132)+'" r="5"/>';
  a+=r(x+22,G-112,60,86,"#FFF6D8")+r(x+28,G-106,48,52,"#1D57A5")+c(x+52,G-80,13,"#FFD35A")+r(x+s.w-82,G-112,60,86,"#FFF6D8")+r(x+s.w-76,G-106,48,52,"#E0304E")+p("M"+(x+s.w-70)+" "+(G-60)+"l18-34l18 34z","#fff");
  a+=door(cx-60,G-112,112,"#4A0F36",54)+door(cx+6,G-112,112,"#4A0F36",54);
  return a; };
D.games=function(s){ var x=s.x,cx=s.cx,i,a=upper(s,{f:2,n:3,st:"var(--stone)",dz:1,bal:1})+front(s,{fs:23});
  a+=r(x+20,G-112,104,92,"var(--trim)")+r(x+25,G-107,94,82,"#12243F")+r(x+36,G-98,28,62,"#E0304E",' rx="4"')+r(x+40,G-93,20,18,"#8FE3FF")+r(x+78,G-98,28,62,"#FFC93C",' rx="4"')+r(x+82,G-93,20,18,"#8FE3FF")+c(x+46,G-60,3,"#fff")+c(x+90,G-60,3,"#17302B");
  a+=door(x+142,G-112,112,"#074A5E",58)+r(x+216,G-112,64,92,"var(--trim)")+r(x+221,G-107,54,82,"#12243F")+c(x+248,G-72,20,"#FFF6D8")+p("M"+(x+248)+" "+(G-72)+"v-20a20 20 0 0 1 17 10zM"+(x+248)+" "+(G-72)+"l-17 10a20 20 0 0 1 0-20z","#E0304E")+c(x+248,G-72,5,"#17302B");
  for(i=0;i<14;i++) a+='<circle class="bulb b'+(i%3)+'" cx="'+(x+14+i*(s.w-28)/13)+'" cy="'+(G-119)+'" r="4.5"/>';
  return a; };
D.atelier=function(s){ var x=s.x,a=upper(s,{f:1,n:3,st:"var(--stone2)",shut:1,fl:1})+front(s,{fs:19}); function gear(gx,gy,q,f,cl){ var t="",i; for(i=0;i<8;i++) t+='<rect x="'+(gx-5)+'" y="'+(gy-q-7)+'" width="10" height="12" fill="'+f+'" transform="rotate('+i*45+' '+gx+' '+gy+')"/>'; return '<g class="gear '+(cl||"")+'" style="transform-origin:'+gx+'px '+gy+'px">'+t+c(gx,gy,q,f)+c(gx,gy,q*.4,"var(--lit2)")+'</g>'; }
  a+=r(x+18,G-112,188,92,"var(--trim)")+r(x+23,G-107,178,82,"var(--lit2)")+gear(x+66,G-66,22,"#C8174A")+gear(x+110,G-78,15,"#1D57A5","rev")+gear(x+154,G-62,24,"#0B5D47")+door(x+232,G-112,112,"#262E6B",62);
  a+=awn(x+8,G-124,s.w-16,14,"#3C4796","#E8ECFF",12);
  return a; };
D.metro=function(s){ var cx=s.cx,a=tree(s.x+34,G+4,1)+tree(s.x+s.w-24,G+4,1.25);
  a+=p("M"+(cx-92)+" "+(G+12)+"V"+(G-128)+"q0-46-26-58M"+(cx+92)+" "+(G+12)+"V"+(G-128)+"q0-46 26-58","none",st(9,"var(--f-metro)"));
  a+=p("M"+(cx-92)+" "+(G-120)+"q92-74 184 0","none",st(9,"var(--f-metro)"))+r(cx-78,G-150,156,48,"#FFE79A",' rx="8"')+r(cx-78,G-150,156,48,"none",' rx="8" stroke="var(--f-metro)" stroke-width="5"')+txt(cx,G-116,32,s.sign,"#0F4C36");
  [[-118,-190],[118,-190]].forEach(function(q){ a+=c(cx+q[0],G+q[1],26,"var(--halo)")+p("M"+(cx+q[0]-9)+" "+(G+q[1]+6)+"q-4-22 9-28q13 6 9 28z","#FF6A2B"); });
  a+=p("M"+(cx-80)+" "+(G+10)+"v-64h160v64z","#0C1F19")+[0,1,2,3].map(function(i){ return r(cx-72+i*7,G-14-i*12,144-i*14,7,"var(--step)"); }).join("");
  a+=p("M"+(cx-92)+" "+(G-46)+"h-34v58M"+(cx+92)+" "+(G-46)+"h34v58","none",st(6,"var(--f-metro)"));
  return a; };
D.notebook=function(s){ var x=s.x,a="",i;
  /* السين والجسر */
  a+=r(x-60,G-62,s.w+40,62,"var(--river)")+p("M"+(x-40)+" "+(G-40)+"h60M"+(x+70)+" "+(G-24)+"h70M"+(x+230)+" "+(G-44)+"h60","none",st(4,"var(--river2)"));
  a+=p("M"+(x-60)+" "+(G-92)+"H"+(x+190)+"v92h-26q-34-62-68 0h-22q-34-62-68 0h-66z","var(--stone3)")+r(x-60,G-104,256,13,"var(--trim)");
  a+='<g class="boat">'+p("M"+(x+214)+" "+(G-34)+"h92l-14 24h-66z","#E0304E")+r(x+230,G-52,56,18,"#fff")+r(x+238,G-47,10,8,"var(--glass)")+r(x+254,G-47,10,8,"var(--glass)")+'</g>';
  a+=tree(x+s.w-40,G+4,1.05)+r(x+40,G-20,s.w-70,24,"var(--stone3)")+r(x+34,G-26,s.w-58,8,"var(--trim)");
  [x+70,x+216].forEach(function(q,k){ a+=p("M"+q+" "+(G-74)+"l10-34h112l10 34z","var(--f-notebook)")+r(q,G-74,132,48,"var(--f-notebook)")+r(q+6,G-68,120,34,"#2A2108"); for(i=0;i<11;i++) a+=r(q+9+i*10.6,G-66+(i*7%5),9,32-(i*7%5),["#E0304E","#FFC93C","#1D57A5","#F4F0E4","#3B9C6E"][(i+k)%5]); });
  a+=r(x+104,G-160,180,36,"var(--signbg)",' rx="3"')+p("M"+(x+130)+" "+(G-124)+"v18M"+(x+258)+" "+(G-124)+"v18","none",st(4))+txt(x+194,G-134,22,s.sign,"var(--signtx)");
  return a; };
function crois(x,y,k){ return '<g transform="translate('+x+' '+y+') scale('+k+')">'+p("M-22 9Q-25-9-8-13Q0-18 9-13Q25-9 22 9Q14 2 7 6Q0 10-7 6Q-14 2-22 9Z","#E29A3F")+p("M-10-11Q-9-1-12 6M0-15Q1-4 0 7M11-12Q12-2 12 5","none",st(2,"#9C5A17"))+'</g>'; }

/* الكلمات المخبّاية بالشارع: [الكلمة، س، ص] */
function L(id,dx,y){ return [by[id].x+dx,y]; }
var SPOTS=[
 ["l'horloge","ساعة حيط",L("lessons",196,248)],["le drapeau","علم",L("lessons",220,196)],["la fenêtre","شباك",L("lessons",49,310)],
 ["le croissant","كرواسون",L("flash",152,526)],["la baguette","خبز باغيت",L("flash",70,522)],
 ["la table","طاولة",L("corrector",52,574)],["la chaise","كرسي",L("corrector",356,570)],["la porte","باب",L("corrector",185,548)],
 ["l'arbre","شجرة",L("kiosk",20,452)],["le journal","جريدة",L("kiosk",102,550)],
 ["la pomme","تفاحة",L("vocab",44,548)],["l'orange","برتقالة",L("vocab",232,548)],
 ["l'étoile","نجمة",L("cinema",176,196)],["le vélo","دراجة",L("games",-6,590)],["la lampe","مصباح",L("atelier",-8,414)],
 ["le chat","قطة",L("atelier",60,404)],["le chien","كلب",L("metro",-24,596)],["l'escalier","درج",L("metro",150,574)],
 ["le bateau","قارب",L("notebook",258,566)],["le pont","جسر",L("notebook",30,510)],["le livre","كتاب",L("notebook",330,548)]
];
function props(){ var a="",q;
  a+=lamp(by.flash.x+by.flash.w+2)+lamp(by.kiosk.x-6)+lamp(by.atelier.x-8)+lamp(by.games.x+by.games.w+4);
  q=by.games.x-6; a+='<g transform="translate('+(q-44)+' '+(G+4)+')">'+'<circle cx="18" cy="-8" r="19" fill="none"'+st(4)+'/><circle cx="74" cy="-8" r="19" fill="none"'+st(4)+'/>'+p("M18-8l16-32h28l12 32M34-40l14 32h-30M48-8l14-32M30-40h-10M62-40l-3-10h12","none",st(4,"#C8174A"))+'</g>';
  q=by.atelier.x+60; a+='<g transform="translate('+q+' '+(G-172)+')">'+p("M-20 0q-4-26 14-28q18-2 20 28z","#2B2B33")+c(-8,-32,11,"#2B2B33")+p("M-18-36l2-14l8 7zM-1-37l-1-13l-8 6z","#2B2B33")+c(-12,-33,2,"#C8E05A")+c(-4,-33,2,"#C8E05A")+'<path class="tail" d="M14-6q22-2 16-24" fill="none"'+st(6,"#2B2B33")+'/></g>';
  q=by.metro.x-24; a+='<g transform="translate('+q+' '+(G+18)+')">'+p("M-26-34h38q10 2 10 14v20h-8v-14h-28v14h-8v-18q-6-6-4-16z","#C98A4B")+c(24,-42,13,"#C98A4B")+p("M16-52q-8 2-8 18q8 0 11-10z","#7A4B2B")+c(28,-44,2.2,"#17302B")+c(37,-39,3.4,"#17302B")+p("M12-34h20","none",st(4,"#E0304E"))+'<path class="tail" d="M-26-30q-14-4-14-16" fill="none"'+st(6,"#C98A4B")+'/></g>';
  [[by.kiosk.x+206,G+22],[by.kiosk.x+232,G+16],[by.corrector.x+178,G+26]].forEach(function(b){ a+='<g class="pig" transform="translate('+b[0]+' '+b[1]+')">'+p("M-12-6q4-12 16-8q6-8 11-2l5 3l-5 2q-2 13-13 12q-8 0-20 4z","#8796A8")+c(11,-13,1.6,"#17302B")+p("M2 1v6M7 1v6","none",st(2,"#E0304E"))+'</g>'; });
  return a; }
function far(){ /* الأفق */
  var w=W*.55+1500,a="",i,x=0; seed=31;
  function dome(q){ return p("M"+(q-90)+" "+G+"v-196h180v196z","var(--far)")+p("M"+(q-36)+" "+(G-196)+"q0-76 36-92q36 16 36 92zM"+(q-84)+" "+(G-196)+"q0-40 20-50q20 10 20 50zM"+(q+44)+" "+(G-196)+"q0-40 20-50q20 10 20 50z","var(--far)"); }
  function eif(q){ return '<g transform="translate('+q+' '+(G-86)+')">'+p("M-92 0Q-26-120-7-340h14Q26-120 92 0h-40Q42-58 0-60Q-42-58-52 0z","var(--far2)")+r(-60,-88,120,9,"var(--far2)")+r(-34,-184,68,8,"var(--far2)")+r(-3,-372,6,46,"var(--far2)")+p("M-44-96L16-178M44-96L-16-178M-16-190L8-290M16-190L-8-290","none",' stroke="var(--sky)" stroke-width="3"')+'</g>'; }
  while(x<w){ var bw=60+rnd()*80,bh=170+rnd()*120; a+=p("M"+x+" "+G+"v-"+bh+"l10-26h"+(bw-20)+"l10 26v"+bh+"z","var(--far)")+r(x+bw*.3,G-bh-40,12,18,"var(--far)"); if(rnd()<.6) a+='<rect class="fw" x="'+(x+bw*.4)+'" y="'+(G-bh+24)+'" width="10" height="16"/>'; x+=bw+3; }
  return '<svg class="far" width="'+w+'" height="'+H+'" viewBox="0 0 '+w+' '+H+'" aria-hidden="true">'+eif(w-1130)+dome(w-1960)+eif(w-2720)+a+'</svg>'; }
function man(){ return '<svg viewBox="0 0 92 132" aria-hidden="true"><ellipse cx="46" cy="126" rx="28" ry="5" fill="#000" opacity=".18"/><g class="mbob"><g class="leg l1"><path d="M40 88v30h-11" fill="none"'+st(9,"#1B2B4B")+'/></g><g class="leg l2"><path d="M53 88v30h-11" fill="none"'+st(9,"#24386180".slice(0,7))+'/></g>'+
  '<path d="M59 56q17 4 14 24" fill="none"'+st(8,"#F4F6F8")+'/>'+
  '<rect x="28" y="48" width="37" height="44" rx="13" fill="#F8FAFB"/><path d="M28 59h37M28 69h37M28 79h37" stroke="#1D57A5" stroke-width="4.5"/><path d="M36 48h21l-10 11z" fill="#C8174A"/>'+
  '<g class="arm"><path d="M34 57q-18-2-20-20" fill="none"'+st(8,"#F4F6F8")+'/><circle cx="14" cy="35" r="5" fill="#F2C6A0"/>'+crois(13,24,.74)+'</g>'+
  '<circle cx="46" cy="32" r="17" fill="#F2C6A0"/><circle cx="38" cy="31" r="2.2" fill="#17302B"/><circle cx="50" cy="31" r="2.2" fill="#17302B"/><path d="M32 40q6-5 12-1q6-4 12 1q-6 5-12 1q-6 4-12-1z" fill="#4A2C17"/><circle cx="34" cy="37" r="3" fill="#F09A8A" opacity=".6"/><circle cx="55" cy="37" r="3" fill="#F09A8A" opacity=".6"/><circle cx="44" cy="35" r="3" fill="#E5AC80"/>'+
  '<ellipse cx="45" cy="17" rx="22" ry="8.5" fill="#C8174A"/><path d="M47 9q0-5 3-6" fill="none"'+st(3,"#C8174A")+'/></g></svg>'; }

function scene(){ seed=7; var a="";
  a+=r(0,G,W,34,"var(--side)")+r(0,G+32,W,6,"var(--curb)")+r(0,G+38,W,H-G-38,"var(--road)");
  SHOPS.forEach(function(s){ a+='<g data-shop="'+s.id+'">'+D[s.id](s)+'</g>'; });
  return '<svg class="near" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" aria-hidden="true">'+a+props()+'</svg>'; }

var box,scr,me,pos,scale=1,busy=false,drag=null;
function mount(el,o){ /* o: {at, open, found, onSpot, hunt} */
  box=el; busy=false;
  el.innerHTML='<div class="sky" aria-hidden="true"><i class="sun"></i><i class="cl c1"></i><i class="cl c2"></i><i class="cl c3"></i></div><div class="farwrap">'+far()+'</div>'+
   '<div class="scr" dir="ltr" tabindex="-1"><div class="inner"><div class="lay">'+scene()+
   SHOPS.map(function(s){ return '<a class="shop" href="#'+s.id+'" data-go="'+s.id+'" style="left:'+s.x+'px;width:'+s.w+'px"><span class="plq" dir="rtl"><b>'+s.ar+'</b><small>'+s.d+'</small></span></a>'; }).join("")+
   '<div class="man">'+man()+'</div>'+
   SPOTS.map(function(q,i){ return '<button type="button" class="spot'+(o.found[q[0]]?" got":"")+'" data-spot="'+i+'" style="left:'+q[2][0]+'px;top:'+q[2][1]+'px" aria-label="كلمة مخبّاية '+(i+1)+'"><i></i></button>'; }).join("")+
   '</div></div></div><button type="button" class="arr ar" aria-label="رجوع لأول الشارع"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button><button type="button" class="arr al" aria-label="كمّل بالشارع"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>';
  scr=el.querySelector(".scr"); me=el.querySelector(".man"); fit(); pos=stand(o.at); put(); center(pos,false);
  scr.addEventListener("scroll",para,{passive:true}); para();
  el.querySelector(".al").onclick=function(){ step(-1); }; el.querySelector(".ar").onclick=function(){ step(1); };
  scr.addEventListener("click",function(e){
    if(drag&&drag.moved){ e.preventDefault(); e.stopPropagation(); return; }
    var q=e.target.closest("[data-spot]"); if(q){ o.onSpot(+q.dataset.spot,q); return; }
    var a=e.target.closest("[data-go]"); if(a&&!e.metaKey&&!e.ctrlKey){ e.preventDefault(); e.stopPropagation(); if(busy) return; walk(a.dataset.go,function(){ o.open(a.dataset.go); }); }
  },true);
  scr.addEventListener("focusin",function(e){ var a=e.target.closest(".shop"); if(a&&a.matches(":focus-visible")) center(by[a.dataset.go].cx,true); });
  scr.addEventListener("pointerdown",function(e){ if(e.pointerType==="mouse"&&e.button===0) drag={x:e.clientX,s:scr.scrollLeft,moved:false}; });
  scr.addEventListener("dragstart",function(e){ e.preventDefault(); });
}
window.addEventListener("pointermove",function(e){ if(!drag||!drag.x) return; var d=e.clientX-drag.x; if(Math.abs(d)>6){ drag.moved=true; scr.classList.add("drag"); } if(drag.moved) scr.scrollLeft=drag.s-d; });
window.addEventListener("pointerup",function(){ if(drag){ drag.x=0; var d=drag; setTimeout(function(){ if(drag===d) drag=null; },0); if(scr) scr.classList.remove("drag"); } });
window.addEventListener("resize",function(){ if(box&&box.isConnected&&scr){ var m=(scr.scrollLeft+scr.clientWidth/2)/scale; fit(); center(m,false); } });
function still(){ try{ return matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } }
function fit(){ scale=box.clientHeight/H; box.style.setProperty("--k",scale); box.querySelector(".inner").style.width=W*scale+"px"; para(); }
function para(){ if(!scr) return; var m=scr.scrollWidth-scr.clientWidth,f=box.querySelector(".far"); if(f){ var left=m-scr.scrollLeft; f.style.transform="translateX("+(left*.4)+"px) scale("+scale+")"; }
  box.classList.toggle("atR",scr.scrollLeft>=m-4); box.classList.toggle("atL",scr.scrollLeft<=4); }
function stand(id){ var s=by[id]||SHOPS[0]; return s.cx+(s.id==="metro"?0:s.w*.14); }
function put(){ me.style.left=pos+"px"; }
function center(x,sm){ scr.scrollTo({left:x*scale-scr.clientWidth/2,behavior:sm&&!still()?"smooth":"instant"}); }
function step(d){ scr.scrollBy({left:d*Math.min(scr.clientWidth*.75,700),behavior:still()?"instant":"smooth"}); }
function walk(id,done){ var to=stand(id),from=pos,d=Math.abs(to-from); if(still()||d<6){ pos=to; put(); done(); return; }
  busy=true; me.classList.add("go"); me.classList.toggle("flip",to>from); center(to,true);
  var t=Math.min(1150,320+d*.75); me.style.transition="left "+t+"ms cubic-bezier(.45,.05,.55,.95)"; pos=to; me.offsetWidth; put();
  setTimeout(function(){ me.classList.remove("go"); me.style.transition=""; busy=false; done(); },t); }
window.STREET={mount:mount,SHOPS:SHOPS,by:by,SPOTS:SPOTS,man:man,crois:crois,center:function(id){ center(by[id].cx,true); }};
})();
