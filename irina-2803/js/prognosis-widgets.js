/**
 * Универсальные визуальные виджеты прогностики и итоговых рекомендаций
 * для персональных разборов и основного сайта «Искусство Изобилия»:
 * - SVG-график жизненной энергии (наглядная кривая 0..9 с подсветкой текущего года)
 * - Компактная визуальная табличка ЛиС (Луна и Солнце по годам и месяцам)
 * - Прогноз вперёд простыми словами (без перегруза цифрами)
 * - Итоговые рекомендации: «На что делать упор» vs «Что проработать»
 * - Простые жизненные примеры по урокам матрицы («В минусе» -> «В плюсе»)
 */
(function (global) {
  'use strict';

  const MONTHS_SHORT = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];
  const LIS_CONST = [7, 9, 28, 10, 8, 16, 11, 14, 17, 25, 2, 19];

  function esc(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function sumDigits(n) {
    return String(Math.abs(Number(n) || 0)).replace(/\D/g, '').split('').reduce((s, d) => s + Number(d), 0);
  }
  function reduce9(n) {
    let v = Math.abs(Math.trunc(Number(n) || 0));
    if (v === 0) return 0;
    while (v > 9) v = sumDigits(v);
    return v;
  }
  function first4(num) {
    if (!Number.isFinite(num) || num <= 0) return '0000';
    let s = num.toFixed(8).replace('.', '').replace(/^0+/, '');
    while (s.length < 4) s += '0';
    return s.slice(0, 4);
  }
  function evalDiv(codeNum, div) {
    const d4 = first4(codeNum / div);
    const moon = Number(d4[0]) + Number(d4[1]);
    const sun = Number(d4[2]) + Number(d4[3]);
    return { digits4: d4, moon, sun, diff: sun - moon };
  }
  function shiftDigits(str, delta) {
    const absD = Math.abs(delta);
    const out = [];
    for (let i = 0; i < str.length; i++) {
      const d = Number(str[i]);
      let r;
      if (delta >= 0) { r = reduce9(d + absD); if (r === 0) r = 9; }
      else { const raw = Math.abs(d - absD); r = raw > 9 ? reduce9(raw) : raw; }
      if (i === 0 && r === 0) r = 1;
      out.push(String(r));
    }
    return out.join('');
  }
  function calcLiS(day, month, year, targetYear) {
    if (global.ExtraCalc && global.ExtraCalc.calculateLiS) {
      return global.ExtraCalc.calculateLiS(day, month, year, targetYear);
    }
    let lc = String(day * month * year);
    while (lc.length < 6) lc += '0';
    const lcNum = Number(lc);
    const yDigit = reduce9(sumDigits(targetYear));
    const ikzh = shiftDigits(lc, yDigit);
    const ageBefore = targetYear - year - 1;
    const ageAfter = targetYear - year;
    const yb = ageBefore > 0 ? evalDiv(lcNum, ageBefore) : null;
    const ya = ageAfter > 0 ? evalDiv(lcNum, ageAfter) : null;
    const mk2 = (ev) => {
      if (!ev) return null;
      if (ev.sun === 0) return { code: ikzh };
      if (ev.diff === 0) return { code: shiftDigits(ikzh, 1) };
      return { code: shiftDigits(ikzh, ev.diff) };
    };
    const c2b = mk2(yb), c2a = mk2(ya);
    const months = [];
    for (let m = 1; m <= 12; m++) {
      const k = LIS_CONST[m - 1];
      if (m < month && c2b) {
        months.push({ month: m, short: MONTHS_SHORT[m - 1], ...evalDiv(Number(c2b.code), k) });
      } else if (m === month) {
        if (c2b) months.push({ month: m, short: MONTHS_SHORT[m - 1] + ' (до ДР)', ...evalDiv(Number(c2b.code), k) });
        if (c2a) months.push({ month: m, short: MONTHS_SHORT[m - 1] + ' (после ДР)', ...evalDiv(Number(c2a.code), k) });
      } else if (c2a) {
        months.push({ month: m, short: MONTHS_SHORT[m - 1], ...evalDiv(Number(c2a.code), k) });
      }
    }
    return { lifeCodeStr: lc, targetYear, ageBefore, ageAfter, yearBefore: yb, yearAfter: ya, months };
  }

  function calcEnergyPoints(day, month, year, startYear, endYear) {
    const dm = Number(String(day) + String(month).padStart(2, '0'));
    const codeStr = String(dm * year);
    const digits = codeStr.split('').map(Number);
    const pts = [];
    for (let yr = startYear; yr <= endYear; yr++) {
      const age = yr - year;
      if (age < 17) continue;
      const lvl = digits[(age - 17) % digits.length];
      pts.push({ year: yr, age, level: lvl });
    }
    return { dm, codeStr, cycle: digits.length, points: pts };
  }

  // 1. ВИЗУАЛЬНЫЙ SVG-ГРАФИК ЖИЗНЕННОЙ ЭНЕРГИИ
  function renderEnergyGraphCard(day, month, year, opts) {
    const o = opts || {};
    const curYear = o.curYear || 2026;
    const startYear = o.startYear || 2024;
    const endYear = o.endYear || 2030;
    const eg = calcEnergyPoints(day, month, year, startYear, endYear);
    const pts = eg.points;
    if (!pts.length) return '';

    const W = 540, H = 205, pL = 34, pR = 26, pT = 26, pB = 42;
    const iW = W - pL - pR, iH = H - pT - pB;
    const stepX = iW / Math.max(1, pts.length - 1);
    const yFor = (lvl) => pT + iH - (lvl / 9) * iH;

    const coords = pts.map((p, i) => ({ ...p, x: pL + i * stepX, y: yFor(p.level) }));
    const poly = coords.map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
    const area = `${coords[0].x.toFixed(1)},${(pT + iH).toFixed(1)} ${poly} ${coords[coords.length - 1].x.toFixed(1)},${(pT + iH).toFixed(1)}`;
    const gradId = `pwEgGrad_${day}_${month}_${year}`;

    return `
      <div class="pw-card pw-dark">
        <div class="pw-head">
          <div>
            <span class="pw-kicker">График жизненной энергии · ${startYear}-${endYear}</span>
            <div class="pw-sub"><span style="color:#D63A21">●</span> сейчас (${curYear}) · <span style="color:#34D399">●</span> сильный подъём (6-9) · <span style="color:#F87171">●</span> время паузы и пересборки (0-2)</div>
          </div>
        </div>
        <svg viewBox="0 0 ${W} ${H}" class="pw-svg" role="img" aria-label="График жизненной энергии">
          <defs>
            <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#FFBA1F" stop-opacity="0.38"/>
              <stop offset="100%" stop-color="#FFBA1F" stop-opacity="0.02"/>
            </linearGradient>
          </defs>
          ${[0, 3, 6, 9].map(lvl => {
            const y = yFor(lvl);
            return `<line x1="${pL}" y1="${y}" x2="${W - pR}" y2="${y}" stroke="rgba(255,255,255,0.13)" stroke-dasharray="${lvl === 0 ? '' : '3 4'}"/>
                    <text x="${pL - 8}" y="${y + 4}" text-anchor="end" fill="#A9A098" font-size="10.5" font-weight="700">${lvl}</text>`;
          }).join('')}
          <polygon points="${area}" fill="url(#${gradId})"/>
          <polyline points="${poly}" fill="none" stroke="#FFBA1F" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
          ${coords.map(c => {
            const isCur = c.year === curYear;
            const isHigh = c.level >= 6;
            const isLow = c.level <= 2;
            const dotCol = isCur ? '#D63A21' : isHigh ? '#34D399' : isLow ? '#F87171' : '#FFBA1F';
            return `
              <g>
                <circle cx="${c.x}" cy="${c.y}" r="${isCur ? 7 : 5}" fill="${dotCol}" stroke="#16171E" stroke-width="2"/>
                <text x="${c.x}" y="${c.y - 10}" text-anchor="middle" fill="#FFFFFF" font-size="${isCur ? 13 : 11.5}" font-weight="800">${c.level}</text>
                <text x="${c.x}" y="${H - 20}" text-anchor="middle" fill="${isCur ? '#FFBA1F' : '#DBD3CA'}" font-size="11" font-weight="${isCur ? 800 : 600}">${c.year}</text>
                <text x="${c.x}" y="${H - 6}" text-anchor="middle" fill="#8C837A" font-size="9.5">${c.age} л.</text>
              </g>
            `;
          }).join('')}
        </svg>
        ${o.caption ? `<p class="pw-cap">${esc(o.caption)}</p>` : ''}
      </div>
    `;
  }

  // 2. ПОНЯТНАЯ КАРТА ВОЛН ПО МЕСЯЦАМ (БЕЗ загадочных плюсов/минусов ЛиС в главном виде!)
  function renderLisTableCard(day, month, year, yearsList, opts) {
    const o = opts || {};
    const yrs = yearsList && yearsList.length ? yearsList : [2027, 2028];
    const fmtDiff = (d) => (d > 0 ? `+${d}` : String(d));
    const clsDiff = (d) => (d >= 5 ? 'peak' : d > 0 ? 'pos' : d >= -3 ? 'zero' : d <= -6 ? 'risk' : 'neg');
    const humanWave = (d) => (d >= 5 ? '★ Подъём' : d > 0 ? '↑ Плюс' : d >= -3 ? '● Ровно' : '☾ Тише');
    const yearSummary = (l) => {
      const strong = l.months.filter(m => m.diff >= 5).map(m => (m.short || m.label || '').split(' ')[0]);
      const quiet = l.months.filter(m => m.diff <= -5).map(m => (m.short || m.label || '').split(' ')[0]);
      const parts = [];
      if (strong.length) parts.push(`Сильные месяцы: ${strong.join(', ')}`);
      if (quiet.length) parts.push(`Беречь силы: ${quiet.join(', ')}`);
      return parts.join(' · ') || 'Ровный рабочий год без резких спадов';
    };

    const blocks = yrs.map(yr => {
      const l = calcLiS(day, month, year, yr);
      return `
        <div class="pw-lis-year">
          <div class="pw-lis-yhead">
            <b>${yr} год</b>
            <span style="color:var(--muted)">${esc(yearSummary(l))}</span>
          </div>
          <div class="pw-lis-grid">
            ${l.months.map(m => {
              const s = m.short || (m.label || '').replace(/(\S+)\s*\(до ДР.*/, '$1 до ДР').replace(/(\S+)\s*\(после ДР.*/, '$1 после ДР');
              const shortLabel = s.length > 10 ? s.slice(0, 3) + (s.includes('до ДР') ? ' (до)' : s.includes('после') ? ' (пос)' : '') : s;
              const cls = clsDiff(m.diff);
              return `
                <div class="pw-lis-cell ${cls}">
                  <span>${esc(shortLabel)}</span>
                  <b style="font-size:11.5px">${humanWave(m.diff)}</b>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }).join('');

    const techBlocks = yrs.map(yr => {
      const l = calcLiS(day, month, year, yr);
      const yLine = l.yearAfter
        ? `до ДР (${l.ageBefore} л.): ${fmtDiff(l.yearBefore ? l.yearBefore.diff : 0)} · после ДР (${l.ageAfter} л.): ${fmtDiff(l.yearAfter.diff)}`
        : '';
      const mLine = l.months.map(m => `${(m.short || m.label || '').replace(/\s*\(.*\)/, '')}: ${fmtDiff(m.diff)}`).join(', ');
      return `<p style="font-size:12.5px;color:var(--muted);margin-top:6px"><b>${yr}</b> (${yLine}): ${mLine}</p>`;
    }).join('');

    return `
      <div class="pw-card pw-light">
        <div class="pw-head">
          <div>
            <span class="pw-kicker" style="color:var(--orange)">Карта сильных и тихих месяцев · когда действовать, а когда отдыхать</span>
            <div class="pw-sub" style="color:var(--muted)">Зелёные (★ Подъём) - лучшее время для запусков и смелых шагов · Розовые (☾ Тише) - не рисковать, беречь нервы и ресурс</div>
          </div>
        </div>
        ${blocks}
        ${o.caption ? `<p class="pw-cap" style="color:var(--muted)">${esc(o.caption)}</p>` : ''}
        <details style="margin-top:10px;border-top:1px dashed var(--line);padding-top:8px">
          <summary style="cursor:pointer;font-size:12.5px;font-weight:700;color:var(--muted)">Для тех, кто разбирается: числовые расчёты волн</summary>
          ${techBlocks}
        </details>
      </div>
    `;
  }

  // 2Б. ЖИВЫЕ БЫТОВЫЕ МИКРО-ШАГИ (ПРЯМО НА СЕГОДНЯ И НА ЭТУ НЕДЕЛЮ)
  function renderMicroStepsBlock(items, heading, sub) {
    if (!items || !items.length) return '';
    return `
      <section class="pw-micro-sec">
        <div class="plain-sum-tag">Без воды · живые микро-шаги на сегодня и эту неделю</div>
        <h3 style="font-size:clamp(20px,2.8vw,28px);margin-bottom:6px">${esc(heading || 'Что можно сделать прямо сегодня за 10 минут')}</h3>
        ${sub ? `<p class="pw-f-lead">${esc(sub)}</p>` : ''}
        <div class="pw-micro-grid">
          ${items.map((it, idx) => `
            <article class="pw-micro-card">
              <div class="pw-micro-top">
                <span class="pw-micro-num">${idx + 1}</span>
                <span class="pw-micro-when">${esc(it.when || 'Прямо сегодня')}</span>
              </div>
              <h4>${esc(it.title)}</h4>
              <p>${esc(it.text)}</p>
            </article>
          `).join('')}
        </div>
      </section>
    `;
  }

  // 3. ПРОГНОЗ ВПЕРЁД ПРОСТЫМИ СЛОВАМИ
  function renderForecastForwardBlock(forward) {
    if (!forward || !forward.stages || !forward.stages.length) return '';
    return `
      <section class="pw-forward">
        <div class="plain-sum-tag">${esc(forward.tag || 'Прогноз вперёд · простым языком')}</div>
        <h3>${esc(forward.title)}</h3>
        ${forward.lead ? `<p class="pw-f-lead">${esc(forward.lead)}</p>` : ''}
        <div class="pw-f-stages">
          ${forward.stages.map(st => `
            <article class="pw-f-stage tone-${st.tone || 'warm'}">
              <div class="pw-fs-top">
                <span class="pw-fs-period">${esc(st.period)}</span>
                <span class="pw-fs-badge">${esc(st.badge)}</span>
              </div>
              <h4>${esc(st.title)}</h4>
              ${st.points.map(p => `<p>${esc(p)}</p>`).join('')}
            </article>
          `).join('')}
        </div>
      </section>
    `;
  }

  // 4. ИТОГОВЫЕ РЕКОМЕНДАЦИИ ПОД ЗАПРОС: НА ЧТО УПОР / ЧТО ПРОРАБОТАТЬ
  function renderFocusAndWorkBlock(rec) {
    if (!rec) return '';
    return `
      <section class="pw-rec-sec">
        <div class="plain-sum-tag">Итоговые рекомендации под твой запрос</div>
        <h2 class="dest-title" style="font-size:clamp(22px,3vw,30px);margin-bottom:14px">${esc(rec.title || 'На что делать упор и что проработать по матрице и прогнозу')}</h2>
        <div class="pw-rec-grid">
          <div class="pw-rec-col focus">
            <div class="pw-rec-col-head">✦ На что делать упор (твои сильные рычаги)</div>
            <div class="pw-rec-items">
              ${rec.focus.map(it => `
                <div class="pw-rec-item">
                  <b>${esc(it.title)}</b>
                  <p>${esc(it.text)}</p>
                  ${it.basis ? `<small>${esc(it.basis)}</small>` : ''}
                </div>
              `).join('')}
            </div>
          </div>
          <div class="pw-rec-col work">
            <div class="pw-rec-col-head">⚡ Что проработать (главные тормоза и выход в плюс)</div>
            <div class="pw-rec-items">
              ${rec.work.map(it => `
                <div class="pw-rec-item">
                  <b>${esc(it.title)}</b>
                  <p>${esc(it.text)}</p>
                  ${it.basis ? `<small>${esc(it.basis)}</small>` : ''}
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  // 5. ПРОСТЫЕ ЖИЗНЕННЫЕ ПРИМЕРЫ ПО УРОКАМ МАТРИЦЫ
  function renderSimpleExamplesBlock(examples, heading) {
    if (!examples || !examples.length) return '';
    return `
      <section class="pw-ex-sec">
        <div class="plain-sum-tag">На простых примерах · по урокам матрицы «Искусство Изобилия»</div>
        <h3 style="font-size:clamp(19px,2.5vw,25px);margin-bottom:12px">${esc(heading || 'Как это выглядит в обычной жизни и как перевести в плюс')}</h3>
        <div class="pw-ex-grid">
          ${examples.map(ex => `
            <article class="pw-ex-card">
              <div class="pw-ex-title">${esc(ex.title)}</div>
              <div class="pw-ex-row minus"><span>Как выглядит в минусе:</span> ${esc(ex.minus)}</div>
              <div class="pw-ex-row plus"><span>Как сделать в плюсе:</span> ${esc(ex.plus)}</div>
            </article>
          `).join('')}
        </div>
      </section>
    `;
  }

  // Общие стили виджетов (внедряются один раз автоматически, чтобы не дублировать в каждом HTML!)
  function ensureStyles() {
    if (document.getElementById('pw-auto-styles')) return;
    const css = `
      .pw-pair{display:grid;grid-template-columns:1fr;gap:14px;margin:16px 0}
      .pw-pair.two-col{grid-template-columns:repeat(2,minmax(0,1fr))}
      .pw-card{border-radius:18px;padding:16px;border:1.5px solid var(--line)}
      .pw-card.pw-dark{background:radial-gradient(circle at 50% 35%,#232634 0%,#16171E 70%,#111217 100%);color:#FFF;border-color:rgba(255,186,31,.35)}
      .pw-card.pw-light{background:#FFFFFF;border-color:rgba(255,186,31,.45)}
      .pw-head{margin-bottom:10px}
      .pw-kicker{display:block;font-size:11.5px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;color:var(--yellow)}
      .pw-sub{font-size:12.5px;color:#CFC6BB;margin-top:3px}
      .pw-svg{width:100%;height:auto;display:block}
      .pw-cap{font-size:13px;color:#D5CCC3;margin-top:8px;line-height:1.5}
      .pw-lis-year{margin-top:10px;padding-top:10px;border-top:1px dashed var(--line)}
      .pw-lis-year:first-of-type{margin-top:6px;padding-top:0;border-top:0}
      .pw-lis-yhead{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;font-size:13px}
      .pw-lis-yhead b{font-family:var(--head);font-size:15px}
      .pw-tag{padding:2px 7px;border-radius:6px;font-weight:800}
      .pw-tag.peak,.pw-tag.pos{background:#DCFCE7;color:#166534}
      .pw-tag.risk,.pw-tag.neg{background:#FEE2E2;color:#991B1B}
      .pw-tag.zero{background:#FEF3C7;color:#92400E}
      .pw-lis-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(58px,1fr));gap:5px}
      .pw-lis-cell{border-radius:9px;padding:6px 4px;text-align:center;border:1px solid var(--line);background:var(--milk)}
      .pw-lis-cell span{display:block;font-size:10.5px;font-weight:700;color:var(--muted);line-height:1.2}
      .pw-lis-cell b{display:block;font-family:var(--head);font-size:15px;margin-top:2px}
      .pw-lis-cell.peak{background:#DCFCE7;border-color:#4ADE80;color:#14532D}
      .pw-lis-cell.peak span{color:#166534}
      .pw-lis-cell.pos{background:#F0FDF4;border-color:#BBF7D0;color:#166534}
      .pw-lis-cell.zero{background:#FFFBEB;border-color:#FDE68A;color:#92400E}
      .pw-lis-cell.neg{background:#FFF5F5;border-color:#FECACA;color:#991B1B}
      .pw-lis-cell.risk{background:#FEE2E2;border-color:#F87171;color:#7F1D1D}
      .pw-lis-cell.risk span{color:#991B1B}

      .pw-forward{background:#FFFFFF;border:1.5px solid var(--line);border-radius:20px;padding:20px 22px;margin:20px 0}
      .pw-forward h3{font-size:clamp(20px,2.8vw,28px);margin-bottom:8px}
      .pw-f-lead{font-size:15px;color:var(--muted);margin-bottom:14px;line-height:1.6}
      .pw-f-stages{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
      .pw-f-stage{background:var(--milk);border:1.5px solid var(--line);border-radius:16px;padding:15px 16px}
      .pw-f-stage.tone-gold{background:#FFFBEB;border-color:var(--yellow)}
      .pw-f-stage.tone-caution{background:#FEF2F2;border-color:#FCA5A5}
      .pw-f-stage.tone-green{background:#F0FDF4;border-color:#86EFAC}
      .pw-fs-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px}
      .pw-fs-period{font-family:var(--head);font-weight:900;font-size:16px;color:var(--ink)}
      .pw-fs-badge{font-size:11.5px;font-weight:800;padding:3px 9px;border-radius:999px;background:var(--white);border:1px solid var(--line);color:var(--orange)}
      .pw-f-stage h4{font-size:15.5px;margin-bottom:6px;color:var(--ink)}
      .pw-f-stage p{font-size:14px;line-height:1.55;color:#332E2B;margin-top:6px}

      .pw-rec-sec{margin:22px 0}
      .pw-rec-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
      .pw-rec-col{border-radius:20px;padding:18px;border:1.5px solid var(--line);background:#FFF}
      .pw-rec-col.focus{border-color:#86EFAC;background:linear-gradient(180deg,#F0FDF4 0%,#FFFFFF 45%)}
      .pw-rec-col.work{border-color:#FCA5A5;background:linear-gradient(180deg,#FEF2F2 0%,#FFFFFF 45%)}
      .pw-rec-col-head{font-family:var(--head);font-weight:900;font-size:17px;margin-bottom:12px}
      .pw-rec-col.focus .pw-rec-col-head{color:#166534}
      .pw-rec-col.work .pw-rec-col-head{color:#991B1B}
      .pw-rec-items{display:flex;flex-direction:column;gap:10px}
      .pw-rec-item{background:#FFF;border:1px solid var(--line);border-radius:13px;padding:12px 14px}
      .pw-rec-item b{display:block;font-size:14.5px;color:var(--ink);margin-bottom:4px}
      .pw-rec-item p{font-size:14px;line-height:1.52;color:#332E2B}
      .pw-rec-item small{display:block;margin-top:5px;font-size:12px;font-weight:700;color:var(--muted)}

      .pw-ex-sec{background:#FFF;border:1.5px solid var(--line);border-radius:20px;padding:20px 22px;margin:20px 0}
      .pw-ex-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
      .pw-ex-card{background:var(--milk);border:1.5px solid var(--line);border-radius:15px;padding:14px 16px;display:flex;flex-direction:column;gap:8px}
      .pw-ex-title{font-family:var(--head);font-weight:900;font-size:15.5px;color:var(--ink)}
      .pw-ex-row{font-size:13.8px;line-height:1.52;padding:8px 10px;border-radius:10px}
      .pw-ex-row span{font-weight:800;display:block;margin-bottom:2px}
      .pw-ex-row.minus{background:#FEF2F2;color:#7F1D1D}
      .pw-ex-row.plus{background:#F0FDF4;color:#14532D}
      .pw-micro-sec{background:linear-gradient(180deg,#FFFBF0 0%,#FFFFFF 100%);border:2px solid var(--yellow);border-radius:22px;padding:22px;margin:22px 0;box-shadow:0 10px 28px rgba(255,186,31,.12)}
      .pw-micro-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin-top:12px}
      .pw-micro-card{background:#FFFFFF;border:1.5px solid var(--line);border-radius:16px;padding:15px 16px}
      .pw-micro-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
      .pw-micro-num{width:26px;height:26px;border-radius:999px;background:var(--yellow);color:var(--ink);font-family:var(--head);font-weight:900;font-size:13px;display:inline-flex;align-items:center;justify-content:center}
      .pw-micro-when{font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:var(--orange);background:var(--soft);padding:3px 9px;border-radius:999px}
      .pw-micro-card h4{font-size:15.5px;color:var(--ink);margin-bottom:6px;line-height:1.28}
      .pw-micro-card p{font-size:14px;color:#332E2B;line-height:1.55}

      /* МАТРИЦА ВНУТРИ КАЖДОГО РАЗДЕЛА (ПК: 2 колонки рядом · Телефон: матрица сверху -> текст снизу) */
      .vis-rows-list{display:flex;flex-direction:column;gap:22px}
      .vis-row-card{display:grid;grid-template-columns:minmax(330px,430px) minmax(0,1fr);gap:20px;align-items:start;background:#FFFFFF;border:1.5px solid var(--line);border-radius:24px;padding:18px;box-shadow:0 8px 26px rgba(31,28,26,.05)}
      .vis-row-visual{min-width:0}
      .vis-row-visual .dark-card{padding:14px;border-radius:20px;box-shadow:0 12px 32px rgba(22,20,18,.18)}
      .vis-row-visual .vis-tarot-dock{margin-top:12px;padding-top:12px}
      .vis-row-content{min-width:0;display:flex;flex-direction:column;gap:10px}
      .vis-row-content .vis-r-title{font-size:clamp(19px,2.2vw,24px);line-height:1.22;margin:2px 0 4px}
      .vis-row-content .vis-r-body p{font-size:15px;line-height:1.62;color:#2E2A27;margin-bottom:8px}
      .vis-row-content .vis-r-body p:last-child{margin-bottom:0}
      .vis-row-extra{margin-top:4px}
      .vis-codes-bar{margin-bottom:20px}

      @media(max-width:960px){
        .vis-row-card{grid-template-columns:1fr;gap:16px;padding:14px;border-radius:20px}
        .vis-row-visual .dark-card{max-width:460px;margin:0 auto}
      }
      @media(max-width:860px){
        .pw-pair.two-col,.pw-f-stages,.pw-rec-grid,.pw-ex-grid{grid-template-columns:1fr}
      }
    `;
    const st = document.createElement('style');
    st.id = 'pw-auto-styles';
    st.textContent = css;
    document.head.appendChild(st);
  }

  if (typeof document !== 'undefined') ensureStyles();

  global.PrognosisWidgets = {
    renderEnergyGraphCard,
    renderLisTableCard,
    renderMicroStepsBlock,
    renderForecastForwardBlock,
    renderFocusAndWorkBlock,
    renderSimpleExamplesBlock,
    ensureStyles,
  };
})(window);
