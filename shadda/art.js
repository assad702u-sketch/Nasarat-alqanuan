/* الرسم: نقوش الورق والشخصيات الأربع (نصف علوي بينعكس تحت، زي صور الورق) */
const ART = (() => {
  const suit = {
    S: 'M50 4C60 26 92 40 92 64c0 15-11 24-23 24-7 0-12-3-15-7 1 9 4 13 10 16H36c6-3 9-7 10-16-3 4-8 7-15 7C19 88 8 79 8 64 8 40 40 26 50 4z',
    H: 'M50 94C30 74 6 56 6 32 6 17 17 7 29 7c10 0 17 6 21 15C54 13 61 7 71 7c12 0 23 10 23 25 0 24-24 42-44 62z',
    D: 'M50 3C59 21 72 37 88 50 72 63 59 79 50 97 41 79 28 63 12 50 28 37 41 21 50 3z',
    C: 'M50 4c13 0 22 10 22 21 0 7-3 12-7 16 3-2 7-3 11-3 11 0 20 9 20 21S87 80 76 80c-9 0-16-4-20-11 1 14 4 23 11 28H33c7-5 10-14 11-28-4 7-11 11-20 11C13 80 4 71 4 59s9-21 20-21c4 0 8 1 11 3-4-4-7-9-7-16C28 14 37 4 50 4z'
  };
  const eyes = (y, c = '#1b1420') => `<g fill="${c}"><ellipse cx="86" cy="${y}" rx="4.4" ry="3.6"/><ellipse cx="114" cy="${y}" rx="4.4" ry="3.6"/></g><g fill="#fff"><circle cx="87.6" cy="${y - 1.2}" r="1.2"/><circle cx="115.6" cy="${y - 1.2}" r="1.2"/></g>`;
  const nose = (y, c) => `<path d="M99 ${y}c-1 8-5 13-5 16 3 3 9 3 12 0" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>`;
  const check = `<pattern id="kf" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="#fff"/><path d="M0 0h6v6H0zM6 6h6v6H6z" fill="#d3222f"/></pattern>
  <pattern id="tz" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#1b1420"/><path d="M8 1l3 3-3 3-3-3zM8 9l3 3-3 3-3-3zM0 5l3 3-3 3zM16 5l-3 3 3 3z" fill="#e8323f"/><circle cx="8" cy="4" r="1" fill="#ffc83d"/><circle cx="8" cy="12" r="1" fill="#ffc83d"/></pattern>`;
  const K = `<path d="M8 140c2-28 20-42 48-48h88c28 6 46 20 48 48z" fill="#17336f"/><path d="M130 92h14c28 6 46 20 48 48h-40c-2-20-10-36-22-48z" fill="#0f2453"/>
   <path d="M60 94l40 46 40-46-14-6H74z" fill="#ffc83d"/><path d="M112 128l28-34-14-6-20 32z" fill="#e2a41f"/>
   <path d="M54 36C42 62 44 96 30 122c14 6 30 2 38-8l10-54zM146 36c12 26 10 60 24 86-14 6-30 2-38-8l-10-54z" fill="url(#kf)"/><path d="M146 36c12 26 10 60 24 86-6 3-13 3-19 2-8-26-8-54-17-76z" fill="#1b1420" opacity=".16"/>
   <path d="M66 44h68v34c0 22-14 38-34 38S66 100 66 78z" fill="#eebd92"/><path d="M118 44h16v34c0 20-12 35-29 38 11-20 14-46 13-72z" fill="#d79a6c"/>
   <path d="M66 74c6 8 14 9 22 8 6-1 9-3 12-3s6 2 12 3c8 1 16 0 22-8 4 30-10 58-34 62-24-4-38-32-34-62z" fill="#f7f5f2"/><path d="M134 74c4 30-10 58-34 62 14-14 20-34 19-54 6 0 11-2 15-8z" fill="#cfd3dc"/>
   <path d="M88 95c8 5 16 5 24 0" stroke="#b3202c" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M76 88c8-8 19-8 24-2 5-6 16-6 24 2-8 5-19 5-24 1-5 4-16 4-24-1z" fill="#fff"/>
   <path d="M74 57c6-6 14-6 20-2M106 55c6-4 14-4 20 2" stroke="#f7f5f2" stroke-width="5" fill="none" stroke-linecap="round"/>${eyes(64)}${nose(64, '#b9794d')}
   <path d="M54 46c0-26 18-38 46-38s46 12 46 38c-14-8-28-11-46-11s-32 3-46 11z" fill="url(#kf)"/><path d="M53 40c14-9 30-13 47-13s33 4 47 13l1 7c-15-8-31-12-48-12s-33 4-48 12z" fill="#1b1420"/><path d="M54 33c14-8 29-12 46-12s32 4 46 12" stroke="#1b1420" stroke-width="5" fill="none"/>`;
  const Q = `<path d="M10 140c2-26 20-40 46-46h88c26 6 44 20 46 46z" fill="#1b1420"/><path d="M144 94c26 6 44 20 46 46h-34c0-18-4-34-12-46z" fill="#3a2b45"/>
   <path d="M100 10c-34 0-50 24-50 54 0 30-2 52-16 76h132c-14-24-16-46-16-76 0-30-16-54-50-54z" fill="#fff"/><path d="M120 13c20 7 30 26 30 51 0 30 2 52 16 76h-30c6-40 4-90-16-127z" fill="#cdd6ec"/>
   <path d="M72 100h56l10 40H62z" fill="url(#tz)"/><path d="M84 92h32v14c-8 10-24 10-32 0z" fill="#d79a6c"/>
   <path d="M68 48c0-20 12-30 32-30s32 10 32 30v18c0 22-14 38-32 38S68 88 68 66z" fill="#f2c6a0"/><path d="M117 22c10 5 15 14 15 26v18c0 21-13 36-29 38 12-22 17-54 14-82z" fill="#dda179"/>
   <path d="M66 50c2-24 16-34 34-34s32 10 34 34c-10-6-18-14-24-22-10 12-26 20-44 22z" fill="#2a1a1c"/>
   <path d="M67 40c10-10 21-15 33-15s23 5 33 15" stroke="#d3222f" stroke-width="7" fill="none"/>${[72, 81, 90, 100, 110, 119, 128].map(x => `<circle cx="${x}" cy="${39 - (28 - Math.abs(x - 100)) * .42}" r="4.6" fill="#ffc83d" stroke="#b97c10" stroke-width="1"/>`).join('')}
   <path d="M77 54c5-4 12-4 17-1M106 53c5-3 12-3 17 1" stroke="#2a1a1c" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M79 63l-5-2M121 63l5-2" stroke="#1b1420" stroke-width="2.4" stroke-linecap="round"/>${eyes(63)}${nose(62, '#c07f56')}
   <path d="M89 88c4-4 8-4 11-2 3-2 7-2 11 2-5 7-17 7-22 0z" fill="#d3222f"/><circle cx="66" cy="78" r="5" fill="#ffc83d"/><circle cx="134" cy="78" r="5" fill="#ffc83d"/>`;
  const Jk = `<path d="M10 140c2-28 20-42 48-48h84c28 6 46 20 48 48z" fill="#0c8276"/><path d="M142 92c28 6 46 20 48 48h-38c0-20-4-36-10-48z" fill="#075b53"/>
   <path d="M76 90l24 50 24-50z" fill="#fff"/><path d="M60 92l16-6 24 54H72zM140 92l-16-6-24 54h28z" fill="#ffc83d"/><path d="M140 92l-16-6-24 54h28z" fill="#e2a41f"/>
   <path d="M84 88h32v14c-8 9-24 9-32 0z" fill="#c98a5c"/><path d="M66 46h68v30c0 20-15 34-34 34S66 96 66 76z" fill="#eebd92"/><path d="M118 46h16v30c0 18-12 31-28 34 11-18 13-42 12-64z" fill="#d79a6c"/>
   <path d="M64 48h72l-2 16-7-8H73l-7 8z" fill="#2a1a1c"/><path d="M75 60c6-5 13-5 19-1M106 59c6-4 13-4 19 1" stroke="#2a1a1c" stroke-width="5" fill="none" stroke-linecap="round"/>${eyes(69)}${nose(68, '#b9794d')}
   <path d="M100 87c-6-5-15-2-19 3-3 3-7 3-10 0 2 9 12 11 19 8 4-1 7-3 10-3s6 2 10 3c7 3 17 1 19-8-3 3-7 3-10 0-4-5-13-8-19-3z" fill="#2a1a1c"/><path d="M91 101c6 4 12 4 18 0" stroke="#a8323a" stroke-width="3" fill="none" stroke-linecap="round"/>
   <path d="M70 6h60l8 44c-24-8-52-8-76 0z" fill="#d3222f"/><path d="M116 6h14l8 44c-6-2-12-4-18-5z" fill="#9c1420"/><ellipse cx="100" cy="7" rx="30" ry="4.5" fill="#ec5560"/>
   <path d="M100 7c20-3 38 2 44 14l3 24" stroke="#1b1420" stroke-width="3" fill="none"/><path d="M142 44h10l3 22h-16z" fill="#1b1420"/>`;
  const Xx = `<path d="M10 140c2-28 20-42 48-48h84c28 6 46 20 48 48z" fill="#d3222f"/><path d="M100 90h42c28 6 46 20 48 48v2h-90z" fill="#17336f"/>
   <path d="M44 98l18 26 16-18 22 26 22-26 16 18 18-26-24-10H68z" fill="#ffc83d"/><path d="M122 106l16 18 18-26-24-10h-14z" fill="#e2a41f"/>${[62, 100, 138].map((x, i) => `<circle cx="${x}" cy="${[127, 135, 127][i]}" r="5" fill="#fff" stroke="#1b1420" stroke-width="1.5"/>`).join('')}
   <path d="M66 46h68v26c0 22-15 38-34 38S66 94 66 72z" fill="#fff"/><path d="M118 46h16v26c0 20-12 35-28 38 11-20 13-44 12-64z" fill="#d5dcee"/>
   <path d="M60 54C56 30 40 20 18 30 12 8 60-6 100 40 140-6 188 8 182 30c-22-10-38 0-42 24-24-9-56-9-80 0z" fill="#d3222f"/><path d="M100 40C140-6 188 8 182 30c-22-10-38 0-42 24-12-5-26-7-40-7z" fill="#17336f"/><path d="M100 47V40C92 22 92 12 100 2c8 10 8 20 0 38z" fill="#ffc83d"/>
   <circle cx="18" cy="33" r="8" fill="#ffc83d" stroke="#b97c10" stroke-width="1.5"/><circle cx="182" cy="33" r="8" fill="#ffc83d" stroke="#b97c10" stroke-width="1.5"/><path d="M18 34v6M182 34v6" stroke="#1b1420" stroke-width="2.4"/>
   <path d="M86 56l5 10-5 12-5-12zM114 56l5 10-5 12-5-12z" fill="#0c8276"/>${eyes(67)}<circle cx="100" cy="78" r="6.5" fill="#d3222f"/><circle cx="98" cy="76" r="2" fill="#fff"/>
   <path d="M76 82c8 20 40 20 48 0-14 7-34 7-48 0z" fill="#1b1420"/><path d="M82 87c10 5 26 5 36 0l-3 5c-9 3-21 3-30 0z" fill="#fff"/><circle cx="74" cy="80" r="5" fill="#ff9aa2"/><circle cx="126" cy="80" r="5" fill="#ff9aa2"/>`;
  const sym = (id, half) => `<symbol id="ch-${id}" viewBox="0 0 200 280"><g clip-path="url(#hf)"><g id="h-${id}">${half}</g></g><g transform="rotate(180 100 140)" clip-path="url(#hf)"><use href="#h-${id}"/></g><path d="M0 140h200" stroke="#1b1420" stroke-width="2"/></symbol>`;
  const defs = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${check}<clipPath id="hf"><path d="M0-10h200v150H0z"/></clipPath></defs>${Object.entries(suit).map(([k, d]) => `<symbol id="s-${k}" viewBox="0 0 100 100"><path d="${d}"/></symbol>`).join('')}${sym('K', K)}${sym('Q', Q)}${sym('J', Jk)}${sym('X', Xx)}</svg>`;
  const s = k => `<svg class="su ${k}" viewBox="0 0 100 100" aria-hidden="true"><use href="#s-${k}"/></svg>`;
  const ch = k => `<svg class="ch" viewBox="0 0 200 280" aria-hidden="true"><use href="#ch-${k}" width="200" height="280"/></svg>`;
  return { defs, s, ch };
})();
