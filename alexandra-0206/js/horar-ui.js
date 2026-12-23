/**
 * Интерфейс хорарной астрологии в фирменном стиле «Искусство Изобилия»:
 * - Главный акцент справа от карты: понятный разбор вопроса ПО-ЧЕЛОВЕЧЕСКИ (без астрологического жаргона)
 * - Под ним - раскрывающаяся астрологическая раскладка (планеты, дома, рецепции, аспекты, градусы)
 * - Отдельная вкладка «☾ Хорар» (работает без даты рождения) + встроенный блок в «Визуальный разбор» и «Калькулятор»
 */
(function (global) {
  'use strict';

  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const ROMAN_H = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

  const VERDICT_BADGES = {
    yes:        { cls: 'pos',  label: 'Благоприятный вектор' },
    yes_delay:  { cls: 'warn', label: 'Скорее да, с задержкой' },
    change:     { cls: 'pos',  label: 'За перемены' },
    status_quo: { cls: 'mid',  label: 'Оставить как есть' },
    maybe:      { cls: 'mid',  label: 'Нужны уточнения / шаги' },
    no:         { cls: 'neg',  label: 'Сейчас зелёного света нет' },
  };

  function nowTimeRu() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function renderCitiesDatalist() {
    return `<datalist id="horarCitiesList">${HorarCalc.CITIES.map(c => `<option value="${esc(c.name)}">UTC${c.tz >= 0 ? '+' : ''}${c.tz}</option>`).join('')}</datalist>`;
  }

  function resolveLocation(cityStr, customLat, customLon, customTz) {
    const found = HorarCalc.findCity(cityStr);
    const hasCustom = customLat !== '' && customLon !== '' && customLat != null && customLon != null && !Number.isNaN(Number(customLat)) && !Number.isNaN(Number(customLon));
    if (hasCustom) {
      const tz = customTz !== '' && customTz != null && !Number.isNaN(Number(customTz))
        ? Number(customTz)
        : (found ? found.tz : Math.round(Number(customLon) / 15));
      return {
        cityName: cityStr || `${Number(customLat).toFixed(2)}°, ${Number(customLon).toFixed(2)}°`,
        lat: Number(customLat),
        lon: Number(customLon),
        tzOffset: tz,
        matched: true
      };
    }
    if (found) {
      return { cityName: found.name, lat: found.lat, lon: found.lon, tzOffset: found.tz, matched: true };
    }
    const def = HorarCalc.CITIES[0];
    return { cityName: `${cityStr || def.name} (координаты по умолчанию)`, lat: def.lat, lon: def.lon, tzOffset: def.tz, matched: false };
  }

  function renderSelectedInspector(chart, analysis, activePlanet, activeHouse) {
    if (activeHouse) {
      const h = chart.houses[activeHouse - 1];
      if (!h) return '';
      const ruler = chart.planets[h.rulerId];
      const inList = h.planetsIn.length
        ? h.planetsIn.map(id => `${chart.planets[id].sym} ${chart.planets[id].name}`).join(', ')
        : 'нет планет';
      return `
        <div class="hor-insp-box">
          <div class="hor-insp-top">
            <span class="hor-insp-badge">${ROMAN_H[h.num]}</span>
            <div>
              <div class="hor-insp-kicker">Выбранный дом · ${esc(h.info.strength)}</div>
              <h4>${h.num} дом · куспид ${esc(h.posText)}</h4>
            </div>
          </div>
          <p class="hor-insp-desc">${esc(h.info.short)}</p>
          <div class="hor-insp-grid">
            <div><span>Управитель (Септенер)</span><b>${ruler.sym} ${esc(ruler.name)} (${esc(ruler.posText)}, ${ruler.house} дом)</b></div>
            <div><span>Планеты в доме</span><b>${esc(inList)}</b></div>
            <div><span>Для поиска вещи</span><b>${esc(h.info.room)}</b></div>
            <div><span>Следующий знак</span><b>${esc(HorarCalc.PLANET_META[h.nextSignRulerId].name)}</b></div>
          </div>
        </div>
      `;
    }

    const p = chart.planets[activePlanet || (analysis ? analysis.querent.rulerId : 'Moon')] || chart.planets.Moon;
    const pAspects = chart.aspects
      .filter(a => a.p1 === p.id || a.p2 === p.id)
      .slice(0, 6);

    let roleBadge = '';
    if (analysis) {
      if (analysis.querent.rulerId === p.id) roleBadge = 'Управитель 1 дома (Кверент)';
      else if (analysis.quesited.rulerId === p.id) roleBadge = `Управитель ${analysis.quesited.house} дома (Квезит)`;
      else if (p.id === 'Moon') roleBadge = 'Со-сигнификатор кверента и хода событий';
    }

    return `
      <div class="hor-insp-box">
        <div class="hor-insp-top">
          <span class="hor-insp-badge">${p.sym}</span>
          <div>
            <div class="hor-insp-kicker">${esc(roleBadge || (p.septener ? 'Планета Септенера' : 'Дополнительный объект'))}</div>
            <h4>${esc(p.name)} · ${esc(p.posText)}${p.retro && p.id !== 'TrueNode' && p.id !== 'SouthNode' ? ' (R)' : ''}</h4>
          </div>
        </div>
        <p class="hor-insp-desc">${esc(p.desc)}</p>
        <div class="hor-insp-grid">
          <div><span>Дом</span><b>${p.house} дом (${esc(p.houseInfo.strength)})</b></div>
          <div><span>Эссенциальное достоинство</span><b>${esc(p.dignity.summary)}${p.septener ? ` · балл ${p.dignity.score > 0 ? '+' : ''}${p.dignity.score}` : ''}</b></div>
          <div><span>Состояние и акциденция</span><b>${esc(p.accidental.join(' · '))}</b></div>
          ${p.antisciaText ? `<div><span>Антис («тень»)</span><b>${esc(p.antisciaText)}</b></div>` : ''}
        </div>
        ${pAspects.length ? `
          <div class="hor-asp-pills">
            ${pAspects.map(a => {
              const other = a.p1 === p.id ? chart.planets[a.p2] : chart.planets[a.p1];
              const dir = a.applying ? `сход. ${a.degToExact}°` : `расх. ${a.orb}°`;
              return `<span class="hor-asp-pill ${a.applying ? 'app' : 'sep'} ${a.tone}">${a.sym} ${esc(other.name)} · ${dir}</span>`;
            }).join('')}
          </div>
        ` : `<div class="ex-muted" style="margin-top:8px;font-size:13px">Мажорных аспектов в текущем знаке нет</div>`}
      </div>
    `;
  }

  // Живой человеческий разбор по хорару (главный блок справа от карты)
  function renderHumanHoraryBlocks(chart, analysis, customHumanStory) {
    const hs = customHumanStory || analysis.humanStory || { sections: [], actions: [] };
    return `
      <div class="hor-human-blocks">
        <div class="ex-alert info" style="margin-bottom:12px;font-size:14px;line-height:1.55">
          <b>Что такое Хорар простыми словами?</b> Это астрологический «снимок неба» ровно на минуту твоего вопроса (${esc(chart.meta.dateStr)} в ${esc(chart.meta.timeStr)}, ${esc(chart.meta.cityName)}). В отличие от Матрицы, которая описывает твой характер, Хорар проверяет внешние обстоятельства и готовность момента прямо сейчас.
        </div>
        ${hs.sections.map(sec => `
          <div class="hor-h-card">
            <div class="hor-h-tag">${esc(sec.tag)}</div>
            <h4 class="hor-h-title">${esc(sec.title)}</h4>
            <p class="hor-h-text">${esc(sec.text)}</p>
          </div>
        `).join('')}
        ${hs.actions && hs.actions.length ? `
          <div class="hor-h-steps">
            <div class="hor-h-tag">Что подсказал момент вопроса</div>
            <ul class="plain-sum-list" style="margin-top:8px;padding-top:8px">
              ${hs.actions.map(a => `<li>${esc(a)}</li>`).join('')}
            </ul>
          </div>
        ` : ''}
      </div>
    `;
  }

  // Складная астрологическая раскладка (для тех, кто хочет видеть планеты, дома, рецепции и аспекты)
  function renderAstroTechDetails(chart, analysis, openByDefault) {
    const qP = analysis.querent.planet;
    const tP = analysis.quesited.planet;
    const mP = chart.planets.Moon;

    return `
      <details class="hor-astro-details" ${openByDefault ? 'open' : ''}>
        <summary>Для тех, кто разбирается: астрологические расчёты (планеты, дома и аспекты)</summary>
        <div class="hor-astro-inner">
          ${chart.ascWarning ? `<div class="ex-alert warn" style="margin:0 0 10px">${esc(chart.ascWarning)}</div>` : ''}
          ${chart.moonCourse.vocStatus !== 'active' ? `
            <div class="ex-alert info" style="margin:0 0 10px"><b>Луна:</b> ${esc(chart.moonCourse.vocLabel)}. ${esc(chart.moonCourse.vocNote)}</div>
          ` : ''}

          <div class="hor-sigs-grid">
            <div class="hor-sig-card">
              <span>Кверент (1 дом · ${esc(chart.houses[0].sign.name)})</span>
              <b>${qP.sym} ${esc(qP.name)} · ${esc(qP.posText)} (${qP.house} дом)</b>
              <small>${esc(qP.dignity.summary)}</small>
            </div>
            <div class="hor-sig-card">
              <span>Квезит (${analysis.quesited.house} дом · ${esc(chart.houses[analysis.quesited.house - 1].sign.name)})</span>
              <b>${tP.sym} ${esc(tP.name)} · ${esc(tP.posText)} (${tP.house} дом)</b>
              <small>${esc(tP.dignity.summary)}${analysis.quesited.usedNextSignRuler ? ' (управитель след. знака)' : ''}</small>
            </div>
            <div class="hor-sig-card">
              <span>Луна (эмоции и ход дела)</span>
              <b>${mP.sym} Луна · ${esc(mP.posText)} (${mP.house} дом)</b>
              <small>${esc(chart.moonCourse.vocLabel)}</small>
            </div>
          </div>

          <div class="hor-detail-blocks">
            <div class="hor-d-item">
              <b>Рецепции (отношение сторон):</b>
              <span>Вы (${qP.name}) -> цель (${tP.name}): <b>${esc(analysis.receptions.qToT.label)}</b> · Цель (${tP.name}) -> вы (${qP.name}): <b>${esc(analysis.receptions.tToQ.label)}</b></span>
            </div>
            ${analysis.mainApplying ? `
              <div class="hor-d-item">
                <b>Главный сходящийся аспект (будущее):</b>
                <span>${analysis.mainApplying.p1Sym} ${esc(analysis.mainApplying.p1Name)} ${analysis.mainApplying.sym} ${analysis.mainApplying.p2Sym} ${esc(analysis.mainApplying.p2Name)} (${esc(analysis.mainApplying.name)}, через ${analysis.mainApplying.degToExact}°) - ${esc(analysis.mainApplying.meaning)}</span>
              </div>
            ` : ''}
            ${analysis.mainSeparating ? `
              <div class="hor-d-item">
                <b>Прошлый (расходящийся) аспект:</b>
                <span>${analysis.mainSeparating.p1Sym} ${esc(analysis.mainSeparating.p1Name)} ${analysis.mainSeparating.sym} ${analysis.mainSeparating.p2Sym} ${esc(analysis.mainSeparating.p2Name)} (орб ${analysis.mainSeparating.orb}°)</span>
              </div>
            ` : ''}
            ${chart.moonCourse.prevAspect ? `<div class="hor-d-item"><b>Прошлый аспект Луны:</b> <span>${chart.moonCourse.prevAspect.name} с ${esc(chart.planets[chart.moonCourse.prevAspect.p1 === 'Moon' ? chart.moonCourse.prevAspect.p2 : chart.moonCourse.prevAspect.p1].name)} (орб ${chart.moonCourse.prevAspect.orb}°)</span></div>` : ''}
            ${chart.moonCourse.nextAspect ? `<div class="hor-d-item"><b>Следующий аспект Луны:</b> <span>${chart.moonCourse.nextAspect.name} с ${esc(chart.planets[chart.moonCourse.nextAspect.p1 === 'Moon' ? chart.moonCourse.nextAspect.p2 : chart.moonCourse.nextAspect.p1].name)} через ${chart.moonCourse.nextAspect.degToExact}°</span></div>` : ''}
            ${analysis.light.translation ? `<div class="hor-d-item"><b>Передача света:</b> <span>${analysis.light.translation.sym} ${esc(analysis.light.translation.planet)} связывает стороны через ${esc(analysis.light.translation.aspect)} (помощь посредника)</span></div>` : ''}
            ${analysis.light.collection ? `<div class="hor-d-item"><b>Собирание света:</b> <span>${analysis.light.collection.sym} ${esc(analysis.light.collection.planet)} собирает аспекты от обоих сигнификаторов</span></div>` : ''}
            ${analysis.light.prohibition ? `<div class="hor-d-item"><b>Прерывание света:</b> <span>${analysis.light.prohibition.sym} ${esc(analysis.light.prohibition.planet)} вмешивается раньше (через ${analysis.light.prohibition.deg}°)</span></div>` : ''}
            ${analysis.timing ? `<div class="hor-d-item"><b>Ориентир по срокам:</b> <span>${esc(analysis.timing.text)}</span></div>` : ''}
            ${analysis.extraSignals.map(s => `<div class="hor-d-item"><b>Доп. сигнал:</b> <span>${esc(s)}</span></div>`).join('')}
          </div>

          <div class="hor-pros-cons">
            ${analysis.pros.length ? `
              <div class="hor-pc-box pros">
                <div class="hor-pc-title">Аргументы «за»</div>
                <ul>${analysis.pros.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
              </div>
            ` : ''}
            ${analysis.cons.length ? `
              <div class="hor-pc-box cons">
                <div class="hor-pc-title">Риски и «против»</div>
                <ul>${analysis.cons.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
              </div>
            ` : ''}
          </div>
        </div>
      </details>
    `;
  }

  // Встроенный блок хорарной карты + ЧЕЛОВЕЧЕСКИЙ разбор внутри «Визуального разбора» и «Калькулятора»
  function renderVisualHorarRow(horarPack, opts) {
    if (!horarPack || !horarPack.chart || horarPack.chart.error || !horarPack.analysis) return '';
    const { chart, analysis } = horarPack;
    const o = opts || {};
    const activePlanet = o.activePlanet || analysis.querent.rulerId;
    const activeHouse = o.activeHouse || null;
    const pulseOn = o.pulseOn !== false;

    const svg = HorarSVG.renderHorarSVG(chart, analysis, {
      prefix: 'gvhor',
      attrPrefix: 'vhor',
      activePlanet: activeHouse ? null : activePlanet,
      activeHouse,
    });

    const vb = VERDICT_BADGES[analysis.verdict.code] || VERDICT_BADGES.maybe;
    const qP = analysis.querent.planet;
    const tP = analysis.quesited.planet;
    const quickPlanets = Array.from(new Set([qP.id, tP.id, 'Moon', 'Sun', 'Venus', 'Mars', 'Jupiter', 'Saturn']));

    return `
      <article class="vis-row-card hor-vis-row" id="visHorarRow">
        <div class="vis-row-visual">
          <div class="dark-card">
            <div class="matrix-card-top">
              <span class="m-date-pill">Хорар: <b>${esc(chart.meta.dateStr)} · ${esc(chart.meta.timeStr)}</b> (${esc(chart.meta.tzLabel)})</span>
              <button type="button" class="pulse-btn js-toggle-pulse">${pulseOn ? '✦ Неон вкл' : '✧ Неон пауза'}</button>
            </div>
            <div class="hor-meta-sub">${esc(chart.meta.cityName)} · снимок неба на минуту вопроса</div>
            ${svg}
            <details class="hor-astro-details" style="margin-top:10px;background:rgba(255,255,255,.06);border-color:rgba(255,186,31,.28);color:#EAE2D9">
              <summary style="color:#FFBA1F;font-size:12.5px">Детали планет на карте (для специалистов)</summary>
              <div class="hor-dark-dock" style="margin-top:8px">
                ${renderSelectedInspector(chart, analysis, activePlanet, activeHouse)}
              </div>
              <div class="vis-chips-row" style="border-top-color:rgba(255,255,255,.12)">
                ${quickPlanets.map(pid => {
                  const pl = chart.planets[pid];
                  const act = !activeHouse && activePlanet === pid;
                  return `<button type="button" class="vis-pt-chip ${act ? 'active' : ''} js-vhor-pt" data-pt="${pid}"><b>${pl.sym}</b> ${esc(pl.name)}</button>`;
                }).join('')}
              </div>
            </details>
          </div>
        </div>

        <div class="vis-row-content">
          <div class="vis-reason-top" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">
            <span class="vis-r-tag">Шаг 2 · Хорар на момент вопроса · ${esc(o.customTopicLabel || analysis.topic.name)}</span>
            <span class="hor-verdict-pill ${vb.cls}">${esc(o.customVerdictBadge || vb.label)}</span>
          </div>
          <h3 class="vis-r-title">Что показывает момент вопроса простыми словами</h3>

          ${renderHumanHoraryBlocks(chart, analysis, o.customHumanStory)}

          ${renderAstroTechDetails(chart, analysis, false)}
        </div>
      </article>
    `;
  }

  // Полноценная отдельная вкладка «☾ Хорар» (работает без даты рождения)
  function renderHorarTab(ctx) {
    const { state, regCopy } = ctx;
    const loc = resolveLocation(state.horCity, state.horLat, state.horLon, state.horTz);
    const chart = HorarCalc.buildChart({
      dateStr: state.horDate,
      timeStr: state.horTime,
      tzOffset: loc.tzOffset,
      lat: loc.lat,
      lon: loc.lon,
      cityName: loc.cityName,
    });
    const analysis = !chart.error ? HorarCalc.analyzeHorary(chart, state.horQuestion) : null;

    const presets = [
      'Вырастет ли мой доход от этого проекта в ближайшие 3 месяца?',
      'Любит ли он меня и будем ли мы вместе?',
      'Уходить с текущей работы или остаться как есть?',
      'Выгодно ли мне покупать эту квартиру сейчас?',
      'Где лежат мои потерянные документы?',
    ];

    const formHtml = `
      <div class="ex-panel" style="margin-bottom:18px">
        ${renderCitiesDatalist()}
        <form id="horarTabForm">
          <div class="date-form compat-form" style="margin-bottom:12px">
            <div>
              <label class="field-lbl">Дата вопроса (цифрами)</label>
              <input type="text" id="horDateInput" inputmode="numeric" maxlength="10" placeholder="ДД.ММ.ГГГГ" value="${esc(state.horDate)}">
            </div>
            <div>
              <label class="field-lbl">Время вопроса</label>
              <div style="display:flex;gap:6px">
                <input type="text" id="horTimeInput" inputmode="numeric" maxlength="5" style="width:94px" placeholder="ЧЧ:ММ" value="${esc(state.horTime)}">
                <button type="button" class="btn small ghost js-hor-now" title="Подставить текущую дату и время">Сейчас</button>
              </div>
            </div>
            <div>
              <label class="field-lbl">Город вопроса</label>
              <input type="text" id="horCityInput" list="horarCitiesList" style="width:220px" placeholder="Москва" value="${esc(state.horCity)}">
            </div>
          </div>
          <div style="font-size:12.5px;color:var(--muted);margin:-6px 0 10px">Текущие дата и время подставляются автоматически перед разбором - если нужно другое время, просто измени цифры выше.</div>

          <details class="hor-custom-geo" ${state.horLat !== '' || state.horLon !== '' ? 'open' : ''}>
            <summary>Свои координаты и часовой пояс (если города нет в списке)</summary>
            <div class="date-form compat-form" style="margin-top:10px">
              <div>
                <label class="field-lbl">Широта (N+)</label>
                <input type="text" id="horLatInput" style="width:110px" placeholder="55.76" value="${esc(state.horLat)}">
              </div>
              <div>
                <label class="field-lbl">Долгота (E+)</label>
                <input type="text" id="horLonInput" style="width:110px" placeholder="37.62" value="${esc(state.horLon)}">
              </div>
              <div>
                <label class="field-lbl">UTC пояс</label>
                <input type="text" id="horTzInput" style="width:90px" placeholder="+3" value="${esc(state.horTz)}">
              </div>
            </div>
          </details>

          <label class="field-lbl" style="margin-top:10px">Сформулируй выношенный вопрос (дата рождения человека для хорара не нужна)</label>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:4px">
            <input type="text" id="horQuestionInput" style="flex:1;min-width:240px;background:var(--milk);border:1.5px solid var(--line);border-radius:12px;padding:11px 14px;font-size:15px;font-weight:600;color:var(--ink);outline:none" placeholder="Например: стоит ли запускать этот проект сейчас?" value="${esc(state.horQuestion)}">
            <button type="submit" class="btn">Построить хорар</button>
          </div>
          <div class="chips" style="margin-top:10px">
            ${presets.map(p => `<button type="button" class="chip js-hor-preset" data-q="${esc(p)}">${esc(p)}</button>`).join('')}
          </div>
        </form>
      </div>
    `;

    if (chart.error) {
      return `
        <div class="date-bar">
          <div class="date-bar-left">
            <div class="sec-tag">Хорарная астрология · Плацидус · Истинные узлы · Септенер</div>
            <h2 class="sec-title">Хорарная <span class="or">карта вопроса</span></h2>
          </div>
        </div>
        ${formHtml}
        <div class="ex-alert warn">${esc(chart.error)}</div>
      `;
    }

    const activePlanet = state.horActiveHouse ? null : (state.horActivePlanet || analysis.querent.rulerId);
    const activeHouse = state.horActiveHouse || null;
    const svg = HorarSVG.renderHorarSVG(chart, analysis, {
      prefix: 'ghortab',
      attrPrefix: 'hor',
      activePlanet,
      activeHouse,
    });

    const vb = VERDICT_BADGES[analysis.verdict.code] || VERDICT_BADGES.maybe;
    const hs = analysis.humanStory || { sections: [], actions: [] };
    const copyId = regCopy([
      `ХОРАРНЫЙ РАЗБОР (${chart.meta.dateStr} ${chart.meta.timeStr} ${chart.meta.tzLabel}, ${chart.meta.cityName})`,
      `Вопрос: ${analysis.question || 'Без формулировки'}`,
      `Итог: ${analysis.verdict.title}`,
      '',
      ...hs.sections.map(s => `${s.tag} · ${s.title}\n${s.text}`),
      '',
      'ЧТО ДЕЛАТЬ:',
      ...hs.actions.map((a, i) => `${i + 1}. ${a}`),
      '',
      `Астроданные: У1 ${analysis.querent.planet.name} (${analysis.querent.planet.posText}, ${analysis.querent.planet.house} дом), Квезит У${analysis.quesited.house} ${analysis.quesited.planet.name} (${analysis.quesited.planet.posText}, ${analysis.quesited.planet.house} дом), Луна (${chart.planets.Moon.posText}, ${chart.planets.Moon.house} дом)`,
    ].join('\n'));

    const septList = HorarCalc.SEPTENER_IDS.map(id => chart.planets[id]);

    return `
      <div class="date-bar">
        <div class="date-bar-left">
          <div class="sec-tag">Хорарная астрология · Плацидус · Истинные узлы · Септенер</div>
          <h2 class="sec-title">Хорарная <span class="or">карта вопроса</span></h2>
        </div>
        <button class="btn small js-copy" data-cp="${copyId}">Копировать разбор хорара</button>
      </div>
      ${formHtml}
      ${!loc.matched ? `<div class="ex-alert info">Город «${esc(state.horCity)}» не найден в быстром списке - открой блок «Свои координаты» выше, чтобы задать точные широту, долготу и часовой пояс.</div>` : ''}

      <section class="plain-summary">
        <div class="plain-sum-tag">Главный ответ хорара простыми словами · ${esc(vb.label)}</div>
        <h3>${esc(analysis.verdict.title)}</h3>
        <p>${esc(analysis.verdict.plainAnswer)}</p>
        ${analysis.timing ? `<p><b>По срокам:</b> ${esc(analysis.timing.humanText)}</p>` : ''}
        <ul class="plain-sum-list">
          ${hs.actions.map(a => `<li>${esc(a)}</li>`).join('')}
        </ul>
      </section>

      <div class="calc-layout">
        <div class="dark-card matrix-card">
          <div class="matrix-card-top">
            <span class="m-date-pill"><b>${esc(chart.meta.dateStr)} · ${esc(chart.meta.timeStr)}</b> (${esc(chart.meta.tzLabel)})</span>
            <button type="button" class="pulse-btn js-toggle-pulse">${state.pulseOn ? '✦ Неон вкл' : '✧ Неон пауза'}</button>
          </div>
          <div class="hor-meta-sub">${esc(chart.meta.cityName)} · ${esc(chart.meta.houseSystem)} · ${esc(chart.meta.sectLabel)}</div>
          ${svg}
          <div class="hor-legend">
            <span><i class="hl-line app"></i>сходящийся (будущее)</span>
            <span><i class="hl-line sep"></i>расходящийся (прошлое)</span>
            <span><i class="hl-dot y"></i>У1 кверент</span>
            <span><i class="hl-dot o"></i>У${analysis.quesited.house} квезит</span>
          </div>
          <div class="hor-dark-dock">
            ${renderSelectedInspector(chart, analysis, activePlanet, activeHouse)}
          </div>
        </div>

        <div class="hor-right-col">
          <div class="ex-card accent" style="margin-bottom:14px">
            <div class="ex-kicker" style="margin-bottom:8px">Подробный разбор вопроса простыми словами</div>
            ${renderHumanHoraryBlocks(chart, analysis)}
          </div>

          <div class="ex-card" style="margin-bottom:14px">
            ${renderAstroTechDetails(chart, analysis, false)}
          </div>

          <details class="ex-card" style="margin-bottom:14px">
            <summary class="ex-kicker" style="cursor:pointer">Таблица планет Септенера (кликни строку, чтобы подсветить на карте)</summary>
            <div class="hor-table" style="margin-top:10px">
              ${septList.map(p => `
                <button type="button" class="hor-trow ${activePlanet === p.id ? 'active' : ''} js-hor-pt" data-pt="${p.id}">
                  <span class="hor-t-name"><b>${p.sym}</b> ${esc(p.name)}${p.retro ? ' <i>R</i>' : ''}</span>
                  <span class="hor-t-pos">${esc(p.posText)}</span>
                  <span class="hor-t-h">${p.house} дом</span>
                  <span class="hor-t-dig ${p.dignity.score >= 3 ? 'pos' : (p.dignity.score <= -3 ? 'neg' : '')}">${esc(p.dignity.summary)}</span>
                </button>
              `).join('')}
            </div>
          </details>

          <details class="ex-card hor-method-ref">
            <summary class="ex-kicker" style="cursor:pointer">Правила чтения хорарной карты</summary>
            <ul class="hor-ref-list">
              <li><b>Настройки карты:</b> система домов Плацидус, истинные Лунные узлы, управители - только 7 планет Септенера, только мажорные аспекты в пределах знака.</li>
              <li><b>Луна без курса:</b> если нет аспектов до конца знака - всё останется как есть. Но если до смены знака меньше 3°, перемены всё-таки будут. Если аспект до конца знака есть, но дальше 8° - событие произойдёт через длительное время.</li>
              <li><b>Перегрины и достоинства:</b> благодетель - обитель и экзальтация (триплицитет по ситуации). Перегрин Марс/Сатурн считается вредителем, Венера/Юпитер - больше благодетелем, остальные - нейтральными.</li>
              <li><b>Рецепции:</b> для отношений (и при выборе) без хороших рецепций даже сходящийся аспект не даёт устойчивого события.</li>
              <li><b>Повторный вопрос:</b> перезадавать тот же вопрос можно только если первая карта была нерадикальной и вопрос переформулирован, либо если в жизни реально изменились обстоятельства.</li>
            </ul>
          </details>
        </div>
      </div>
    `;
  }

  global.HorarUI = {
    nowTimeRu,
    renderCitiesDatalist,
    resolveLocation,
    renderVisualHorarRow,
    renderHorarTab,
  };
})(window);
