/**
 * Канонические формулы Матрицы Судьбы (скопированы из matrizacalculator/scripts/matrix.js).
 */
(function (global) {
  'use strict';

  function reduce(n) {
    while (n > 22) n = String(n).split('').reduce((s, d) => s + (+d), 0);
    return n === 0 ? 22 : n;
  }

  function calculateMatrix(day, month, year) {
    const a = reduce(day);
    const b = reduce(month);
    const c = reduce(String(year).split('').reduce((s, d) => s + (+d), 0));
    const d = reduce(a + b + c);
    const e = reduce(a + b + c + d);
    const f = reduce(a + b);
    const g = reduce(b + c);
    const y = reduce(c + d);
    const k = reduce(a + d);
    return { a, b, c, d, e, f, g, y, k };
  }

  function calculateInnerPoints(M) {
    const { a, b, c, d, e, f, g, y, k } = M;
    const a1 = reduce(a + e), a2 = reduce(a + a1), a3 = reduce(a1 + e);
    const b1 = reduce(b + e), b2 = reduce(b + b1), b3 = reduce(b1 + e);
    const d1 = reduce(d + e), d2 = reduce(d + d1);
    const c1 = reduce(c + e), c2 = reduce(c + c1);

    const x = reduce(d1 + c1);
    const x1 = reduce(d1 + x);
    const x2 = reduce(x + c1);

    const e1 = reduce(f + g + y + k);
    const e2 = reduce(e + e1);
    const corners = { f, g, y, k };
    const kinChains = {};
    for (const key of Object.keys(corners)) {
      const angle = corners[key];
      const s1 = reduce(e1 + angle);
      const s2 = reduce(angle + s1);
      kinChains[key] = { s1, s2 };
    }

    return { a1, a2, a3, b1, b2, b3, d1, d2, c1, c2, x, x1, x2, e1, e2, kinChains };
  }

  function calculateDestinies(M) {
    const { a, b, c, d, f, g, y, k } = M;
    const h = reduce(b + d), j = reduce(a + c);
    const m = reduce(h + j);
    const n = reduce(f + y), t = reduce(g + k);
    const z = reduce(n + t);
    const s = reduce(m + z);
    const planet = reduce(z + s);
    return { personal: { h, j, m }, social: { n, t, z }, spiritual: { s }, planetary: { planet } };
  }

  function calculateHealthMap(M, inner) {
    const { a, b, c, d, e } = M;
    const { a1, a2, a3, b1, b2, b3, c1, d1 } = inner;

    const rows = [
      { id: 'sahasrara', chakra: 'Сахасрара', desc: 'Связь с высшим. Верхняя часть головы.', color: '#9B6BFF', physics: a, energy: b, balance: reduce(a + b) },
      { id: 'ajna', chakra: 'Аджна', desc: 'Мышление. Средняя часть головы.', color: '#3D6BFF', physics: a2, energy: b2, balance: reduce(a2 + b2) },
      { id: 'vishuddha', chakra: 'Вишудха', desc: 'Проявленность. Шея.', color: '#38BDF8', physics: a1, energy: b1, balance: reduce(a1 + b1) },
      { id: 'anahata', chakra: 'Анахата', desc: 'Отношения с людьми. Грудь.', color: '#34D399', physics: a3, energy: b3, balance: reduce(a3 + b3) },
      { id: 'manipura', chakra: 'Манипура', desc: 'Воля. Верхняя часть живота.', color: '#FACC15', physics: e, energy: e, balance: reduce(e + e) },
      { id: 'svadhisthana', chakra: 'Свадхистана', desc: 'Желания. Нижняя часть живота.', color: '#FB923C', physics: c1, energy: d1, balance: reduce(c1 + d1) },
      { id: 'muladhara', chakra: 'Муладхара', desc: 'Безопасность. Нижняя часть тела.', color: '#EF4444', physics: c, energy: d, balance: reduce(c + d) },
    ];

    const totals = {
      physics: reduce(rows.reduce((s, r) => s + r.physics, 0)),
      energy: reduce(rows.reduce((s, r) => s + r.energy, 0)),
      balance: reduce(rows.reduce((s, r) => s + r.balance, 0)),
    };

    return { rows, totals };
  }

  function calculatePrognosis(M) {
    const main = [
      { age: 0, v: M.a }, { age: 10, v: M.f }, { age: 20, v: M.b }, { age: 30, v: M.g },
      { age: 40, v: M.c }, { age: 50, v: M.y }, { age: 60, v: M.d }, { age: 70, v: M.k },
    ];
    const all = [];
    for (let i = 0; i < 8; i++) {
      const cur = main[i], next = main[(i + 1) % 8];
      all.push({ from: cur.age, to: cur.age + 1.25, value: cur.v, isMain: true });
      const mid = reduce(cur.v + next.v), sub1 = reduce(cur.v + mid), sub3 = reduce(mid + next.v);
      const subVals = [
        reduce(cur.v + sub1), sub1, reduce(sub1 + mid), mid,
        reduce(mid + sub3), sub3, reduce(sub3 + next.v),
      ];
      for (let j = 0; j < 7; j++) {
        const sf = cur.age + 1.25 * (j + 1);
        all.push({ from: sf, to: sf + 1.25, value: subVals[j], isMain: false });
      }
    }
    return all;
  }

  function calculateYearEnergies(prognosisAll) {
    const n = prognosisAll.length;
    return prognosisAll.map((period, idx) => {
      const opposite = prognosisAll[(idx + 32) % n];
      const e1 = period.value;
      const e2 = opposite.value;
      const e3 = reduce(e1 + e2);
      return { idx, from: period.from, to: period.to, isMain: period.isMain, e1, e2, e3 };
    });
  }

  function calculateCompatibility(M1, M2) {
    const E = reduce(M1.e + M2.e);
    const A = reduce(M1.a + M2.a);
    const B = reduce(M1.b + M2.b);
    const C = reduce(M1.c + M2.c);
    const D = reduce(M1.d + M2.d);
    const F = reduce(M1.f + M2.f);
    const G = reduce(M1.g + M2.g);
    const Y = reduce(M1.y + M2.y);
    const K = reduce(M1.k + M2.k);

    const V = reduce(E + C), H = reduce(E + D), X = reduce(H + V);
    const T = reduce(H + X), Z = reduce(X + V);
    const L = reduce(E + B), N = reduce(B + L);
    const I = reduce(E + A), O = reduce(A + I);
    const Mk = reduce(V + C), J = reduce(D + H);
    const A3 = reduce(I + E), B3 = reduce(L + E);

    const Nebo = reduce(B + D), Zemlya = reduce(A + C);
    const Otnosheniya = reduce(Nebo + Zemlya);
    const Muzhchina = reduce(F + Y), Zhenshchina = reduce(G + K);
    const Sliyanie = reduce(Muzhchina + Zhenshchina);
    const Garmoniya = reduce(Otnosheniya + Sliyanie);
    const Planetarnoe = reduce(Sliyanie + Garmoniya);

    return {
      points: { E, A, B, C, D, F, G, Y, K },
      pairs: { V, H, X, T, Z, L, N, I, O, M: Mk, J, A3, B3 },
      destinies: {
        Nebo, Zemlya, Otnosheniya,
        Muzhchina, Zhenshchina, Sliyanie,
        Garmoniya, Planetarnoe,
      },
      mainNumber: E,
    };
  }

  function calculateCompatPrognosis(C) {
    const P = C.points;
    const Mcompat = { a: P.A, f: P.F, b: P.B, g: P.G, c: P.C, y: P.Y, d: P.D, k: P.K };
    return calculateYearEnergies(calculatePrognosis(Mcompat));
  }

  // Все ключевые тройки энергий в личной матрице (для автопоиска кармических программ)
  function extractMatrixTriads(M, inner, dest) {
    return [
      { place: 'Кармический хвост (D1-D2-D)', nums: [inner.d1, inner.d2, M.d], isTail: true },
      { place: 'Материальная карма (C1-C2-C)', nums: [inner.c1, inner.c2, M.c] },
      { place: 'Детско-родительская линия (A-A2-A1)', nums: [M.a, inner.a2, inner.a1] },
      { place: 'Зона талантов (B-B2-B1)', nums: [M.b, inner.b2, inner.b1] },
      { place: 'Денежный канал (C1-X2-X)', nums: [inner.c1, inner.x2, inner.x] },
      { place: 'Линия отношений (D1-X1-X)', nums: [inner.d1, inner.x1, inner.x] },
      { place: 'Мужской род верх (F-Fs2-Fs1)', nums: [M.f, inner.kinChains.f.s2, inner.kinChains.f.s1] },
      { place: 'Женский род верх (G-Gs2-Gs1)', nums: [M.g, inner.kinChains.g.s2, inner.kinChains.g.s1] },
      { place: 'Мужской род низ (Y-Ys2-Ys1)', nums: [M.y, inner.kinChains.y.s2, inner.kinChains.y.s1] },
      { place: 'Женский род низ (K-Ks2-Ks1)', nums: [M.k, inner.kinChains.k.s2, inner.kinChains.k.s1] },
      { place: 'Центр и сила рода (E-E1-E2)', nums: [M.e, inner.e1, inner.e2] },
      { place: 'Свадхистана / сексуальность (C1-D1-Баланс)', nums: [inner.c1, inner.d1, reduce(inner.c1 + inner.d1)], isSex: true },
      { place: 'Личное предназначение (H-J-M)', nums: [dest.personal.h, dest.personal.j, dest.personal.m] },
      { place: 'Социальное предназначение (N-T-Z)', nums: [dest.social.n, dest.social.t, dest.social.z] },
    ];
  }

  function parseDateRu(str) {
    const m = String(str || '').trim().match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
    if (!m) return null;
    const day = Number(m[1]), month = Number(m[2]), year = Number(m[3]);
    if (month < 1 || month > 12 || year < 1900 || year > 2100) return null;
    const dt = new Date(year, month - 1, day);
    if (dt.getFullYear() !== year || dt.getMonth() !== month - 1 || dt.getDate() !== day) return null;
    return { day, month, year, formatted: `${m[1]}.${m[2]}.${m[3]}` };
  }

  function calcAge(day, month, year) {
    const now = new Date();
    let age = now.getFullYear() - year;
    const mDiff = (now.getMonth() + 1) - month;
    if (mDiff < 0 || (mDiff === 0 && now.getDate() < day)) age--;
    return Math.max(0, age);
  }

  function formatAgeYearsMonths(ageDec) {
    const years = Math.floor(ageDec);
    const frac = ageDec - years;
    const months = Math.round(frac * 12);
    if (months === 0) return `${years} лет`;
    return `${years} л. ${months} мес.`;
  }

  function formatAgeShort(ageDec) {
    if (Number.isInteger(ageDec)) return String(ageDec);
    return String(ageDec).replace('.', ',');
  }

  const MatrixCalc = {
    reduce,
    calculateMatrix,
    calculateInnerPoints,
    calculateDestinies,
    calculateHealthMap,
    calculatePrognosis,
    calculateYearEnergies,
    calculateCompatibility,
    calculateCompatPrognosis,
    extractMatrixTriads,
    parseDateRu,
    calcAge,
    formatAgeYearsMonths,
    formatAgeShort,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = MatrixCalc;
  } else {
    global.MatrixCalc = MatrixCalc;
  }
})(typeof window !== 'undefined' ? window : globalThis);
