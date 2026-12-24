/**
 * Отрисовка интерактивной хорарной астрологической карты (SVG) в фирменном
 * тёмно-космическом стиле матрицы судьбы («Искусство Изобилия»):
 * - Тёмный космос + золотые кольца #FFBA1F + оранжевые акценты #D63A21
 * - Светящиеся сферы планет с неоновой пульсацией как у точек матрицы
 * - Дома Плацидуса, оси ASC/DSC/MC/IC, истинные Лунные узлы, Парс Фортуны
 * - Аспекты: сплошная линия = сходящийся (будущее), пунктир = расходящийся (прошлое)
 * - Умное разведение близких планет, кликабельные планеты и дома
 */
(function (global) {
  'use strict';

  const D2R = Math.PI / 180;
  const norm360 = (x) => ((x % 360) + 360) % 360;
  const ROMAN_H = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

  const ELEM_STYLE = {
    fire:  { fill: 'rgba(234, 88, 12, 0.22)',  stroke: 'rgba(255, 186, 31, 0.45)', glyph: '#FDBA74' },
    earth: { fill: 'rgba(21, 128, 61, 0.22)',  stroke: 'rgba(134, 239, 172, 0.42)', glyph: '#86EFAC' },
    air:   { fill: 'rgba(2, 132, 199, 0.22)',  stroke: 'rgba(186, 230, 253, 0.42)', glyph: '#BAE6FD' },
    water: { fill: 'rgba(124, 58, 237, 0.24)', stroke: 'rgba(216, 180, 254, 0.45)', glyph: '#DDD6FE' },
  };

  function polar(cx, cy, r, screenDeg) {
    const rad = screenDeg * D2R;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }

  // Экранный угол SVG для эклиптической долготы (Asc закреплён слева на 180°, зодиак против часовой)
  function lonToScreenDeg(lon, ascLon) {
    const delta = norm360(lon - ascLon);
    return 180 - delta;
  }

  function arcSectorPath(cx, cy, rInner, rOuter, startDeg, endDeg) {
    // startDeg -> endDeg против часовой стрелки (убывание угла в экранных координатах SVG)
    const p1 = polar(cx, cy, rOuter, startDeg);
    const p2 = polar(cx, cy, rOuter, endDeg);
    const p3 = polar(cx, cy, rInner, endDeg);
    const p4 = polar(cx, cy, rInner, startDeg);
    const sweepSpan = Math.abs(startDeg - endDeg);
    const largeArc = sweepSpan > 180 ? 1 : 0;
    return [
      `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
      `A ${rOuter} ${rOuter} 0 ${largeArc} 0 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
      `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
      `A ${rInner} ${rInner} 0 ${largeArc} 1 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
      'Z'
    ].join(' ');
  }

  function horarDefs(prefix) {
    return `
    <defs>
      <radialGradient id="${prefix}-core" cx="50%" cy="45%" r="60%">
        <stop offset="0%" stop-color="#222536"/>
        <stop offset="68%" stop-color="#14151D"/>
        <stop offset="100%" stop-color="#0E0F15"/>
      </radialGradient>
      <radialGradient id="${prefix}-yellow" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#FEF9C3"/><stop offset="100%" stop-color="#EAB308"/></radialGradient>
      <radialGradient id="${prefix}-cyan"   cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#E0F2FE"/><stop offset="100%" stop-color="#0284C7"/></radialGradient>
      <radialGradient id="${prefix}-soft"   cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#DDD6FE"/><stop offset="100%" stop-color="#6D28D9"/></radialGradient>
      <radialGradient id="${prefix}-pink"   cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#FCE7F3"/><stop offset="100%" stop-color="#DB2777"/></radialGradient>
      <radialGradient id="${prefix}-red"    cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#FECACA"/><stop offset="100%" stop-color="#DC2626"/></radialGradient>
      <radialGradient id="${prefix}-gold"   cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#FDE68A"/><stop offset="100%" stop-color="#D97706"/></radialGradient>
      <radialGradient id="${prefix}-indigo" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#CBD5E1"/><stop offset="100%" stop-color="#334155"/></radialGradient>
      <radialGradient id="${prefix}-purple" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#E9D5FF"/><stop offset="100%" stop-color="#7C3AED"/></radialGradient>
      <radialGradient id="${prefix}-green"  cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#BBF7D0"/><stop offset="100%" stop-color="#15803D"/></radialGradient>
      <radialGradient id="${prefix}-orange" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#FED7AA"/><stop offset="100%" stop-color="#EA580C"/></radialGradient>

      <radialGradient id="${prefix}-gw-gold"><stop offset="0%" stop-color="#FFBA1F" stop-opacity="0.95"/><stop offset="55%" stop-color="#FFBA1F" stop-opacity="0.32"/><stop offset="100%" stop-color="#FFBA1F" stop-opacity="0"/></radialGradient>
      <radialGradient id="${prefix}-gw-orange"><stop offset="0%" stop-color="#D63A21" stop-opacity="0.9"/><stop offset="55%" stop-color="#D63A21" stop-opacity="0.3"/><stop offset="100%" stop-color="#D63A21" stop-opacity="0"/></radialGradient>
      <radialGradient id="${prefix}-gw-cyan"><stop offset="0%" stop-color="#38BDF8" stop-opacity="0.88"/><stop offset="55%" stop-color="#38BDF8" stop-opacity="0.28"/><stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/></radialGradient>
    </defs>`;
  }

  // Разводим близкие планеты по углу, чтобы сферы не налезали друг на друга
  function layoutPlanets(planetList, ascLon) {
    const items = planetList.map(p => ({
      p,
      trueDelta: norm360(p.lon - ascLon),
      dispDelta: norm360(p.lon - ascLon),
    }));
    items.sort((a, b) => a.trueDelta - b.trueDelta);

    const minGap = 11.5;
    for (let pass = 0; pass < 14; pass++) {
      for (let i = 0; i < items.length; i++) {
        const nextIdx = (i + 1) % items.length;
        let gap = items[nextIdx].dispDelta - items[i].dispDelta;
        if (nextIdx === 0) gap += 360;
        if (gap < minGap) {
          const push = (minGap - gap) / 2;
          items[i].dispDelta = norm360(items[i].dispDelta - push);
          items[nextIdx].dispDelta = norm360(items[nextIdx].dispDelta + push);
        }
      }
    }
    return items;
  }

  function renderHorarSVG(chart, analysis, opts) {
    if (!chart || chart.error) return '';
    const o = opts || {};
    const prefix = o.prefix || 'ghor';
    const attrPrefix = o.attrPrefix || 'hor';
    const activePlanet = o.activePlanet || null;
    const activeHouse = o.activeHouse || null;
    const hlPlanets = new Set((analysis && analysis.highlightPlanets) || []);
    const hlHouses = new Set((analysis && analysis.highlightHouses) || []);

    const cx = 320, cy = 320;
    const rOuterTick = 252;
    const rZodiacOut = 244;
    const rZodiacIn = 212;
    const rPlanets = 176;
    const rHouseLabel = 138;
    const rAspectRing = 122;

    const ascLon = chart.angles.asc.lon;
    let svg = `<svg class="matrix-svg horar-svg" viewBox="-12 -12 664 664" role="img" aria-label="Хорарная астрологическая карта">`;
    svg += horarDefs(prefix);

    // 1. Звёздная пыль и внешнее сакральное кольцо
    const stars = [
      [52, 68, 1.5, .45], [588, 76, 1.8, .55], [74, 566, 1.6, .4], [566, 558, 1.5, .5],
      [118, 42, 1.1, .35], [512, 46, 1.2, .35], [40, 290, 1.2, .3], [602, 345, 1.3, .35],
      [130, 602, 1.2, .3], [492, 600, 1.1, .35], [34, 430, 1.0, .28], [598, 200, 1.1, .32]
    ];
    for (const [sx, sy, sr, op] of stars) {
      svg += `<circle cx="${sx}" cy="${sy}" r="${sr}" fill="#FFBA1F" opacity="${op}"/>`;
    }
    svg += `<circle cx="${cx}" cy="${cy}" r="${rOuterTick + 10}" fill="none" stroke="rgba(255,186,31,0.16)" stroke-width="1" stroke-dasharray="3 6"/>`;
    svg += `<circle cx="${cx}" cy="${cy}" r="${rZodiacOut}" fill="url(#${prefix}-core)" stroke="rgba(255,186,31,0.42)" stroke-width="1.5"/>`;

    // 2. Кольцо 12 знаков Зодиака
    for (let i = 0; i < 12; i++) {
      const sign = HorarCalc.SIGNS[i];
      const st = ELEM_STYLE[sign.elem];
      const startScreen = lonToScreenDeg(i * 30, ascLon);
      const endScreen = startScreen - 30;
      const midScreen = startScreen - 15;
      const path = arcSectorPath(cx, cy, rZodiacIn, rZodiacOut, startScreen, endScreen);
      svg += `<path d="${path}" fill="${st.fill}" stroke="${st.stroke}" stroke-width="0.9"/>`;

      const gp = polar(cx, cy, (rZodiacIn + rZodiacOut) / 2, midScreen);
      svg += `<text x="${gp.x.toFixed(1)}" y="${(gp.y + 1).toFixed(1)}" text-anchor="middle" dominant-baseline="central" fill="${st.glyph}" font-family="'Segoe UI Symbol','Apple Symbols',sans-serif" font-size="16" font-weight="700">${sign.sym}</text>`;

      // Мелкие деления каждые 10° внутри знака
      for (let t = 10; t < 30; t += 10) {
        const ang = lonToScreenDeg(i * 30 + t, ascLon);
        const a1 = polar(cx, cy, rZodiacOut, ang);
        const a2 = polar(cx, cy, rZodiacOut + 5, ang);
        svg += `<line x1="${a1.x.toFixed(1)}" y1="${a1.y.toFixed(1)}" x2="${a2.x.toFixed(1)}" y2="${a2.y.toFixed(1)}" stroke="rgba(255,186,31,0.28)" stroke-width="0.9"/>`;
      }
      // Граница знака на внешнем кольце
      const b1 = polar(cx, cy, rZodiacOut, startScreen);
      const b2 = polar(cx, cy, rOuterTick + 2, startScreen);
      svg += `<line x1="${b1.x.toFixed(1)}" y1="${b1.y.toFixed(1)}" x2="${b2.x.toFixed(1)}" y2="${b2.y.toFixed(1)}" stroke="rgba(255,186,31,0.55)" stroke-width="1.2"/>`;
    }

    // 3. Сектора и куспиды 12 домов Плацидуса
    svg += `<circle cx="${cx}" cy="${cy}" r="${rZodiacIn}" fill="none" stroke="rgba(255,186,31,0.4)" stroke-width="1.2"/>`;
    svg += `<circle cx="${cx}" cy="${cy}" r="${rAspectRing}" fill="#11121A" stroke="rgba(255,186,31,0.34)" stroke-width="1.2"/>`;

    for (let i = 0; i < 12; i++) {
      const h = chart.houses[i];
      const nextH = chart.houses[(i + 1) % 12];
      const span = norm360(nextH.lon - h.lon);
      const sStart = lonToScreenDeg(h.lon, ascLon);
      const sEnd = sStart - span;
      const sMid = sStart - span / 2;

      const isHlH = hlHouses.has(h.num) || activeHouse === h.num;
      if (isHlH) {
        const hFill = activeHouse === h.num ? 'rgba(255, 186, 31, 0.16)' : (h.num === 1 ? 'rgba(255, 186, 31, 0.08)' : 'rgba(214, 58, 33, 0.09)');
        svg += `<path d="${arcSectorPath(cx, cy, rAspectRing, rZodiacIn, sStart, sEnd)}" fill="${hFill}" stroke="none"/>`;
      }

      const isAngle = [1, 4, 7, 10].includes(h.num);
      const pIn = polar(cx, cy, rAspectRing, sStart);
      const pOut = polar(cx, cy, isAngle ? rZodiacOut + 10 : rZodiacIn, sStart);
      const lineCol = isAngle ? (h.num === 1 || h.num === 7 ? '#FFBA1F' : '#F97316') : 'rgba(180,192,220,0.28)';
      svg += `<line x1="${pIn.x.toFixed(1)}" y1="${pIn.y.toFixed(1)}" x2="${pOut.x.toFixed(1)}" y2="${pOut.y.toFixed(1)}" stroke="${lineCol}" stroke-width="${isAngle ? 2.1 : 1}" ${isAngle ? '' : 'stroke-dasharray="3 3"'}/>`;

      // Номер дома (кликабельный)
      const hp = polar(cx, cy, rHouseLabel, sMid);
      const hAct = activeHouse === h.num;
      svg += `<g class="h-house-btn" data-${attrPrefix}house="${h.num}" style="cursor:pointer">`;
      svg += `<circle cx="${hp.x.toFixed(1)}" cy="${hp.y.toFixed(1)}" r="${hAct ? 13 : 11}" fill="${hAct ? '#FFBA1F' : (isHlH ? 'rgba(255,186,31,0.18)' : 'rgba(255,255,255,0.04)')}" stroke="${hAct || isHlH ? 'rgba(255,186,31,0.75)' : 'rgba(255,255,255,0.12)'}" stroke-width="1"/>`;
      svg += `<text x="${hp.x.toFixed(1)}" y="${(hp.y + 0.5).toFixed(1)}" text-anchor="middle" dominant-baseline="central" fill="${hAct ? '#1A1612' : (isHlH ? '#FFBA1F' : '#94A3B8')}" font-size="10.5" font-weight="800">${ROMAN_H[h.num]}</text>`;
      svg += `</g>`;

      // Метки осей ASC / DSC / MC / IC снаружи кольца
      if (isAngle) {
        const tag = h.num === 1 ? 'ASC' : (h.num === 7 ? 'DSC' : (h.num === 10 ? 'MC' : 'IC'));
        const lp = polar(cx, cy, rZodiacOut + 32, sStart);
        const col = (h.num === 1 || h.num === 7) ? '#FFBA1F' : '#FB923C';
        svg += `<g class="h-house-btn" data-${attrPrefix}house="${h.num}" style="cursor:pointer">`;
        svg += `<rect x="${(lp.x - 26).toFixed(1)}" y="${(lp.y - 16).toFixed(1)}" width="52" height="32" rx="8" fill="#181922" stroke="${col}" stroke-width="1.3"/>`;
        svg += `<text x="${lp.x.toFixed(1)}" y="${(lp.y - 4).toFixed(1)}" text-anchor="middle" dominant-baseline="central" fill="${col}" font-size="10.5" font-weight="900">${tag}</text>`;
        svg += `<text x="${lp.x.toFixed(1)}" y="${(lp.y + 8).toFixed(1)}" text-anchor="middle" dominant-baseline="central" fill="#E5DFD7" font-family="'Segoe UI Symbol','Apple Symbols',sans-serif" font-size="10" font-weight="700">${h.sign.sym} ${Math.floor(h.degInSign)}°</text>`;
        svg += `</g>`;
      }
    }

    // 4. Внутренняя паутина мажорных аспектов (внутри rAspectRing)
    svg += `<circle cx="${cx}" cy="${cy}" r="42" fill="none" stroke="rgba(255,186,31,0.12)" stroke-width="1"/>`;
    const visibleAspects = chart.aspects.filter(a => a.bothSeptener || a.p1 === activePlanet || a.p2 === activePlanet);
    for (const asp of visibleAspects) {
      const p1 = chart.planets[asp.p1];
      const p2 = chart.planets[asp.p2];
      if (!p1 || !p2) continue;
      const a1 = polar(cx, cy, rAspectRing - 3, lonToScreenDeg(p1.lon, ascLon));
      const a2 = polar(cx, cy, rAspectRing - 3, lonToScreenDeg(p2.lon, ascLon));
      const involvesActive = activePlanet && (asp.p1 === activePlanet || asp.p2 === activePlanet);
      const involvesKey = hlPlanets.has(asp.p1) && hlPlanets.has(asp.p2);
      const col = asp.type === 'conjunction' ? '#FFBA1F'
        : (asp.tone === 'pos' ? '#34D399' : (asp.type === 'square' ? '#F97316' : '#EF4444'));
      const width = involvesActive || involvesKey ? 2.2 : (asp.applying ? 1.35 : 0.9);
      const opacity = activePlanet ? (involvesActive ? 0.95 : 0.16) : (involvesKey ? 0.95 : (asp.applying ? 0.62 : 0.28));
      const dash = asp.applying ? '' : 'stroke-dasharray="4 4"';
      svg += `<line x1="${a1.x.toFixed(1)}" y1="${a1.y.toFixed(1)}" x2="${a2.x.toFixed(1)}" y2="${a2.y.toFixed(1)}" stroke="${col}" stroke-width="${width}" opacity="${opacity}" ${dash}/>`;
    }

    // Центральная печать карты (дата · время · город)
    svg += `<circle cx="${cx}" cy="${cy}" r="36" fill="#151620" stroke="rgba(255,186,31,0.35)" stroke-width="1.2"/>`;
    svg += `<text x="${cx}" y="${cy - 10}" text-anchor="middle" dominant-baseline="central" fill="#FFBA1F" font-size="9.5" font-weight="900" letter-spacing="1">ХОРАР</text>`;
    svg += `<text x="${cx}" y="${cy + 3}" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF" font-size="11" font-weight="800">${chart.meta.timeStr}</text>`;
    svg += `<text x="${cx}" y="${cy + 16}" text-anchor="middle" dominant-baseline="central" fill="#94A3B8" font-size="8.5" font-weight="700">${chart.meta.dateStr.slice(0, 5)}</text>`;

    // 5. Планеты + Истинные узлы + Фортуна (в стиле сфер матрицы)
    const displayIds = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'TrueNode', 'SouthNode', 'Fortuna'];
    const laid = layoutPlanets(displayIds.map(id => chart.planets[id]).filter(Boolean), ascLon);

    for (let idx = 0; idx < laid.length; idx++) {
      const { p, dispDelta } = laid[idx];
      const trueDeg = lonToScreenDeg(p.lon, ascLon);
      const dispDeg = 180 - dispDelta;

      const isAct = activePlanet === p.id;
      const isHl = hlPlanets.has(p.id);
      const isSept = p.septener;
      const rNode = isAct ? 17 : (isHl ? 16 : (isSept ? 14 : 11.5));

      const pos = polar(cx, cy, rPlanets, dispDeg);
      const tickOut = polar(cx, cy, rZodiacIn, trueDeg);
      const tickIn = polar(cx, cy, rZodiacIn - 9, trueDeg);
      const aspDot = polar(cx, cy, rAspectRing, trueDeg);

      // Тонкий луч-указатель от сферы к точному градусу на кольце Зодиака
      svg += `<line x1="${pos.x.toFixed(1)}" y1="${pos.y.toFixed(1)}" x2="${tickIn.x.toFixed(1)}" y2="${tickIn.y.toFixed(1)}" stroke="${isHl || isAct ? 'rgba(255,186,31,0.55)' : 'rgba(180,192,220,0.22)'}" stroke-width="0.9"/>`;
      svg += `<line x1="${tickIn.x.toFixed(1)}" y1="${tickIn.y.toFixed(1)}" x2="${tickOut.x.toFixed(1)}" y2="${tickOut.y.toFixed(1)}" stroke="${isHl || isAct ? '#FFBA1F' : 'rgba(255,255,255,0.45)'}" stroke-width="1.4"/>`;
      if (isSept) {
        svg += `<circle cx="${aspDot.x.toFixed(1)}" cy="${aspDot.y.toFixed(1)}" r="${isHl || isAct ? 3.2 : 2.1}" fill="${isHl || isAct ? '#FFBA1F' : '#CBD5E1'}"/>`;
      }

      const delay = ((idx * 0.25) % 2.4).toFixed(2);
      svg += `<g class="m-pt h-planet-btn ${isAct ? 'active' : ''} ${isHl ? 'is-hl' : ''}" data-${attrPrefix}pt="${p.id}" transform="translate(${pos.x.toFixed(1)},${pos.y.toFixed(1)})">`;

      if (isHl || isAct) {
        const gwId = isAct ? 'gold' : (p.id === 'Moon' ? 'cyan' : (analysis && analysis.quesited && analysis.quesited.rulerId === p.id ? 'orange' : 'gold'));
        svg += `<circle class="neon-halo" style="animation-delay:-${delay}s" r="${rNode + 16}" fill="url(#${prefix}-gw-${gwId})" pointer-events="none"/>`;
        svg += `<circle class="neon-ring" style="animation-delay:-${delay}s" r="${rNode + 6}" fill="none" stroke="${isAct ? '#FFBA1F' : 'rgba(255,186,31,0.72)'}" stroke-width="${isAct ? 2 : 1.3}" pointer-events="none"/>`;
      }
      if (isAct) {
        svg += `<circle class="active-ring" r="${rNode + 8}" fill="none" stroke="#FFBA1F" stroke-width="2.4" stroke-dasharray="4 3"/>`;
      }

      const fill = isSept ? `url(#${prefix}-${p.style})` : '#1F212D';
      const stroke = isAct ? '#FFBA1F' : (isHl ? '#FFE082' : (isSept ? 'rgba(255,255,255,0.72)' : 'rgba(180,192,220,0.45)'));
      const txtCol = (p.style === 'yellow' || p.style === 'gold') && isSept ? '#1A1612' : '#FFFFFF';
      svg += `<circle class="m-pt-bg" r="${rNode}" fill="${fill}" stroke="${stroke}" stroke-width="${isAct ? 2.4 : (isHl ? 1.8 : 1.2)}"/>`;
      svg += `<text y="0.5" text-anchor="middle" dominant-baseline="central" fill="${txtCol}" font-size="${isSept ? 14.5 : 12}" font-weight="800">${p.sym}</text>`;

      // Маленький бейдж градуса (и R при ретроградности)
      const degLabel = `${p.deg}°${p.retro && p.id !== 'TrueNode' && p.id !== 'SouthNode' ? 'R' : ''}`;
      svg += `<text y="${rNode + 9}" text-anchor="middle" dominant-baseline="central" fill="${isHl || isAct ? '#FFE082' : '#CBD5E1'}" font-size="8.8" font-weight="800">${degLabel}</text>`;

      // Роль сигнификатора мини-меткой сверху (У1 / Квезит / Луна)
      if (analysis) {
        let roleTag = '';
        if (analysis.querent.rulerId === p.id) roleTag = 'У1';
        else if (analysis.quesited.rulerId === p.id) roleTag = `У${analysis.quesited.house}`;
        if (roleTag) {
          svg += `<rect x="-12" y="${-(rNode + 15)}" width="24" height="12" rx="5" fill="${roleTag === 'У1' ? '#FFBA1F' : '#D63A21'}"/>`;
          svg += `<text y="${-(rNode + 9)}" text-anchor="middle" dominant-baseline="central" fill="${roleTag === 'У1' ? '#1A1612' : '#FFFFFF'}" font-size="8" font-weight="900">${roleTag}</text>`;
        }
      }

      svg += `</g>`;
    }

    svg += `</svg>`;
    return svg;
  }

  global.HorarSVG = {
    renderHorarSVG,
  };
})(window);
