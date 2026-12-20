/**
 * Движок раскладов Таро (колода «Магическое таро», 79 карт) + анимационный стол
 * + глубокий синтез в связке Таро + Хорар + Матрица.
 *
 * По умолчанию под каждый вопрос:
 * - 5 основных карт (глубокий расклад, позиции подстраиваются под тему вопроса)
 * - 3 дополнительные уточняющие карты по запросу (без повторов с основными)
 * - Подсветка прямого/перевёрнутого положения и совпадений Старших арканов с Матрицей
 */
(function (global) {
  'use strict';

  let cachedDeck = null;
  let deckLoadingPromise = null;

  async function ensureDeck() {
    if (cachedDeck) return cachedDeck;
    if (!deckLoadingPromise) {
      deckLoadingPromise = fetch('data/tarot_deck.json?v=20261220tarot2')
        .then(r => {
          if (!r.ok) throw new Error('Не удалось загрузить колоду Таро');
          return r.json();
        })
        .then(data => {
          cachedDeck = data;
          return data;
        });
    }
    return deckLoadingPromise;
  }

  function setDeckForTest(deckObj) {
    cachedDeck = deckObj;
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Темы вопросов -> схемы 5 основных + 3 доп. карт и сфера чтения из базы
  const TAROT_THEMES = [
    {
      id: 'love',
      name: 'Отношения, любовь и партнёрство',
      sphere: 'love',
      keywords: ['отношен','любов','муж','жен','партнер','партнёр','мужчин','парень','девушк','брак','свадьб','развод','измен','одинок','встретит','любить','конфликт','ссор','ревн','секс','близост','бывш','чувств'],
      extraDeckTitle: 'Доп. 3 карты · Оптика «Таро Манара» (скрытая психология пары)',
      extraDeckBadge: 'Любовная оптика Манары',
      mainPositions: [
        { n: 1, label: 'Суть связи сейчас', hint: 'Что реально происходит между вами прямо сейчас' },
        { n: 2, label: 'Истинные чувства и мотив', hint: 'Что движет тобой и второй стороной внутри' },
        { n: 3, label: 'Скрытая помеха', hint: 'Что создаёт напряжение, дистанцию или повторение сценария' },
        { n: 4, label: 'Верный шаг (так получится)', hint: 'Как вести себя, чтобы выйти в ясность и тепло' },
        { n: 5, label: 'Вектор отношений', hint: 'Куда развернётся ситуация в ближайшее время' },
      ],
      extraPositions: [
        { n: 6, label: 'Как тебя видит партнёр', hint: 'Скрытое восприятие по методике Манары' },
        { n: 7, label: 'Что не проговорено вслух', hint: 'Неосознанное ожидание или страх в паре' },
        { n: 8, label: 'Ключ к гармонии', hint: 'Через что отношения переходят на новый уровень' },
      ],
    },
    {
      id: 'money',
      name: 'Деньги, доход и финансовый рост',
      sphere: 'money',
      keywords: ['деньг','доход','заработ','финанс','богат','изобил','долг','кредит','ипотек','денег','денеж','зарплат','чек','продаж','клиент','прибыл','трат','копит','миллион','млн','бизнес','масштаб','планк','обнул','затык','потолок'],
      extraDeckTitle: 'Доп. 3 карты · Скрытый рычаг денег и материализация',
      extraDeckBadge: 'Финансовый фокус + практика',
      mainPositions: [
        { n: 1, label: 'Состояние потока сейчас', hint: 'Как прямо сейчас идут деньги и возможности' },
        { n: 2, label: 'Где затык или утечка', hint: 'Что режет доход или запускает откат' },
        { n: 3, label: 'Скрытый ресурс', hint: 'На что можно опереться уже сейчас' },
        { n: 4, label: 'Главное действие (так получится)', hint: 'Какой шаг даст самый быстрый финансовый отклик' },
        { n: 5, label: 'Финансовый итог', hint: 'Куда выведет выбранная стратегия' },
      ],
      extraPositions: [
        { n: 6, label: 'Скрытый фактор рынка / среды', hint: 'Внешнее обстоятельство, которое важно учесть' },
        { n: 7, label: 'Чего точно НЕ делать', hint: 'Тупиковый сценарий, который съест силы и деньги' },
        { n: 8, label: 'Точка материализации', hint: 'Через какое состояние деньги приходят легче всего' },
      ],
    },
    {
      id: 'career',
      name: 'Реализация, карьера, дело и блог',
      sphere: 'career',
      keywords: ['работ','професс','карьер','дело','блог','бренд','призван','талант','реализац','ниша','сфера','найти себя','увол','сменить','начальник','руковод','фриланс','проект','прояв','аудитор','успех','эксперт','обучен','команд','соц','запуск'],
      extraDeckTitle: 'Доп. 3 карты · Прорыв в реализации и стратегия',
      extraDeckBadge: 'Фокус на дело и масштаб',
      mainPositions: [
        { n: 1, label: 'Точка старта в деле', hint: 'Реальная картина в работе и реализации сейчас' },
        { n: 2, label: 'Внутренний мотив', hint: 'Чего ты на самом деле хочешь от этого направления' },
        { n: 3, label: 'Что сдерживает рост', hint: 'Главная помеха, сомнение или лишняя нагрузка' },
        { n: 4, label: 'Верная стратегия', hint: 'Как выстроить дело, чтобы оно дало результат' },
        { n: 5, label: 'Перспектива и итог', hint: 'К какому результату ведёт этот путь' },
      ],
      extraPositions: [
        { n: 6, label: 'Скрытая возможность', hint: 'Неочевидный шанс или союзник рядом' },
        { n: 7, label: 'Ловушка распыления', hint: 'На что не стоит тратить время сейчас' },
        { n: 8, label: 'Ключ к узнаваемости', hint: 'Что усилит тебя в глазах аудитории и клиентов' },
      ],
    },
    {
      id: 'choice',
      name: 'Выбор решения, переезд и перемены',
      sphere: 'general',
      keywords: ['выбор','выбрат','или ','переезд','переехат','решен','риск','стоит ли','менять','покупк','квартир','дом','город','страна','уйти или','остаться'],
      extraDeckTitle: 'Доп. 3 карты · Скрытые последствия выбора',
      extraDeckBadge: 'Оптика выбора',
      mainPositions: [
        { n: 1, label: 'Суть развилки сейчас', hint: 'Почему встал этот выбор и что на кону' },
        { n: 2, label: 'Первый путь / оставить как есть', hint: 'Как пойдёт ситуация по первому варианту' },
        { n: 3, label: 'Второй путь / пойти в перемены', hint: 'Что откроется при выборе перемен' },
        { n: 4, label: 'Главный совет карт', hint: 'На что опереться при принятии решения' },
        { n: 5, label: 'Итог верного выбора', hint: 'Что ты получишь, выбрав в согласии с собой' },
      ],
      extraPositions: [
        { n: 6, label: 'Скрытый фактор', hint: 'То, что ты пока не замечаешь в этой развилке' },
        { n: 7, label: 'Чего опасаться', hint: 'Где можно поспешить или ошибиться' },
        { n: 8, label: 'Знак подтверждения', hint: 'По чему поймёшь, что решение верное' },
      ],
    },
    {
      id: 'diagnostics',
      name: 'Энергетическая диагностика, защита и обнуления',
      sphere: 'general',
      keywords: ['сглаз','порч','негатив','магическ','диагностик','чистк','защит','утечк','пробой','вампир','завист','враг','колдов'],
      extraDeckTitle: 'Доп. 3 карты · Глубинная проверка и восстановление',
      extraDeckBadge: 'Фокус диагностики',
      mainPositions: [
        { n: 1, label: 'Общий фон энергии сейчас', hint: 'В каком состоянии твоё поле и ресурс' },
        { n: 2, label: 'Где потеря сил', hint: 'В какой сфере происходит отток или сбой' },
        { n: 3, label: 'Источник напряжения', hint: 'Внутреннее выгорание или внешнее влияние' },
        { n: 4, label: 'Что защитит и выровняет', hint: 'Главный способ вернуть целостность' },
        { n: 5, label: 'Состояние после выравнивания', hint: 'Как восстановится поток' },
      ],
      extraPositions: [
        { n: 6, label: 'Есть ли внешнее влияние', hint: 'Сигнал о чужом вмешательстве или его отсутствии' },
        { n: 7, label: 'Твоя природная опора', hint: 'Что держит тебя в плюсе лучше всего' },
        { n: 8, label: 'Шаг на ближайшее время', hint: 'Как беречь ресурс в ближайшие недели' },
      ],
    },
    {
      id: 'health',
      name: 'Здоровье, тело, ресурс и восстановление',
      sphere: 'health',
      keywords: ['здоров','болезн','устал','выгоран','сил','энерги','тело','спорт','вес','похуд','сон','тревог','стресс','депресс','апати','психосомат','восстанов'],
      extraDeckTitle: 'Доп. 3 карты · Восстановление ресурса и опора',
      extraDeckBadge: 'Фокус на ресурс',
      mainPositions: [
        { n: 1, label: 'Состояние ресурса сейчас', hint: 'Как тело и психика чувствуют себя в моменте' },
        { n: 2, label: 'Что забирает силы', hint: 'Скрытая причина усталости или напряжения' },
        { n: 3, label: 'Сигнал тела', hint: 'На что важно обратить внимание прямо сейчас' },
        { n: 4, label: 'Что быстро наполнит', hint: 'Главный способ вернуть бодрость и ясность' },
        { n: 5, label: 'Динамика восстановления', hint: 'Как будет меняться состояние' },
      ],
      extraPositions: [
        { n: 6, label: 'Эмоциональный корень', hint: 'Какая эмоция требует выхода' },
        { n: 7, label: 'От чего отказаться', hint: 'Что сейчас перегружает больше всего' },
        { n: 8, label: 'Точка баланса', hint: 'Ритм, в котором силы вернутся быстрее' },
      ],
    },
    {
      id: 'general',
      name: 'Глубокий разбор ситуации и плана действий',
      sphere: 'general',
      keywords: [],
      extraDeckTitle: 'Доп. 3 карты · Скрытый фактор и материализация',
      extraDeckBadge: 'Уточнение под запрос',
      mainPositions: [
        { n: 1, label: 'Суть ситуации сейчас', hint: 'Опорная точка - что происходит на самом деле' },
        { n: 2, label: 'Скрытый мотив / причина', hint: 'Что незаметно управляет развитием событий' },
        { n: 3, label: 'Помеха или проверка', hint: 'Что тормозит и требует твоего внимания' },
        { n: 4, label: 'Верный шаг (так получится)', hint: 'Как действовать, чтобы ситуация развернулась в плюс' },
        { n: 5, label: 'Вектор и итог', hint: 'К чему приведёт ситуация в ближайшее время' },
      ],
      extraPositions: [
        { n: 6, label: 'Скрытый фактор', hint: 'Важная деталь, которая пока остаётся за кадром' },
        { n: 7, label: 'Так не сработает', hint: 'Подход, который лучше не использовать' },
        { n: 8, label: 'Опора и материализация', hint: 'Через что быстрее всего придёт желаемый результат' },
      ],
    },
  ];

  function detectTarotTheme(question) {
    const low = String(question || '').toLowerCase();
    let best = TAROT_THEMES[TAROT_THEMES.length - 1];
    let bestScore = 0;
    for (const th of TAROT_THEMES) {
      if (!th.keywords.length) continue;
      let sc = 0;
      for (const kw of th.keywords) {
        if (low.includes(kw)) sc += 1;
      }
      if (sc > bestScore) {
        bestScore = sc;
        best = th;
      }
    }
    return best;
  }

  // Детерминированный PRNG (Mulberry32) — можно передать seed для тестов или свежий случайный seed для пользователя
  function makeRng(seed) {
    let a = (seed >>> 0) || (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hashString(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  // Находим совпадения Старшего аркана с точками матрицы пользователя
  function findMatrixResonance(matrixArc, M, inner, dest) {
    if (!matrixArc || !M) return [];
    const hits = [];
    const checks = [
      [M.a, 'Точка ресурса и личности (A)'],
      [M.b, 'Главный талант (B)'],
      [M.c, 'Камень финансов и задача души (C)'],
      [M.d, 'Главная проработка (D)'],
      [M.e, 'Зона комфорта и центр (E)'],
      [inner && inner.c1, 'Вход в денежный канал (C1)'],
      [inner && inner.x2, 'Центр денежного канала (X2 $)'],
      [inner && inner.c2, 'Материальная карма (C2)'],
      [inner && inner.d1, 'Вход в канал отношений (D1)'],
      [inner && inner.x1, 'Точка партнёра (X1 ♡)'],
      [inner && inner.d2, 'Роковая ошибка (D2)'],
      [inner && inner.x,  'Точка баланса (X)'],
      [dest && dest.personal && dest.personal.m, 'Личное предназначение'],
      [dest && dest.social && dest.social.z, 'Социальное предназначение'],
      [dest && dest.spiritual && dest.spiritual.s, 'Духовное предназначение'],
      [dest && dest.planetary && dest.planetary.planet, 'Планетарное предназначение'],
    ];
    for (const [val, label] of checks) {
      if (Number(val) === Number(matrixArc)) hits.push(label);
    }
    return hits;
  }

  // Убирает из сырых текстов методички учебные фразы вроде «выложите ещё одну карту», «докладываем карту», «смотрим по доп. карте»
  // (в нашей платформе уже сразу разложено 5+3 карты, поэтому ответ даётся сразу из расклада).
  function stripMetaInstructions(text, sphere) {
    if (!text) return '';
    let s = String(text).replace(/\s+/g, ' ').trim();
    const metaPatterns = [
      /Будет правильным выложить ещ[её] одну карту[^.!?]*[.!?]?/gi,
      /В основном,?\s*смысловую нагрузку будет нести дополнительная карта[^.!?]*[.!?]?/gi,
      /Здоровье,?\s*отношения и финансы смотрим по дополнительной карте\.?/gi,
      /Чтобы понять,?\s*какую смысловую нагрузку она нес[её]т в данном раскладе,?\s*нужно сверху доложить ещ[её] одну карту\.?/gi,
      /Здесь лучше доложить ещ[её] одну карту[^.!?]*[.!?]?/gi,
      /\(\s*докладываем[^)]*\)/gi,
      /докладываем\s+(ещ[её]\s+одну\s+)?карту\.?/gi,
    ];
    for (const re of metaPatterns) {
      s = s.replace(re, ' ');
    }
    // Если вопрос не про отношения, убираем из общего описания Влюблённых фразу про кармический брак
    if (sphere && sphere !== 'love') {
      s = s.replace(/В отношениях это люди платоновские половинки[^.!?]*[.!?]?/gi, ' ');
    }
    // Если вопрос не про здоровье, убираем медицинские пугалки, случайно попавшие в общее поле
    if (sphere && sphere !== 'health') {
      s = s.replace(/Разрушение здоровья,?\s*часто инсульт\.?/gi, ' ');
    }
    s = s.replace(/Тяжелая карта в обоих положениях,\s*/i, 'Серьёзная и требовательная карта в обоих положениях: ');
    s = s.replace(/\s+/g, ' ').replace(/\s+([,.;:!?])/g, '$1').trim();
    return s;
  }

  function pickCardReading(card, reversed, sphere) {
    const side = reversed ? card.reversed : card.upright;
    const up = card.upright || {};
    const expandCrossRef = (txt, fallbackUp) => {
      if (!txt) return '';
      if (reversed && /^см\.\s*/i.test(txt.trim()) && fallbackUp && fallbackUp !== txt) {
        const note = txt.trim().replace(/^см\.\s*[^.,;]+[,.;:\s-]*/i, '').trim();
        const cleanUp = stripMetaInstructions(fallbackUp, sphere);
        return `${fullCleanText(cleanUp)}${note ? ` В перевёрнутом положении: ${note}` : ''}`;
      }
      return stripMetaInstructions(txt, sphere);
    };

    const general = expandCrossRef((side && side.general) || '', up.general || '');
    let sphereText = '';
    let sphereLabel = '';
    if (sphere === 'money') {
      const rawSp = (side && (side.money || side.career)) || '';
      const upSp = up.money || up.career || up.general || '';
      sphereText = expandCrossRef(rawSp, upSp) || (reversed && /^см\./i.test((side && side.general) || '') && upSp ? `${fullCleanText(stripMetaInstructions(upSp, sphere))} В перевёрнутом положении: ${(side.general || '').trim().replace(/^см\.\s*[^.,;]+[,.;:\s-]*/i, '')}` : '');
      sphereLabel = 'Деньги и финансы';
    } else if (sphere === 'career') {
      const rawSp = (side && (side.career || side.money)) || '';
      const upSp = up.career || up.money || up.general || '';
      sphereText = expandCrossRef(rawSp, upSp);
      sphereLabel = 'Карьера и дело';
    } else if (sphere === 'love') {
      const rawSp = (side && side.love) || '';
      const upSp = up.love || up.general || '';
      sphereText = expandCrossRef(rawSp, upSp);
      sphereLabel = 'Отношения';
    } else if (sphere === 'health') {
      const rawSp = (side && side.health) || '';
      const upSp = up.health || up.general || '';
      sphereText = expandCrossRef(rawSp, upSp);
      if (!sphereText && card.id === 'cups-10') {
        sphereText = 'Сильный эмоциональный всплеск отражается на теле - береги нервную систему и не принимай резких решений на эмоциях.';
      }
      sphereLabel = 'Здоровье и ресурс';
    }
    return {
      general,
      sphereText,
      sphereLabel,
      allSpheres: {
        money: expandCrossRef((side && side.money) || '', up.money || ''),
        career: (side && side.career && side.career !== side.money) ? expandCrossRef(side.career, up.career || '') : '',
        love: expandCrossRef((side && side.love) || '', up.love || ''),
        health: expandCrossRef((side && side.health) || '', up.health || ''),
      }
    };
  }

  function fullCleanText(text) {
    if (!text) return '';
    let s = String(text).replace(/\s+/g, ' ').trim();
    if (!s) return '';
    s = s.charAt(0).toUpperCase() + s.slice(1);
    if (!/[.!?…]$/.test(s)) s += '.';
    return s;
  }

  // Практический совет «как выйти / что делать» для каждого из 23 Старших арканов (прям. и перев.)
  const MAJOR_ADVICE = {
    'maj-01': {
      up: 'Бери инициативу в свои руки и сразу переводи пришедшую идею в первый конкретный шаг - сейчас у тебя достаточно сил и ресурсов для запуска.',
      rev: 'Перестань откладывать идею из страха ошибиться: проверь, где ты не доверяешь себе, упрости первый шаг и начни с малого рабочего теста.',
    },
    'maj-02': {
      up: 'Не торопись с резкими движениями - прислушайся к интуиции, собери скрытые факты и дождись полной ясности, нужная информация уже идёт к тебе.',
      rev: 'Перестань отворачиваться от очевидных фактов и внутренних сигналов: честно посмотри на то, что не хочется признавать, и это сразу снимет напряжение.',
    },
    'maj-03': {
      up: 'Выходи из режима жёсткого контроля в состояние заботы о себе, красоты и созидания - через мягкость и удовольствие результат придёт быстрее.',
      rev: 'Верни внимание себе и своему ресурсу: перестань отдавать всё другим в ущерб себе и восстанови телесный и эмоциональный комфорт.',
    },
    'maj-04': {
      up: 'Наведи чёткий порядок, выстрой структуру, расписание и понятные правила - системность и твёрдые границы дадут тебе опору и рост.',
      rev: 'Проверь, где ты свернула со своей стратегии или ушла в жёсткий переконтроль: верни дисциплину без давления и пересмотри опору.',
    },
    'maj-05': {
      up: 'Опрись на проверенную систему, наставника или свой накопленный опыт - не изобретай велосипед, действуй по ясному стандарту и передавай знания.',
      rev: 'Останови повторяющийся сценарий: заметь, какой урок ситуация возвращает снова и снова, и реши его по-новому без споров и борьбы.',
    },
    'maj-06': {
      up: 'Сделай честный выбор сердцем, а не ради чужого одобрения «как правильно» - перестань распыляться между двумя путями, тогда сразу пойдёт энергия.',
      rev: 'Перестань избегать решения и тянуть время: пока ты не выберешь один приоритет, обе возможности будут утекать сквозь пальцы.',
    },
    'maj-07': {
      up: 'Собери фокус в одну цель и переходи к активному движению - прорыв сейчас приходит через смелое действие и скорость, а не ожидание.',
      rev: 'Сними ногу с тормоза и не пытайся просчитать всё на сто ходов вперёд из тревоги: убери лишний контроль ума и дай событиям двигаться.',
    },
    'maj-08': {
      up: 'Действуй честно, прозрачно и по ясным договорённостям: взвесь баланс «даю - получаю» и приведи в порядок цифры, документы и обязательства.',
      rev: 'Исправь перекос в договорённостях или самооценке: не пытайся обойти правила и не бери на себя чужую ответственность.',
    },
    'maj-09': {
      up: 'Возьми короткую паузу от чужого шума и советов: в тишине и опоре на собственную мудрость ты увидишь точный ответ намного быстрее.',
      rev: 'Выходи из изоляции и перестань сопротивляться назревшим переменам - не замыкайся в себе, обсуди задачу с тем, кому доверяешь.',
    },
    'maj-10': {
      up: 'Лови волну и не бойся неожиданных перемен: доверься потоку, быстро откликайся на открывшиеся шансы и не держись за старый ритм.',
      rev: 'Не тормози перед выходом на новый этап из сомнений: окно возможностей уже рядом, от тебя требуется готовность шагнуть в него.',
    },
    'maj-11': {
      up: 'Решай задачу мягкой уверенностью и выдержкой, а не нажимом на жилах: твоя спокойная внутренняя сила сработает сильнее любого давления.',
      rev: 'Перестань сомневаться в себе и выжимать результат на истощении: сначала восстанови уверенность и спокойный ритм, потом делай шаг.',
    },
    'maj-12': {
      up: 'Останови суету и посмотри на ситуацию под совершенно новым углом: то, что кажется паузой, сейчас спасает тебя от неверного шага и даёт пересборку.',
      rev: 'Перестань сопротивляться неизбежному из последних сил и выходи из позиции жертвы: отпусти то, что держит тебя в подвешенном состоянии.',
    },
    'maj-13': {
      up: 'Осознанно закрой отживший этап, старый формат или неработающую привычку - именно освободившееся место запустит сильное обновление.',
      rev: 'Отпусти страх пустоты и перестань цепляться за знакомое, но уже отжившее: мягкое завершение старого сейчас откроет дорогу новому.',
    },
    'maj-14': {
      up: 'Убери крайности и спешку: действуй в ровном, бережном ритме, соединяя разные стороны задачи без рывков и выгорания.',
      rev: 'Восстанови внутренний баланс прежде, чем принимать решения: сними внутренний конфликт между «надо» и «хочу» и выровняй темп.',
    },
    'maj-15': {
      up: 'Честно увидь, где тебя держат привязанность, страх потери или жажда быстрого результата: управляй своими амбициями осознанно, не попадая в зависимость.',
      rev: 'Разрывай нездоровую привязку, чужое давление или навязанные условия - сейчас идеальный момент вернуть себе свободу выбора.',
    },
    'maj-16': {
      up: 'Не пытайся склеить хрупкую конструкцию, которая уже рушится: осознанно убери слабое звено и выстрой новый, по-настоящему устойчивый фундамент.',
      rev: 'Перестань бояться перемен и сдерживать назревшее обновление - лучше самой спокойно перестроить систему, чем ждать внешнего срыва.',
    },
    'maj-17': {
      up: 'Держи фокус на большой светлой цели и верь в свой путь: не обесценивай свою уникальность, действуй открыто и вдохновенно.',
      rev: 'Перестань оглядываться на чужое мнение и сомневаться в своём таланте - верни доверие своим ощущениям и собственной дороге.',
    },
    'maj-18': {
      up: 'Выходи из тумана, домыслов и заколдованного круга: перестань действовать вслепую и на страхе, выпиши реальные факты и цифры и проверь скрытые утечки.',
      rev: 'Не поддавайся чужим внушениям, тревожным догадкам и сомнениям в себе - опирайся только на проверенные факты и трезвый взгляд.',
    },
    'maj-19': {
      up: 'Выходи в открытую проявленность, тепло и ясность: показывай свой результат миру, делай то, что зажигает, и делись энергией без зажимов.',
      rev: 'Сними завышенную планку и перфекционизм: признай уже сделанные успехи и перестань обесценивать свой путь.',
    },
    'maj-20': {
      up: 'Прими вызов нового этапа и откликнись на перемены: пришло время выйти из старого масштаба и перезапустить дело или отношения на новом уровне.',
      rev: 'Убери колебания и самокритику: не застревай в сомнениях перед новой возможностью, позволь себе выбрать обновление.',
    },
    'maj-21': {
      up: 'Выходи за тесные рамки и завершай начатый цикл красиво: масштабируй то, что уже работает, и открывайся более широкому кругу людей и возможностей.',
      rev: 'Собери разрозненные хвосты в единую картину и верни себе ощущение целостности, не разбрасываясь на мелкие отвлекающие дела.',
    },
    'maj-22': {
      up: 'Позволь себе свежий старт без груза прошлых неудач: шаг в новое с лёгкостью и любопытством откроет неожиданно удачный сценарий.',
      rev: 'Не позволяй страху «показаться неидеальной» остановить новый замысел - сделай смелый первый шаг, сохраняя при этом базовую осмотрительность.',
    },
    'maj-23-blank': {
      up: 'Относись к происходящему как к важному тесту на зрелость и готовность к большому шансу: будь внимательна к деталям и используй возможность осознанно.',
      rev: 'Относись к происходящему как к важному тесту на зрелость и готовность к большому шансу: будь внимательна к деталям и используй возможность осознанно.',
    },
  };

  function buildCardActionGuidance(slot, theme) {
    const c = slot.card;
    if (c.adviceUp || c.adviceRev) {
      const cardAdv = slot.reversed ? (c.adviceRev || c.adviceUp) : (c.adviceUp || c.adviceRev);
      if (cardAdv) return cardAdv;
    }
    if (MAJOR_ADVICE[c.id]) {
      return slot.reversed ? MAJOR_ADVICE[c.id].rev : MAJOR_ADVICE[c.id].up;
    }
    const rev = slot.reversed;
    const suit = c.suit;
    if (c.group === 'court') {
      if (c.number === 11) {
        return rev
          ? 'Перепроверь приходящие новости и предложения, не спеши с выводами - сначала собери факты и настройся на спокойный анализ.'
          : 'Будь открыта новым сигналам, обучению и свежим предложениям: сейчас именно маленькая новость или новый навык открывает дверь к переменам.';
      }
      if (c.number === 12) {
        return rev
          ? 'Притормози поспешные реакции и не действуй на эмоциях - выровняй темп, чтобы не наделать лишних шагов.'
          : 'Переходи от размышлений к смелому живому движению: инициатива и энергичный шаг сейчас быстро сдвинут дело с мёртвой точки.';
      }
      if (c.number === 13) {
        return rev
          ? 'Убери эмоциональную резкость и обиду из решений: сначала восстанови внутреннее спокойствие и ясные личные границы.'
          : 'Опрись на зрелую женскую мудрость, чуткость и своё мастерство: действуй из состояния ценности себя, а не из суеты.';
      }
      return rev
        ? 'Не позволяй жёсткому контролю или чужой критике сбить твой курс - выстрой спокойную, зрелую позицию и опирайся на факты.'
        : 'Займи твёрдую взрослую позицию лидера: возьми управление ситуацией в свои руки, опираясь на стратегию и профессионализм.';
    }
    // Числовые Младшие арканы (Туз..10) по масти и положению
    const suitAction = {
      wands: rev
        ? 'Сними страх перед новым и пересмотри договорённости: не распыляй силы на чужие задачи, сфокусируйся на одном реальном социальном шаге.'
        : 'Действуй активно в социуме: запускай проект, выходи в люди, заявляй о себе и фиксируй конкретные шаги по плану.',
      cups: rev
        ? 'Не принимай решений на спаде настроения и не застревай в переживаниях: сначала верни себе эмоциональную опору и честный диалог.'
        : 'Опирайся на живой отклик, искренность и вдохновение: переводи внутренние осознания в тёплое реальное действие.',
      swords: rev
        ? 'Останови тревожную мыслемешалку и внутренние сомнения: разложи задачу на понятные пункты на бумаге и отсеки лишнее.'
        : 'Включи ясный ум, расчёт и чёткие границы: пропиши план, цифры и критерии решения - ясность сразу выведет из затыка.',
      pentacles: rev
        ? 'Найди конкретную утечку денег, времени или сил и закрой её: наведи порядок в базовых процессах вместо хаотичных попыток ускориться.'
        : 'Заземли идею в понятную материальную систему: стабильный ритм, учёт ресурсов и последовательные шаги дадут прочный финансовый результат.',
    };
    return suitAction[suit] || fullCleanText(slot.reading.sphereText || slot.reading.general);
  }

  // Чёткое предупреждение «чего избегать / главная ловушка» для позиции 7 (Чего точно НЕ делать / Ловушка / Чего опасаться)
  const MAJOR_AVOID = {
    'maj-01': 'Не жди «идеального момента» и не распыляй сильную идею на пустые разговоры без первого шага.',
    'maj-02': 'Не действуй вслепую и не игнорируй внутреннее предчувствие, когда факты ещё не сложены.',
    'maj-03': 'Не уходи в жертвенность ради других и не забывай о своём ресурсе и личном комфорте.',
    'maj-04': 'Не включай жёсткий переконтроль и не пытайся продавить ситуацию силой без гибкости.',
    'maj-05': 'Не застревай в роли «вечного ученика» и не переделывай одно и то же до бесконечности вместо запуска.',
    'maj-06': 'Не сиди на двух стульях и не принимай решение ради чужого одобрения вопреки своему выбору.',
    'maj-07': 'Не гони на износ без чёткого маршрута и не тормози из страха потерять контроль.',
    'maj-08': 'Не нарушай договорённости, не уходи от честных цифр и не перекладывай ответственность.',
    'maj-09': 'Не замыкайся в одиночестве и не прячься от живых действий в бесконечных раздумьях.',
    'maj-10': 'Не цепляйся за старый ритм, когда обстоятельства уже зовут перестроиться на новую волну.',
    'maj-11': 'Не выжимай результат на жилах и перенапряжении - надрыв сейчас сработает против тебя.',
    'maj-12': 'Не застревай в позиции ожидания и жертвы, надеясь, что всё рассосётся само без твоего разворота.',
    'maj-13': 'Не держись за отжившие форматы, связи или привычки только потому, что они знакомы.',
    'maj-14': 'Не бросайся в крайности «всё или ничего» и не подгоняй процессы через спешку.',
    'maj-15': 'Не соглашайся на кабальные условия и не принимай решения из жадности, страха потери или зависимости.',
    'maj-16': 'Не пытайся подлатать то, что уже трещит по швам - не откладывай назревшую перестройку.',
    'maj-17': 'Не обесценивай свой масштаб и не оглядывайся на чужую критику, сбиваясь со своего пути.',
    'maj-18': 'Не принимай решений в тумане, на тревоге и домыслах - не действуй, пока не проверишь реальные факты.',
    'maj-19': 'Не прячь свои результаты в тень и не сжигай себя завышенной планкой перфекционизма.',
    'maj-20': 'Не отмахивайся от назревшего обновления и не живи по старому сценарию, из которого уже выросла.',
    'maj-21': 'Не загоняй себя в тесные рамки одной площадки или мелких задач, когда пора выходить шире.',
    'maj-22': 'Не действуй наобум без базовой страховки и не позволяй страху нового парализовать старт.',
    'maj-23-blank': 'Не относись к происходящему легкомысленно - не упускай детали и не трать пришедший шанс впустую.',
  };

  function isAvoidPosition(pos) {
    if (!pos) return false;
    return /(не делать|ловушк|опасат|так не сработа|от чего отказ)/i.test(pos.label || '');
  }

  function buildCardWarningAvoid(slot) {
    const c = slot.card;
    if (MAJOR_AVOID[c.id]) return MAJOR_AVOID[c.id];
    const suitAvoid = {
      wands: 'Не распыляйся на десяток чужих задач и не действуй импульсивно без ясной цели - суета сейчас съест силы быстрее результата.',
      cups: 'Не принимай важных решений на эмоциональных качелях, обиде или в самокопании - сначала верни спокойную опору.',
      swords: 'Не загоняй себя в тревожную мыслемешалку и не руби сплеча в конфликте - холодный расчёт сейчас важнее резкости.',
      pentacles: 'Не действуй хаотично без финансового плана и не латай дыры вслепую - без понятной системы учёта ощущение нехватки только усиливается.',
    };
    return suitAvoid[c.suit] || 'Не принимай поспешных решений на эмоциях и не повторяй старый сценарий, который уже не дал результата.';
  }

  function buildTarotVerdict(spread) {
    const { mainCards, extraCards, theme, stats, matrixResonances } = spread;
    const c1 = mainCards[0];
    const c2 = mainCards[1];
    const c3 = mainCards[2];
    const c4 = mainCards[3];
    const c5 = mainCards[4];
    const c6 = extraCards[0];
    const c7 = extraCards[1];
    const c8 = extraCards[2];

    const cBlock = (theme.id === 'love' || theme.id === 'career' || theme.id === 'general') ? c3 : c2;
    const cResource = (theme.id === 'love' || theme.id === 'career' || theme.id === 'general') ? c2 : c3;

    const situationLead = stats.reversedCount >= 3
      ? 'Сейчас у тебя переходный и напряжённый момент: ситуация просит не силового нажима, а аккуратного разворота и снятия внутренних зажимов.'
      : stats.majorCount >= 3
        ? 'Расклад показывает судьбоносный и поворотный этап: в твоей жизни сейчас запускаются сильные перемены, которые переводят ситуацию на новый уровень.'
        : 'Расклад показывает живую и полностью управляемую ситуацию: результат сейчас напрямую зависит от твоих ближайших точных действий.';

    const essenceFull = fullCleanText(c1.reading.sphereText || c1.reading.general);
    const blockFull = fullCleanText(cBlock.reading.sphereText || cBlock.reading.general);
    const outcomeFull = fullCleanText(c5.reading.sphereText || c5.reading.general);
    const extra3Full = c8 ? fullCleanText(c8.reading.sphereText || c8.reading.general) : '';

    const directAnswer =
      `${situationLead} ` +
      `Прямо сейчас в основе ситуации («${c1.card.name}», ${c1.orientationLabel.toLowerCase()}): ${essenceFull} ` +
      `Если идти по верному сценарию, ближайший итог («${c5.card.name}», ${c5.orientationLabel.toLowerCase()}): ${outcomeFull}`;

    const warnLine = c7
      ? (isAvoidPosition(c7.position)
        ? `Чего точно избегать («${c7.card.name}» в позиции «${c7.position.label}»): ${buildCardWarningAvoid(c7)}`
        : `Дополнительный акцент («${c7.card.name}» в позиции «${c7.position.label}»): ${fullCleanText(c7.reading.sphereText || c7.reading.general)}`)
      : '';

    const whyBlocked =
      `Главная точка тормоза («${cBlock.card.name}» в позиции «${cBlock.position.label}»): ${blockFull}` +
      (warnLine ? ` ${warnLine}` : '');

    // Пошаговый план выхода из ситуации (4 конкретных, законченных шага действия!)
    const exitSteps = [
      {
        title: `Снять главный затык (через карту «${cBlock.card.name}»)`,
        text: buildCardActionGuidance(cBlock, theme),
      },
      {
        title: `Главный шаг сейчас (через карту «${c4.card.name}»)`,
        text: buildCardActionGuidance(c4, theme),
      },
      {
        title: `На что опереться (ресурс «${cResource.card.name}»)`,
        text: buildCardActionGuidance(cResource, theme),
      },
      {
        title: c8 ? `Как закрепить результат («${c8.card.name}» - ${c8.position.label})` : `Вектор выхода («${c5.card.name}»)`,
        text: c8 ? buildCardActionGuidance(c8, theme) : buildCardActionGuidance(c5, theme),
      },
    ];

    const outcomeVector =
      `Куда выведет этот выход («${c5.card.name}»): ${outcomeFull}` +
      (c6 ? ` Скрытый фактор, который стоит учитывать («${c6.card.name}»): ${fullCleanText(c6.reading.sphereText || c6.reading.general)}` : '') +
      (extra3Full && c8 ? ` Ключ закрепления («${c8.card.name}»): ${extra3Full}` : '');

    const resonanceNote = matrixResonances.length
      ? `Особый сигнал: ${matrixResonances.map(s => `«${s.card.name}» (${s.matrixHits[0]})`).join(', ')} напрямую совпадает с твоей Матрицей судьбы - значит, ситуация бьёт точно в твою ключевую точку роста.`
      : '';

    return {
      situationLead,
      directAnswer,
      whyBlocked,
      exitSteps,
      outcomeVector,
      resonanceNote,
    };
  }

  const STORAGE_KEY = 'ii_tarot_saved_spreads_v1';

  function formatNowRu() {
    const d = new Date();
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mi = String(d.getMinutes()).padStart(2, '0');
    return `${dd}.${mm}.${d.getFullYear()} в ${hh}:${mi}`;
  }

  function makeStorageKey(dateStr, question) {
    const normDate = String(dateStr || '').trim();
    const normQ = String(question || '').toLowerCase().replace(/\s+/g, ' ').trim();
    return `${normDate}::${normQ}`;
  }

  function readStorageMap() {
    try {
      if (typeof localStorage === 'undefined') return {};
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function writeStorageMap(map) {
    try {
      if (typeof localStorage === 'undefined') return;
      const entries = Object.entries(map);
      if (entries.length > 60) {
        entries.sort((a, b) => (b[1].ts || 0) - (a[1].ts || 0));
        map = Object.fromEntries(entries.slice(0, 60));
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    } catch (_) {
      // Игнорируем переполнение или запрет storage в приватном режиме
    }
  }

  function saveSpread(dateStr, question, spread) {
    if (!spread || !spread.allCards || spread.allCards.length < 8) return;
    const key = makeStorageKey(dateStr, question);
    const map = readStorageMap();
    map[key] = {
      ts: Date.now(),
      savedAt: spread.savedAt || formatNowRu(),
      seed: spread.seed || 0,
      cards: spread.allCards.map(s => ({ id: s.card.id, reversed: Boolean(s.reversed) })),
    };
    writeStorageMap(map);
  }

  function clearSavedSpread(dateStr, question) {
    const key = makeStorageKey(dateStr, question);
    const map = readStorageMap();
    if (map[key]) {
      delete map[key];
      writeStorageMap(map);
    }
  }

  function assembleSpread(deck, question, pickedPairs, opts) {
    const options = opts || {};
    const theme = detectTarotTheme(question);
    const { M, inner, dest } = options;

    function buildSlot(card, isRev, pos, idx) {
      const reading = pickCardReading(card, isRev, theme.sphere);
      const matrixHits = findMatrixResonance(card.matrixArc, M, inner, dest);
      const remediesMap = (deck && deck.planetaryRemedies) || {};
      const planetInfo = card.planetNum ? (remediesMap[String(card.planetNum)] || null) : null;
      const extraPlanets = Array.isArray(card.extraPlanetNums)
        ? card.extraPlanetNums.map(n => remediesMap[String(n)]).filter(Boolean)
        : [];
      const customMap = options.customCardReadings || null;
      const customReading = customMap ? (customMap[idx] || customMap[String(idx)] || customMap[card.id] || null) : null;
      const slotObj = {
        index: idx,
        position: pos,
        card,
        reversed: Boolean(isRev),
        orientationLabel: isRev ? 'Перевёрнутая' : 'Прямая',
        reading,
        matrixHits,
        lightSeer: card.lightSeer || '',
        shadowSeer: card.shadowSeer || '',
        reflectionQuestion: card.reflectionQuestion || '',
        planetInfo,
        extraPlanets,
        planetLabel: card.planetLabel || (planetInfo ? planetInfo.name : ''),
        customReading,
      };
      slotObj.actionGuidance = (customReading && customReading.actionStep)
        ? customReading.actionStep
        : (isAvoidPosition(pos)
          ? buildCardWarningAvoid(slotObj)
          : buildCardActionGuidance(slotObj, theme));
      slotObj.isAvoidPos = isAvoidPosition(pos);
      return slotObj;
    }

    const mainCards = theme.mainPositions.map((pos, i) => buildSlot(pickedPairs[i].card, pickedPairs[i].reversed, pos, i));
    const extraCards = theme.extraPositions.map((pos, i) => buildSlot(pickedPairs[5 + i].card, pickedPairs[5 + i].reversed, pos, 5 + i));

    const allCards = [...mainCards, ...extraCards];
    const majorCount = allCards.filter(s => s.card.group === 'major').length;
    const reversedCount = allCards.filter(s => s.reversed).length;
    const suitCounts = { wands: 0, cups: 0, swords: 0, pentacles: 0 };
    for (const s of allCards) {
      if (suitCounts[s.card.suit] !== undefined) suitCounts[s.card.suit] += 1;
    }
    const topSuitEntry = Object.entries(suitCounts).sort((a, b) => b[1] - a[1])[0];
    const dominantSuit = topSuitEntry && topSuitEntry[1] >= 2 ? topSuitEntry[0] : null;
    const matrixResonances = allCards.filter(s => s.matrixHits.length > 0);

    const cEssence = mainCards[0];
    const cBlock = mainCards[theme.id === 'love' || theme.id === 'career' || theme.id === 'general' ? 2 : 1];
    const cAdvice = mainCards[3];
    const cOutcome = mainCards[4];

    const suitInsights = {
      wands: 'В раскладе преобладают Скипетры - тема решается через активную социальную проявленность, инициативу и смелые шаги в делах.',
      cups: 'В раскладе много Кубков - ключевой рычаг лежит в твоём эмоциональном состоянии, доверии чувствам и живом контакте с людьми.',
      swords: 'В раскладе заметны Мечи - сейчас важно убрать суету, опереться на трезвый расчёт, ясные границы и чёткий план.',
      pentacles: 'В раскладе сильны Пентакли - ситуация требует заземления, системных практических действий и бережного отношения к ресурсам и деньгам.',
    };

    const showMaterialization = ['money', 'career', 'general', 'choice'].includes(theme.id);
    const showManaraNote = theme.id === 'love';

    // Собираем уникальные планеты Старших арканов расклада для сводной планетарной настройки
    const planetSeen = new Set();
    const planetaryPlan = [];
    for (const s of allCards) {
      if (s.planetInfo && !planetSeen.has(s.planetInfo.num)) {
        planetSeen.add(s.planetInfo.num);
        planetaryPlan.push({
          planet: s.planetInfo,
          cards: allCards.filter(x => x.planetInfo && x.planetInfo.num === s.planetInfo.num).map(x => x.card.name),
        });
      }
    }

    const spreadObj = {
      seed: options.seed || 0,
      savedAt: options.savedAt || formatNowRu(),
      question: String(question || '').trim(),
      theme,
      mainCards,
      extraCards,
      allCards,
      planetaryPlan,
      stats: {
        majorCount,
        reversedCount,
        suitCounts,
        dominantSuit,
        dominantSuitText: dominantSuit ? suitInsights[dominantSuit] : 'Масти в раскладе распределены ровно - в ситуации одинаково важны и настрой, и расчёт, и конкретные действия.',
      },
      matrixResonances,
      cEssence,
      cBlock,
      cAdvice,
      cOutcome,
      showMaterialization,
      showManaraNote,
      materializationPractice: deck.materializationPractice || null,
      manaraExcerpt: deck.manaraExcerpt || null,
    };

    spreadObj.verdict = options.customVerdict
      ? { ...buildTarotVerdict(spreadObj), ...options.customVerdict }
      : buildTarotVerdict(spreadObj);
    spreadObj.tarotPlainSummary = spreadObj.verdict.directAnswer;
    return spreadObj;
  }

  function buildPresetSpread(deck, question, presetCards, savedAt, opts) {
    if (!deck || !deck.cards || !Array.isArray(presetCards) || presetCards.length < 8) return null;
    const byId = new Map(deck.cards.map(c => [c.id, c]));
    const pairs = [];
    for (const item of presetCards.slice(0, 8)) {
      const card = byId.get(item.id);
      if (!card) return null;
      pairs.push({ card, reversed: Boolean(item.reversed) });
    }
    return assembleSpread(deck, question, pairs, { ...(opts || {}), savedAt: savedAt || '' });
  }

  function loadSavedSpread(deck, dateStr, question, opts) {
    if (!deck || !deck.cards) return null;
    const key = makeStorageKey(dateStr, question);
    const map = readStorageMap();
    const rec = map[key];
    if (!rec || !Array.isArray(rec.cards) || rec.cards.length < 8) return null;
    const byId = new Map(deck.cards.map(c => [c.id, c]));
    const pairs = [];
    for (const item of rec.cards.slice(0, 8)) {
      const card = byId.get(item.id);
      if (!card) return null;
      pairs.push({ card, reversed: Boolean(item.reversed) });
    }
    return assembleSpread(deck, question, pairs, { ...(opts || {}), seed: rec.seed || 0, savedAt: rec.savedAt || '' });
  }

  /**
   * Вытягивает глубокий расклад: 5 основных + 3 доп. карты без повторений.
   * Гарантия качества: никогда не бывает дублей; доля перевёрнутых ограничена (макс. 2 из 5 в основном и макс. 1 из 3 в доп.),
   * чтобы расклад оставался сбалансированным и конструктивным.
   */
  function drawSpread(deck, question, opts) {
    const options = opts || {};
    const seed = options.seed !== undefined
      ? options.seed
      : (hashString(String(question || '')) ^ Date.now() ^ Math.floor(Math.random() * 0xffffff)) >>> 0;
    const rng = makeRng(seed);

    const pool = deck.cards.slice();
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }

    const picked = pool.slice(0, 8);
    const pairs = [];
    let mainRev = 0;
    let extraRev = 0;
    for (let i = 0; i < 8; i++) {
      const card = picked[i];
      const isMain = i < 5;
      const canRev = card.id !== 'maj-23-blank' && (isMain ? mainRev < 2 : extraRev < 1);
      const isRev = canRev && rng() < 0.28;
      if (isRev) {
        if (isMain) mainRev += 1;
        else extraRev += 1;
      }
      pairs.push({ card, reversed: isRev });
    }

    return assembleSpread(deck, question, pairs, { ...options, seed, savedAt: formatNowRu() });
  }

  // Конкретный смысл пересечения Старшего аркана Таро с точкой в Матрице (без шаблонной воды)
  const MAJOR_MATRIX_LINK = {
    1:  'твоя личная воля и запуск идей - ситуация сдвинется, как только переведёшь замысел в конкретное действие',
    2:  'твоя интуиция и скрытое знание - решение придёт не через суету, а когда соберёшь полную картину и доверишься внутреннему чутью',
    3:  'твоя природа изобилия и созидания - деньги и результат растут из комфорта и заботы о себе, а не из жёсткой пахоты',
    4:  'твоя опора на структуру и правила - хаос сейчас главный враг, нужна твёрдая понятная система',
    5:  'твоя сила наставника и стандарта - перестань бесконечно допиливать и переделывать, опирайся на уже работающий метод',
    6:  'тема честного выбора по любви - пока делаешь что-то ради одобрения или сидишь на двух стульях, поток сам себя режет',
    7:  'энергия прорыва и движения - важно не буксовать в сомнениях, но и не гнать на износ без маршрута',
    8:  'закон баланса и честных цифр - наведи порядок в расчётах, договорённостях и балансе «отдаю - получаю»',
    9:  'глубина и собственная мудрость - не собирай чужой шум, ответ найдётся в спокойном фокусе на своей экспертизе',
    10: 'энергия потока и удачи - при перенапряжении колесо стопорится, а в лёгкой отлаженной системе приходит быстрый скачок',
    11: 'огромный потенциал и мягкая сила - не дави силой и не работай на жилах, управляй процессом спокойно и без надрыва',
    12: 'пересмотр привычного взгляда - пора выйти из роли «всем помочь в ущерб себе» и развернуть стратегию под новым углом',
    13: 'глубокая трансформация - цепляние за отживший формат тормозит рост, смелое закрытие старого сразу освободит ресурс',
    14: 'ритм меры и гармонии - крайности «всё или ничего» сейчас вредят, результат даст ровный спокойный темп',
    15: 'масштаб, харизма и проверка привязками - не держись за страх потери и чужие условия, управляй амбициями свободно',
    16: 'дар ломать хрупкие рамки и строить своё - твоя сила в том, чтобы не зависеть от чужих конструкций, а выстроить собственный фундамент',
    17: 'проявленность и узнаваемость - перестань прятать масштаб и сомневаться в своей уникальности, выходи на видную позицию',
    18: 'работа с подсознанием и страхами - тревожные сценарии в голове сейчас мешают сильнее внешних обстоятельств, нужна опора на факты',
    19: 'сияние, щедрость и масштаб - выходи в открытость и признай свои результаты вместо самокритики',
    20: 'зов нового этапа и масштабной миссии - ты переросла прежний формат, пора выходить на более крупный уровень',
    21: 'выход за тесные границы - доход и масштаб режутся там, где ты зажата в одну площадку или узкие рамки',
    22: 'свобода и смелый новый цикл - лёгкость в старте и отказ от груза старых ограничений откроют неожиданный путь',
  };

  function shortHorarTiming(timingObj) {
    if (!timingObj || !timingObj.text) return '';
    const m = timingObj.text.match(/чаще всего это\s+([^.]+)/i);
    if (m) return `ориентир окна перемен - ${m[1].trim()}`;
    return timingObj.text.replace(/Ориентир по градусам[^:]*:\s*[^.]+\.\s*/i, '').trim();
  }

  /**
   * Строит чистый, безводный синтез в связке: Таро + Хорар + Матрица
   * Без повторения сырых определений карт и без копипасты списков из других блоков.
   */
  function buildTriadSynthesis({ question, tarotSpread, horarPack, advRes, M, inner, dest, age }) {
    const hasTarot = Boolean(tarotSpread && tarotSpread.mainCards && tarotSpread.mainCards.length);
    const hasHorar = Boolean(horarPack && horarPack.chart && !horarPack.chart.error && horarPack.analysis);
    const hasMatrix = Boolean(advRes && M);

    const layers = [];
    if (hasTarot) layers.push('Таро');
    if (hasHorar) layers.push('Хорар');
    if (hasMatrix) layers.push('Матрица');

    const tarotPositive = hasTarot && !tarotSpread.cOutcome.reversed && tarotSpread.stats.reversedCount <= 2;
    const horarCode = hasHorar ? horarPack.analysis.verdict.code : null;
    const horarPositive = horarCode === 'yes' || horarCode === 'yes_delay';
    const horarCaution = horarCode === 'no' || horarCode === 'stay' || horarCode === 'wait';

    let convergenceTitle = 'Как три системы дополняют друг друга';
    let convergenceText = '';
    if (hasTarot && hasHorar && hasMatrix) {
      const hTitle = horarPack.analysis.verdict.title;
      const tOut = tarotSpread.cOutcome.card.name;
      if (tarotPositive && horarPositive) {
        convergenceTitle = 'Все три системы сходятся: окно открыто, можно двигаться вперёд';
        convergenceText = `Хорар даёт подтверждение («${hTitle}»), Таро выводит ситуацию к карте «${tOut}», а Матрица показывает, через какую именно опору пройти этот шаг без выгорания.`;
      } else if (!tarotPositive && horarCaution) {
        convergenceTitle = 'Все три системы просят сначала убрать перекос, а не давить силой';
        convergenceText = `Хорар предупреждает о паузе или сопротивлении («${hTitle}»), Таро подсвечивает внутренний тормоз через «${tarotSpread.cBlock.card.name}», а Матрица объясняет, какая привычная стратегия запускает откат.`;
      } else {
        convergenceTitle = 'Шанс есть, но исход решает один точный разворот';
        convergenceText = `Хорар оценивает момент как «${hTitle}», Таро показывает опору на «${tOut}» при снятии затыка «${tarotSpread.cBlock.card.name}», а Матрица задаёт правильный ритм, чтобы не сорваться в суету.`;
      }
    } else if (hasTarot && hasMatrix) {
      convergenceTitle = 'Срез момента по Таро + глубинный сценарий Матрицы';
      convergenceText = `Таро выводит фокус на карту «${tarotSpread.cOutcome.card.name}» (при снятии затыка «${tarotSpread.cBlock.card.name}»), а Матрица подсказывает, как пройти это в плюсе своей природы.`;
    }

    // 1. Конкретные пересечения Таро × Матрица (без шаблонной фразы!)
    const resLines = [];
    if (hasTarot && tarotSpread.matrixResonances.length) {
      for (const s of tarotSpread.matrixResonances) {
        const meaning = MAJOR_MATRIX_LINK[s.card.matrixArc] || 'ключевая энергия твоего характера включилась прямо в этом вопросе';
        resLines.push(`«${s.card.name}» (${s.position.label}) × твоя Матрица (${s.matrixHits.join(', ')}): ${meaning}.`);
      }
    } else if (hasTarot && hasMatrix) {
      const centerLink = MAJOR_MATRIX_LINK[M.e] || 'опора на свой центр комфорта';
      resLines.push(`Прямых повторов Старших арканов нет - значит, ситуация больше про текущие обстоятельства, а твоя главная опора в матрице остаётся в центре (аркан ${M.e}: ${centerLink}).`);
    }

    // 2. Сводный темп и окно времени (коротко, без копипасты текста карты и без градусов!)
    const timingParts = [];
    if (hasHorar) {
      const shortT = shortHorarTiming(horarPack.analysis.timing);
      const vocNote = horarPack.chart.moonCourse && horarPack.chart.moonCourse.isVoc
        ? 'сейчас по Луне без курса резких перемен не будет - лучше докрутить подготовку'
        : 'события в движении, ситуация не стоит на месте';
      timingParts.push(`Хорар: ${shortT ? `${shortT}; ` : ''}${vocNote}.`);
    }
    if (hasMatrix && advRes.prognosisBlock) {
      timingParts.push(`Цикл Матрицы (${advRes.prognosisBlock.ageLabel}, ${advRes.prognosisBlock.curMonthTitle}): действуй в такт текущему периоду, не форсируя процессы через истощение.`);
    }
    if (hasTarot) {
      const outDir = tarotSpread.cOutcome.reversed
        ? `итоговая карта «${tarotSpread.cOutcome.card.name}» перевёрнута - возможна задержка, пока не закроешь главный затык`
        : `итоговая карта «${tarotSpread.cOutcome.card.name}» прямая - при верных шагах ситуация выходит в конструктивный результат`;
      timingParts.push(`Вектор Таро: ${outDir}.`);
    }

    // 3. Единый план на стыке всех трёх систем (3 уникальных вывода БЕЗ повтора верхних списков и БЕЗ воды!)
    const synthActions = [];
    if (hasTarot && hasMatrix) {
      const centerArc = M.e;
      const centerMeaning = MAJOR_MATRIX_LINK[centerArc] || 'опора на свой центр комфорта';
      synthActions.push(`Стык Таро и Матрицы: соедини главное действие расклада («${tarotSpread.cAdvice.card.name}») со своим центром матрицы (${centerArc} аркан - ${centerMeaning}).`);
    }
    if (hasHorar) {
      const pro = horarPack.analysis.pros && horarPack.analysis.pros[0];
      const con = horarPack.analysis.cons && horarPack.analysis.cons[0];
      if (pro && con) {
        synthActions.push(`Реальный фон момента (Хорар): опирайся на плюс карты (${pro.toLowerCase()}), но учти ограничение (${con.toLowerCase()}).`);
      } else if (pro) {
        synthActions.push(`Реальный фон момента (Хорар): в твою пользу сейчас работает - ${pro.toLowerCase()}.`);
      } else if (con) {
        synthActions.push(`Ограничение момента (Хорар): не игнорируй сигнал карты - ${con.toLowerCase()}.`);
      }
    }
    if (hasTarot) {
      const cAvoid = tarotSpread.extraCards && tarotSpread.extraCards[1];
      if (cAvoid && cAvoid.isAvoidPos) {
        synthActions.push(`Чего точно не делать на этом этапе: ${cAvoid.actionGuidance}`);
      } else {
        synthActions.push(`Фокус на закрепление результата: ${tarotSpread.cAdvice.actionGuidance}`);
      }
    }

    // Верхний блок «Общий итог простыми словами» - короткий, без копипасты длинного списка из блока Таро!
    const plainParagraphs = [];
    if (hasTarot) {
      plainParagraphs.push(`По Таро: ${tarotSpread.verdict ? tarotSpread.verdict.situationLead : ''} Главный шаг сейчас - ${tarotSpread.cAdvice.actionGuidance}`);
    }
    if (hasHorar) {
      const st = shortHorarTiming(horarPack.analysis.timing);
      plainParagraphs.push(`По хорару на момент вопроса: ${horarPack.analysis.verdict.plainAnswer}${st ? ` (${st}).` : ''}`);
    }
    if (hasMatrix) {
      plainParagraphs.push(`По матрице: ситуация касается темы «${advRes.themeNames.toLowerCase()}» - результат приходит быстрее, когда ты опираешься на свою природную стратегию, а не на надрыв.`);
    }

    const topFocusActions = [];
    if (hasTarot && tarotSpread.verdict && tarotSpread.verdict.exitSteps[0]) {
      topFocusActions.push(tarotSpread.verdict.exitSteps[0].text);
    }
    if (hasTarot && tarotSpread.verdict && tarotSpread.verdict.exitSteps[3]) {
      topFocusActions.push(tarotSpread.verdict.exitSteps[3].text);
    }
    if (hasHorar && horarPack.analysis.timing) {
      const st = shortHorarTiming(horarPack.analysis.timing);
      if (st) topFocusActions.push(`Учитывай темп хорара: ${st}.`);
    }

    return {
      title: `Общий итог простыми словами: ${layers.join(' + ')}`,
      layers,
      plainSummary: {
        title: `Общий итог простыми словами: ${layers.join(' + ')}`,
        paragraphs: plainParagraphs,
        actions: topFocusActions.slice(0, 3),
      },
      convergenceTitle,
      convergenceText,
      resLines,
      timingParts,
      actions: synthActions.slice(0, 3),
    };
  }

  // Орнаментальная SVG-рубашка карты (золото на тёмном бархате)
  function renderCardBackSVG() {
    return `
      <svg class="tc-back-svg" viewBox="0 0 120 192" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="tcGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FFE082"/>
            <stop offset="50%" stop-color="#FFBA1F"/>
            <stop offset="100%" stop-color="#C88212"/>
          </linearGradient>
        </defs>
        <rect x="4" y="4" width="112" height="184" rx="9" fill="#181320" stroke="url(#tcGold)" stroke-width="1.6"/>
        <rect x="10" y="10" width="100" height="172" rx="6" fill="none" stroke="url(#tcGold)" stroke-width="0.7" stroke-opacity="0.65"/>
        <circle cx="60" cy="96" r="34" fill="none" stroke="url(#tcGold)" stroke-width="1" stroke-opacity="0.85"/>
        <circle cx="60" cy="96" r="24" fill="none" stroke="url(#tcGold)" stroke-width="0.7" stroke-dasharray="3 3" stroke-opacity="0.7"/>
        <polygon points="60,52 66,88 100,96 66,104 60,140 54,104 20,96 54,88" fill="url(#tcGold)" fill-opacity="0.85"/>
        <circle cx="60" cy="96" r="6" fill="#181320" stroke="url(#tcGold)" stroke-width="1.2"/>
        <path d="M60 22 L63 30 L71 33 L63 36 L60 44 L57 36 L49 33 L57 30 Z" fill="url(#tcGold)" fill-opacity="0.7"/>
        <path d="M60 148 L63 156 L71 159 L63 162 L60 170 L57 162 L49 159 L57 156 Z" fill="url(#tcGold)" fill-opacity="0.7"/>
      </svg>
    `;
  }

  function renderSlotCardHTML(slot, activeIdx, dealAnim) {
    const isActive = Number(activeIdx) === Number(slot.index);
    const delayDeal = (slot.index * 110) + 180;
    const delayFlip = (slot.index * 210) + 480;
    const hasRes = slot.matrixHits && slot.matrixHits.length > 0;
    return `
      <button type="button"
        class="tc-slot ${isActive ? 'active' : ''} ${dealAnim ? 'is-dealing' : 'is-revealed'}"
        data-tc-idx="${slot.index}"
        style="--deal-delay:${delayDeal}ms;--flip-delay:${delayFlip}ms">
        <div class="tc-pos-badge">${slot.position.n}. ${esc(slot.position.label)}</div>
        <div class="tc-card-3d">
          <div class="tc-card-inner">
            <div class="tc-face tc-back">${renderCardBackSVG()}</div>
            <div class="tc-face tc-front ${slot.reversed ? 'is-rev' : ''}">
              <img src="${esc(slot.card.image)}" alt="${esc(slot.card.name)}" loading="lazy">
              <span class="tc-ori-pill ${slot.reversed ? 'rev' : 'up'}">${slot.reversed ? '↻ Перевёрн.' : '↑ Прямая'}</span>
              ${hasRes ? `<span class="tc-mat-pill" title="Совпадает с твоей Матрицей">✦ Матрица ${slot.card.matrixArc}</span>` : ''}
            </div>
          </div>
        </div>
        <div class="tc-card-caption">
          <b>${esc(slot.card.name)}</b>
          <span>${esc(slot.card.suitRu)}</span>
        </div>
      </button>
    `;
  }

  function renderCardFullBlock(slot, scope, isActive) {
    const r = slot.reading;
    const extraSpheres = [];
    if (r.allSpheres.money && r.sphereLabel !== 'Деньги и финансы') extraSpheres.push(['Деньги', r.allSpheres.money]);
    if (r.allSpheres.career && r.sphereLabel !== 'Карьера и дело') extraSpheres.push(['Карьера', r.allSpheres.career]);
    if (r.allSpheres.love && r.sphereLabel !== 'Отношения') extraSpheres.push(['Отношения', r.allSpheres.love]);
    if (r.allSpheres.health && r.sphereLabel !== 'Здоровье и ресурс') extraSpheres.push(['Здоровье', r.allSpheres.health]);

    const hasDual = Boolean(slot.lightSeer && slot.shadowSeer);
    const cust = slot.customReading || null;
    const pInfo = slot.planetInfo || null;
    const extraPNames = (slot.extraPlanets || []).map(p => p.name);

    return `
      <article class="tc-inspector tc-card-row ${isActive ? 'is-focused' : ''}" id="tcCard-${esc(scope)}-${slot.index}" data-tc-card-idx="${slot.index}">
        <div class="tc-insp-art ${slot.reversed ? 'is-rev' : ''}">
          <img src="${esc(slot.card.image)}" alt="${esc(slot.card.name)}" loading="lazy">
        </div>
        <div class="tc-insp-body">
          <div class="tc-insp-top">
            <span class="tc-insp-pos">Позиция ${slot.position.n} · ${esc(slot.position.label)}</span>
            <span class="tc-insp-ori ${slot.reversed ? 'rev' : 'up'}">${esc(slot.orientationLabel)}</span>
            <span class="tc-insp-suit">${esc(slot.card.suitRu)}</span>
            ${pInfo ? `<span class="tc-insp-planet">☉ ${esc(slot.planetLabel || pInfo.name)}</span>` : ''}
          </div>
          <h4>${esc(slot.card.name)}</h4>
          <p class="tc-insp-hint">${esc(slot.position.hint)}</p>
          ${slot.matrixHits.length ? `
            <div class="tc-insp-res">
              <b>✦ Прямой резонанс с твоей Матрицей (${slot.card.matrixArc} аркан):</b> ${esc(slot.matrixHits.join(' · '))}
            </div>
          ` : ''}
          ${cust && cust.personalAnswer ? `
            <div class="tc-insp-personal">
              <div class="tc-insp-lbl">Подробный разбор именно по твоему вопросу</div>
              <p>${esc(cust.personalAnswer)}</p>
              ${cust.whyHere ? `<p class="tc-insp-subp"><b>Почему выпала именно сюда:</b> ${esc(cust.whyHere)}</p>` : ''}
            </div>
          ` : ''}
          ${r.sphereText ? `
            <div class="tc-insp-sphere">
              <div class="tc-insp-lbl">По сфере запроса (${esc(r.sphereLabel)})</div>
              <p>${esc(fullCleanText(r.sphereText))}</p>
            </div>
          ` : ''}
          ${hasDual ? `
            <div class="tc-dual-grid">
              <div class="tc-dual-box light ${!slot.reversed ? 'is-active' : ''}">
                <div class="tc-dual-head">☀ Светлая грань ${!slot.reversed ? '<span>· сейчас активна</span>' : '<span>· куда вывести</span>'}</div>
                <p>${esc(slot.lightSeer)}</p>
              </div>
              <div class="tc-dual-box shadow ${slot.reversed ? 'is-active' : ''}">
                <div class="tc-dual-head">☾ Теневая грань ${slot.reversed ? '<span>· сейчас активна</span>' : '<span>· чего остерегаться</span>'}</div>
                <p>${esc(slot.shadowSeer)}</p>
              </div>
            </div>
          ` : ''}
          <div class="tc-insp-general">
            <div class="tc-insp-lbl">Классическое значение колоды «Магическое таро»</div>
            <p>${esc(r.general).replace(/\n/g, '<br>')}</p>
          </div>
          <div class="tc-insp-advice">
            <div class="tc-insp-lbl">${slot.isAvoidPos ? 'Ловушка этой позиции - чего точно избегать' : 'Конкретный шаг и выход по этой карте'}</div>
            <p>${esc(slot.actionGuidance)}</p>
          </div>
          ${slot.reflectionQuestion ? `
            <div class="tc-insp-question">
              <div class="tc-insp-lbl">Вопрос карты к тебе (что вынести из этого знака)</div>
              <p>${esc(slot.reflectionQuestion)}</p>
            </div>
          ` : ''}
          ${pInfo ? `
            <div class="tc-insp-planet-box">
              <div class="tc-insp-lbl">Планетарная настройка аркана · ${esc(pInfo.name)}${extraPNames.length ? ` (+ ${esc(extraPNames.join(', '))})` : ''} · День: ${esc(pInfo.day)}</div>
              <p class="tc-planet-meta"><b>Цвета и камень:</b> ${esc(pInfo.colors)} · ${esc(pInfo.stone)}. ${esc(pInfo.essence)}.</p>
              <ul class="tc-planet-list">
                ${pInfo.practices.slice(0, 3).map(pr => `<li>${esc(pr)}</li>`).join('')}
              </ul>
            </div>
          ` : ''}
          ${extraSpheres.length ? `
            <details class="tc-insp-more">
              <summary>Посмотреть остальные сферы этой карты</summary>
              <div class="tc-insp-more-grid">
                ${extraSpheres.map(([lbl, txt]) => `<div><b>${esc(lbl)}:</b> ${esc(fullCleanText(txt))}</div>`).join('')}
              </div>
            </details>
          ` : ''}
        </div>
      </article>
    `;
  }

  /**
   * Рендерит ЗАКРЫТЫЙ ритуальный стол Таро до выкладки карт:
   * пользователь сосредотачивается на вопросе, жмёт «✦ Сделать расклад сейчас»,
   * карты выпадают прямо при нём, сохраняются под запрос, и следом раскрывается весь разбор.
   */
  function renderClosedTarotTable({ question, scope }) {
    const theme = detectTarotTheme(question);
    const sc = scope || 'vis';
    const renderWaitingSlot = (pos) => `
      <button type="button" class="tc-slot tc-slot-closed js-tc-deal-now" data-scope="${esc(sc)}" title="Нажми, чтобы сделать расклад сейчас">
        <div class="tc-pos-badge">${pos.n}. ${esc(pos.label)}</div>
        <div class="tc-card-3d">
          <div class="tc-card-inner tc-back-only">
            <div class="tc-face tc-back">${renderCardBackSVG()}</div>
          </div>
        </div>
        <div class="tc-card-caption">
          <b>Ждёт выкладки</b>
          <span>рубашкой вверх</span>
        </div>
      </button>
    `;

    return `
      <section class="tc-section tc-closed-sec" data-tc-scope="${esc(sc)}">
        <div class="tc-head">
          <div>
            <div class="sec-tag">Шаг 1 · Расклад в настоящем моменте · Колода «Магическое таро» (79 карт)</div>
            <h3 class="tc-title">Сделай расклад <span class="or">5 + 3 карты</span> · ${esc(theme.name)}</h3>
          </div>
        </div>

        <div class="tc-table tc-table-waiting" id="tcTable-${esc(sc)}">
          <div class="tc-ritual-banner">
            <div class="tc-deck-pile tc-deck-ready">
              <span class="tc-pile-card c1"></span>
              <span class="tc-pile-card c2"></span>
              <span class="tc-pile-card c3"></span>
              <div class="tc-pile-meta">
                <b>Колода «Магическое таро» готова</b>
                <span>Подобрана схема под твой запрос: 5 глубоких + 3 доп. карты (${esc(theme.extraDeckBadge)})</span>
              </div>
            </div>
            <p class="tc-ritual-text">Сосредоточься на своём вопросе на 2-3 секунды и нажми кнопку ниже. Карты перетасуются и выпадут прямо при тебе, сохранятся под этот запрос, и сразу после этого откроется весь единый разбор: <b>Таро → Общий итог → Хорар → Матрица → Объяснение в связке</b></p>
            <div class="tc-ritual-actions">
              <button type="button" class="tc-deal-cta js-tc-deal-now" data-scope="${esc(sc)}">✦ Сделать расклад сейчас</button>
              <button type="button" class="tc-skip-link js-tc-skip" data-scope="${esc(sc)}">Пропустить Таро и открыть только Хорар + Матрицу</button>
            </div>
          </div>

          <div class="tc-row-label">5 основных карт · нажми кнопку выше или любую карту на столе</div>
          <div class="tc-grid-5">
            ${theme.mainPositions.map(renderWaitingSlot).join('')}
          </div>

          <div class="tc-extra-head">
            <div class="tc-row-label" style="margin:0">${esc(theme.extraDeckTitle)}</div>
          </div>
          <div class="tc-grid-3">
            ${theme.extraPositions.map(renderWaitingSlot).join('')}
          </div>
        </div>
      </section>
    `;
  }

  /**
   * Рендерит весь блок Таро: анимационный стол (5 основных + 3 доп. карты),
   * инспектор выбранной карты, краткий разбор всех 8 позиций и подсказку практики.
   */
  function renderTarotSection(spread, opts) {
    if (!spread || !spread.mainCards) return '';
    const options = opts || {};
    const scope = options.scope || 'vis'; // 'vis' | 'adv'
    const activeIdx = options.activeIdx != null ? options.activeIdx : 0;
    const showExtra = options.showExtra !== false;
    const dealAnim = Boolean(options.dealAnim);

    const manaraNoteHtml = spread.showManaraNote && spread.manaraExcerpt ? `
      <div class="tc-manara-note">
        <b>Оптика «Таро Манара»:</b> 3 дополнительные карты ниже читаются через любовную психологию и отношения (как только добавишь полную колоду Манары, подключим и её картинки вторым набором).
      </div>
    ` : '';

    return `
      <section class="tc-section" data-tc-scope="${esc(scope)}">
        <div class="tc-head">
          <div>
            <div class="sec-tag">Шаг 1 · Расклад Таро под твой вопрос · Колода «Магическое таро» (79 карт)</div>
            <h3 class="tc-title">Глубокий расклад <span class="or">5 + 3 карты</span> · ${esc(spread.theme.name)}</h3>
          </div>
          <div class="tc-controls">
            <button type="button" class="btn small ghost js-tc-replay" data-scope="${esc(scope)}" title="Заново показать анимацию выкладки этих же карт">↻ Повторить выкладку</button>
            <button type="button" class="btn small js-tc-reshuffle" data-scope="${esc(scope)}">✦ Новый расклад</button>
          </div>
        </div>

        <div class="tc-table ${dealAnim ? 'tc-shuffling' : ''}" id="tcTable-${esc(scope)}">
          <div class="tc-table-top">
            <div class="tc-deck-pile" title="Колода «Магическое таро» (79 карт)">
              <span class="tc-pile-card c1"></span>
              <span class="tc-pile-card c2"></span>
              <span class="tc-pile-card c3"></span>
              <div class="tc-pile-meta">
                <b>Колода «Магическое таро»</b>
                <span>${spread.savedAt ? `✦ Сохранён под этот запрос · ${esc(spread.savedAt)}` : '5 основных + 3 доп. · нажми на любую карту'}</span>
              </div>
            </div>
            <div class="tc-table-pills">
              <span class="tc-stat-pill">Старших арканов: <b>${spread.stats.majorCount}</b></span>
              <span class="tc-stat-pill">Перевёрнутых: <b>${spread.stats.reversedCount}</b></span>
              ${spread.matrixResonances.length ? `<span class="tc-stat-pill gold">✦ Совпадений с Матрицей: <b>${spread.matrixResonances.length}</b></span>` : ''}
            </div>
          </div>

          <div class="tc-row-label">Основной расклад · 5 глубоких карт по теме запроса</div>
          <div class="tc-grid-5">
            ${spread.mainCards.map(s => renderSlotCardHTML(s, activeIdx, dealAnim)).join('')}
          </div>

          <div class="tc-extra-head">
            <div class="tc-row-label" style="margin:0">${esc(spread.theme.extraDeckTitle)}</div>
            <button type="button" class="tc-toggle-extra js-tc-toggle-extra" data-scope="${esc(scope)}">
              ${showExtra ? 'Свернуть доп. 3 карты' : 'Показать +3 доп. карты'}
            </button>
          </div>
          ${showExtra ? `
            ${manaraNoteHtml}
            <div class="tc-grid-3">
              ${spread.extraCards.map(s => renderSlotCardHTML(s, activeIdx, dealAnim)).join('')}
            </div>
          ` : ''}
        </div>

        <div class="tc-answer-box">
          <div class="tc-sum-kicker">Ответ Таро на твой вопрос и как выйти из ситуации</div>
          <div class="tc-ans-block">
            <div class="tc-ans-lbl">1 · Прямой ответ расклада</div>
            <p>${esc(spread.verdict.directAnswer)}</p>
          </div>
          <div class="tc-ans-block">
            <div class="tc-ans-lbl">2 · Почему возник затык и что держит ситуацию</div>
            <p>${esc(spread.verdict.whyBlocked)}</p>
          </div>
          <div class="tc-ans-block tc-ans-exit">
            <div class="tc-ans-lbl">3 · Как выйти из ситуации (4 конкретных шага по картам)</div>
            <ol class="tc-exit-steps">
              ${spread.verdict.exitSteps.map(st => `<li><b>${esc(st.title)}:</b> ${esc(st.text)}</li>`).join('')}
            </ol>
          </div>
          <div class="tc-ans-block">
            <div class="tc-ans-lbl">4 · Куда всё развернётся и на что опереться</div>
            <p>${esc(spread.verdict.outcomeVector)}</p>
            <p class="tc-sum-suit">${esc(spread.stats.dominantSuitText)}</p>
            ${spread.verdict.resonanceNote ? `<p class="tc-sum-res">${esc(spread.verdict.resonanceNote)}</p>` : ''}
          </div>
          ${spread.planetaryPlan && spread.planetaryPlan.length ? `
            <div class="tc-ans-block tc-ans-planets">
              <div class="tc-ans-lbl">5 · Планетарная настройка и мягкие практики под этот расклад</div>
              <div class="tc-planets-strip">
                ${spread.planetaryPlan.map(item => `
                  <div class="tc-pl-chip">
                    <div class="tc-pl-head"><b>☉ ${esc(item.planet.name)}</b> <span>(${esc(item.cards.join(', '))}) · ${esc(item.planet.day)}</span></div>
                    <div class="tc-pl-txt">${esc(item.planet.practices[0])}. ${esc(item.planet.practices[1])}.</div>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>

        <div class="tc-cards-reading-list">
          <div class="tc-list-divider">Подробный разбор 5 основных карт</div>
          ${spread.mainCards.map(s => renderCardFullBlock(s, scope, Number(activeIdx) === s.index)).join('')}
          ${showExtra ? `
            <div class="tc-list-divider" style="margin-top:20px">${esc(spread.theme.extraDeckTitle)}</div>
            ${spread.extraCards.map(s => renderCardFullBlock(s, scope, Number(activeIdx) === s.index)).join('')}
          ` : ''}
        </div>
      </section>
    `;
  }

  /**
   * Рендерит итоговый блок синтеза в кипе: Таро + Хорар + Матрица
   */
  function renderTriadSynthesisBlock(synthesis) {
    if (!synthesis) return '';
    return `
      <section class="triad-syn-sec">
        <div class="triad-syn-head">
          <div class="sec-tag">Шаг 4 · Объяснение в связке · ${esc(synthesis.layers.join(' + '))}</div>
          <h3>${esc(synthesis.convergenceTitle)}</h3>
          <p class="triad-syn-lead">${esc(synthesis.convergenceText)}</p>
        </div>

        <div class="triad-syn-grid">
          <div class="triad-card">
            <div class="triad-kicker">1 · Пересечение Таро и твоей Матрицы</div>
            <ul class="triad-list">
              ${synthesis.resLines.map(x => `<li>${esc(x)}</li>`).join('')}
            </ul>
          </div>
          <div class="triad-card">
            <div class="triad-kicker">2 · Темп и сроки (Таро + Хорар + цикл года)</div>
            <ul class="triad-list">
              ${synthesis.timingParts.map(x => `<li>${esc(x)}</li>`).join('')}
            </ul>
          </div>
        </div>

        <div class="triad-actions">
          <div class="triad-kicker">3 · Главные решения на стыке трёх систем</div>
          <ol class="triad-ol">
            ${synthesis.actions.map(a => `<li>${esc(a)}</li>`).join('')}
          </ol>
        </div>
      </section>
    `;
  }

  // Текст для кнопки «Копировать весь разбор»
  function spreadToPlainText(spread, synthesis) {
    if (!spread) return '';
    const v = spread.verdict;
    const lines = [
      `РАСКЛАД ТАРО (${spread.theme.name} · 5 основных + 3 доп. карты):`,
      v ? `ПРЯМОЙ ОТВЕТ: ${v.directAnswer}` : spread.tarotPlainSummary,
      ...(v ? [
        `ПОЧЕМУ ЗАТЫК: ${v.whyBlocked}`,
        'КАК ВЫЙТИ ИЗ СИТУАЦИИ:',
        ...v.exitSteps.map((st, i) => `${i + 1}. ${st.title}: ${st.text}`),
        `ИТОГ И ОПОРА: ${v.outcomeVector}`,
      ] : []),
      '',
      'Основные 5 карт:',
      ...spread.mainCards.map(s => `${s.position.n}. ${s.position.label} - ${s.card.name} (${s.orientationLabel}): ${s.customReading && s.customReading.personalAnswer ? s.customReading.personalAnswer : fullCleanText(s.reading.sphereText || s.reading.general)} Совет: ${s.actionGuidance}${s.reflectionQuestion ? ` Вопрос к себе: ${s.reflectionQuestion}` : ''}`),
      '',
      'Дополнительные 3 карты:',
      ...spread.extraCards.map(s => `${s.position.n}. ${s.position.label} - ${s.card.name} (${s.orientationLabel}): ${s.customReading && s.customReading.personalAnswer ? s.customReading.personalAnswer : fullCleanText(s.reading.sphereText || s.reading.general)} Совет: ${s.actionGuidance}${s.reflectionQuestion ? ` Вопрос к себе: ${s.reflectionQuestion}` : ''}`),
    ];
    if (synthesis) {
      lines.push('', 'ЕДИНЫЙ СИНТЕЗ (ТАРО + ХОРАР + МАТРИЦА):', synthesis.convergenceTitle, synthesis.convergenceText, ...synthesis.resLines, ...synthesis.timingParts);
    }
    return lines.join('\n');
  }

  // После вставки HTML с dealAnim=true запускает плавный переход в is-revealed
  // и мягкое раскрытие остального разбора после переворота карт
  function triggerDealAnimation(scope) {
    if (typeof document === 'undefined') return;
    const table = document.getElementById('tcTable-' + scope);
    if (!table) return;
    const slots = table.querySelectorAll('.tc-slot.is-dealing');
    if (!slots.length) return;
    void table.offsetWidth;
    requestAnimationFrame(() => {
      slots.forEach(el => {
        el.classList.add('is-flying');
      });
      setTimeout(() => {
        table.classList.remove('tc-shuffling');
      }, 650);
      const afterBlocks = document.querySelectorAll(`.tc-after-reveal[data-reveal-scope="${scope}"]`);
      if (afterBlocks.length) {
        setTimeout(() => {
          afterBlocks.forEach(b => b.classList.add('is-open'));
        }, 1650);
      }
    });
  }

  global.TarotSpread = {
    ensureDeck,
    setDeckForTest,
    detectTarotTheme,
    drawSpread,
    buildPresetSpread,
    saveSpread,
    loadSavedSpread,
    clearSavedSpread,
    makeStorageKey,
    buildTriadSynthesis,
    renderClosedTarotTable,
    renderTarotSection,
    renderTriadSynthesisBlock,
    spreadToPlainText,
    triggerDealAnimation,
  };
})(typeof window !== 'undefined' ? window : globalThis);
