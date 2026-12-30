/* محرّك الألعاب: قوانين + كمبيوتر + نصائح المدرّب. بدون أي واجهة، وبيشتغل بـ Node للفحص. */
const E = (() => {
  const SUITS = ['S', 'H', 'C', 'D'];
  const SN = { S: 'بستوني', H: 'كبة', D: 'ديناري', C: 'سباتي' };
  const SA = { S: 'البستوني', H: 'الكبة', D: 'الديناري', C: 'السباتي' };
  const RN = { 14: 'آص', 13: 'ختيار', 12: 'بنت', 11: 'شب' };
  const RL = { 14: 'A', 13: 'K', 12: 'Q', 11: 'J' };
  const P = id => id[0] === 'X' ? { id, s: 'X', r: 0 } : { id, s: id[0], r: parseInt(id.slice(1), 10) };
  const suit = id => id[0], rank = id => P(id).r;
  const nm = id => id[0] === 'X' ? 'الجوكر' : RN[rank(id)] ? `${RN[rank(id)]} ${SA[id[0]]}` : `${rank(id)} ${SN[id[0]]}`;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const deck52 = () => SUITS.flatMap(s => Array.from({ length: 13 }, (_, i) => s + (i + 2)));
  const sortHand = h => h.sort((a, b) => a[0] === 'X' ? 1 : b[0] === 'X' ? -1 : SUITS.indexOf(a[0]) - SUITS.indexOf(b[0]) || rank(b) - rank(a));
  const nx = p => (p + 1) % 4, mate = p => (p + 2) % 4;
  const bySuit = (h, s) => h.filter(c => c[0] === s);
  const low = cs => cs.reduce((a, b) => rank(b) < rank(a) ? b : a);
  const high = cs => cs.reduce((a, b) => rank(b) > rank(a) ? b : a);
  const legal = (hand, trick) => { if (!trick.length) return hand.slice(); const f = bySuit(hand, trick[0].c[0]); return f.length ? f : hand.slice(); };
  const winning = (trick, trump) => trick.reduce((w, t) => {
    if (t.c[0] === w.c[0]) return rank(t.c) > rank(w.c) ? t : w;
    return t.c[0] === trump ? t : w;
  });
  // هل ما ضل ورقة أعلى منها بنفس النقش برّا إيدي؟
  const boss = (c, hand, seen) => { for (let r = rank(c) + 1; r <= 14; r++) { const x = c[0] + r; if (!seen.includes(x) && !hand.includes(x)) return false; } return true; };

  /* ───────── طرنيب ───────── */
  const T = {
    create: (target = 41) => ({ g: 'tarneeb', target, score: [0, 0], dealer: 3, round: 0, phase: 'new', log: [] }),
    deal(st) {
      const d = shuffle(deck52());
      st.hands = [0, 1, 2, 3].map(i => sortHand(d.slice(i * 13, i * 13 + 13)));
      st.dealer = nx(st.dealer); st.turn = nx(st.dealer); st.phase = 'bid'; st.high = 0; st.bidder = -1;
      st.bids = [null, null, null, null]; st.trump = null; st.trick = []; st.tricks = [0, 0]; st.seen = []; st.last = null; st.voids = [[], [], [], []]; st.round++;
    },
    estimate(hand) {
      let best = { n: -1 };
      for (const t of SUITS) {
        const L = bySuit(hand, t), has = r => hand.includes(t + r);
        let n = 0;
        if (has(14)) n += 1; if (has(13) && L.length > 1) n += .9; if (has(12) && L.length > 2) n += .7; if (has(11) && L.length > 3) n += .4;
        n += Math.max(0, L.length - 3) * .85;
        for (const s of SUITS) if (s !== t) {
          const l = bySuit(hand, s);
          if (l.includes(s + 14)) n += .95;
          if (l.includes(s + 13) && l.length > 1) n += .55;
          if (l.includes(s + 12) && l.length > 2) n += .2;
          if (L.length > 3) n += l.length === 0 ? 1 : l.length === 1 ? .5 : 0;
        }
        if (L.length < 4) n -= 1.2;
        if (n > best.n) best = { n, s: t, len: L.length };
      }
      return best;
    },
    adviseBid(st, p) {
      const e = T.estimate(st.hands[p]), tot = e.n + 3.2, max = Math.min(13, Math.floor(tot)), need = Math.max(7, st.high + 1);
      const mine = `بإيدك تقريباً ${Math.round(e.n)} أكلات لو كان الحكم ${SA[e.s]} (معك منه ${e.len})، وشريكك بالعادة بيجيب 2 لـ3`;
      if (st.bidder === mate(p) && max < st.high + 2) return { bid: 0, s: e.s, why: `${mine}. الطلب مع شريكك أصلاً، فلا ترفع عليه بدون سبب قوي.` };
      if (max >= need) return { bid: need, s: e.s, why: `${mine}. يعني ${need} طلب معقول. ارفع درجة درجة، وما في داعي تنط.` };
      return { bid: 0, s: e.s, why: `${mine}. هاد ما بيكفي لـ${need}، فالأحسن «باس».` };
    },
    bid(st, p, n) {
      st.bids[p] = n;
      if (n > st.high) { st.high = n; st.bidder = p; }
      const alive = [0, 1, 2, 3].filter(i => st.bids[i] !== 0);
      if (!alive.length) { st.phase = 'redeal'; return; }
      if (n === 13 || (alive.length === 1 && st.bidder === alive[0])) { st.phase = 'trump'; st.turn = st.bidder; return; }
      let q = nx(p); while (st.bids[q] === 0) q = nx(q); st.turn = q;
    },
    setTrump(st, s) { st.trump = s; st.phase = 'play'; st.turn = st.bidder; },
    legal: (st, p) => legal(st.hands[p], st.trick),
    advise(st, p) {
      const hand = st.hands[p], tr = st.trump, L = T.legal(st, p), mt = mate(p);
      if (L.length === 1) return { c: L[0], why: hand.length === 1 ? 'آخر ورقة بإيدك.' : 'هاي الورقة الوحيدة المسموحة، لأنه لازم تمشي على النقش.' };
      const trumpsOut = 13 - st.seen.filter(c => c[0] === tr).length - bySuit(hand, tr).length;
      const attack = st.bidder % 2 === p % 2;
      if (!st.trick.length) {
        const mt_ = bySuit(hand, tr);
        if (attack && trumpsOut > 0 && mt_.length) {
          const h = high(mt_);
          if (boss(h, hand, st.seen)) return { c: h, why: `فريقك صاحب الطلب، فاسحب الحكم من إيديهم. ${nm(h)} أعلى حكم باقي، وأكلته مضمونة.` };
          if (mt_.length >= 4) return { c: low(mt_), why: `معك حكم كثير. ابدأ بواحد صغير عشان تخلّص الحكم من عند الخصم.` };
        }
        const bosses = hand.filter(c => c[0] !== tr && boss(c, hand, st.seen));
        if (bosses.length) { const c = bosses.sort((a, b) => bySuit(hand, a[0]).length - bySuit(hand, b[0]).length)[0]; return { c, why: `${nm(c)} أعلى ورقة باقية بنقشها. خذ أكلتها بدري قبل ما حدا ينقطع ويحكمك.` }; }
        const side = SUITS.filter(s => s !== tr && bySuit(hand, s).length);
        if (!side.length) return { c: low(hand), why: 'ما ضل معك غير الحكم. ابدأ بالصغير وخلّي الكبير للآخر.' };
        const short = side.sort((a, b) => bySuit(hand, a).length - bySuit(hand, b).length);
        const s = bySuit(hand, tr).length && bySuit(hand, short[0]).length === 1 ? short[0] : short[short.length - 1];
        const c = low(bySuit(hand, s));
        return { c, why: bySuit(hand, s).length === 1 ? `هاي ورقتك الوحيدة من ${SA[s]}. اطلع فيها، وبعدها بتصير تحكم على هالنقش.` : `ما معك ورقة مضمونة، فالعب صغيرة من أطول نقش عندك وخلّي شريكك يحاول ياكل.` };
      }
      const w = winning(st.trick, tr), lastSeat = st.trick.length === 3, led = st.trick[0].c[0];
      const beats = L.filter(c => winning([...st.trick, { p, c }], tr).p === p);
      const following = L[0][0] === led;
      const junk = () => { const n = L.filter(c => c[0] !== tr); return low(n.length ? n : L); };
      if (w.p === mt && (lastSeat || boss(w.c, [...hand, ...st.trick.map(t => t.c)], st.seen) || w.c[0] === tr)) { const c = following ? low(L) : junk(); return { c, why: `الأكلة لشريكك أصلاً. لا تاكل فوقه، وارمي أصغر ورقة: ${nm(c)}.` }; }
      if (!beats.length) { const c = following ? low(L) : junk(); return { c, why: `ما بتقدر تاكل هون، فارمي أصغر ورقة ووفّر الكبار.` }; }
      if (!following) {
        if (w.p === mt && rank(w.c) >= 12) { const c = junk(); return { c, why: `شريكك كاسب بورقة عالية. وفّر الحكم وارمي ورقة ما بتلزمك.` }; }
        const c = low(beats); return { c, why: `أنت مقطوع من ${SA[led]}، فاحكم بأصغر حكم بيكفي: ${nm(c)}.` };
      }
      if (lastSeat) { const c = low(beats); return { c, why: `أنت آخر واحد، فكُل بأرخص ورقة بتكفي: ${nm(c)}.` }; }
      const bb = beats.filter(c => boss(c, hand, st.seen));
      if (bb.length) { const c = low(bb); return { c, why: `${nm(c)} أعلى ورقة باقية بهالنقش، فكُل فيها.` }; }
      if (st.trick.length === 1) { const c = low(L); return { c, why: `اللاعب الثاني بيلعب صغير عادةً: ما معك ورقة مضمونة، وشريكك لسا جاي دوره.` }; }
      const c = high(beats); return { c, why: `أنت الثالث وشريكك مش كاسب، فالعب أعلى ورقة عندك عشان تجبر الأخير يدفع ورقة كبيرة.` };
    },
    play(st, p, c) {
      st.hands[p].splice(st.hands[p].indexOf(c), 1);
      if (st.trick.length && c[0] !== st.trick[0].c[0]) st.voids[p].push(st.trick[0].c[0]);
      st.trick.push({ p, c }); st.seen.push(c);
      if (st.trick.length === 4) { st.win = winning(st.trick, st.trump).p; st.phase = 'taken'; } else st.turn = nx(p);
    },
    clear(st) {
      st.tricks[st.win % 2]++; st.last = st.trick; st.trick = []; st.turn = st.win; st.phase = 'play';
      if (!st.hands[0].length && !st.hands[1].length) T.finish(st);
    },
    points(bid, got) { // [فريق الطلب، الفريق الثاني]
      if (bid === 13) return got === 13 ? [26, 0] : [-16, (13 - got) * 2];
      if (got === 13) return [16, 0];
      return got >= bid ? [got, 0] : [-bid, 13 - got];
    },
    finish(st) {
      const b = st.bidder % 2, r = T.points(st.high, st.tricks[b]), d = [0, 0]; d[b] = r[0]; d[1 - b] = r[1];
      st.score = [st.score[0] + d[0], st.score[1] + d[1]]; st.delta = d; st.log.push({ b, bid: st.high, got: st.tricks[b], d });
      const [x, y] = st.score; st.phase = (x >= st.target || y >= st.target) && x !== y ? 'over' : 'end';
    }
  };

  /* ───────── تركس ───────── */
  const KIND = { king: 'ختيار الكبة', girls: 'البنات', dia: 'الديناري', lt: 'اللطوش', trex: 'تركس' };
  const X = {
    KIND,
    create: single => ({ g: 'trix', single: single || null, score: [0, 0, 0, 0], owner: -1, left: [], phase: 'new', round: 0, log: [] }),
    deal(st) {
      let d;
      do { d = shuffle(deck52()); st.hands = [0, 1, 2, 3].map(i => sortHand(d.slice(i * 13, i * 13 + 13))); }
      while (st.hands.some(h => h.filter(c => rank(c) === 2).length === 4));
      if (st.owner < 0) st.owner = st.hands.findIndex(h => h.includes('H7'));
      else if (!st.left.length || st.single) st.owner = nx(st.owner);
      if (!st.left.length || st.single) st.left = Object.keys(KIND);
      st.turn = st.owner; st.trick = []; st.seen = []; st.delta = [0, 0, 0, 0]; st.took = [[], [], [], []]; st.nt = [0, 0, 0, 0]; st.lay = {}; st.out = []; st.last = null; st.round++;
      st.phase = 'choose'; if (st.single) X.choose(st, st.single);
    },
    choose(st, k) { st.kind = k; st.left = st.left.filter(x => x !== k); st.phase = 'play'; },
    adviseKind(st, p) {
      const h = st.hands[p], v = {}, hs = bySuit(h, 'H'), hiN = h.filter(c => rank(c) >= 11).length, lowN = h.filter(c => rank(c) <= 5).length;
      v.trex = h.filter(c => rank(c) === 11).length * 28 + h.filter(c => rank(c) >= 9 && rank(c) <= 13).length * 8 - h.filter(c => rank(c) === 14 || rank(c) <= 3).length * 14 + 35;
      v.king = -12 - (h.includes('H13') ? Math.max(0, 5 - hs.length) * 12 : hs.some(c => rank(c) === 14) && hs.length < 4 ? 28 : 0);
      v.girls = -12 - h.filter(c => rank(c) > 12).length * 9 - h.filter(c => rank(c) === 12).length * 6 + lowN * 2;
      v.dia = -14 - bySuit(h, 'D').filter(c => rank(c) > 9).length * 14 - hiN * 2 + bySuit(h, 'D').filter(c => rank(c) < 6).length * 6;
      v.lt = -22 - hiN * 9 + lowN * 5;
      const k = st.left.slice().sort((a, b) => v[b] - v[a])[0];
      const why = { trex: 'معك شباب وأوراق قريبة من النص، فبتقدر تفتح وتخلّص بدري.', king: h.includes('H13') ? 'ختيار الكبة معك ومحمي بكبة كثير، فبتقدر ترميه على غيرك.' : 'ختيار الكبة مش معك، وورقك ما بيجبرك تاكله.', girls: 'أوراقك العالية قليلة، فصعب تاكل بنات.', dia: 'الديناري اللي معك مش مخيف.', lt: 'ورقك صغير، فرح تاكل لطوش قليلة.' }[k];
      return { k, why };
    },
    legal(st, p) {
      const h = st.hands[p];
      if (st.kind === 'trex') return h.filter(c => X.fits(st, c));
      const L = legal(h, st.trick);
      if (!st.trick.length && st.kind === 'king') { const n = L.filter(c => c[0] !== 'H'); if (n.length) return n; }
      return L;
    },
    fits(st, c) { const l = st.lay[c[0]], r = rank(c); return l ? r === l[1] + 1 || r === l[0] - 1 : r === 11; },
    bad: (k, c) => k === 'king' ? (c === 'H13' ? 75 : 0) : k === 'girls' ? (rank(c) === 12 ? 25 : 0) : k === 'dia' ? (c[0] === 'D' ? 10 : 0) : 0,
    advise(st, p) {
      const h = st.hands[p], L = X.legal(st, p), k = st.kind;
      if (k === 'trex') {
        if (!L.length) return { c: null, why: 'ما عندك ورقة بتركب، فباس.' };
        const sc = c => { const r = rank(c), s = c[0], up = bySuit(h, s).filter(x => rank(x) > r).length, dn = bySuit(h, s).filter(x => rank(x) < r).length; const dep = r === 11 ? up + dn : r > 11 ? up : dn; return dep * 2 + (r === 14 || r === 2 ? 1 : dep ? 0 : -1.5); };
        const c = L.slice().sort((a, b) => sc(b) - sc(a))[0], r = rank(c), dep = sc(c) >= 2;
        return { c, why: L.length === 1 ? `هاي الورقة الوحيدة اللي بتركب.` : dep ? `${nm(c)} بتفتح الطريق لأوراق ثانية معك من نفس النقش.` : r === 14 || r === 2 ? `${nm(c)} آخر السلسلة، يعني ما بتفتح لحدا غيرك.` : `أقل ورقة بتفيد غيرك إذا نزّلتها.` };
      }
      if (L.length === 1) return { c: L[0], why: 'هاي الورقة الوحيدة المسموحة.' };
      const danger = c => X.bad(k, c) * 3 + rank(c) + (k === 'king' && c === 'H14' ? 40 : 0) + (k === 'girls' && rank(c) > 12 && !st.seen.includes(c[0] + '12') ? 25 : 0) + (k === 'dia' && c[0] === 'D' ? 10 : 0);
      if (!st.trick.length) {
        const safe = L.slice().sort((a, b) => (rank(a) + X.bad(k, a)) - (rank(b) + X.bad(k, b)));
        const c = safe[0]; return { c, why: `ابدأ بورقة صغيرة عشان حدا غيرك ياكل. ${nm(c)} أأمن إشي معك.` };
      }
      const led = st.trick[0].c[0], w = winning(st.trick, null), pen = st.trick.reduce((a, t) => a + X.bad(k, t.c), 0) + (k === 'lt' ? 15 : 0);
      if (L[0][0] !== led) { const c = L.slice().sort((a, b) => danger(b) - danger(a))[0]; return { c, why: X.bad(k, c) ? `أنت مقطوع من ${SA[led]}، وهاي فرصتك: ارمي ${nm(c)} على اللي رح ياكل!` : `أنت مقطوع، فاتخلّص من أخطر ورقة عالية معك: ${nm(c)}.` }; }
      const under = L.filter(c => rank(c) < rank(w.c));
      if (st.trick.length === 3 && !pen) { const cl = L.filter(c => !X.bad(k, c)); if (cl.length) { const c = high(cl); return { c, why: `أنت الأخير وما في عقوبة بالأكلة، فاتخلّص من أعلى ورقة معك: ${nm(c)}.` }; } }
      if (under.length) { const b = under.filter(c => X.bad(k, c)); const c = b.length ? high(b) : high(under); return { c, why: b.length ? `ارمي ${nm(c)} هون: في ورقة أعلى منها، فحدا غيرك رح ياكلها.` : `${nm(c)} أعلى ورقة بتضل تحت ${nm(w.c)}، فبتخلص من ورقة كبيرة وما بتاكل.` }; }
      const cl = L.filter(c => !X.bad(k, c)), c = st.trick.length === 3 ? high(cl.length ? cl : L) : low(cl.length ? cl : L);
      return { c, why: st.trick.length === 3 ? `رح تاكلها بكل الأحوال، فكُلها بأعلى ورقة وارتاح منها.` : `كل ورقك أعلى من اللي على الطاولة، فالعب الأصغر على أمل حدا بعدك يعلى عليك.` };
    },
    play(st, p, c) {
      const h = st.hands[p];
      if (c) { h.splice(h.indexOf(c), 1); st.seen.push(c); }
      if (st.kind === 'trex') {
        if (c) { const s = c[0], r = rank(c), l = st.lay[s]; if (!l) st.lay[s] = [11, 11]; else if (r > 11) l[1] = r; else l[0] = r; }
        if (!h.length && !st.out.includes(p)) { st.delta[p] = 200 - st.out.length * 50; st.out.push(p); }
        if (st.out.length === 4) return X.finish(st);
        let q = nx(p); while (st.out.includes(q)) q = nx(q); st.turn = q; return;
      }
      st.trick.push({ p, c });
      if (st.trick.length === 4) { st.win = winning(st.trick, null).p; st.phase = 'taken'; } else st.turn = nx(p);
    },
    clear(st) {
      const w = st.win; st.nt[w]++;
      for (const t of st.trick) { const b = X.bad(st.kind, t.c); if (b) { st.delta[w] -= b; st.took[w].push(t.c); } }
      if (st.kind === 'lt') st.delta[w] -= 15;
      st.last = st.trick; st.trick = []; st.turn = w; st.phase = 'play';
      const n = st.took.flat().length;
      if (!st.hands.some(h => h.length) || (st.kind === 'king' && n) || (st.kind === 'girls' && n === 4) || (st.kind === 'dia' && n === 13)) X.finish(st);
    },
    finish(st) {
      st.score = st.score.map((x, i) => x + st.delta[i]); st.log.push({ k: st.kind, o: st.owner, d: st.delta.slice() });
      st.phase = !st.single && st.round >= 20 ? 'over' : 'end';
    }
  };

  /* ───────── هاند ───────── */
  const val = r => r === 14 ? 11 : r >= 10 ? 10 : r;
  const isJ = id => id[0] === 'X';
  // بيفحص مجموعة: بيرجّع {type, cards مرتبة, as, pts} أو null. جوكر واحد كحد أقصى بالمجموعة.
  function meld(ids) {
    const J = ids.filter(isJ), N = ids.filter(c => !isJ(c));
    if (ids.length < 3 || J.length > 1) return null;
    if (N.every(c => rank(c) === rank(N[0]))) {
      if (ids.length > 4 || new Set(N.map(suit)).size !== N.length) return null;
      const free = SUITS.filter(s => !N.some(c => c[0] === s)), r = rank(N[0]);
      return { type: 'set', cards: [...N, ...J], as: J.length ? free.map(s => s + r) : null, pts: val(r) * ids.length };
    }
    if (!N.every(c => c[0] === N[0][0])) return null;
    const s = N[0][0], aces = N.filter(c => rank(c) === 14);
    if (aces.length > 1 || ids.length > 13) return null;
    for (const lowAce of (aces.length ? [false, true] : [false])) {
      const v = c => lowAce && rank(c) === 14 ? 1 : rank(c), a = N.slice().sort((x, y) => v(x) - v(y)), out = [a[0]];
      let j = J[0], as = null, ok = true;
      for (let i = 1; i < a.length; i++) {
        const g = v(a[i]) - v(a[i - 1]);
        if (g === 1) out.push(a[i]);
        else if (g === 2 && j) { out.push(j, a[i]); as = v(a[i]) - 1; j = null; }
        else { ok = false; break; }
      }
      if (!ok) continue;
      if (j) { const t = v(a[a.length - 1]); if (t < 14) { out.push(j); as = t + 1; } else { out.unshift(j); as = v(a[0]) - 1; } }
      const first = as !== null && out[0] === J[0] ? as : v(out[0]);
      let pts = 0; for (let i = 0; i < out.length; i++) { const r = first + i; pts += r === 1 ? 1 : val(r); }
      return { type: 'run', cards: out, as: as !== null ? [s + (as === 1 ? 14 : as)] : null, pts };
    }
    return null;
  }
  function candidates(h) {
    const N = h.filter(c => !isJ(c)), J = h.filter(isJ), out = new Map();
    const add = ids => { const m = meld(ids); if (m) out.set(ids.slice().sort().join(), { ids, pts: m.pts }); };
    for (let r = 2; r <= 14; r++) {
      const u = SUITS.map(s => N.find(c => c[0] === s && rank(c) === r)).filter(Boolean), dup = N.filter(c => rank(c) === r && !u.includes(c));
      const pool = [...u, ...dup];
      const rec = (i, a) => { if (a.length >= 3) add(a); if (a.length === 2) J.forEach(j => add([...a, j])); if (a.length === 3 && J.length && new Set(a.map(suit)).size === 3) add([...a, J[0]]); if (a.length < 4) for (let k = i; k < pool.length; k++) if (!a.some(c => c[0] === pool[k][0])) rec(k + 1, [...a, pool[k]]); };
      rec(0, []);
    }
    for (const s of SUITS) {
      const at = r => N.filter(c => c[0] === s && rank(c) === (r === 1 ? 14 : r));
      for (let a = 1; a <= 12; a++) for (let len = 3; len <= 5 && a + len - 1 <= 14; len++) {
        const rec = (k, ids, j) => { if (k === len) { if (ids.filter(c => !isJ(c)).length > 1) add(ids); return; } at(a + k).forEach(c => ids.includes(c) || rec(k + 1, [...ids, c], j)); if (!j && !at(a + k).length) J.forEach(x => rec(k + 1, [...ids, x], true)); };
        rec(0, [], false);
      }
    }
    return [...out.values()].sort((a, b) => b.pts - a.pts);
  }
  // أفضل تقسيم لمجموعات بدون تكرار ورق
  function best(h, { max = h.length, must = null, by = 'pts' } = {}) {
    const C = candidates(h); let B = { v: 0, pts: 0, n: 0, groups: [] }, nodes = 0;
    const go = (list, gs, pts, n) => {
      if (nodes++ > 15000) return;
      const v = by === 'pts' ? pts + n * .1 : n * 100 + pts;
      if (v > B.v && (!must || gs.some(g => g.includes(must)))) B = { v, pts, n, groups: gs };
      list.forEach((c, i) => { if (n + c.ids.length <= max) go(list.slice(i + 1).filter(o => !o.ids.some(x => c.ids.includes(x))), [...gs, c.ids], pts + c.pts, n + c.ids.length); });
    };
    if (must) { C.forEach(c => { if (c.ids.includes(must) && c.ids.length <= max) go(C.filter(o => !o.ids.some(x => c.ids.includes(x))), [c.ids], c.pts, c.ids.length); }); } else go(C, [], 0, 0);
    return B;
  }
  const pen = h => h.reduce((a, c) => a + (isJ(c) ? 15 : val(rank(c))), 0);
  const H = {
    meld, best, val, pen,
    create: (rounds = 7) => ({ g: 'hand', rounds, round: 0, score: [0, 0, 0, 0], dealer: 3, phase: 'new', log: [] }),
    deal(st) {
      const d = shuffle([...deck52(), ...deck52().map(c => c + 'b'), 'X1', 'X2']);
      st.dealer = nx(st.dealer); st.turn = nx(st.dealer); st.round++;
      st.hands = [0, 1, 2, 3].map(i => sortHand(d.splice(0, i === st.turn ? 15 : 14)));
      st.stock = d; st.pile = []; st.table = []; st.down = [false, false, false, false]; st.opened = false; st.laid = false; st.must = null; st.phase = 'play'; st.first = true;
    },
    canTake(st, p) {
      const c = st.pile[st.pile.length - 1]; if (!c) return null;
      if (st.down[p]) { if (H.fit(st, c).length) return c; const b = best([...st.hands[p], c], { max: st.hands[p].length, must: c }); return b.n ? c : null; }
      return best([...st.hands[p], c], { max: st.hands[p].length, must: c }).pts >= 51 ? c : null;
    },
    fit: (st, c) => st.table.map((m, i) => meld([...m.cards, c]) ? i : -1).filter(i => i >= 0),
    draw(st) {
      if (!st.stock.length) { const top = st.pile.pop(); st.stock = shuffle(st.pile); st.pile = top ? [top] : []; }
      const c = st.stock.pop(); st.hands[st.turn].push(c); st.phase = 'play'; st.got = c; return c;
    },
    take(st) { const c = st.pile.pop(); st.hands[st.turn].push(c); st.must = c; st.got = c; st.phase = 'play'; return c; },
    // بيرجّع رسالة خطأ أو null
    layDown(st, p, groups) {
      const ms = groups.map(meld), n = groups.flat().length;
      if (!groups.length || ms.some(m => !m)) return 'في مجموعة مش صحيحة. لازم 3 أوراق أو أكثر: نفس الرقم بنقوش مختلفة، أو تسلسل من نفس النقش، وبجوكر واحد بالكثير.';
      const pts = ms.reduce((a, m) => a + m.pts, 0);
      if (!st.down[p] && pts < 51) return `المجموع ${pts}، والتنزيل الأول بدو 51 على الأقل.`;
      if (n >= st.hands[p].length) return 'لازم يضل معك ورقة ترميها بالآخر.';
      if (!st.down[p]) { st.down[p] = true; st.opened = true; }
      st.hands[p] = st.hands[p].filter(c => !groups.flat().includes(c)); st.table.push(...ms.map(m => ({ ...m, p })));
      if (groups.flat().includes(st.must)) st.must = null; return null;
    },
    add(st, p, c, i) {
      if (!st.down[p]) return 'لازم تنزّل الـ51 تبعتك قبل ما تركّب على الطاولة.';
      if (st.hands[p].length < 2) return 'خلّي معك ورقة ترميها بالآخر.';
      const m = st.table[i], ji = m.cards.findIndex(isJ);
      if (ji >= 0 && !isJ(c) && m.as.some(a => a === c.slice(0, a.length) && rank(a) === rank(c))) {
        const cards = m.cards.slice(), j = cards[ji]; cards[ji] = c; const n = meld(cards);
        if (n) { st.table[i] = { ...n, p: m.p }; st.hands[p].splice(st.hands[p].indexOf(c), 1, j); if (st.must === c) st.must = null; st.laid = true; return null; }
      }
      const n = meld([...m.cards, c]); if (!n) return `${nm(c)} ما بتركب على هاي المجموعة.`;
      st.table[i] = { ...n, p: m.p }; st.hands[p].splice(st.hands[p].indexOf(c), 1); if (st.must === c) st.must = null; st.laid = true; return null;
    },
    discard(st, p, c) {
      if (st.must) return `أخذت ${nm(st.must)} من الأرض، فلازم تنزّلها هالدور. أو اضغط «تراجع».`;
      st.hands[p].splice(st.hands[p].indexOf(c), 1); st.pile.push(c); st.first = false;
      if (!st.hands[p].length) { H.finish(st, p); return null; }
      st.opened = false; st.laid = false; st.got = null; st.turn = nx(p); st.phase = 'draw'; return null;
    },
    finish(st, w) {
      const full = st.opened && !st.laid, k = full ? 2 : 1;
      st.delta = st.hands.map((h, i) => i === w ? -30 * k : (st.down[i] ? pen(h) : 100) * k);
      st.score = st.score.map((x, i) => x + st.delta[i]); st.winner = w; st.full = full; st.log.push({ w, full, d: st.delta.slice() });
      st.phase = st.round >= st.rounds ? 'over' : 'end';
    },
    use(h, c) { // قديش الورقة مفيدة لغيرها
      if (isJ(c)) return 99; let u = 0;
      for (const o of h) if (o !== c && !isJ(o)) { const d = Math.abs(rank(o) - rank(c)); if (d === 0 && o[0] !== c[0]) u += 2; else if (o[0] === c[0] && d === 1) u += 2.5; else if (o[0] === c[0] && d === 2) u += 1.5; else if (o[0] === c[0] && d >= 11) u += 1; }
      return u;
    },
    advise(st, p) {
      const h = st.hands[p];
      if (st.phase === 'draw') {
        const t = H.canTake(st, p);
        return t ? { a: 'take', c: t, why: `خذ ${nm(t)} من الأرض: بتقدر تنزّلها فوراً.` } : { a: 'draw', why: st.pile.length ? `ورقة الأرض ما بتقدر تستعملها فوراً، فاسحب من الكومة.` : 'اسحب من الكومة.' };
      }
      if (!st.down[p]) {
        const b = best(h, { max: h.length - 1, must: st.must });
        if (b.pts >= 51) return { a: 'down', groups: b.groups, why: `عندك مجموعات بـ${b.pts} نقطة، فنزّل. اللي بتخلص الجولة وهو ما نزّل بيتسجل عليه 100.` };
      } else {
        const b = best(h, { max: h.length - 1, must: st.must, by: 'n' });
        if (b.n) return { a: 'down', groups: b.groups, why: 'عندك مجموعة جاهزة، فنزّلها وخفّف إيدك.' };
        if (h.length > 1) for (const c of h.slice().sort((x, y) => (st.must === y) - (st.must === x) || pen([y]) - pen([x]))) { if (isJ(c) && h.length > 2) continue; const f = H.fit(st, c); if (f.length) return { a: 'add', c, i: f[0], why: `${nm(c)} بتركب على مجموعة بالطاولة، فتخلّص منها.` }; }
      }
      const keep = best(h, { by: 'n' }).groups.flat();
      const free = h.filter(c => !isJ(c)), pool = free.filter(c => !keep.includes(c)), L = pool.length ? pool : free.length ? free : h;
      const c = L.slice().sort((a, b) => H.use(h, a) - H.use(h, b) || pen([b]) - pen([a]))[0];
      return { a: 'discard', c, why: h.length === 1 ? 'ارميها وخلصت الجولة!' : H.use(h, c) ? `${nm(c)} أضعف ورقة بإيدك من ناحية فرص التجميع.` : `${nm(c)} لحالها: ما في معك إشي قريب منها.` };
    },
    apply(st, p, m) {
      if (m.a === 'take') return H.take(st), null; if (m.a === 'draw') return H.draw(st), null;
      if (m.a === 'down') return H.layDown(st, p, m.groups); if (m.a === 'add') return H.add(st, p, m.c, m.i); return H.discard(st, p, m.c);
    }
  };

  /* ───────── جكارو ─────────
     موقع الحجر بالنسبة لصاحبه: ‎-1 بالبيت، 0 خانة الخروج، 0..75 على المسار، 76..79 بر الأمان */
  const TR = 76;
  const abs = (q, pos) => (pos + q * 19) % TR;
  const cells = n => n === 1 ? 'خانة وحدة' : n === 2 ? 'خانتين' : `${n} ${n > 10 ? 'خانة' : 'خانات'}`;
  const J = {
    TR, abs,
    create: () => ({ g: 'jackaroo', m: [0, 1, 2, 3].map(() => [-1, -1, -1, -1]), hands: [[], [], [], []], deck: [], pile: [], dealer: 3, turn: 0, dn: 0, skip: false, phase: 'play' }),
    deal(st) {
      const n = [4, 4, 5][st.dn % 3];
      if (st.dn % 3 === 0) { st.deck = shuffle(deck52()); st.pile = []; if (st.dn) st.dealer = nx(st.dealer); }
      st.hands = [0, 1, 2, 3].map(() => st.deck.splice(0, n)); st.dn++; st.turn = nx(st.dealer);
    },
    ctl: (st, p) => st.m[p].every(x => x >= TR) ? mate(p) : p,
    at(st, a) { for (let q = 0; q < 4; q++) for (let i = 0; i < 4; i++) { const x = st.m[q][i]; if (x >= 0 && x < TR && abs(q, x) === a) return { q, i, x }; } return null; },
    // حركة حجر واحد: بترجّع {to, eat} أو null
    step(st, q, i, n, o = {}) {
      const from = st.m[q][i]; if (from < 0) return null;
      if (n < 0 && from >= TR) return null;
      const eat = [], N = Math.abs(n), dir = Math.sign(n); let to = from;
      for (let k = 1; k <= N; k++) {
        to = from + dir * k;
        if (dir < 0 || o.lap) to = (to + TR) % TR;
        if (to > 79) return null;
        if (to >= TR) { if (st.m[q].includes(to)) return null; continue; }
        const x = J.at(st, abs(q, to)); if (!x || (x.q === q && x.i === i)) continue;
        if (x.x === 0) return null; // محمي على خانة خروجه وبيسكّر الطريق
        if (o.king) { eat.push([x.q, x.i]); continue; }
        if (x.q === q) return null;
        if (k === N) eat.push([x.q, x.i]);
      }
      return { to, eat };
    },
    moves(st, p, c) {
      const q = J.ctl(st, p), r = rank(c), out = [], M = st.m[q];
      const push = (k, parts, eat, t) => out.push({ c, k, parts, eat, t });
      const fwd = (n, o) => M.forEach((_, i) => { const s = J.step(st, q, i, n, o); if (s) push('go', [{ q, i, to: s.to }], s.eat, `حجر ${i + 1} ${n < 0 ? 'بيرجع' : 'بيمشي'} ${cells(Math.abs(n))}${n < 0 ? ' لورا' : ''}`); });
      if (r === 14 || r === 13) {
        const i = M.indexOf(-1), x = J.at(st, abs(q, 0));
        if (i >= 0 && !(x && x.q === q)) push('out', [{ q, i, to: 0 }], x ? [[x.q, x.i]] : [], `طلّع حجر ${i + 1} من البيت`);
      }
      if (r === 14) { fwd(1); fwd(11); } else if (r === 13) fwd(13, { king: true });
      else if (r === 11) {
        M.forEach((a, i) => { if (a > 0 && a < TR) for (let w = 0; w < 4; w++) if (w !== q) st.m[w].forEach((b, k) => { if (b > 0 && b < TR) push('swap', [{ q, i, to: (abs(w, b) - q * 19 + TR) % TR }, { q: w, i: k, to: (abs(q, a) - w * 19 + TR) % TR }], [], `بدّل حجر ${i + 1} مع حجر ${k + 1} تبع ${['', 'اليمين', 'المقابل', 'الشمال'][(w - p + 4) % 4] || 'إيدك'}`); }); });
        fwd(11);
      } else if (r === 4) fwd(-4);
      else if (r === 5) {
        fwd(5);
        for (let w = 0; w < 4; w++) if (w !== q) st.m[w].forEach((b, k) => { if (b > 0 && b < TR) { const s = J.step(st, w, k, 5, { lap: true }); if (s) push('go', [{ q: w, i: k, to: s.to }], s.eat, `ادفش حجر ${k + 1} تبع ${['', 'اليمين', 'المقابل', 'الشمال'][(w - p + 4) % 4] || 'إيدك'} 5 خانات`); } });
      } else if (r === 7) {
        fwd(7); const seen = new Set();
        for (let n = 1; n < 7; n++) for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if (a !== b) {
          const s = J.step(st, q, a, n); if (!s) continue;
          const t = J.clone(st); J.exec(t, [{ q, i: a, to: s.to }], s.eat);
          const u = J.step(t, q, b, 7 - n); if (!u) continue; J.exec(t, [{ q, i: b, to: u.to }], u.eat);
          const key = JSON.stringify(t.m); if (seen.has(key)) continue; seen.add(key);
          push('split', [{ q, i: a, to: s.to }, { q, i: b, to: u.to }], [...s.eat, ...u.eat], `قسّمها: حجر ${a + 1} يمشي ${n}، وحجر ${b + 1} يمشي ${7 - n}`);
        }
      } else if (r === 10) { fwd(10); const y = nx(p); if (st.hands[y].length) push('burn', [], [], 'احرق ورقة للي بعدك وطيّر دوره'); }
      else fwd(r);
      return out;
    },
    all: (st, p) => st.hands[p].flatMap(c => J.moves(st, p, c)),
    clone: st => ({ ...st, m: st.m.map(a => a.slice()) }),
    exec(st, parts, eat) { eat.forEach(([q, i]) => st.m[q][i] = -1); parts.forEach(x => st.m[x.q][x.i] = x.to); },
    apply(st, p, mv) {
      const h = st.hands[p]; h.splice(h.indexOf(mv.c), 1); st.pile.push(mv.c);
      if (mv.k === 'burn') { const y = nx(p), i = Math.floor(Math.random() * st.hands[y].length); st.burned = st.hands[y].splice(i, 1)[0]; st.pile.push(st.burned); st.skip = true; } else if (mv.k !== 'dump') J.exec(st, mv.parts, mv.eat);
      for (const t of [0, 1]) if ([...st.m[t], ...st.m[t + 2]].every(x => x >= TR)) { st.phase = 'over'; st.winner = t; return; }
      if (!st.hands.some(x => x.length)) return J.deal(st);
      let n = nx(p); if (st.skip) { n = nx(n); st.skip = false; } while (!st.hands[n].length) n = nx(n); st.turn = n;
    },
    worth: x => x < 0 ? 0 : x >= TR ? 105 + (x - TR) * 2 : 22 + x * .9,
    value(st, p) {
      let v = 0;
      for (let q = 0; q < 4; q++) { const s = q % 2 === p % 2 ? 1 : -1; for (const x of st.m[q]) { v += s * J.worth(x); if (x > 0 && x < TR) { let d = 0; for (let k = 1; k <= 13; k++) { const y = J.at(st, (abs(q, x) - k + TR) % TR); if (y && y.q % 2 !== q % 2) d += k === 9 || k <= 13 ? 1 : 0; } v -= s * d * (4 + x * .08); } } }
      return v;
    },
    advise(st, p) {
      const L = J.all(st, p), v0 = J.value(st, p);
      if (!L.length) { const c = st.hands[p].slice().sort((a, b) => J.keep(a) - J.keep(b))[0]; return { m: { c, k: 'dump', parts: [], eat: [] }, why: `ما في ولا حركة ممكنة، فلازم تحرق ورقة. احرق ${nm(c)} لأنها أقل ورقة بتلزمك.` }; }
      let B = null;
      for (const m of L) { const t = J.clone(st); J.exec(t, m.parts, m.eat); let s = J.value(t, p) - v0 - J.keep(m.c) * 1.5; if (m.k === 'burn') s = 9 - J.keep(m.c); if (!B || s > B.s) B = { m, s }; }
      const m = B.m, foe = m.eat.filter(([q]) => q % 2 !== p % 2).length, t = m.parts[0];
      const why = foe ? `هالحركة بترجّع ${foe > 1 ? foe + ' أحجار' : 'حجر'} للخصم على البيت.` : m.k === 'out' ? 'الأولوية تطلّع أحجارك من البيت، وعلى خانة الخروج حجرك محمي.' : m.parts.some(x => x.q % 2 === p % 2 && x.to >= TR && st.m[x.q][x.i] < TR) ? 'هيك بيدخل الحجر بر الأمان، وما حدا بيقدر يلمسه.' : m.k === 'swap' ? 'التبديل بيقدّمك وبيرجّع الخصم لورا.' : m.k === 'burn' ? 'ما في حركة أقوى، فخسّر اللي بعدك ورقة ودور.' : rank(m.c) === 4 && t.to > 60 ? 'الرجعة لورا من خانة الخروج بتحطك قريب من بر الأمان: أقوى اختصار باللعبة.' : t && t.q % 2 !== p % 2 ? 'هيك بتخرّب مكان حجر الخصم.' : 'بتقدّم حجرك وبتخليه بأأمن مكان ممكن.';
      return { m, why };
    },
    keep: c => ({ 14: 9, 13: 9, 11: 5, 7: 4, 5: 3, 4: 5, 10: 3 })[rank(c)] || 1
  };
  return { SUITS, SN, SA, RN, RL, P, suit, rank, nm, shuffle, sortHand, nx, mate, winning, legal, T, X, H, J };
})();
if (typeof module !== 'undefined') module.exports = E;
