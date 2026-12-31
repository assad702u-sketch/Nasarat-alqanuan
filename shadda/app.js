{
  const { T, X, H, J } = E, $ = (s, r = document) => r.querySelector(s), app = $('#app');
  const esc = s => String(s).replace(/[&<>"']/g, m => `&#${m.charCodeAt(0)};`);
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('shadda-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('shadda-' + k, JSON.stringify(v)); } catch { } } };
  document.body.insertAdjacentHTML('afterbegin', ART.defs);
  const SEAT = ['أنت', 'رامي', 'سامر', 'خالد'], TINT = { tarneeb: ['#cf2130', '#fff'], trix: ['#17336f', '#fff'], hand: ['#ffc83d', '#1b1420'], jackaroo: ['#0b6f65', '#fff'] };
  const sg = n => n > 0 ? '+' + n : n < 0 ? '−' + -n : '0';
  const card = (id, { tag = 'span', cls = '', attr = '' } = {}) => {
    if (!id) return `<span class="c back" aria-hidden="true"></span>`;
    const { s, r } = E.P(id), L = E.RL[r] || r, lab = tag === 'button' ? `aria-label="${E.nm(id)}"` : `role="img" aria-label="${E.nm(id)}"`;
    if (s === 'X') return `<${tag} class="c X ${cls}" ${lab} ${attr}><span class="r">★</span>${ART.ch('X')}</${tag}>`;
    return `<${tag} class="c ${s} ${cls}" ${lab} ${attr}><span class="r">${L}</span><span class="m">${ART.s(s)}</span>${r > 10 && r < 14 ? ART.ch(L) : `<span class="b">${ART.s(s)}</span>`}</${tag}>`;
  };
  const ids = s => s ? s.split(' ') : [];
  const trumpTag = s => s ? `<span class="trumpc">الحكم ${ART.s(s)} ${E.SN[s]}</span>` : '';

  /* ───── لوح الجكارو ───── */
  const COL = ['#e2303e', '#ffc83d', '#17a394', '#f3eef7'], rot = ([x, y], q) => { for (; q--;) [x, y] = [y, 400 - x]; return [x, y]; };
  const xyT = a => { const q = Math.floor(a / 19), i = a % 19; return rot([22 + (i + .5) / 19 * 356, 382], q); };
  // a=0 خانة خروج اللاعب 0 = بعد نص الضلع بخانة
  const xy = (q, i, pos) => pos < 0 ? rot([[262, 298], [292, 298], [262, 328], [292, 328]][i], q) : pos >= 76 ? rot([22 + 9.5 / 19 * 356, 382 - (pos - 75) * 28], q) : xyT((J.abs(q, pos) + 10) % 76);
  function board(m, { dst = [], hot = [], turn = -1 } = {}) {
    let s = '<rect x="2" y="2" width="396" height="396" rx="26" fill="#b9763f"/><rect x="2" y="2" width="396" height="396" rx="26" fill="none" stroke="#6d3e1a" stroke-width="4"/><rect x="44" y="44" width="312" height="312" rx="14" fill="#cf8d53"/>';
    for (let q = 0; q < 4; q++) {
      const [bx, by] = rot([277, 313], q); s += `<circle cx="${bx}" cy="${by}" r="39" fill="${COL[q]}" ${turn === q ? 'stroke="#1b1420" stroke-width="5"' : 'stroke="#6d3e1a" stroke-width="1.5"'}/>`;
      for (let i = 0; i < 4; i++) { const [x, y] = xy(q, i, -1); s += `<circle cx="${x}" cy="${y}" r="9" fill="#5b3416"/>`; const [u, v] = xy(q, i, 76 + i); s += `<circle cx="${u}" cy="${v}" r="12" fill="${COL[q]}"/><circle cx="${u}" cy="${v}" r="8" fill="#5b3416"/>`; }
    }
    for (let a = 0; a < 76; a++) { const [x, y] = xyT((a + 10) % 76); if (a % 19 === 0) s += `<rect x="${x - 10}" y="${y - 10}" width="20" height="20" rx="4" fill="${COL[a / 19]}" stroke="#6d3e1a"/>`; s += `<circle cx="${x}" cy="${y}" r="6.6" fill="#5b3416"/>`; }
    // سهم الاتجاه
    for (let q = 0; q < 4; q++) { const [x, y] = rot([318, 356], q); s += `<path d="M-13 0h20M1-6l8 6-8 6" transform="translate(${x} ${y}) rotate(${-90 * q})" fill="none" stroke="#5b3416" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`; }
    m.forEach((M, q) => M.forEach((p, i) => { const [x, y] = xy(q, i, p); s += `<g class="tap" data-mb="${q},${i}"><ellipse cx="${x + 2}" cy="${y + 3}" rx="9.5" ry="9" fill="#3b2009"/><circle cx="${x}" cy="${y}" r="9.6" fill="${COL[q]}" stroke="#1b1420" stroke-width="${hot.includes(q + ',' + i) ? 3.4 : 1.4}"/><path d="M${x - 5} ${y - 4}a7 7 0 0 1 6-3.4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/><text x="${x}" y="${y + 1}" fill="${q === 0 || q === 2 ? '#fff' : '#1b1420'}">${i + 1}</text></g>`; }));
    dst.forEach((d, k) => { const [x, y] = xy(d.q, d.i, d.to); s += `<circle class="dst" cx="${x}" cy="${y}" r="13"/><circle class="tap" data-dst="${k}" cx="${x}" cy="${y}" r="16" fill="transparent"/>`; });
    return `<svg class="bd" viewBox="0 0 400 400" role="img" aria-label="لوح الجكارو">${s}</svg>`;
  }

  /* ───── خطوات الدرس والمواقف ───── */
  let A = null; // الخطوة الحالية {s, done, ans, fb, no, sel, m}
  const newStep = s => A = { s, done: s.v === 'cards' || s.v === 'bars' || (s.v === 'jk' && !s.card), sel: [], m: s.m && s.m.map(a => a.slice()), fb: '', no: false };
  const rowsH = r => (r || []).map(([t, c]) => `<div><h4>${t}</h4><div class="cards ${ids(c).length > 7 ? 'many' : ''}">${ids(c).map(x => card(x)).join('')}</div></div>`).join('');
  const layH = lay => `<div class="lay">${E.SUITS.map(s => { const l = lay[s]; return `<div class="col">${l ? [...new Set([l[1], 11, l[0]])].map(r => card(s + r)).join('') : `<span class="no">${ART.s(s)}</span>`}</div>`; }).join('')}</div>`;
  function demo() {
    const { s, done, ans, fb, no, sel } = A; let h = rowsH(s.rows);
    if (s.v === 'bars') h += `<div class="hb">${s.bars.map(([t, n]) => `<div><span>${t}</span><i class="${n > 0 ? 'p' : ''}" style="width:${Math.abs(n) / 5}%"></i><b>${sg(n)}</b></div>`).join('')}</div>`;
    if (s.trump) h += trumpTag(s.trump);
    if (s.v === 'trick') h += `<div class="tb seatT">${s.cards.map((c, p) => `<button class="pl s${p} ${done && p === s.a ? 'good' : ''}" data-tk="${p}" ${done ? 'disabled' : ''}>${card(c)}${['أنت', 'يمينك', 'المقابل', 'شمالك'][p]}</button>`).join('')}</div>`;
    if (s.table && s.table.length) h += `<div class="tb">${s.table.map(([t, c]) => `<figure>${card(c)}<figcaption>${t}</figcaption></figure>`).join('')}</div>`;
    if (s.lay) h += layH(s.lay);
    if (s.v === 'jk') {
      const mv = s.card && !done ? jkMoves(s) : [];
      h += `<div class="jkd">${board(A.m, { dst: mv.length > 6 ? [] : mv.filter(m => m.k !== 'split').map(m => m.parts[0]) })}<div class="side">${s.card ? card(s.card) : ''}<p class="q">${s.q || s.n}</p>${mv.length ? `<div class="mv">${mv.map((m, i) => `<button data-jk="${i}">${m.t}</button>`).join('')}</div>` : ''}${s.card && (done || fb) ? '<button class="btn b2" data-a="jkre">عيدها</button>' : ''}</div></div>`;
    } else if (s.q) h += `<p class="q">${s.q}</p>`;
    if (s.v === 'pick') h += `<div class="cards">${ids(s.hand).map(c => card(c, { tag: 'button', cls: ans === c ? (s.ok.includes(c) ? 'good' : 'wrong') : done && s.ok.includes(c) ? 'good' : '', attr: `data-pk="${c}"${done ? ' disabled' : ''}` })).join('')}</div>`;
    if (s.v === 'meld') h += `<div class="cards">${ids(s.hand).map(c => card(c, { tag: 'button', cls: sel.includes(c) ? (done ? 'good' : 'sel') : '', attr: `data-ml="${c}" aria-pressed="${sel.includes(c)}"${done ? ' disabled' : ''}` })).join('')}</div>${done ? '' : '<div class="acts"><button class="btn" data-a="mlck">افحص</button></div>'}`;
    if (s.v === 'q') h += `<div class="opts">${s.o.map((o, i) => `<button data-op="${i}" class="${done && i === s.a ? 'good' : ans === i ? 'wrong' : ''}" ${done ? 'disabled' : ''}>${o}</button>`).join('')}</div>`;
    if (s.n && s.v !== 'jk') h += `<p class="fb">${s.n}</p>`;
    return h + `<div aria-live="polite">${fb ? `<p class="fb ${no ? 'no' : ''}">${fb}</p>` : ''}</div>`;
  }
  const jkMoves = s => { const st = J.create(); st.m = A.m; st.hands[0] = [s.card]; return J.moves(st, 0, s.card).filter(m => m.k === s.find); };
  function answer(ok, fb) { A.no = !ok; A.fb = fb; if (ok) { A.done = true; markDone(); } drawStep(); }
  function stepClick(e) {
    const b = e.target.closest('[data-tk],[data-pk],[data-ml],[data-op],[data-jk],[data-dst],[data-a]'); if (!b || !A) return;
    const d = b.dataset, s = A.s;
    if (d.tk) { const p = +d.tk; answer(p === s.a, p === s.a ? s.w : `مش هاد. شوف النقش اللي بدأت فيه أنت، ${s.trump ? 'وهل حدا حكم؟' : 'ومين معه أعلى ورقة منه؟'}`); }
    else if (d.pk) { A.ans = d.pk; const ok = s.ok.includes(d.pk); answer(ok, ok ? s.w : s.no); }
    else if (d.op) { A.ans = +d.op; const ok = A.ans === s.a; answer(ok, ok ? 'صح! ' + s.w : 'لا، جرّب كمان مرة.'); }
    else if (d.ml) { A.sel = A.sel.includes(d.ml) ? A.sel.filter(x => x !== d.ml) : [...A.sel, d.ml]; A.fb = ''; drawStep(); }
    else if (d.a === 'mlck') { const m = H.meld(A.sel), ok = m && A.sel.length >= (s.min || 3); answer(!!ok, ok ? `${s.w} قيمتها ${m.pts}.` : m ? `صحيحة، بس بدنا ${s.min} أوراق على الأقل.` : 'هاي مش مجموعة صحيحة. لازم 3 أوراق أو أكثر، نفس الرقم بنقوش مختلفة أو ورا بعض بنفس النقش.'); }
    else if (d.a === 'jkre') { A.m = s.m.map(a => a.slice()); A.fb = ''; A.done = false; drawStep(); }
    else if (d.jk || d.dst) {
      const m = jkMoves(s)[+(d.jk ?? d.dst)]; J.exec({ m: A.m }, m.parts, m.eat);
      const ok = s.want ? m.parts.every(x => x.to === s.want[x.i]) : s.enter ? A.m[0][1] >= 76 : !s.eat || m.eat.length;
      answer(!!ok, ok ? `${m.eat.length ? `أكلت ${m.eat.length > 1 ? 'حجرين' : 'حجر'}، ورجع على بيته! ` : ''}${s.find === 'out' ? 'طلع الحجر، وهو محمي على خانة الخروج.' : s.card === 'C4' ? 'شفت؟ بـ4 لورا وفّرت لفّة كاملة تقريباً. ضايلك 4 خانات لأول بر الأمان.' : s.find === 'swap' ? 'صرت قريب من بيتك، وحجر الخصم رجع لبداية لفّتك.' : m.parts.some(x => x.to >= 76) ? 'دخل بر الأمان، وما حدا بيقدر يلمسه.' : 'حركة ممتازة.'}` : 'الحركة مسموحة، بس مش هاي المطلوبة. اضغط «عيدها» وجرّب غيرها.');
      if (!ok) { A.done = true; drawStep(); }
    }
  }
  const drawStep = () => { const f = $('#demo'); f.innerHTML = demo(); const n = $('#next'); if (n) n.classList.toggle('b2', !A.done); if (A.done) document.querySelectorAll('.steps [aria-current]').forEach(x => prog(R.g, R.t).includes(R.i) && x.classList.add('done')); };
  const prog = (g, t) => store.get('p-' + g + '-' + t, []);
  const markDone = () => { const p = prog(R.g, R.t); if (!p.includes(R.i)) { p.push(R.i); store.set('p-' + R.g + '-' + R.t, p); } };

  /* ───── الصفحات ───── */
  let R = { g: null, t: 'learn', i: 0 };
  const TABS = [['learn', 'الدرس'], ['play', 'العب مع المدرّب'], ['puzzles', 'مواقف'], ['rules', 'القوانين'], ['score', 'حاسبة النقاط']];
  const dots = n => `<span class="dots" role="img" aria-label="${n} من 3">${[1, 2, 3].map(i => `<i class="${i <= n ? 'f' : ''}"></i>`).join('')}</span>`;
  const home = () => `<section class="hero band"><div class="in"><div class="say"><h1>تعلّم الشدة من أول ورقة</h1><p>اختار لعبتك، امشِ مع الدرس خطوة خطوة، وبعدها العب ضد الكمبيوتر ومدرّبك جنبك بيشرحلك ليش.</p></div>
    <div class="fan">${Object.entries(GAMES).map(([g, G]) => `<a href="#${g}">${ART.ch(G.ch).replace('0 0 200 280', innerWidth <= 700 ? '0 0 200 138' : '0 0 200 280')}<b>${G.name}</b><span>${G.line}</span></a>`).join('')}</div></div></section>
    <section class="band night"><div class="in"><h2>أول مرة بتمسك ورق؟</h2><p>الشدة 52 ورقة: أربع نقوش، وكل نقش 13 ورقة. اثنين سود واثنين حمر.</p><div class="basics" style="margin-top:28px">${E.SUITS.map(s => `<div>${ART.s(s)}<b>${E.SN[s]}</b></div>`).join('')}</div>
    <div class="court">${[['S14', 'آص (A)'], ['H13', 'ختيار (K)'], ['D12', 'بنت (Q)'], ['C11', 'شب (J)'], ['X1', 'جوكر']].map(([c, t]) => `<figure>${card(c)}<figcaption>${t}</figcaption></figure>`).join('')}</div></div></section>
    <section class="band cmp"><div class="in"><h2>أي لعبة تناسبك؟</h2><p>جديد عالشدة؟ ابدأ بالجكارو أو الطرنيب.</p><table class="stack"><thead><tr><th>اللعبة</th><th>اللاعبين</th><th>وقت اللعبة</th><th>الصعوبة</th><th>الحظ</th></tr></thead><tbody>${Object.entries(GAMES).map(([g, G]) => `<tr><td><a href="#${g}">${G.name}</a></td><td data-l="اللاعبين">${G.facts[0][1]}</td><td data-l="وقت اللعبة">${G.facts[3][1]}</td><td data-l="الصعوبة">${dots(G.diff)}</td><td data-l="الحظ">${dots(G.luck)}</td></tr>`).join('')}</tbody></table></div></section>
    <section class="band"><div class="in"><h2>كلام الشدة</h2><dl class="words">${WORDS.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div></section>`;
  const tabsOf = g => TABS.map(([k, t]) => k === 'score' && g === 'jackaroo' ? ['cards', 'شو بتعمل كل ورقة'] : [k, t]);
  function gamePage() {
    const G = GAMES[R.g], small = R.t === 'play';
    return `<section class="gh" style="--g:${TINT[R.g][0]};--gi:${TINT[R.g][1]}"><div class="in" style="${small ? 'padding-block:12px;display:block;' : ''}padding-inline:max(4vw,16px);max-width:calc(1180px + 8vw)">${small ? `<h1 style="font-size:28px">${G.name}</h1>` : `<div class="tx"><h1>${G.name}</h1><p>${G.line}</p><dl class="facts">${G.facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div>${ART.ch(G.ch).replace('0 0 200 280', '0 0 200 138')}`}</div></section>
    <nav class="tabs" aria-label="أقسام ${G.name}"><div class="in">${tabsOf(R.g).map(([k, t]) => `<a href="#${R.g}${k === 'learn' ? '' : '-' + k}" ${k === R.t ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</div></nav><section class="band ${small ? 'playw' : ''}"><div class="in" id="body"></div></section>`;
  }
  function stepsPage() {
    const L = GAMES[R.g][R.t], P = prog(R.g, R.t), s = L[R.i], last = R.i === L.length - 1; newStep(s); if (A.done) markDone();
    $('#body').innerHTML = `<div class="learn"><ol class="steps">${L.map((x, i) => `<li><button data-go="${i}" class="${P.includes(i) || (A.done && i === R.i) ? 'done' : ''}" ${i === R.i ? 'aria-current="step"' : ''}><i>${i + 1}</i><span>${x.t}</span></button></li>`).join('')}</ol>
      <article class="step"><h2>${s.t}</h2>${s.p ? `<p>${s.p}</p>` : ''}<div class="felt demo" id="demo"></div><div class="nav">${R.i ? '<button class="btn b2" data-go="' + (R.i - 1) + '">السابق</button>' : '<span></span>'}${last ? `<a class="btn" id="next" href="#${R.g}-${R.t === 'learn' ? 'play' : 'learn'}">${R.t === 'learn' ? 'جاهز! العب مع المدرّب' : 'ارجع للدرس'}</a>` : `<button class="btn" id="next" data-go="${R.i + 1}">التالي</button>`}</div></article></div>`;
    drawStep(); const c = $('.steps [aria-current]'), ol = c.closest('ol'); ol.scrollLeft += c.getBoundingClientRect().left - ol.getBoundingClientRect().left - ol.clientWidth / 2;
  }
  const rulesPage = () => { const G = GAMES[R.g]; return `<div class="rules">${G.rules.map(([t, l]) => `<div><h3>${t}</h3><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul></div>`).join('')}</div><div class="two"><div><h2>${R.g === 'jackaroo' ? 'وظيفة كل ورقة' : 'النقاط'}</h2><table class="pt"><tbody>${G.points.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table></div><div><h2>قوانين البيوت</h2><ul>${G.house.map(x => `<li style="margin-bottom:8px">${x}</li>`).join('')}</ul></div></div>`; };

  /* ───── دليل ورق الجكارو ───── */
  const CD = [[14, 'بيطلّع حجر من البيت، أو بيمشّي 1 أو 11.', [[-1, 20, -1, -1], [31, -1, -1, -1], [-1, -1, -1, -1], [-1, -1, -1, -1]]], [2, 'خطوتين لقدام.'], [3, 'ثلاث خطوات لقدام.'], [4, 'أربع خطوات لورا. من خانة الخروج بتصير جنب بر الأمان.', [[0, 40, -1, -1], [5, -1, -1, -1], [-1, -1, -1, -1], [-1, -1, -1, -1]]], [5, 'خمس خطوات لأي حجر على اللوح، حتى حجر الخصم.'], [6, 'ست خطوات لقدام.'], [7, 'سبعة، أو بتنقسم على حجرين.', [[71, 20, -1, -1], [4, -1, -1, -1], [-1, -1, -1, -1], [-1, -1, -1, -1]]], [8, 'ثمن خطوات لقدام.'], [9, 'تسع خطوات لقدام.'], [10, 'عشر خطوات، أو بتحرق ورقة للي بعدك وبتطيّر دوره.'], [11, 'بيبدّل حجرك بحجر غيرك، أو بيمشّي 11.'], [12, '12 خطوة لقدام.'], [13, 'بيطلّع حجر، أو بيمشّي 13 وبياكل كل اللي بطريقه.', [[-1, 20, -1, -1], [7, -1, -1, -1], [-1, -1, -1, -1], [47, -1, -1, -1]]]];
  let cd = { i: 0 };
  function cardsPage() {
    const [r, t, m] = CD[cd.i], id = 'SHDC'[cd.i % 4] + r, base = m || [[20, -1, -1, -1], [15, -1, -1, -1], [-1, 77, -1, -1], [30, -1, -1, -1]];
    cd.m = cd.m || base.map(a => a.slice()); const st = J.create(); st.m = cd.m; st.hands[1] = ['S2']; const mv = cd.did ? [] : J.moves(st, 0, id); cd.mv = mv;
    $('#body').innerHTML = `<h2>اضغط على ورقة وشوف شو بتعمل</h2><div class="cards many" style="margin:20px 0">${CD.map(([r], i) => card('SHDC'[i % 4] + r, { tag: 'button', cls: i === cd.i ? 'sel' : '', attr: `data-cd="${i}"` })).join('')}</div><div class="felt"><div class="jkd">${board(cd.m)}<div class="side">${card(id)}<p class="q" style="font-weight:700">${t}</p>${cd.did ? `<p class="fb">${cd.did}</p><button class="btn b2" data-cd="${cd.i}">عيدها</button>` : `<div class="mv">${mv.map((x, i) => `<button data-cm="${i}">${x.t}</button>`).join('')}</div>`}</div></div></div>`;
  }

  /* ───── حاسبة النقاط ───── */
  const sum = (L, n) => Array.from({ length: n }, (_, i) => L.reduce((a, r) => a + r.d[i], 0));
  const defS = { tarneeb: { n: ['لنا', 'لهم'], target: 41, L: [] }, trix: { n: ['', '', '', ''], L: [] }, hand: { n: ['', '', '', ''], L: [] } };
  let S, sErr = '';
  const optN = (a, b, sel) => Array.from({ length: b - a + 1 }, (_, i) => `<option ${a + i === sel ? 'selected' : ''}>${a + i}</option>`).join('');
  const nameOf = i => S.n[i] || (R.g === 'tarneeb' ? ['لنا', 'لهم'][i] : `لاعب ${i + 1}`);
  function scorePage() {
    S = store.get('score-' + R.g, null) || JSON.parse(JSON.stringify(defS[R.g]));
    const n = S.n.length, tot = sum(S.L, n), bestv = R.g === 'hand' ? Math.min(...tot) : Math.max(...tot), pl = S.n.map((_, i) => `<option value="${i}">${esc(nameOf(i))}</option>`).join('');
    const k = S.k || 'king'; let f = '';
    if (R.g === 'tarneeb') f = `<label>مين طلب؟<select id="f-b">${pl}</select></label><label>الطلب<select id="f-bid">${optN(7, 13, 7)}</select></label><label>كم أكلة جاب صاحب الطلب؟<select id="f-got">${optN(0, 13, 7)}</select></label>`;
    if (R.g === 'trix') f = `<label>الطلب<select id="f-k">${Object.entries(X.KIND).map(([a, b]) => `<option value="${a}" ${a === k ? 'selected' : ''}>${b}</option>`).join('')}</select></label>` + (k === 'king' ? `<label>مين أكله؟<select id="f-w">${pl}</select></label><label>مدبّل؟<select id="f-d"><option value="">لا</option>${S.n.map((_, i) => `<option value="${i}">دبّله ${esc(nameOf(i))}</option>`).join('')}</select></label>` : S.n.map((_, i) => `<label>${esc(nameOf(i))}: ${{ girls: 'كم بنت', dia: 'كم ديناري', lt: 'كم لطش', trex: 'ترتيبه' }[k]}<select id="f-${i}">${k === 'trex' ? optN(1, 4, i + 1) : optN(0, k === 'girls' ? 4 : 13, 0)}</select></label>`).join(''));
    if (R.g === 'hand') f = `<label>مين خلّص؟<select id="f-w">${S.n.map((_, i) => `<option value="${i}" ${i === (S.w || 0) ? 'selected' : ''}>${esc(nameOf(i))}</option>`).join('')}</select></label><label class="ck"><input type="checkbox" id="f-h"> كانت «هاند»</label>` + S.n.map((_, i) => i === (S.w || 0) ? '' : `<label>${esc(nameOf(i))}: باقي بإيده<input id="f-${i}" type="number" inputmode="numeric" min="0" max="200" placeholder="فاضي = ما نزّل"></label>`).join('');
    const over = R.g === 'tarneeb' && tot.some(x => x >= S.target) && tot[0] !== tot[1];
    $('#body').innerHTML = `<div class="big">${S.n.map((x, i) => `<div class="${S.L.length && tot[i] === bestv ? 'lead' : ''}"><input class="nm" id="n-${i}" value="${esc(x)}" placeholder="لاعب ${i + 1}" aria-label="اسم ${i + 1}" maxlength="16"><b>${sg(tot[i]).replace('+', '')}</b></div>`).join('')}</div>${over ? `<p class="fb" style="margin-top:14px">خلصت! الفوز لـ${esc(nameOf(tot[0] > tot[1] ? 0 : 1))}.</p>` : ''}
      <form class="form" id="sf">${f}<button class="btn">سجّل الجولة</button></form><p class="err" role="alert">${sErr}</p>
      <div class="row">${R.g === 'tarneeb' ? `<label class="row">الهدف <select id="tgt" style="min-height:44px;font-size:16px">${[31, 41, 61].map(x => `<option ${x === S.target ? 'selected' : ''}>${x}</option>`).join('')}</select></label>` : ''}${R.g === 'hand' ? `<label class="row">عدد اللاعبين <select id="cnt" style="min-height:44px;font-size:16px" ${S.L.length ? 'disabled' : ''}>${[2, 3, 4, 5].map(x => `<option ${x === n ? 'selected' : ''}>${x}</option>`).join('')}</select></label>` : ''}<button class="btn b2" data-s="undo" ${S.L.length ? '' : 'disabled'}>احذف آخر جولة</button><button class="btn b2" data-s="new" ${S.L.length ? '' : 'disabled'}>${S.sure ? 'متأكد؟ اضغط كمان مرة' : 'قعدة جديدة'}</button></div>
      ${S.L.length ? `<table style="margin-top:24px"><thead><tr><th>الجولة</th>${S.n.map((_, i) => `<th class="n">${esc(nameOf(i))}</th>`).join('')}</tr></thead><tbody>${S.L.map((r, i) => `<tr><td>${i + 1}. ${r.t}</td>${r.d.map(x => `<td class="n">${sg(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '<p style="margin-top:20px;color:var(--soft)">اكتب الأسماء وسجّل أول جولة. كل إشي بينحفظ على جهازك.</p>'}`;
    sErr = '';
  }
  const saveS = () => { store.set('score-' + R.g, S); scorePage(); };
  function addScore() {
    const v = id => +$('#f-' + id).value, n = S.n.length; let d, t;
    if (R.g === 'tarneeb') { const b = v('b'), r = T.points(v('bid'), v('got')); d = b ? [r[1], r[0]] : r; t = `${esc(nameOf(b))} طلب ${v('bid')} وجاب ${v('got')}`; }
    else if (R.g === 'trix') {
      const k = S.k || 'king'; t = X.KIND[k];
      if (k === 'king') { d = [0, 0, 0, 0]; const w = v('w'), dv = $('#f-d').value; if (dv === '') d[w] = -75; else { d[w] = -150; if (+dv !== w) d[+dv] = 75; t += ' مدبّل'; } }
      else { const a = [0, 1, 2, 3].map(v), need = { girls: 4, dia: 13, lt: 13 }[k]; if (k === 'trex' ? new Set(a).size < 4 : a.reduce((x, y) => x + y) !== need) { sErr = k === 'trex' ? 'كل لاعب إله ترتيب مختلف من 1 لـ4.' : `المجموع لازم يكون ${need}، وهسا ${a.reduce((x, y) => x + y)}.`; $('.err').textContent = sErr; return; } d = a.map(x => k === 'trex' ? 250 - x * 50 : -x * { girls: 25, dia: 10, lt: 15 }[k]); }
    } else { const w = S.w || 0, h = $('#f-h').checked ? 2 : 1; d = S.n.map((_, i) => { if (i === w) return -30 * h; const x = $('#f-' + i).value; return (x === '' ? 100 : Math.max(0, +x)) * h; }); t = (h === 2 ? 'هاند ' : 'خلّص ') + esc(nameOf(w)); }
    S.L.push({ d: d.map(x => x || 0), t }); S.sure = false; saveS();
  }

  /* ───── اللعب ───── */
  let st = null, U = {}, timer = 0;
  const NAMES = () => R.g === 'tarneeb' || R.g === 'jackaroo' ? ['أنت', 'رامي', 'سامر (شريكك)', 'خالد'] : SEAT;
  const save = () => store.set('g-' + R.g, st);
  const say = (t) => { U.msg = t; };
  const later = (f, ms) => { clearTimeout(timer); timer = setTimeout(f, ms * (store.get('fast', false) ? .45 : 1)); };
  const coach = () => `<div class="coach" role="status">${ART.ch(GAMES[R.g].ch).replace('0 0 200 280', '40 10 120 120')}<p>${U.msg || ''}</p></div>`;
  const ctrl = (extra = '') => `<div class="acts">${extra}<button class="btn b2" data-p="hint">شو ألعب؟</button></div>`;
  const barH = sc => `<div class="bar"><div class="sc">${sc}</div><div class="row"><button class="x" data-p="fast">${store.get('fast', false) ? 'سرعة: سريع' : 'سرعة: عادي'}</button><button class="x" data-p="new">${U.sure ? 'متأكد؟ اضغط كمان مرة' : 'لعبة جديدة'}</button></div></div>`;
  const seat = (p, sub, n) => `<div class="pl0 s${p} ${st.turn === p && st.phase !== 'taken' ? 'on' : ''}"><span class="bk" aria-hidden="true">${card().repeat(Math.min(n, 5))}</span><b>${NAMES()[p]}</b>${sub}</div>`;
  const trickH = () => { const w = st.phase === 'taken' ? st.win : -1; return `<div class="seatT">${st.trick.map(t => card(t.c, { cls: `s${t.p} ${t.p === w ? 'winc' : ''}` })).join('')}</div>`; };
  const handH = (h, ok, o = {}) => `<div class="hand" style="--n:${Math.max(h.length, 7)};--m:${o.m || (h.length > 8 ? 7 : Math.max(h.length, 5))}">${h.map(c => card(c, { tag: 'button', cls: `${U.sel && U.sel.includes(c) ? 'sel' : ''} ${U.hint === c ? 'hint' : ''} ${ok && !ok.includes(c) ? 'dim' : ''} ${o.fresh === c ? 'new' : ''}`, attr: `data-h="${c}" aria-pressed="${!!(U.sel && U.sel.includes(c))}"` })).join('')}</div>`;
  const resultT = (head, rows, btn, total = st.score) => `<div class="res"><h2>${head}</h2><table><thead><tr><th></th><th class="n">هالجولة</th><th class="n">المجموع</th></tr></thead><tbody>${rows.map((r, i) => `<tr><td>${r}</td><td class="n">${sg(st.delta[i])}</td><td class="n">${sg(total[i])}</td></tr>`).join('')}</tbody></table><button class="btn" data-p="${btn[0]}">${btn[1]}</button></div>`;
  const judge = (c, a, ok) => a && a.c !== c ? `لعبت ${E.nm(c)}. المدرّب كان بيلعب ${E.nm(a.c)}: ${a.why}` : `نفس اختيار المدرّب. ${a ? a.why : ''}`;

  const V = { // لكل لعبة: ابدأ، ارسم، امشِ، اضغط، نصيحة
    tarneeb: {
      start() { st = T.create(); T.deal(st); say('أهلين! أنا مدرّبك. شوف إيدك، وزايد لما يجي دورك. محتار؟ اضغط «شو ألعب؟»'); },
      draw() {
        const [a, b] = st.score, sc = `<span>فريقك <b>${sg(a).replace('+', '')}</b></span><span>الخصم <b>${sg(b).replace('+', '')}</b></span><span>الهدف <b>${st.target}</b></span>`;
        const bid = p => st.phase === 'bid' || st.phase === 'trump' ? (st.bids[p] === 0 ? 'باس' : st.bids[p] ? 'طلب ' + st.bids[p] : '…') : `${p === st.bidder ? 'صاحب الطلب' : ''}`;
        let mid = trickH(), act = '';
        if (st.phase === 'bid') { mid = `<p class="q" style="text-align:center;font-weight:700">${st.high ? `أعلى طلب: ${st.high} (${NAMES()[st.bidder]})` : 'ما حدا طلب لسا'}</p>`; if (st.turn === 0) act = `<div class="opts"><button data-bid="0" class="${U.hint === 0 ? 'good' : ''}">باس</button>${[7, 8, 9, 10, 11, 12, 13].filter(n => n > st.high).map(n => `<button data-bid="${n}" class="${U.hint === n ? 'good' : ''}">${n}</button>`).join('')}</div>`; }
        if (st.phase === 'trump' && st.bidder === 0) act = `<div class="opts">${E.SUITS.map(s => `<button data-tr="${s}" class="${U.hint === s ? 'good' : ''}"><span style="display:inline-block;width:22px;vertical-align:middle">${ART.s(s)}</span> ${E.SN[s]}</button>`).join('')}</div>`;
        if (st.phase === 'end' || st.phase === 'over') { const l = st.log[st.log.length - 1], us = l.b === 0; return barH(sc) + `<div class="felt game">${resultT(st.phase === 'over' ? (st.score[0] > st.score[1] ? 'فزتوا باللعبة!' : 'خسرتوا هالمرة') : `${us ? 'طلبتوا' : 'الخصم طلب'} ${l.bid}، و${us ? 'جبتوا' : 'جاب'} ${l.got}`, ['فريقك', 'الخصم'], st.phase === 'over' ? ['newgo', 'لعبة جديدة'] : ['next', 'الجولة الجاي'])}</div>`; }
        return barH(sc) + coach() + `<div class="felt game">${st.trump ? `<div class="acts">${trumpTag(st.trump)}<span class="trumpc">${st.bidder % 2 ? 'الخصم' : 'فريقك'} طلب ${st.high}</span><span class="trumpc">الأكلات: إلكم ${st.tricks[0]}، إلهم ${st.tricks[1]}</span></div>` : ''}<div class="arena">${[2, 3, 1].map(p => seat(p, bid(p), st.hands[p].length)).join('')}<div class="mid">${mid}</div></div>${act}${handH(st.hands[0], st.phase === 'play' && st.turn === 0 ? T.legal(st, 0) : null)}${ctrl()}</div>`;
      },
      tick() {
        if (st.phase === 'redeal') { say('الكل قال باس، فبنعيد التوزيع.'); return later(() => { T.deal(st); go(); }, 1200); }
        if (st.phase === 'taken') return later(() => { T.clear(st); go(); }, 1100);
        if (st.turn === 0) return;
        const p = st.turn;
        if (st.phase === 'bid') later(() => { const b = T.adviseBid(st, p).bid; T.bid(st, p, b); go(); }, 750);
        else if (st.phase === 'trump') later(() => { const s = T.adviseBid(st, p).s; T.setTrump(st, s); say(`${NAMES()[p]} كسب المزايدة بـ${st.high}، والحكم ${E.SA[s]}.`); go(); }, 900);
        else if (st.phase === 'play') later(() => { T.play(st, p, T.advise(st, p).c); go(); }, 700);
      },
      hint() { if (st.turn !== 0) return say('استنى دورك.'); if (st.phase === 'play') { const a = T.advise(st, 0); U.hint = a.c; say(a.why); } else if (st.phase === 'bid') { const a = T.adviseBid(st, 0); U.hint = a.bid; say(a.why); } else if (st.phase === 'trump') { const a = T.adviseBid(st, 0); U.hint = a.s; say(`اختار ${E.SA[a.s]}: أطول وأقوى نقش بإيدك.`); } },
      click(d) {
        if (d.bid !== undefined && st.phase === 'bid' && st.turn === 0) { const a = T.adviseBid(st, 0), n = +d.bid; T.bid(st, 0, n); say(a.bid === n ? `اختيار موفّق. ${a.why}` : a.why); return true; }
        if (d.tr && st.phase === 'trump') { T.setTrump(st, d.tr); say(`الحكم ${E.SA[d.tr]}. أنت بتبدأ، وبدكم ${st.high} أكلات.`); return true; }
        if (d.h && st.phase === 'play' && st.turn === 0) { if (!T.legal(st, 0).includes(d.h)) { say(`لازم تمشي على ${E.SA[st.trick[0].c[0]]} لأنه معك منه.`); return; } const a = T.advise(st, 0); T.play(st, 0, d.h); say(judge(d.h, a)); return true; }
      },
      next: () => { T.deal(st); say('جولة جديدة. شوف إيدك وزايد.'); }
    },

    trix: {
      start() { st = null; },
      setup: () => `<h2>شو بدك تلعب؟</h2><p style="margin:8px 0 18px">اللعبة الكاملة 20 جولة. وإذا لسا بتتعلم، اختار طلب واحد وتدرّب عليه.</p><div class="row"><button class="btn" data-x="">لعبة كاملة</button>${Object.entries(X.KIND).map(([k, n]) => `<button class="btn b2" data-x="${k}">${n} بس</button>`).join('')}</div>`,
      draw() {
        const sc = st.score.map((x, i) => `<span>${SEAT[i]} <b>${sg(x)}</b></span>`).join(''), k = st.kind;
        if (st.phase === 'end' || st.phase === 'over') { const w = st.score.indexOf(Math.max(...st.score)); return barH(sc) + `<div class="felt game">${resultT(st.phase === 'over' ? (w === 0 ? 'فزت بالتركس!' : `الفوز لـ${SEAT[w]}`) : `خلص طلب ${X.KIND[k]}`, SEAT, st.phase === 'over' ? ['newgo', 'لعبة جديدة'] : ['next', 'الجولة الجاي'])}</div>`; }
        const sub = p => st.phase === 'choose' ? (p === st.owner ? 'صاحب المملكة' : '') : k === 'trex' ? (st.out.includes(p) ? `خلّص ${st.out.indexOf(p) + 1}` : `${st.hands[p].length} ورقة`) : st.delta[p] ? sg(st.delta[p]) : `${st.nt[p]} أكلات`;
        let mid = st.phase === 'choose' ? `<p style="text-align:center;font-weight:700">${st.owner === 0 ? 'مملكتك! اختار الطلب' : `${SEAT[st.owner]} بيختار الطلب…`}</p>` : k === 'trex' ? layH(st.lay) : trickH(), act = '';
        if (st.phase === 'choose' && st.owner === 0) act = `<div class="opts">${Object.entries(X.KIND).map(([a, b]) => `<button data-k="${a}" ${st.left.includes(a) ? '' : 'disabled'} class="${U.hint === a ? 'good' : ''}">${b}</button>`).join('')}</div>`;
        const my = st.phase === 'play' && st.turn === 0, L = my ? X.legal(st, 0) : null;
        if (my && k === 'trex' && !L.length) act = '<div class="opts"><button data-k="pass">باس</button></div>';
        return barH(sc) + coach() + `<div class="felt game">${st.phase === 'choose' ? '' : `<div class="acts"><span class="trumpc">الطلب: ${X.KIND[k]}</span><span class="trumpc">${st.single ? 'تدريب' : `جولة ${st.round} من 20`}، ${st.owner ? 'مملكة ' + SEAT[st.owner] : 'مملكتك'}</span>${st.delta[0] ? `<span class="trumpc">إلك هالجولة <b dir="ltr">${sg(st.delta[0])}</b></span>` : ''}</div>`}<div class="arena">${[2, 3, 1].map(p => seat(p, sub(p), st.hands[p].length)).join('')}<div class="mid" ${k === 'trex' && st.phase === 'play' ? 'style="grid-column:1/-1;grid-row:3;place-content:stretch"' : ''}>${mid}</div></div>${act}${handH(st.hands[0], L)}${ctrl()}</div>`;
      },
      tick() {
        if (st.phase === 'taken') return later(() => { X.clear(st); go(); }, 1100);
        if (st.phase === 'choose' && st.owner) return later(() => { const a = X.adviseKind(st, st.owner); X.choose(st, a.k); say(`${SEAT[st.owner]} اختار ${X.KIND[a.k]}. ${TIP[a.k]}`); go(); }, 1100);
        if (st.phase === 'play' && st.turn) { const p = st.turn; later(() => { const a = X.advise(st, p); if (!a.c) say(`${SEAT[p]} قال باس.`); X.play(st, p, a.c); go(); }, 650); }
      },
      hint() { if (st.phase === 'choose') { if (st.owner) return; const a = X.adviseKind(st, 0); U.hint = a.k; return say(`اختار ${X.KIND[a.k]}: ${a.why}`); } if (st.turn !== 0) return say('استنى دورك.'); const a = X.advise(st, 0); U.hint = a.c; say(a.why); },
      click(d) {
        if (d.k === 'pass') { X.play(st, 0, null); say('باس. ما كان معك ورقة بتركب.'); return true; }
        if (d.k && st.phase === 'choose' && st.owner === 0) { const a = X.adviseKind(st, 0); X.choose(st, d.k); say((a.k === d.k ? '' : `المدرّب كان بيختار ${X.KIND[a.k]}: ${a.why} `) + TIP[d.k]); return true; }
        if (d.h && st.phase === 'play' && st.turn === 0) { if (!X.legal(st, 0).includes(d.h)) { say(st.kind === 'trex' ? `${E.nm(d.h)} لسا ما بتركب على الطاولة.` : st.trick.length ? `لازم تمشي على ${E.SA[st.trick[0].c[0]]} لأنه معك منه.` : 'ما بتقدر تبدأ بكبة ومعك نقش ثاني.'); return; } const a = X.advise(st, 0); X.play(st, 0, d.h); say(judge(d.h, a)); return true; }
      },
      next: () => { X.deal(st); say(st.single ? TIP[st.single] : st.owner ? 'توزيعة جديدة.' : 'مملكتك! اختار الطلب المناسب لإيدك.'); }
    },

    hand: {
      start() { st = H.create(); H.deal(st); say('معك 14 أو 15 ورقة. جمّع 51 نقطة ونزّل. علّم الأوراق بالضغط عليها، وزر «رتّبلي» بيلاقي أحسن مجموعات.'); this.snap(); },
      snap() { U.sel = []; U.stage = []; U.back = null; },
      draw() {
        const sc = st.score.map((x, i) => `<span>${SEAT[i]} <b>${sg(x).replace('+', '')}</b></span>`).join('') + `<span>جولة ${st.round} من ${st.rounds}</span>`;
        if (st.phase === 'end' || st.phase === 'over') { const w = st.score.indexOf(Math.min(...st.score)); return barH(sc) + `<div class="felt game">${resultT(st.phase === 'over' ? (w === 0 ? 'فزت! أقل نقاط إلك' : `الفوز لـ${SEAT[w]}`) : `${st.winner ? SEAT[st.winner] : 'أنت'} ${st.winner ? 'خلّص' : 'خلّصت'}${st.full ? ' هاند!' : ''}`, SEAT, st.phase === 'over' ? ['newgo', 'لعبة جديدة'] : ['next', 'الجولة الجاي'])}</div>`; }
        const me = st.turn === 0, dr = me && st.phase === 'draw', pl = me && st.phase === 'play', staged = U.stage.flat(), top = st.pile[st.pile.length - 1];
        const pts = U.stage.map(H.meld).reduce((a, m) => a + m.pts, 0), h = st.hands[0].filter(c => !staged.includes(c));
        return barH(sc) + coach() + `<div class="felt game"><div class="arena">${[2, 3, 1].map(p => seat(p, `${st.hands[p].length} ورقة${st.down[p] ? '، منزّل' : ''}`, st.hands[p].length)).join('')}<div class="mid" style="min-height:120px"><div class="piles"><button data-m="draw" ${dr ? '' : 'disabled'}>${card()}اسحب</button><button data-m="take" ${dr && top ? '' : 'disabled'}>${top ? card(top) : '<span class="c" style="opacity:.25"></span>'}الأرض</button></div></div></div>
          <div class="melds" aria-label="المجموعات على الطاولة">${st.table.length ? st.table.map((m, i) => `<button class="meld" data-t="${i}" aria-label="ركّب على مجموعة ${i + 1}">${m.cards.map(c => card(c)).join('')}</button>`).join('') : '<p style="opacity:.85">الطاولة فاضية. أول تنزيل بدو 51.</p>'}</div>
          ${U.stage.length ? `<div class="melds" style="outline:2px dashed var(--yel);border-radius:10px;padding:8px">${U.stage.map((g, i) => `<button class="meld" data-un="${i}" aria-label="رجّع المجموعة لإيدك">${H.meld(g).cards.map(c => card(c)).join('')}</button>`).join('')}<p style="align-self:center;font-weight:700;direction:rtl">${pts}${st.down[0] ? '' : ' من 51'}</p></div>` : ''}
          ${handH(h, null, { m: 8, fresh: me ? st.got : null })}
          <div class="acts">${pl ? `<button class="btn b2" data-m="group" ${U.sel.length > 2 ? '' : 'disabled'}>اعمل مجموعة</button><button class="btn b2" data-m="auto">رتّبلي</button>${U.stage.length ? '<button class="btn" data-m="down">نزّل</button>' : ''}<button class="btn" data-m="disc" ${U.sel.length === 1 ? '' : 'disabled'}>ارمي</button>${U.back ? '<button class="btn b2" data-m="back">تراجع</button>' : ''}` : ''}<button class="btn b2" data-m="sort">${U.byR ? 'رتّب بالنقش' : 'رتّب بالرقم'}</button><button class="btn b2" data-p="hint">شو ألعب؟</button></div></div>`;
      },
      tick() {
        const p = st.turn; if (!p || !['draw', 'play'].includes(st.phase)) return;
        later(() => { const a = H.advise(st, p), n = SEAT[p]; H.apply(st, p, a); if (a.a !== 'draw') say(a.a === 'take' ? `${n} أخذ ${E.nm(a.c)} من الأرض.` : a.a === 'down' ? `${n} نزّل على الطاولة.` : a.a === 'add' ? `${n} ركّب ${E.nm(a.c)}.` : `${n} رمى ${E.nm(a.c)}.${st.turn === 0 && st.phase === 'draw' ? ` دورك: ${H.canTake(st, 0) ? 'ورقة الأرض بتلزمك!' : 'اسحب ورقة.'}` : ''}`); if (st.turn === 0) { this.snap(); } go(); }, 750);
      },
      hint() {
        if (st.turn !== 0) return say('استنى دورك.'); const a = H.advise(st, 0); U.sel = [];
        if (a.a === 'down') { U.stage = a.groups; say(a.why + ' جهّزتلك المجموعات، اضغط «نزّل».'); } else if (a.a === 'discard') { U.stage = []; U.sel = [a.c]; say(`ارمي ${E.nm(a.c)}. ${a.why}`); } else if (a.a === 'add') { U.stage = []; U.sel = [a.c]; say(`${a.why} علّمتلك عليها، فاضغط على المجموعة رقم ${a.i + 1} بالطاولة.`); } else say(a.why);
      },
      click(d) {
        if (st.turn !== 0 && d.m !== 'sort') return;
        const mark = () => { if (!U.back) U.back = JSON.stringify(st); };
        if (d.m === 'sort') { U.byR = !U.byR; this.sort(); return true; }
        if (d.m === 'draw' && st.phase === 'draw') { const c = H.draw(st); this.snap(); this.sort(); say(`سحبت ${E.nm(c)}. نزّل إذا بتقدر، وبعدين ارمي ورقة.`); return true; }
        if (d.m === 'take' && st.phase === 'draw') { if (!H.canTake(st, 0)) { say(st.down[0] ? 'هاي الورقة ما بتركب على إشي هسا، فما بتقدر تاخذها.' : 'حتى مع هاي الورقة ما بتوصل 51، فاسحب من الكومة.'); return; } mark(); const b = U.back; const c = H.take(st); this.snap(); U.back = b; this.sort(); say(`أخذت ${E.nm(c)}. لازم تنزّلها هالدور.`); return true; }
        if (st.phase !== 'play') { if (d.h) say('اسحب ورقة أول.'); return; }
        if (d.h) { U.sel = U.sel.includes(d.h) ? U.sel.filter(x => x !== d.h) : [...U.sel, d.h]; return; }
        if (d.un) { U.stage.splice(+d.un, 1); return; }
        if (d.m === 'group') { const m = H.meld(U.sel); if (!m) { say('هاي مش مجموعة صحيحة: نفس الرقم بنقوش مختلفة، أو ورا بعض بنفس النقش، وجوكر واحد بالكثير.'); return; } U.stage.push(U.sel); U.sel = []; say(`مجموعة بـ${m.pts} نقطة.`); return; }
        if (d.m === 'auto') { const b = H.best(st.hands[0], { max: st.hands[0].length - 1, must: st.must, by: st.down[0] ? 'n' : 'pts' }); U.stage = b.groups; U.sel = []; say(!b.n ? 'ما في مجموعات جاهزة لسا.' : st.down[0] || b.pts >= 51 ? `هاي أحسن ترتيبة: ${b.pts} نقطة. اضغط «نزّل».` : `أحسن إشي معك ${b.pts}، وبدك 51. كمّل جمّع.`); return; }
        if (d.m === 'down') { mark(); const e = H.layDown(st, 0, U.stage); if (e) { say(e); if (U.back === JSON.stringify(st)) U.back = null; return; } U.stage = []; U.sel = []; say('نزّلت! هسا بتقدر تركّب أوراقك على أي مجموعة، وبعدين ارمي ورقة.'); return true; }
        if (d.t) { if (U.sel.length !== 1) { say('علّم ورقة وحدة من إيدك، وبعدين اضغط على المجموعة اللي بدك تركّب عليها.'); return; } mark(); const before = JSON.stringify(st), c = U.sel[0], e = H.add(st, 0, c, +d.t); if (e) { say(e); if (U.back === before) U.back = null; return; } U.sel = []; U.stage = []; this.sort(); say(`ركّبت ${E.nm(c)}.`); return true; }
        if (d.m === 'back' && U.back) { const b = JSON.parse(U.back); this.snap(); st = b; say('رجعنا خطوة.'); return true; }
        if (d.m === 'disc' && U.sel.length === 1) { const c = U.sel[0], a = H.advise(st, 0), e = H.discard(st, 0, c); if (e) { say(e); return; } this.snap(); this.sort(); say(a.a === 'discard' ? judge(c, a) : a.a === 'down' ? `رميت ${E.nm(c)}، بس كان بإيدك تنزّل مجموعات. جرّب «رتّبلي» قبل ما ترمي.` : a.a === 'add' ? `رميت ${E.nm(c)}، بس ${E.nm(a.c)} كانت بتركب على الطاولة.` : `رميت ${E.nm(c)}.`); return true; }
      },
      sort() { E.sortHand(st.hands[0]); if (U.byR) st.hands[0].sort((a, b) => E.rank(b) - E.rank(a)); },
      next() { H.deal(st); this.snap(); this.sort(); say(st.turn === 0 ? 'أنت بتبدأ ومعك 15 ورقة: ارمي وحدة.' : 'توزيعة جديدة.'); }
    },

    jackaroo: {
      start() { st = J.create(); J.deal(st); U.pick = null; say('أنت الأحمر، وسامر شريكك. اختار ورقة من إيدك، وبعدها اختار الحركة. بتحتاج آص أو ختيار عشان تطلّع حجر.'); },
      mv() { let L = U.pick ? J.moves(st, 0, U.pick) : []; if (U.mb) L = L.filter(m => m.parts.some(x => x.q + ',' + x.i === U.mb)); return L; },
      draw() {
        const inn = t => [...st.m[t], ...st.m[t + 2]].filter(x => x >= 76).length, sc = `<span>فريقك <b>${inn(0)}/8</b></span><span>الخصم <b>${inn(1)}/8</b></span>`, me = st.turn === 0 && st.phase === 'play', L = me ? this.mv() : [], any = me && J.all(st, 0).length;
        U.mv = L; U.dst = []; L.forEach((m, i) => { if (m.k !== 'split' && m.k !== 'burn' && !U.dst.some(d => d.to === m.parts[0].to && d.q === m.parts[0].q)) U.dst.push({ ...m.parts[0], n: i }); });
        return barH(sc) + coach() + `<div class="felt"><div class="jg">${board(st.m, { turn: st.turn, dst: U.dst.length < 9 ? U.dst : [], hot: U.mb ? [U.mb] : [] })}<div class="side"><div class="who">${NAMES().map((n, i) => `<span class="${st.turn === i ? 'on' : ''}"><i style="background:${COL[i]}"></i>${n} (${st.hands[i].length})</span>`).join('')}</div>${st.pile.length ? `<div class="row"><span style="width:52px">${card(st.pile[st.pile.length - 1])}</span><span>آخر ورقة انلعبت</span></div>` : ''}
          ${st.phase === 'over' ? `<div class="res"><h2>${st.winner ? 'الخصم فاز هالمرة' : 'فزتوا! الأحجار الثمانية جوّا'}</h2><button class="btn" data-p="newgo">لعبة جديدة</button></div>` : `${handH(st.hands[0], null, { m: 5 }).replace(/--n:\d+/, '--n:5')}${me && !any ? '<p style="font-weight:700">ما في حركة ممكنة: اختار ورقة تحرقها.</p>' : ''}${L.length ? `<div class="mv">${L.map((m, i) => `<button data-mv="${i}">${m.t}${m.eat.length ? ' وبياكل' : ''}</button>`).join('')}</div>` : ''}${U.pick && me && !any ? '<button class="btn" data-mv="dump">احرق هالورقة</button>' : ''}${ctrl(U.mb ? '<button class="btn b2" data-mv="all">كل الأحجار</button>' : '')}`}</div></div></div>`;
      },
      tick() { const p = st.turn; if (!p || st.phase !== 'play') return; later(() => { const a = J.advise(st, p), m = a.m; J.apply(st, p, m); say(`${NAMES()[p]} لعب ${E.nm(m.c)}: ${m.k === 'dump' ? 'ما كان في حركة، فاحترقت.' : m.k === 'burn' ? `حرق ورقة ${p === 3 ? 'إلك، وطار دورك' : 'للي بعده وطيّر دوره'}.` : m.eat.some(([q]) => q === 0) ? 'أكل حجرك!' : m.eat.length ? 'وأكل حجر.' : m.k === 'out' ? 'وطلّع حجر.' : m.k === 'swap' ? 'وبدّل حجرين.' : 'ومشّى.'}`); go(); }, 1300); },
      hint() { if (st.turn) return say('استنى دورك.'); const a = J.advise(st, 0); U.pick = a.m.c; U.sel = [a.m.c]; U.mb = a.m.parts[0] ? a.m.parts[0].q + ',' + a.m.parts[0].i : null; say(a.m.k === 'dump' ? a.why : `العب ${E.nm(a.m.c)}، و«${a.m.t}». ${a.why}`); },
      click(d) {
        if (st.turn !== 0 || st.phase !== 'play') return;
        if (d.h) { U.pick = U.pick === d.h ? null : d.h; U.sel = U.pick ? [U.pick] : []; U.mb = null; if (U.pick && J.all(st, 0).length && !J.moves(st, 0, U.pick).length) say(`${E.nm(d.h)} ما إلها حركة ممكنة هسا. جرّب ورقة ثانية.`); return; }
        if (d.mv === 'all') { U.mb = null; return; }
        if (d.mb) { const has = U.pick && J.moves(st, 0, U.pick).some(m => m.parts.some(x => x.q + ',' + x.i === d.mb)); if (has) U.mb = U.mb === d.mb ? null : d.mb; else if (!U.pick) say('اختار ورقة أول، وبعدها الحجر.'); return; }
        const n = d.dst !== undefined ? U.dst[+d.dst].n : d.mv; if (n === undefined) return;
        const a = J.advise(st, 0), m = n === 'dump' ? { c: U.pick, k: 'dump', parts: [], eat: [] } : U.mv[+n]; J.apply(st, 0, m); U.pick = null; U.sel = []; U.mb = null;
        say(n === 'dump' ? 'احترقت الورقة.' : (m.t === a.m.t && m.c === a.m.c ? `نفس اختيار المدرّب. ${a.why}` : `المدرّب كان بيلعب ${E.nm(a.m.c)}، و«${a.m.t}»: ${a.why}`)); return true;
      },
      next() { }
    }
  };
  const TIP = { king: 'اهرب من ختيار الكبة: −75 للي بياكله.', girls: 'كل بنت −25. انتبه من الآص والختيار.', dia: 'كل ديناري −10. خلّي الصغار للهروب.', lt: 'كل أكلة −15. العب واطي.', trex: 'ابدأ من الشب، وافتح الطريق لأوراقك أنت.' };
  function paint() { const b = $('#body'); if (!b) return; const y = b.querySelector('.mv')?.scrollTop; b.innerHTML = st ? V[R.g].draw() : V[R.g].setup(); if (y && b.querySelector('.mv')) b.querySelector('.mv').scrollTop = y; }
  function go() { U.hint = undefined; save(); paint(); if (st) V[R.g].tick(); }
  function playPage() {
    U = { sel: [], stage: [], msg: '' }; st = store.get('g-' + R.g, null); let bad = false;
    if (st) { say('كمّلنا من وين وقفت.'); try { V[R.g].draw(); } catch { bad = true; } }
    if (!st || bad) V[R.g].start(); go();
  }
  function playClick(e) {
    const b = e.target.closest('[data-p],[data-bid],[data-tr],[data-h],[data-k],[data-x],[data-m],[data-t],[data-un],[data-mv],[data-mb],[data-dst]'); if (!b) return; const d = b.dataset, g = V[R.g];
    if (d.p === 'fast') { store.set('fast', !store.get('fast', false)); return paint(); }
    if (d.p === 'new' && !U.sure) { U.sure = true; return paint(); }
    if (d.p === 'new' || d.p === 'newgo') { clearTimeout(timer); U = { sel: [], stage: [] }; g.start(); return go(); }
    U.sure = false;
    if (d.x !== undefined) { st = X.create(d.x); g.next(); return go(); }
    if (!st) return;
    if (d.p === 'next') { g.next(); return go(); }
    if (d.p === 'hint') { g.hint(); return paint(); }
    if (g.click(d)) go(); else paint();
  }

  /* ───── التوجيه ───── */
  function route() {
    clearTimeout(timer); const h = location.hash.slice(1), [g, t] = h.split('-');
    if (!GAMES[g]) { R = { g: null }; app.innerHTML = home(); }
    else {
      R = { g, t: tabsOf(g).some(x => x[0] === t) ? t : 'learn', i: 0 };
      if (R.t === 'learn' || R.t === 'puzzles') { const P = prog(g, R.t), n = GAMES[g][R.t].findIndex((_, i) => !P.includes(i)); R.i = Math.max(0, n); }
      app.innerHTML = gamePage();
      ({ learn: stepsPage, puzzles: stepsPage, play: playPage, score: scorePage, cards: () => { cd = { i: 0 }; cardsPage(); }, rules: () => $('#body').innerHTML = rulesPage() })[R.t]();
    }
    document.querySelectorAll('#topnav a').forEach(a => a.getAttribute('href') === '#' + g ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    document.title = R.g ? `${GAMES[g].name} | معلّم الشدّة` : 'معلّم الشدّة';
    const cur = $('.tabs [aria-current]'); if (cur) { const w = cur.parentElement, a = cur.getBoundingClientRect(), b = w.getBoundingClientRect(); w.scrollLeft += a.left + a.width / 2 - b.left - b.width / 2; }
    scrollTo(0, 0);
  }
  app.addEventListener('click', e => {
    const go_ = e.target.closest('[data-go]'); if (go_) { R.i = +go_.dataset.go; stepsPage(); if ($('.step').getBoundingClientRect().top < 60) $('.step').scrollIntoView(); return; }
    if (R.t === 'play') return playClick(e);
    if (R.t === 'score') { const b = e.target.closest('[data-s]'); if (!b) return; if (b.dataset.s === 'undo') { S.L.pop(); S.sure = false; } else if (!S.sure) S.sure = true; else { S.L = []; S.sure = false; } return saveS(); }
    if (R.t === 'cards') { const b = e.target.closest('[data-cd],[data-cm]'); if (!b) return; if (b.dataset.cd) cd = { i: +b.dataset.cd }; else { const m = cd.mv[+b.dataset.cm]; if (m.k !== 'burn') J.exec({ m: cd.m }, m.parts, m.eat); cd.did = m.k === 'burn' ? 'اللي بعدك خسر ورقة ودور.' : m.eat.length ? 'مشي وأكل، والمأكول رجع على بيته.' : 'هيك صار اللوح.'; } return cardsPage(); }
    if (R.g) stepClick(e);
  });
  app.addEventListener('submit', e => { e.preventDefault(); addScore(); });
  app.addEventListener('change', e => {
    if (R.t !== 'score') return; const { id, value } = e.target;
    if (id.startsWith('n-')) S.n[+id.slice(2)] = value.trim(); else if (id === 'tgt') S.target = +value; else if (id === 'cnt') { S.n.length = Math.min(S.n.length, +value); while (S.n.length < +value) S.n.push(''); S.w = 0; } else if (id === 'f-k') S.k = value; else if (id === 'f-w' && R.g === 'hand') S.w = +value; else return; saveS();
  });
  addEventListener('hashchange', route);
  if (!/github\.io$|^localhost$|^127\./.test(location.hostname)) $('#lib').remove();
  route();
}
