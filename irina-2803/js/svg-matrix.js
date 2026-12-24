/**
 * Отрисовка тёмной сакральной SVG-матрицы с неоновой пульсирующей подсветкой цветных точек,
 * точкой Планетарного предназначения сверху над Духовным, мини-матрицами двух людей
 * для совместимости и SVG-мандалами 7 чакр.
 */
(function (global) {
  'use strict';

  const PERSONAL_POINT_DEFS = {
    a:  { label: 'Точка A · Ресурс и личность (день рождения)', desc: 'Ваша визитная карточка, главный ресурс, как вас считывают люди, Сахасрара (физика)', zones: ['Ресурс', 'Нумерология личности человека - визитная карточка личного бренда и Врожденные качества, темперамент, уникальность и то как вас воспринимают окружающие.', 'Руководство по жизни', 'Родительско-детские отношения', 'Нумерология: детские таланты, воспитание, кружки', 'Архетип', 'Энергия в плюсе', 'Энергия в минусе'] },
    b:  { label: 'Точка B · Главный талант (месяц рождения)', desc: 'Ваш главный дар свыше, духовная связь и точка опоры, Сахасрара (энергия)', zones: ['Таланты', 'Задачи по месяцу рождения', 'Руководство по жизни', 'Архетип', 'Энергия в плюсе', 'Энергия в минусе'] },
    c:  { label: 'Точка C · Задача души и камень преткновения финансов (год рождения)', desc: 'Главная финансовая задача, куда утекают деньги в минусе, Муладхара (физика)', zones: ['Задача души', 'Камень преткновения финансов', 'Денежная нумерология', 'Финансовый рост C, C1, C2, X, X2', 'Материальная карма', 'Архетип'] },
    d:  { label: 'Точка D · Главная проработка (низ кармического хвоста)', desc: 'Самый сильный минус, который важно вывести в плюс, Муладхара (энергия)', zones: ['Главная проработка', 'Нумерология: Какой ты в отношениях, что блокирует энергию и как стать девушкой на миллион', 'Энергия в минусе', 'Рекомендации', 'Архетип'] },
    e:  { label: 'Точка E · Центр матрицы (Зона комфорта души)', desc: 'Ядро вашей личности, откуда берётся внутренняя сила и опора, Манипура', zones: ['Вход в зону комфорта', 'Руководство по жизни', 'Нумерология возможные болезни', 'Архетип', 'Энергия в плюсе', 'Энергия в минусе', 'Рекомендации'] },

    a2: { label: 'Точка A2 · Детско-родительская и Аджна (физика)', desc: 'Влияние родителей, образ мышления и восприятие себя с детства', zones: ['Родительско-детские отношения', 'Нумерология: детские таланты, воспитание, кружки', 'Расшифровка энергий в карте здоровья (чакры)', 'Нумерология личности человека - визитная карточка личного бренда и Врожденные качества, темперамент, уникальность и то как вас воспринимают окружающие.'] },
    a1: { label: 'Точка A1 · Самовыражение и Вишудха (физика)', desc: 'Речь, проявленность, детско-родительский сценарий и личный бренд', zones: ['Родительско-детские отношения', 'Нумерология: детские таланты, воспитание, кружки', 'Расшифровка энергий в карте здоровья (чакры)', 'Таланты'] },
    a3: { label: 'Точка A3 · Сердце и Анахата (физика)', desc: 'Эмоциональная открытость, отношения с близкими, сердечная чакра', zones: ['Расшифровка энергий в карте здоровья (чакры)', 'Отношения', 'Энергия в плюсе', 'Энергия в минусе'] },

    b2: { label: 'Точка B2 · Зона талантов и Аджна (энергия)', desc: 'Творческое и интеллектуальное видение, таланты', zones: ['Таланты', 'Направление деятельности', 'Расшифровка энергий в карте здоровья (чакры)', 'Архетип'] },
    b1: { label: 'Точка B1 · Зона талантов и Вишудха (энергия)', desc: 'Как вы проявляете таланты в мир, голос и масштаб', zones: ['Таланты', 'Направление деятельности', 'Расшифровка энергий в карте здоровья (чакры)', 'Энергия в плюсе'] },
    b3: { label: 'Точка B3 · Внутренний талант и Анахата (энергия)', desc: 'Что зажигает душу и даёт вдохновение', zones: ['Таланты', 'Расшифровка энергий в карте здоровья (чакры)', 'Отношения', 'Энергия в плюсе'] },

    c2: { label: 'Точка C2 · Материальная карма', desc: 'Денежные сценарии из прошлого, здоровье и изобилие', zones: ['Материальная карма', 'Энергия благополучия или точка здоровья', 'Камень преткновения финансов', 'Финансовый рост C, C1, C2, X, X2'] },
    c1: { label: 'Точка C1 · Вход в денежный канал (Свадхистана физика)', desc: 'Что открывает и блокирует поток денег, желания и удовольствие', zones: ['Вход в денежный канал', 'Финансовый рост C, C1, C2, X, X2', 'Материальная карма', 'Чакры и деньги', 'Направление деятельности'] },
    x2: { label: 'Точка X2 ($) · Центр денежного канала и профессии', desc: 'Через какую деятельность и действия приходят большие деньги', zones: ['Точка центр денежного канала', 'Направление деятельности', 'Финансовый рост C, C1, C2, X, X2', 'Денежная нумерология', 'Чакры и деньги'] },
    x:  { label: 'Точка X · Точка баланса (деньги и отношения)', desc: 'Ключ равновесия между любовью и финансами', zones: ['Точка баланса', 'Финансовый рост C, C1, C2, X, X2', 'Отношения', 'Направление деятельности'] },
    x1: { label: 'Точка X1 (♡) · Подходящий партнёр (центр любви)', desc: 'Портрет гармоничного партнёра и сценарии в паре', zones: ['Отношения', 'Нумерология: Какой ты в отношениях, что блокирует энергию и как стать девушкой на миллион', 'Совместимость'] },

    d1: { label: 'Точка D1 · Вход в канал отношений и верх кармического хвоста', desc: 'Что мешает в любви и главная кармическая точка на Свадхистане', zones: ['Отношения', 'Главная проработка', 'Расшифровка энергий в карте здоровья (чакры)', 'Рекомендации'] },
    d2: { label: 'Точка D2 · Роковая ошибка (середина кармического хвоста)', desc: 'Повторяющийся сценарий, из которого важно выйти осознанно', zones: ['Роковая ошибка', 'Главная проработка', 'Энергия в минусе', 'Рекомендации'] },

    f:  { label: 'Точка F · Мужской род (верх-лево)', desc: 'Родовая программа по линии отца (таланты и задачи рода)', zones: ['Родовая карма', 'Сила рода', 'Перекрытие', 'Архетип'] },
    g:  { label: 'Точка G · Женский род (верх-право)', desc: 'Родовая программа по линии матери (таланты и задачи рода)', zones: ['Родовая карма', 'Сила рода', 'Перекрытие', 'Архетип'] },
    y:  { label: 'Точка Y · Мужской род (низ-право)', desc: 'Материальные уроки и задачи по мужской линии рода', zones: ['Родовая карма', 'Сила рода', 'Перекрытие', 'Материальная карма'] },
    k:  { label: 'Точка K · Женский род (низ-лево)', desc: 'Эмоциональные и родовые задачи по женской линии рода', zones: ['Родовая карма', 'Сила рода', 'Перекрытие', 'Отношения'] },
    kin:{ label: 'Родовая линия · Внутренняя энергия рода', desc: 'Уточняющая энергия родовой программы (перекрытие и сила рода)', zones: ['Родовая карма', 'Перекрытие', 'Сила рода', 'Архетип'] },
    e1: { label: 'Точка E1 · Сила рода', desc: 'Общий ресурс и поддержка обоих родов', zones: ['Сила рода', 'Родовая карма', 'Вход в зону комфорта', 'Архетип'] },
    e2: { label: 'Точка E2 · Центр личной и родовой силы', desc: 'Соединение вашей зоны комфорта и силы рода', zones: ['Сила рода', 'Вход в зону комфорта', 'Предназначение', 'Архетип'] },

    dest_personal:  { label: 'Личное предназначение (Поиск себя, 20-40 лет)', desc: 'Становление личности, соединение Неба и Земли', zones: ['Предназначение', 'Руководство по жизни', 'Архетип', 'Рекомендации'] },
    dest_social:    { label: 'Социальное предназначение (Социализация, 40-60 лет)', desc: 'Польза людям, масштаб, реализация в обществе через родовые линии', zones: ['Предназначение', 'Направление деятельности', 'Сила рода', 'Архетип'] },
    dest_spiritual: { label: 'Духовное (общее) предназначение (60+)', desc: 'Высший смысл и гармония жизненного пути', zones: ['Предназначение', 'Задача души', 'Руководство по жизни', 'Архетип'] },
    dest_planetary: { label: 'Планетарное предназначение (Миссия для мира)', desc: 'Самый высокий масштаб влияния и служения миру (Социальное + Духовное)', zones: ['Предназначение', 'Задача души', 'Направление деятельности', 'Архетип'] },
    dest_sub:       { label: 'Линия предназначения (Небо / Земля / М / Ж)', desc: 'Составляющая энергия предназначения', zones: ['Предназначение', 'Архетип', 'Энергия в плюсе', 'Энергия в минусе'] },
  };

  function getCompatPointDefs(role) {
    const isChild = role === 'child';
    const isBiz = role === 'business';
    const isProgYear = role === 'prog_year';
    const isProgDay = role === 'prog_day';

    if (isProgYear || isProgDay) {
      const mainZ = isProgDay
        ? ['Прогноз на день', 'Прогноз по возрасту, на год, на месяц', 'Архетип', 'Рекомендации']
        : ['Прогноз по возрасту, на год, на месяц', 'Архетип', 'Энергия в плюсе', 'Энергия в минусе', 'Рекомендации'];
      const periodWord = isProgDay ? 'дня' : 'года / месяца';
      return {
        A: { label: `Точка A · Главная энергия ${periodWord}`, desc: isProgDay ? 'Каким будет день в целом на материальном уровне, какие действия принесут успех' : 'Что делать в этом периоде, чтобы он был успешным - главная точка прогноза', zones: mainZ },
        B: { label: `Точка B · Результативность и атмосфера ${periodWord}`, desc: isProgDay ? 'Эмоциональный и духовный фон дня, интуиция' : 'Что важно достигнуть в материальной сфере и что укрепит благополучие', zones: mainZ },
        C: { label: `Точка C · Деньги и материальный урок ${periodWord}`, desc: `Финансовые проверки и задачи ${periodWord}`, zones: [...mainZ, 'Денежная нумерология', 'Камень преткновения финансов'] },
        D: { label: `Точка D · Кармический урок ${periodWord}`, desc: `Что может уводить в минус и какие уроки важно пройти мягко`, zones: [...mainZ, 'Главная проработка'] },
        E: { label: `Точка E · Главный ресурс и центр ${periodWord}`, desc: `Точка комфорта и внутренняя опора в этот период`, zones: [...mainZ, 'Вход в зону комфорта'] },
        V: { label: `Вход в деньги ${periodWord} (V)`, desc: 'Откуда приходят финансы и возможности в этот период', zones: [...mainZ, 'Вход в денежный канал'] },
        Z: { label: `Деньги ${periodWord} ($)`, desc: 'Финансовый вектор, заработок, вложения и траты', zones: [...mainZ, 'Точка центр денежного канала'] },
        X: { label: `Баланс ${periodWord} (X)`, desc: 'Как сохранить баланс между делами и отношениями', zones: [...mainZ, 'Точка баланса'] },
        T: { label: `Отношения ${periodWord} (♡)`, desc: 'Настроение в личной жизни и общении с близкими', zones: [...mainZ, 'Отношения'] },
        H: { label: `Вход в отношения / карма ${periodWord} (H)`, desc: 'На что обратить внимание в контактах и реакциях', zones: [...mainZ, 'Отношения'] },
        F: { label: `Родовой и событийный фон ${periodWord}`, desc: 'Дополнительные события и влияние окружения', zones: mainZ },
        dest: { label: `Главный итог ${periodWord}`, desc: 'К какому результату и гармонии ведёт эта дата', zones: [...mainZ, 'Предназначение'] },
        inner: { label: `Уточняющая энергия ${periodWord}`, desc: 'Подсказка по внутренним процессам периода', zones: mainZ },
      };
    }

    const baseZones = isChild
      ? ['Родительско-детские отношения', 'Нумерология: детские таланты, воспитание, кружки', 'Совместимость', 'Нумерология совместимости']
      : (isBiz
        ? ['Совместимость', 'Направление деятельности', 'Точка центр денежного канала', 'Нумерология совместимости']
        : ['Совместимость', 'Нумерология совместимости', 'Отношения', 'Предназначения - задача пары']);

    const who = isChild ? 'родителя и ребёнка' : (isBiz ? 'делового союза' : 'вашего союза');
    return {
      E: { label: `Центр союза (E) · Главная энергия ${who}`, desc: 'Как вы ощущаете себя рядом, ядро контакта и главный ресурс', zones: [...baseZones, 'Вход в зону комфорта', 'Архетип'] },
      A: { label: `Точка A · Первое впечатление и притяжение`, desc: 'Как вы считываете друг друга и как союз выглядит со стороны', zones: [...baseZones, 'Ресурс', 'Архетип'] },
      B: { label: `Точка B · Духовная связь и общие смыслы`, desc: 'Что объединяет, вдохновляет и даёт общие таланты', zones: [...baseZones, 'Таланты', 'Архетип'] },
      C: { label: `Точка C · Материальная задача и общие финансы`, desc: 'Как приходят ресурсы и где возможны материальные трения', zones: [...baseZones, 'Камень преткновения финансов', 'Материальная карма'] },
      D: { label: `Точка D · Главный урок и испытания`, desc: 'Через какие кризисы растёт союз и что не стоит запускать в минус', zones: [...baseZones, 'Главная проработка', 'Рекомендации'] },
      V: { label: 'Вход в общие деньги (V)', desc: 'Что включает денежный и материальный поток вместе', zones: [...baseZones, 'Вход в денежный канал'] },
      Z: { label: 'Деньги и проекты союза ($)', desc: 'Общие дела, доходы и финансовый рост', zones: [...baseZones, 'Точка центр денежного канала', 'Денежная нумерология'] },
      X: { label: 'Точка баланса (X)', desc: 'Равновесие между теплом, поддержкой и делами', zones: [...baseZones, 'Точка баланса'] },
      T: { label: 'Близость и тепло (♡)', desc: 'Эмоциональный контакт, доверие и забота', zones: [...baseZones, 'Отношения'] },
      H: { label: 'Вход в контакт (H)', desc: 'С чего начинается близость и что важно беречь', zones: [...baseZones, 'Отношения', 'Главная проработка'] },
      F: { label: 'Родовая задача союза (F / G / Y / K)', desc: 'Уроки и дары, которые контакт несёт вашим родам', zones: [...baseZones, 'Родовая карма', 'Сила рода'] },
      dest: { label: 'Предназначение и задача союза', desc: 'Для чего вы встретились и к какой гармонии ведёт контакт', zones: ['Предназначения - задача пары', ...baseZones, 'Предназначение'] },
      inner: { label: 'Внутренняя точка матрицы совместимости', desc: 'Уточняющая энергия взаимодействия', zones: [...baseZones, 'Архетип'] },
    };
  }

  function svgDefs(prefix) {
    return `
    <defs>
      <radialGradient id="${prefix}-purple" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#D8B4FE"/><stop offset="100%" stop-color="#7C3AED"/></radialGradient>
      <radialGradient id="${prefix}-indigo" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#93C5FD"/><stop offset="100%" stop-color="#254EDB"/></radialGradient>
      <radialGradient id="${prefix}-cyan"   cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#BAE6FD"/><stop offset="100%" stop-color="#0284C7"/></radialGradient>
      <radialGradient id="${prefix}-green"  cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#86EFAC"/><stop offset="100%" stop-color="#15803D"/></radialGradient>
      <radialGradient id="${prefix}-yellow" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#FEF9C3"/><stop offset="100%" stop-color="#EAB308"/></radialGradient>
      <radialGradient id="${prefix}-orange" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#FED7AA"/><stop offset="100%" stop-color="#EA580C"/></radialGradient>
      <radialGradient id="${prefix}-red"    cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#FECACA"/><stop offset="100%" stop-color="#DC2626"/></radialGradient>
      <radialGradient id="${prefix}-soft"   cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#C7D2FE"/><stop offset="100%" stop-color="#4F46E5"/></radialGradient>
      <radialGradient id="${prefix}-pink"   cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#FBCFE8"/><stop offset="100%" stop-color="#DB2777"/></radialGradient>
      <radialGradient id="${prefix}-gold"   cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#FDE68A"/><stop offset="100%" stop-color="#D97706"/></radialGradient>

      <radialGradient id="${prefix}-gw-purple"><stop offset="0%" stop-color="#A855F7" stop-opacity=".95"/><stop offset="55%" stop-color="#A855F7" stop-opacity=".35"/><stop offset="100%" stop-color="#A855F7" stop-opacity="0"/></radialGradient>
      <radialGradient id="${prefix}-gw-indigo"><stop offset="0%" stop-color="#3B82F6" stop-opacity=".95"/><stop offset="55%" stop-color="#3B82F6" stop-opacity=".35"/><stop offset="100%" stop-color="#3B82F6" stop-opacity="0"/></radialGradient>
      <radialGradient id="${prefix}-gw-cyan">  <stop offset="0%" stop-color="#38BDF8" stop-opacity=".95"/><stop offset="55%" stop-color="#38BDF8" stop-opacity=".35"/><stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/></radialGradient>
      <radialGradient id="${prefix}-gw-green"> <stop offset="0%" stop-color="#22C55E" stop-opacity=".92"/><stop offset="55%" stop-color="#22C55E" stop-opacity=".35"/><stop offset="100%" stop-color="#22C55E" stop-opacity="0"/></radialGradient>
      <radialGradient id="${prefix}-gw-yellow"><stop offset="0%" stop-color="#FFBA1F" stop-opacity="1"/><stop offset="55%" stop-color="#FFBA1F" stop-opacity=".42"/><stop offset="100%" stop-color="#FFBA1F" stop-opacity="0"/></radialGradient>
      <radialGradient id="${prefix}-gw-orange"><stop offset="0%" stop-color="#F97316" stop-opacity=".95"/><stop offset="55%" stop-color="#F97316" stop-opacity=".35"/><stop offset="100%" stop-color="#F97316" stop-opacity="0"/></radialGradient>
      <radialGradient id="${prefix}-gw-red">   <stop offset="0%" stop-color="#EF4444" stop-opacity=".95"/><stop offset="55%" stop-color="#EF4444" stop-opacity=".35"/><stop offset="100%" stop-color="#EF4444" stop-opacity="0"/></radialGradient>
      <radialGradient id="${prefix}-gw-soft">  <stop offset="0%" stop-color="#818CF8" stop-opacity=".90"/><stop offset="55%" stop-color="#818CF8" stop-opacity=".30"/><stop offset="100%" stop-color="#818CF8" stop-opacity="0"/></radialGradient>
      <radialGradient id="${prefix}-gw-pink">  <stop offset="0%" stop-color="#F472B6" stop-opacity=".92"/><stop offset="55%" stop-color="#F472B6" stop-opacity=".32"/><stop offset="100%" stop-color="#F472B6" stop-opacity="0"/></radialGradient>
      <radialGradient id="${prefix}-gw-gold">  <stop offset="0%" stop-color="#FBBF24" stop-opacity=".95"/><stop offset="55%" stop-color="#F59E0B" stop-opacity=".35"/><stop offset="100%" stop-color="#F59E0B" stop-opacity="0"/></radialGradient>
    </defs>`;
  }

  function makeNode(prefix, attrPrefix, key, defKey, val, x, y, r, style, extraRing, activeKey, pulseDelay, hlSet) {
    const isAct = activeKey === key;
    const isHl = hlSet && hlSet.has(key);
    const dimmed = hlSet && hlSet.size > 0 && !isHl && !isAct;
    const isColored = style !== 'dark';
    const fill = isColored ? `url(#${prefix}-${style})` : '#1E1F25';
    const strokeCol = (isAct || isHl) ? '#FFBA1F' : (isColored ? 'rgba(255,255,255,.72)' : 'rgba(180,192,220,.42)');
    const fontSize = r >= 22 ? 18.5 : (r >= 16 ? 13.5 : 11.5);
    const delayStyle = pulseDelay ? `style="animation-delay:-${pulseDelay}s"` : '';
    let s = `<g class="m-pt ${isAct ? 'active' : ''} ${isHl ? 'is-hl' : ''} ${dimmed ? 'is-dim' : ''}" data-${attrPrefix}pt="${key}" data-${attrPrefix}def="${defKey}" data-val="${val}" transform="translate(${x},${y})">`;
    if (isColored || isHl) {
      const gwStyle = isColored ? style : 'gold';
      s += `<circle class="neon-halo" ${delayStyle} r="${r + (isHl ? 24 : 18)}" fill="url(#${prefix}-gw-${gwStyle})" pointer-events="none"/>`;
      s += `<circle class="neon-ring" ${delayStyle} r="${r + (isHl ? 9 : 6)}" fill="none" stroke="${isHl ? 'rgba(255,186,31,.85)' : 'rgba(255,255,255,.35)'}" stroke-width="${isHl ? 2 : 1.2}" pointer-events="none"/>`;
    }
    if (extraRing) {
      s += `<circle r="${r + 11}" fill="none" stroke="rgba(148,163,205,.32)" stroke-width="1.2" pointer-events="none"/>`;
      s += `<circle r="${r + 18}" fill="none" stroke="rgba(148,163,205,.16)" stroke-width="1" pointer-events="none"/>`;
    }
    if (isAct) {
      s += `<circle class="active-ring" r="${r + 8}" fill="none" stroke="#FFBA1F" stroke-width="2.8" stroke-dasharray="5 3"/>`;
    }
    s += `<circle class="m-pt-bg" r="${r}" fill="${fill}" stroke="${strokeCol}" stroke-width="${isAct ? 2.8 : (isHl ? 2.2 : 1.4)}"/>`;
    s += `<text y="1" text-anchor="middle" dominant-baseline="central" fill="${style === 'yellow' || style === 'gold' ? '#1A1612' : '#FFFFFF'}" font-size="${fontSize}" font-weight="800">${val}</text>`;
    s += `</g>`;
    return s;
  }

  function renderPersonalSVG(M, inner, dest, age, activeKey, opts) {
    const o = opts || {};
    const prefix = o.prefix || 'gp';
    const attrPrefix = o.attrPrefix || '';
    const compact = !!o.compact;
    const hlSet = o.highlightKeys && o.highlightKeys.length ? new Set(o.highlightKeys) : null;

    // Если полная матрица - сверху две точки по вертикали: ПЛАНЕТАРНОЕ (y=58) над ДУХОВНЫМ (y=138), центр матрицы (300, 485)
    const cx = 300, cy = compact ? 300 : 485, R = compact ? 200 : 206;
    const dR = R * Math.SQRT1_2;
    const lerp = (x1, y1, x2, y2, t) => [+(x1 + (x2 - x1) * t).toFixed(1), +(y1 + (y2 - y1) * t).toFixed(1)];

    const pA = [cx - R, cy], pB = [cx, cy - R], pC = [cx + R, cy], pD = [cx, cy + R];
    const pF = [cx - dR, cy - dR], pG = [cx + dR, cy - dR], pY = [cx + dR, cy + dR], pK = [cx - dR, cy + dR];
    const pA2 = lerp(pA[0], pA[1], cx, cy, 0.27), pA1 = lerp(pA[0], pA[1], cx, cy, 0.48), pA3 = lerp(pA[0], pA[1], cx, cy, 0.72);
    const pB2 = lerp(pB[0], pB[1], cx, cy, 0.27), pB1 = lerp(pB[0], pB[1], cx, cy, 0.48), pB3 = lerp(pB[0], pB[1], cx, cy, 0.72);
    const pC2 = lerp(pC[0], pC[1], cx, cy, 0.27), pC1 = lerp(pC[0], pC[1], cx, cy, 0.48);
    const pD2 = lerp(pD[0], pD[1], cx, cy, 0.27), pD1 = lerp(pD[0], pD[1], cx, cy, 0.48);
    const pE  = [cx, cy], pE1 = [cx + 46, cy], pE2 = [cx + 76, cy];
    const pX  = lerp(pD1[0], pD1[1], pC1[0], pC1[1], 0.50);
    const pX1 = lerp(pD1[0], pD1[1], pC1[0], pC1[1], 0.22);
    const pX2 = lerp(pD1[0], pD1[1], pC1[0], pC1[1], 0.78);

    const pFs2 = lerp(pF[0], pF[1], cx, cy, 0.25), pFs1 = lerp(pF[0], pF[1], cx, cy, 0.43);
    const pGs2 = lerp(pG[0], pG[1], cx, cy, 0.25), pGs1 = lerp(pG[0], pG[1], cx, cy, 0.43);
    const pYs2 = lerp(pY[0], pY[1], cx, cy, 0.25), pYs1 = lerp(pY[0], pY[1], cx, cy, 0.43);
    const pKs2 = lerp(pK[0], pK[1], cx, cy, 0.25), pKs1 = lerp(pK[0], pK[1], cx, cy, 0.43);

    const nd = (k, dk, v, x, y, r, st, er, pd) => makeNode(prefix, attrPrefix, k, dk, v, x, y, r, st, er, activeKey, pd, hlSet);

    const viewH = compact ? 590 : 756;

    let topBlock = '';
    if (!compact) {
      const pPlan   = [300, 56];
      const pSpirit = [300, 144];
      const pPersM  = [76, 224];
      const pPersJ  = [148, 222];
      const pPersH  = [76, 286];
      const pSocZ   = [524, 224];
      const pSocN   = [452, 222];
      const pSocT   = [524, 286];
      const pLineZH = [86, 682];
      const pLineM  = [514, 682];

      topBlock = `
        <text x="572" y="30" text-anchor="end" fill="#E5E0DA" font-size="16" font-weight="700">Возраст: ${age}</text>
        <!-- Линия от Планетарного к Духовному и к Матрице -->
        <line x1="300" y1="80" x2="300" y2="279" stroke="rgba(255,186,31,.40)" stroke-width="1.6"/>
        <path d="M 76 224 A 228 186 0 0 1 524 224" fill="none" stroke="rgba(148,163,205,.20)" stroke-width="1.3"/>
        <text x="300" y="18" text-anchor="middle" fill="#FFBA1F" font-size="11" font-weight="800" letter-spacing="1.2">ПЛАНЕТАРНОЕ</text>
        <text x="342" y="148" text-anchor="start" fill="rgba(219,211,202,.65)" font-size="10.5" font-weight="700" letter-spacing="1">ДУХОВНОЕ</text>
        <text x="76" y="176" text-anchor="middle" fill="rgba(219,211,202,.60)" font-size="11" font-weight="700" letter-spacing="1">ЛИЧНОЕ</text>
        <text x="524" y="176" text-anchor="middle" fill="rgba(219,211,202,.60)" font-size="11" font-weight="700" letter-spacing="1">СОЦИАЛЬНОЕ</text>

        <line x1="${pK[0]}" y1="${pK[1]}" x2="${pLineZH[0]}" y2="${pLineZH[1]}" stroke="rgba(180,192,220,.24)" stroke-width="1.2"/>
        <line x1="${pY[0]}" y1="${pY[1]}" x2="${pLineM[0]}" y2="${pLineM[1]}" stroke="rgba(180,192,220,.24)" stroke-width="1.2"/>
        <text x="126" y="687" fill="rgba(219,211,202,.65)" font-size="14" font-weight="800">Ж</text>
        <text x="466" y="687" fill="rgba(219,211,202,.65)" font-size="14" font-weight="800">М</text>

        ${nd('dest_planetary', 'dest_planetary', dest.planetary.planet, pPlan[0],   pPlan[1],   22, 'gold', true, 0.2)}
        ${nd('dest_spiritual', 'dest_spiritual', dest.spiritual.s,      pSpirit[0], pSpirit[1], 22, 'soft', true, 0.8)}
        ${nd('dest_personal',  'dest_personal',  dest.personal.m,       pPersM[0],  pPersM[1],  22, 'dark', true, 0)}
        ${nd('dest_pers_j',    'dest_sub',       dest.personal.j,       pPersJ[0],  pPersJ[1],  16, 'dark', false, 0)}
        ${nd('dest_pers_h',    'dest_sub',       dest.personal.h,       pPersH[0],  pPersH[1],  16, 'dark', false, 0)}
        ${nd('dest_social',    'dest_social',    dest.social.z,         pSocZ[0],   pSocZ[1],   22, 'dark', true, 0)}
        ${nd('dest_soc_n',     'dest_sub',       dest.social.n,         pSocN[0],   pSocN[1],   16, 'dark', false, 0)}
        ${nd('dest_soc_t',     'dest_sub',       dest.social.t,         pSocT[0],   pSocT[1],   16, 'dark', false, 0)}
        ${nd('line_zh',        'dest_sub',       dest.social.t,         pLineZH[0], pLineZH[1], 19, 'dark', true, 0)}
        ${nd('line_m',         'dest_sub',       dest.social.n,         pLineM[0],  pLineM[1],  19, 'dark', true, 0)}
      `;
    }

    return `
<svg viewBox="0 0 600 ${viewH}" class="matrix-svg ${compact ? 'mini-svg' : ''}" role="img" aria-label="Интерактивная матрица судьбы">
  ${svgDefs(prefix)}
  ${topBlock}

  <!-- Сакральный силуэт на фоне -->
  ${compact ? '' : `
  <g stroke="rgba(165,180,220,.14)" fill="none" stroke-width="1.1" pointer-events="none">
    <ellipse cx="300" cy="356" rx="28" ry="36"/>
    <path d="M 278 388 Q 252 406 212 422 L 122 458 M 322 388 Q 348 406 388 422 L 478 458"/>
    <path d="M 244 418 Q 256 484 264 554 L 254 720 M 356 418 Q 344 484 336 554 L 346 720"/>
    <path d="M 264 554 Q 300 570 336 554"/>
    <path d="M 282 564 L 278 720 M 318 564 L 322 720"/>
    <circle cx="300" cy="485" r="144" stroke-dasharray="2 6" opacity=".45"/>
  </g>`}

  <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="rgba(148,175,230,.38)" stroke-width="2.2"/>
  <circle cx="${cx}" cy="${cy}" r="${R + 12}" fill="none" stroke="rgba(148,175,230,.12)" stroke-width="1"/>

  <polygon points="${pA[0]},${pA[1]} ${pB[0]},${pB[1]} ${pC[0]},${pC[1]} ${pD[0]},${pD[1]}" fill="none" stroke="rgba(180,192,220,.30)" stroke-width="1.4"/>
  <polygon points="${pF[0]},${pF[1]} ${pG[0]},${pG[1]} ${pY[0]},${pY[1]} ${pK[0]},${pK[1]}" fill="none" stroke="rgba(180,192,220,.26)" stroke-width="1.4"/>
  <line x1="${pA[0]}" y1="${pA[1]}" x2="${pC[0]}" y2="${pC[1]}" stroke="rgba(180,192,220,.28)" stroke-width="1.2"/>
  <line x1="${pB[0]}" y1="${pB[1]}" x2="${pD[0]}" y2="${pD[1]}" stroke="rgba(180,192,220,.28)" stroke-width="1.2"/>
  <line x1="${pF[0]}" y1="${pF[1]}" x2="${pY[0]}" y2="${pY[1]}" stroke="rgba(180,192,220,.22)" stroke-width="1.1"/>
  <line x1="${pG[0]}" y1="${pG[1]}" x2="${pK[0]}" y2="${pK[1]}" stroke="rgba(180,192,220,.22)" stroke-width="1.1"/>

  <line x1="${pD1[0]}" y1="${pD1[1]}" x2="${pC1[0]}" y2="${pC1[1]}" stroke="rgba(165,180,252,.55)" stroke-width="1.8" stroke-dasharray="4 3"/>
  <text x="${pX2[0] + 34}" y="${pX2[1] + 24}" fill="#93C5FD" font-size="17" font-weight="800" pointer-events="none">$</text>
  <text x="${pX1[0] + 26}" y="${pX1[1] + 26}" fill="#A5B4FC" font-size="17" font-weight="800" pointer-events="none">♡</text>

  ${compact ? '' : `
  <text x="${pA[0] - 32}" y="${pA[1] + 4}" text-anchor="end" fill="rgba(219,211,202,.45)" font-size="11">0 лет</text>
  <text x="${pF[0] - 26}" y="${pF[1] - 22}" text-anchor="end" fill="rgba(219,211,202,.45)" font-size="11">10</text>
  <text x="${pB[0] + 28}" y="${pB[1] - 18}" fill="rgba(219,211,202,.45)" font-size="11">20 лет</text>
  <text x="${pG[0] + 26}" y="${pG[1] - 22}" fill="rgba(219,211,202,.45)" font-size="11">30</text>
  <text x="${pC[0] + 32}" y="${pC[1] + 4}" fill="rgba(219,211,202,.45)" font-size="11">40 лет</text>
  <text x="${pY[0] + 28}" y="${pY[1] + 28}" fill="rgba(219,211,202,.45)" font-size="11">50</text>
  <text x="${pD[0]}" y="${pD[1] + 42}" text-anchor="middle" fill="rgba(219,211,202,.45)" font-size="11">60 лет</text>
  <text x="${pK[0] - 28}" y="${pK[1] + 28}" text-anchor="end" fill="rgba(219,211,202,.45)" font-size="11">70</text>
  `}

  ${nd('f',   'f',   M.f, pF[0], pF[1], 21, 'dark', false, 0)}
  ${nd('g',   'g',   M.g, pG[0], pG[1], 21, 'dark', false, 0)}
  ${nd('y',   'y',   M.y, pY[0], pY[1], 21, 'dark', false, 0)}
  ${nd('k',   'k',   M.k, pK[0], pK[1], 21, 'dark', false, 0)}
  ${nd('fs2', 'kin', inner.kinChains.f.s2, pFs2[0], pFs2[1], 13, 'dark', false, 0)}
  ${nd('fs1', 'kin', inner.kinChains.f.s1, pFs1[0], pFs1[1], 12, 'dark', false, 0)}
  ${nd('gs2', 'kin', inner.kinChains.g.s2, pGs2[0], pGs2[1], 13, 'dark', false, 0)}
  ${nd('gs1', 'kin', inner.kinChains.g.s1, pGs1[0], pGs1[1], 12, 'dark', false, 0)}
  ${nd('ys2', 'kin', inner.kinChains.y.s2, pYs2[0], pYs2[1], 13, 'dark', false, 0)}
  ${nd('ys1', 'kin', inner.kinChains.y.s1, pYs1[0], pYs1[1], 12, 'dark', false, 0)}
  ${nd('ks2', 'kin', inner.kinChains.k.s2, pKs2[0], pKs2[1], 13, 'dark', false, 0)}
  ${nd('ks1', 'kin', inner.kinChains.k.s1, pKs1[0], pKs1[1], 12, 'dark', false, 0)}

  ${nd('a2', 'a2', inner.a2, pA2[0], pA2[1], 16, 'indigo', false, 0.3)}
  ${nd('a1', 'a1', inner.a1, pA1[0], pA1[1], 14, 'cyan',   false, 0.6)}
  ${nd('a3', 'a3', inner.a3, pA3[0], pA3[1], 14, 'green',  false, 0.9)}

  ${nd('b2', 'b2', inner.b2, pB2[0], pB2[1], 16, 'indigo', false, 0.5)}
  ${nd('b1', 'b1', inner.b1, pB1[0], pB1[1], 14, 'cyan',   false, 0.8)}
  ${nd('b3', 'b3', inner.b3, pB3[0], pB3[1], 14, 'green',  false, 1.1)}

  ${nd('c2', 'c2', inner.c2, pC2[0], pC2[1], 16, 'soft',   false, 1.3)}
  ${nd('c1', 'c1', inner.c1, pC1[0], pC1[1], 15, 'orange', false, 1.5)}

  ${nd('d2', 'd2', inner.d2, pD2[0], pD2[1], 16, 'soft',   false, 1.7)}
  ${nd('d1', 'd1', inner.d1, pD1[0], pD1[1], 15, 'orange', false, 1.9)}

  ${nd('e1', 'e1', inner.e1, pE1[0], pE1[1], 12, 'dark', false, 0)}
  ${nd('e2', 'e2', inner.e2, pE2[0], pE2[1], 12, 'dark', false, 0)}

  ${nd('x1', 'x1', inner.x1, pX1[0], pX1[1], 14, 'soft', false, 1.2)}
  ${nd('x',  'x',  inner.x,  pX[0],  pX[1],  15, 'soft', false, 1.6)}
  ${nd('x2', 'x2', inner.x2, pX2[0], pX2[1], 14, 'soft', false, 2.0)}

  ${nd('a', 'a', M.a, pA[0], pA[1], 24, 'purple', false, 0.1)}
  ${nd('b', 'b', M.b, pB[0], pB[1], 24, 'purple', false, 0.7)}
  ${nd('c', 'c', M.c, pC[0], pC[1], 24, 'red',    false, 1.4)}
  ${nd('d', 'd', M.d, pD[0], pD[1], 24, 'red',    false, 2.1)}
  ${nd('e', 'e', M.e, pE[0], pE[1], 24, 'yellow', false, 0.4)}
</svg>`;
  }

  function renderCompatSVG(C, activeKey, opts) {
    const o = opts || {};
    const prefix = o.prefix || 'gc';
    const attrPrefix = o.attrPrefix || 'c';
    const hlSet = o.highlightKeys && o.highlightKeys.length ? new Set(o.highlightKeys) : null;
    const cx = 300, cy = 435, R = 195;
    const dR = R * Math.SQRT1_2;
    const lerp = (x1, y1, x2, y2, t) => [+(x1 + (x2 - x1) * t).toFixed(1), +(y1 + (y2 - y1) * t).toFixed(1)];
    const P = C.points, Pr = C.pairs, Ds = C.destinies;

    const pA = [cx - R, cy], pB = [cx, cy - R], pC = [cx + R, cy], pD = [cx, cy + R];
    const pF = [cx - dR, cy - dR], pG = [cx + dR, cy - dR], pY = [cx + dR, cy + dR], pK = [cx - dR, cy + dR];
    const pE = [cx, cy];

    const pO  = lerp(pA[0], pA[1], cx, cy, 0.27), pI  = lerp(pA[0], pA[1], cx, cy, 0.50), pA3 = lerp(pA[0], pA[1], cx, cy, 0.74);
    const pN  = lerp(pB[0], pB[1], cx, cy, 0.27), pL  = lerp(pB[0], pB[1], cx, cy, 0.50), pB3 = lerp(pB[0], pB[1], cx, cy, 0.74);
    const pMk = lerp(pC[0], pC[1], cx, cy, 0.27), pV  = lerp(pC[0], pC[1], cx, cy, 0.50);
    const pJ  = lerp(pD[0], pD[1], cx, cy, 0.27), pH  = lerp(pD[0], pD[1], cx, cy, 0.50);
    const pX  = lerp(pH[0], pH[1], pV[0], pV[1], 0.50);
    const pT  = lerp(pH[0], pH[1], pV[0], pV[1], 0.22);
    const pZ  = lerp(pH[0], pH[1], pV[0], pV[1], 0.78);

    const nd = (k, dk, v, x, y, r, st, er, pd) => makeNode(prefix, attrPrefix, k, dk, v, x, y, r, st, er, activeKey, pd, hlSet);

    return `
<svg viewBox="0 0 600 670" class="matrix-svg" role="img" aria-label="Матрица совместимости">
  ${svgDefs(prefix)}

  <!-- Планетарное + Гармония + Отношения + Слияние сверху -->
  <line x1="300" y1="74" x2="300" y2="240" stroke="rgba(255,186,31,.42)" stroke-width="1.6"/>
  <path d="M 96 176 A 208 135 0 0 1 504 176" fill="none" stroke="rgba(244,114,182,.26)" stroke-width="1.3"/>
  <text x="300" y="18" text-anchor="middle" fill="#FFBA1F" font-size="11" font-weight="800" letter-spacing="1.2">ПЛАНЕТАРНОЕ</text>
  <text x="338" y="136" text-anchor="start" fill="rgba(219,211,202,.65)" font-size="10.5" font-weight="700">ГАРМОНИЯ</text>
  <text x="96" y="136" text-anchor="middle" fill="rgba(219,211,202,.65)" font-size="11" font-weight="700">ОТНОШЕНИЯ</text>
  <text x="504" y="136" text-anchor="middle" fill="rgba(219,211,202,.65)" font-size="11" font-weight="700">СЛИЯНИЕ</text>

  ${nd('c_plan', 'dest', Ds.Planetarnoe, 300, 52,  21, 'gold', true, 0.2)}
  ${nd('c_garm', 'dest', Ds.Garmoniya,   300, 132, 21, 'pink', true, 0.9)}
  ${nd('c_otn',  'dest', Ds.Otnosheniya, 96,  176, 20, 'dark', true, 0)}
  ${nd('c_sliy', 'dest', Ds.Sliyanie,    504, 176, 20, 'dark', true, 0)}

  <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="rgba(244,114,182,.35)" stroke-width="2"/>
  <polygon points="${pA[0]},${pA[1]} ${pB[0]},${pB[1]} ${pC[0]},${pC[1]} ${pD[0]},${pD[1]}" fill="none" stroke="rgba(180,192,220,.30)" stroke-width="1.4"/>
  <polygon points="${pF[0]},${pF[1]} ${pG[0]},${pG[1]} ${pY[0]},${pY[1]} ${pK[0]},${pK[1]}" fill="none" stroke="rgba(180,192,220,.24)" stroke-width="1.4"/>
  <line x1="${pA[0]}" y1="${pA[1]}" x2="${pC[0]}" y2="${pC[1]}" stroke="rgba(180,192,220,.26)" stroke-width="1.2"/>
  <line x1="${pB[0]}" y1="${pB[1]}" x2="${pD[0]}" y2="${pD[1]}" stroke="rgba(180,192,220,.26)" stroke-width="1.2"/>
  <line x1="${pF[0]}" y1="${pF[1]}" x2="${pY[0]}" y2="${pY[1]}" stroke="rgba(180,192,220,.18)" stroke-width="1"/>
  <line x1="${pG[0]}" y1="${pG[1]}" x2="${pK[0]}" y2="${pK[1]}" stroke="rgba(180,192,220,.18)" stroke-width="1"/>

  <line x1="${pH[0]}" y1="${pH[1]}" x2="${pV[0]}" y2="${pV[1]}" stroke="rgba(249,168,212,.55)" stroke-width="1.8" stroke-dasharray="4 3"/>
  <text x="${pZ[0] + 30}" y="${pZ[1] + 22}" fill="#93C5FD" font-size="16" font-weight="800" pointer-events="none">$</text>
  <text x="${pT[0] + 24}" y="${pT[1] + 24}" fill="#F9A8D4" font-size="16" font-weight="800" pointer-events="none">♡</text>

  ${nd('c_F', 'F', P.F, pF[0], pF[1], 20, 'dark', false, 0)}
  ${nd('c_G', 'F', P.G, pG[0], pG[1], 20, 'dark', false, 0)}
  ${nd('c_Y', 'F', P.Y, pY[0], pY[1], 20, 'dark', false, 0)}
  ${nd('c_K', 'F', P.K, pK[0], pK[1], 20, 'dark', false, 0)}

  ${nd('c_O',  'inner', Pr.O,  pO[0],  pO[1],  15, 'indigo', false, 0.4)}
  ${nd('c_I',  'inner', Pr.I,  pI[0],  pI[1],  14, 'cyan',   false, 0.8)}
  ${nd('c_A3', 'inner', Pr.A3, pA3[0], pA3[1], 13, 'green',  false, 1.2)}
  ${nd('c_N',  'inner', Pr.N,  pN[0],  pN[1],  15, 'indigo', false, 0.6)}
  ${nd('c_L',  'inner', Pr.L,  pL[0],  pL[1],  14, 'cyan',   false, 1.0)}
  ${nd('c_B3', 'inner', Pr.B3, pB3[0], pB3[1], 13, 'green',  false, 1.4)}
  ${nd('c_M',  'C',     Pr.M,  pMk[0], pMk[1], 15, 'pink',   false, 1.6)}
  ${nd('c_V',  'V',     Pr.V,  pV[0],  pV[1],  15, 'orange', false, 1.8)}
  ${nd('c_J',  'D',     Pr.J,  pJ[0],  pJ[1],  15, 'pink',   false, 2.0)}
  ${nd('c_H',  'H',     Pr.H,  pH[0],  pH[1],  15, 'orange', false, 2.2)}

  ${nd('c_T', 'T', Pr.T, pT[0], pT[1], 14, 'pink', false, 1.3)}
  ${nd('c_X', 'X', Pr.X, pX[0], pX[1], 15, 'pink', false, 1.7)}
  ${nd('c_Z', 'Z', Pr.Z, pZ[0], pZ[1], 14, 'soft', false, 2.1)}

  ${nd('c_A', 'A', P.A, pA[0], pA[1], 23, 'purple', false, 0.1)}
  ${nd('c_B', 'B', P.B, pB[0], pB[1], 23, 'purple', false, 0.7)}
  ${nd('c_C', 'C', P.C, pC[0], pC[1], 23, 'red',    false, 1.4)}
  ${nd('c_D', 'D', P.D, pD[0], pD[1], 23, 'red',    false, 2.1)}
  ${nd('c_E', 'E', P.E, pE[0], pE[1], 24, 'yellow', false, 0.4)}
</svg>`;
  }

  function chakraIconSVG(id, color) {
    const common = `stroke="${color}" fill="none" stroke-width="1.6" stroke-linejoin="round"`;
    if (id === 'sahasrara') {
      return `<svg viewBox="0 0 60 60" class="ch-ico"><circle cx="30" cy="30" r="11" ${common}/><path d="M30 8 L35 19 L46 14 L41 25 L52 30 L41 35 L46 46 L35 41 L30 52 L25 41 L14 46 L19 35 L8 30 L19 25 L14 14 L25 19 Z" ${common}/></svg>`;
    }
    if (id === 'ajna') {
      return `<svg viewBox="0 0 60 60" class="ch-ico"><path d="M6 30 Q18 16 30 30 Q18 44 6 30 Z M54 30 Q42 16 30 30 Q42 44 54 30 Z" ${common}/><circle cx="30" cy="30" r="12" ${common}/><polygon points="21,25 39,25 30,40" ${common}/></svg>`;
    }
    if (id === 'vishuddha') {
      return `<svg viewBox="0 0 60 60" class="ch-ico"><circle cx="30" cy="30" r="13" ${common}/><polygon points="20,24 40,24 30,41" ${common}/><circle cx="30" cy="31" r="5" ${common}/><circle cx="30" cy="30" r="20" stroke-dasharray="4 3" ${common}/></svg>`;
    }
    if (id === 'anahata') {
      return `<svg viewBox="0 0 60 60" class="ch-ico"><circle cx="30" cy="30" r="18" ${common}/><polygon points="30,15 43,37 17,37" ${common}/><polygon points="30,45 43,23 17,23" ${common}/></svg>`;
    }
    if (id === 'manipura') {
      return `<svg viewBox="0 0 60 60" class="ch-ico"><circle cx="30" cy="30" r="18" ${common}/><polygon points="18,22 42,22 30,44" ${common}/><circle cx="30" cy="30" r="23" stroke-dasharray="3 4" ${common}/></svg>`;
    }
    if (id === 'svadhisthana') {
      return `<svg viewBox="0 0 60 60" class="ch-ico"><circle cx="30" cy="30" r="17" ${common}/><circle cx="30" cy="30" r="10" ${common}/><path d="M21 31 A10 10 0 0 0 39 31 A12 12 0 0 1 21 31 Z" ${common}/></svg>`;
    }
    return `<svg viewBox="0 0 60 60" class="ch-ico"><rect x="15" y="15" width="30" height="30" ${common}/><polygon points="20,22 40,22 30,40" ${common}/><rect x="21" y="21" width="18" height="18" transform="rotate(45 30 30)" opacity=".45" ${common}/></svg>`;
  }

  global.MatrixSVG = {
    PERSONAL_POINT_DEFS,
    getCompatPointDefs,
    renderPersonalSVG,
    renderCompatSVG,
    chakraIconSVG,
  };
})(window);
