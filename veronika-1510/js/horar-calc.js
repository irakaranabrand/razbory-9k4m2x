/**
 * Движок хорарной астрологии.
 * - Точные астрономические эфемериды через Astronomy Engine (VSOP87 / ELP2000)
 * - Система домов: Плацидус (с резервом Порфирия выше 66° широты)
 * - Истинные Лунные узлы (True Node)
 * - Планеты Септенера как управители + Уран/Нептун/Плутон как доп. смыслы + Фортуна
 * - Эссенциальные достоинства (слайды 15-18), рецепции, сожжение/казими, Луна без курса,
 *   сходящиеся/расходящиеся аспекты, передача/собирание/прерывание света, звёзды, антисы и сроки.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./astronomy.browser.min.js'));
  } else {
    root.HorarCalc = factory(root.Astronomy);
  }
}(typeof self !== 'undefined' ? self : this, function (Astronomy) {
  'use strict';

  const D2R = Math.PI / 180;
  const R2D = 180 / Math.PI;
  const norm360 = (x) => ((x % 360) + 360) % 360;

  // =========================================================================
  // СПРАВОЧНИК ГОРОДОВ (РФ, СНГ, ПОПУЛЯРНЫЕ ГОРОДА МИРА)
  // =========================================================================
  const CITIES = [
    { name: 'Рабочий посёлок Софрино', lat: 56.1333, lon: 37.9333, tz: 3 },
    { name: 'Софрино', lat: 56.1333, lon: 37.9333, tz: 3 },
    { name: 'Москва', lat: 55.7558, lon: 37.6173, tz: 3 },
    { name: 'Санкт-Петербург', lat: 59.9343, lon: 30.3351, tz: 3 },
    { name: 'Краснодар', lat: 45.0355, lon: 38.9753, tz: 3 },
    { name: 'Сочи', lat: 43.5855, lon: 39.7231, tz: 3 },
    { name: 'Геленджик', lat: 44.5778, lon: 38.0803, tz: 3 },
    { name: 'Ильский', lat: 44.8461, lon: 38.5753, tz: 3 },
    { name: 'Екатеринбург', lat: 56.8389, lon: 60.6057, tz: 5 },
    { name: 'Новосибирск', lat: 55.0084, lon: 82.9357, tz: 7 },
    { name: 'Казань', lat: 55.7961, lon: 49.1064, tz: 3 },
    { name: 'Нижний Новгород', lat: 56.3358, lon: 44.0000, tz: 3 },
    { name: 'Ульяновск', lat: 54.3214, lon: 48.3856, tz: 4 },
    { name: 'Пермь', lat: 57.9972, lon: 56.2353, tz: 5 },
    { name: 'Самара', lat: 53.1959, lon: 50.1002, tz: 4 },
    { name: 'Ростов-на-Дону', lat: 47.2357, lon: 39.7015, tz: 3 },
    { name: 'Уфа', lat: 54.7388, lon: 55.9721, tz: 5 },
    { name: 'Челябинск', lat: 55.1644, lon: 61.4368, tz: 5 },
    { name: 'Омск', lat: 54.9885, lon: 73.3242, tz: 6 },
    { name: 'Красноярск', lat: 56.0153, lon: 92.8932, tz: 7 },
    { name: 'Воронеж', lat: 51.6720, lon: 39.1843, tz: 3 },
    { name: 'Волгоград', lat: 48.7080, lon: 44.5133, tz: 3 },
    { name: 'Саратов', lat: 51.5336, lon: 46.0343, tz: 4 },
    { name: 'Тюмень', lat: 57.1522, lon: 65.5272, tz: 5 },
    { name: 'Тольятти', lat: 53.5078, lon: 49.4204, tz: 4 },
    { name: 'Ижевск', lat: 56.8527, lon: 53.2115, tz: 4 },
    { name: 'Барнаул', lat: 53.3548, lon: 83.7698, tz: 7 },
    { name: 'Иркутск', lat: 52.2869, lon: 104.3050, tz: 8 },
    { name: 'Хабаровск', lat: 48.4802, lon: 135.0719, tz: 10 },
    { name: 'Владивосток', lat: 43.1155, lon: 131.8855, tz: 10 },
    { name: 'Ярославль', lat: 57.6261, lon: 39.8845, tz: 3 },
    { name: 'Махачкала', lat: 42.9849, lon: 47.5047, tz: 3 },
    { name: 'Томск', lat: 56.4846, lon: 84.9476, tz: 7 },
    { name: 'Оренбург', lat: 51.7682, lon: 55.0969, tz: 5 },
    { name: 'Кемерово', lat: 55.3549, lon: 86.0873, tz: 7 },
    { name: 'Новокузнецк', lat: 53.7596, lon: 87.1216, tz: 7 },
    { name: 'Рязань', lat: 54.6292, lon: 39.7369, tz: 3 },
    { name: 'Астрахань', lat: 46.3479, lon: 48.0336, tz: 4 },
    { name: 'Набережные Челны', lat: 55.7436, lon: 52.3958, tz: 3 },
    { name: 'Пенза', lat: 53.1951, lon: 45.0183, tz: 3 },
    { name: 'Липецк', lat: 52.6088, lon: 39.5992, tz: 3 },
    { name: 'Киров', lat: 58.6036, lon: 49.6680, tz: 3 },
    { name: 'Чебоксары', lat: 56.1439, lon: 47.2489, tz: 3 },
    { name: 'Калининград', lat: 54.7104, lon: 20.4522, tz: 2 },
    { name: 'Тула', lat: 54.1931, lon: 37.6173, tz: 3 },
    { name: 'Ставрополь', lat: 45.0445, lon: 41.9690, tz: 3 },
    { name: 'Курск', lat: 51.7304, lon: 36.1926, tz: 3 },
    { name: 'Тверь', lat: 56.8587, lon: 35.9176, tz: 3 },
    { name: 'Белгород', lat: 50.5954, lon: 36.5873, tz: 3 },
    { name: 'Брянск', lat: 53.2436, lon: 34.3634, tz: 3 },
    { name: 'Иваново', lat: 57.0004, lon: 40.9739, tz: 3 },
    { name: 'Сургут', lat: 61.2540, lon: 73.3962, tz: 5 },
    { name: 'Архангельск', lat: 64.5399, lon: 40.5152, tz: 3 },
    { name: 'Симферополь', lat: 44.9521, lon: 34.1024, tz: 3 },
    { name: 'Севастополь', lat: 44.6167, lon: 33.5254, tz: 3 },
    { name: 'Минск', lat: 53.9006, lon: 27.5590, tz: 3 },
    { name: 'Гомель', lat: 52.4345, lon: 30.9754, tz: 3 },
    { name: 'Алматы', lat: 43.2220, lon: 76.8512, tz: 5 },
    { name: 'Астана', lat: 51.1694, lon: 71.4491, tz: 5 },
    { name: 'Шымкент', lat: 42.3417, lon: 69.5901, tz: 5 },
    { name: 'Ташкент', lat: 41.2995, lon: 69.2401, tz: 5 },
    { name: 'Бишкек', lat: 42.8746, lon: 74.5698, tz: 6 },
    { name: 'Тбилиси', lat: 41.7151, lon: 44.8271, tz: 4 },
    { name: 'Батуми', lat: 41.6168, lon: 41.6367, tz: 4 },
    { name: 'Ереван', lat: 40.1792, lon: 44.4991, tz: 4 },
    { name: 'Баку', lat: 40.4093, lon: 49.8671, tz: 4 },
    { name: 'Кишинёв', lat: 47.0105, lon: 28.8638, tz: 2 },
    { name: 'Киев', lat: 50.4501, lon: 30.5234, tz: 2 },
    { name: 'Одесса', lat: 46.4825, lon: 30.7233, tz: 2 },
    { name: 'Дубай', lat: 25.2048, lon: 55.2708, tz: 4 },
    { name: 'Абу-Даби', lat: 24.4539, lon: 54.3773, tz: 4 },
    { name: 'Стамбул', lat: 41.0082, lon: 28.9784, tz: 3 },
    { name: 'Анталья', lat: 36.8969, lon: 30.7133, tz: 3 },
    { name: 'Аланья', lat: 36.5444, lon: 31.9954, tz: 3 },
    { name: 'Лимасол', lat: 34.7071, lon: 33.0226, tz: 2 },
    { name: 'Денпасар (Бали)', lat: -8.6500, lon: 115.2167, tz: 8 },
    { name: 'Пхукет', lat: 7.8804, lon: 98.3923, tz: 7 },
    { name: 'Бангкок', lat: 13.7563, lon: 100.5018, tz: 7 },
    { name: 'Белград', lat: 44.7866, lon: 20.4489, tz: 1 },
    { name: 'Будва', lat: 42.2911, lon: 18.8403, tz: 1 },
    { name: 'Варшава', lat: 52.2297, lon: 21.0122, tz: 1 },
    { name: 'Прага', lat: 50.0755, lon: 14.4378, tz: 1 },
    { name: 'Берлин', lat: 52.5200, lon: 13.4050, tz: 1 },
    { name: 'Мюнхен', lat: 48.1351, lon: 11.5820, tz: 1 },
    { name: 'Париж', lat: 48.8566, lon: 2.3522, tz: 1 },
    { name: 'Лондон', lat: 51.5074, lon: -0.1278, tz: 0 },
    { name: 'Мадрид', lat: 40.4168, lon: -3.7038, tz: 1 },
    { name: 'Барселона', lat: 41.3851, lon: 2.1734, tz: 1 },
    { name: 'Рим', lat: 41.9028, lon: 12.4964, tz: 1 },
    { name: 'Милан', lat: 45.4642, lon: 9.1900, tz: 1 },
    { name: 'Тель-Авив', lat: 32.0853, lon: 34.7818, tz: 2 },
    { name: 'Нью-Йорк', lat: 40.7128, lon: -74.0060, tz: -5 },
    { name: 'Майами', lat: 25.7617, lon: -80.1918, tz: -5 },
    { name: 'Лос-Анджелес', lat: 34.0522, lon: -118.2437, tz: -8 },
    { name: 'Торонто', lat: 43.6532, lon: -79.3832, tz: -5 },
    { name: 'Токио', lat: 35.6762, lon: 139.6503, tz: 9 },
    { name: 'Сингапур', lat: 1.3521, lon: 103.8198, tz: 8 },
  ];

  // =========================================================================
  // ЗНАКИ ЗОДИАКА, ДОСТОИНСТВА И ТЕРМЫ (СЛАЙДЫ 14-18)
  // =========================================================================
  const SIGNS = [
    { idx: 0, id: 'aries',       name: 'Овен',     gen: 'Овна',     prep: 'Овне',      sym: '♈\uFE0E', elem: 'fire',  qual: 'cardinal', gender: 'm', fertile: 'neutral', voice: 'half',  ruler: 'Mars',    exalt: 'Sun',     detriment: 'Venus',   fall: 'Saturn'  },
    { idx: 1, id: 'taurus',      name: 'Телец',    gen: 'Тельца',   prep: 'Тельце',    sym: '♉\uFE0E', elem: 'earth', qual: 'fixed',    gender: 'f', fertile: 'neutral', voice: 'half',  ruler: 'Venus',   exalt: 'Moon',    detriment: 'Mars',    fall: null      },
    { idx: 2, id: 'gemini',      name: 'Близнецы', gen: 'Близнецов',prep: 'Близнецах', sym: '♊\uFE0E', elem: 'air',   qual: 'mutable',  gender: 'm', fertile: 'barren',  voice: 'loud',  ruler: 'Mercury', exalt: null,      detriment: 'Jupiter', fall: null      },
    { idx: 3, id: 'cancer',      name: 'Рак',      gen: 'Рака',     prep: 'Раке',      sym: '♋\uFE0E', elem: 'water', qual: 'cardinal', gender: 'f', fertile: 'fertile', voice: 'mute',  ruler: 'Moon',    exalt: 'Jupiter', detriment: 'Saturn',  fall: 'Mars'    },
    { idx: 4, id: 'leo',         name: 'Лев',      gen: 'Льва',     prep: 'Льве',      sym: '♌\uFE0E', elem: 'fire',  qual: 'fixed',    gender: 'm', fertile: 'barren',  voice: 'half',  ruler: 'Sun',     exalt: null,      detriment: 'Saturn',  fall: null      },
    { idx: 5, id: 'virgo',       name: 'Дева',     gen: 'Девы',     prep: 'Деве',      sym: '♍\uFE0E', elem: 'earth', qual: 'mutable',  gender: 'f', fertile: 'barren',  voice: 'loud',  ruler: 'Mercury', exalt: 'Mercury', detriment: 'Jupiter', fall: 'Venus'   },
    { idx: 6, id: 'libra',       name: 'Весы',     gen: 'Весов',    prep: 'Весах',     sym: '♎\uFE0E', elem: 'air',   qual: 'cardinal', gender: 'm', fertile: 'neutral', voice: 'loud',  ruler: 'Venus',   exalt: 'Saturn',  detriment: 'Mars',    fall: 'Sun'     },
    { idx: 7, id: 'scorpio',     name: 'Скорпион', gen: 'Скорпиона',prep: 'Скорпионе', sym: '♏\uFE0E', elem: 'water', qual: 'fixed',    gender: 'f', fertile: 'fertile', voice: 'mute',  ruler: 'Mars',    exalt: null,      detriment: 'Venus',   fall: 'Moon'    },
    { idx: 8, id: 'sagittarius', name: 'Стрелец',  gen: 'Стрельца', prep: 'Стрельце',  sym: '♐\uFE0E', elem: 'fire',  qual: 'mutable',  gender: 'm', fertile: 'neutral', voice: 'half',  ruler: 'Jupiter', exalt: null,      detriment: 'Mercury', fall: null      },
    { idx: 9, id: 'capricorn',   name: 'Козерог',  gen: 'Козерога', prep: 'Козероге',  sym: '♑\uFE0E', elem: 'earth', qual: 'cardinal', gender: 'f', fertile: 'neutral', voice: 'quiet', ruler: 'Saturn',  exalt: 'Mars',    detriment: 'Moon',    fall: 'Jupiter' },
    { idx: 10, id: 'aquarius',   name: 'Водолей',  gen: 'Водолея',  prep: 'Водолее',   sym: '♒\uFE0E', elem: 'air',   qual: 'fixed',    gender: 'm', fertile: 'neutral', voice: 'quiet', ruler: 'Saturn',  exalt: null,      detriment: 'Sun',     fall: null      },
    { idx: 11, id: 'pisces',     name: 'Рыбы',     gen: 'Рыб',      prep: 'Рыбах',     sym: '♓\uFE0E', elem: 'water', qual: 'mutable',  gender: 'f', fertile: 'fertile', voice: 'mute',  ruler: 'Jupiter', exalt: 'Venus',   detriment: 'Mercury', fall: 'Mercury' },
  ];

  // Триплицитеты по Птолемею (слайд 15) и Дорофею (слайд 16)
  const TRIPLICITY_PTOLEMY = {
    fire:  { day: 'Sun',     night: 'Jupiter' },
    earth: { day: 'Venus',   night: 'Moon'    },
    air:   { day: 'Saturn',  night: 'Mercury' },
    water: { day: 'Mars',    night: 'Mars'    },
  };
  const TRIPLICITY_DOROTHEUS = {
    fire:  { day: 'Sun',     night: 'Jupiter', common: 'Saturn'  },
    earth: { day: 'Venus',   night: 'Moon',    common: 'Mars'    },
    air:   { day: 'Saturn',  night: 'Mercury', common: 'Jupiter' },
    water: { day: 'Venus',   night: 'Mars',    common: 'Moon'    },
  };

  // Египетские термы строго со слайда 15
  const EGYPTIAN_TERMS = [
    [['Jupiter',6],['Venus',14],['Mercury',21],['Mars',26],['Saturn',30]],   // Aries
    [['Venus',8],['Mercury',15],['Jupiter',22],['Saturn',26],['Mars',30]],   // Taurus
    [['Mercury',7],['Jupiter',14],['Venus',22],['Saturn',26],['Mars',30]],   // Gemini
    [['Mars',6],['Jupiter',13],['Mercury',20],['Venus',27],['Saturn',30]],   // Cancer
    [['Saturn',6],['Mercury',13],['Venus',19],['Jupiter',25],['Mars',30]],   // Leo
    [['Mercury',7],['Venus',13],['Jupiter',18],['Saturn',24],['Mars',30]],   // Virgo
    [['Saturn',6],['Venus',11],['Jupiter',19],['Mercury',24],['Mars',30]],   // Libra
    [['Mars',6],['Jupiter',14],['Venus',21],['Mercury',27],['Saturn',30]],   // Scorpio
    [['Jupiter',8],['Venus',14],['Mercury',19],['Saturn',25],['Mars',30]],   // Sagittarius
    [['Venus',6],['Mercury',12],['Jupiter',19],['Mars',25],['Saturn',30]],   // Capricorn
    [['Saturn',6],['Mercury',12],['Venus',20],['Jupiter',25],['Mars',30]],   // Aquarius
    [['Venus',8],['Jupiter',14],['Mercury',20],['Mars',26],['Saturn',30]],   // Pisces
  ];

  // Халдейский ряд фасов (деканов по 10°, начиная с 0° Овна = Марс)
  const CHALDEAN_ORDER = ['Mars', 'Sun', 'Venus', 'Mercury', 'Moon', 'Saturn', 'Jupiter'];

  const PLANET_META = {
    Sun:       { id: 'Sun',       name: 'Солнце',        sym: '☉', septener: true,  avgSpeed: 0.9856, statSpeed: 0.0,   color: '#FFBA1F', style: 'yellow', desc: 'Жизненная сила, ясность, статус, в любви - физическая сторона мужчины' },
    Moon:      { id: 'Moon',      name: 'Луна',          sym: '☽', septener: true,  avgSpeed: 13.176, statSpeed: 0.0,   color: '#BAE6FD', style: 'cyan',   desc: 'Сердце, эмоции и главный двигатель хода событий в хораре' },
    Mercury:   { id: 'Mercury',   name: 'Меркурий',      sym: '☿', septener: true,  avgSpeed: 1.383,  statSpeed: 0.08,  color: '#A78BFA', style: 'soft',   desc: 'Документы, переговоры, договоры, информация, торговля, посредники' },
    Venus:     { id: 'Venus',     name: 'Венера',        sym: '♀', septener: true,  avgSpeed: 1.2,    statSpeed: 0.05,  color: '#F472B6', style: 'pink',   desc: 'Любовь, согласие, красота, выгода, в любви - женская природа' },
    Mars:      { id: 'Mars',      name: 'Марс',          sym: '♂', septener: true,  avgSpeed: 0.524,  statSpeed: 0.03,  color: '#EF4444', style: 'red',    desc: 'Действие, напор, конфликт, хирургия, развод, страсть' },
    Jupiter:   { id: 'Jupiter',   name: 'Юпитер',        sym: '♃', septener: true,  avgSpeed: 0.083,  statSpeed: 0.01,  color: '#F59E0B', style: 'gold',   desc: 'Рост, щедрость, удача, покровители, крупные деньги и учителя' },
    Saturn:    { id: 'Saturn',    name: 'Сатурн',        sym: '♄', septener: true,  avgSpeed: 0.033,  statSpeed: 0.005, color: '#94A3B8', style: 'indigo', desc: 'Ограничения, сроки, фундамент, дисциплина, недвижимость, проверка' },
    Uranus:    { id: 'Uranus',    name: 'Уран',          sym: '♅', septener: false, avgSpeed: 0.012,  statSpeed: 0.002, color: '#38BDF8', style: 'cyan',   desc: 'Высшая планета (доп. фон): резкие перемены, развод, переезд, нестабильность' },
    Neptune:   { id: 'Neptune',   name: 'Нептун',        sym: '♆', septener: false, avgSpeed: 0.006,  statSpeed: 0.001, color: '#818CF8', style: 'purple', desc: 'Высшая планета (доп. фон): туман, иллюзии, недосказанность или обман' },
    Pluto:     { id: 'Pluto',     name: 'Плутон',        sym: '♇', septener: false, avgSpeed: 0.004,  statSpeed: 0.001, color: '#C084FC', style: 'purple', desc: 'Высшая планета (доп. фон): жёсткая трансформация, давление, кризис' },
    TrueNode:  { id: 'TrueNode',  name: 'Северный узел', sym: '☊', septener: false, avgSpeed: -0.053, statSpeed: 0.0,   color: '#4ADE80', style: 'green',  desc: 'Истинный Северный узел: помощь, усиление и улучшение ситуации' },
    SouthNode: { id: 'SouthNode', name: 'Южный узел',    sym: '☋', septener: false, avgSpeed: -0.053, statSpeed: 0.0,   color: '#FB923C', style: 'orange', desc: 'Истинный Южный узел: ущерб, ослабление и утечка ресурса' },
    Fortuna:   { id: 'Fortuna',   name: 'Фортуна',       sym: '⊗', septener: false, avgSpeed: 0,      statSpeed: 0.0,   color: '#FDE68A', style: 'gold',   desc: 'Парс Фортуны (Asc + Луна - Солнце): главная ценность и сокровище кверента' },
  };

  const SEPTENER_IDS = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];
  const ALL_BODY_IDS = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];

  // Неподвижные звёзды со слайда 30 (долготы эпохи 2026)
  const FIXED_STARS = [
    { name: 'Алголь',        lon: 30 + 26.4,  sign: '26° Тельца',   meaning: 'Потеря головы (часто метафорическая), злополучная звезда', nature: 'bad' },
    { name: 'Альциона',      lon: 30 + 30.0,  sign: '29° Тельца',   meaning: 'Сожаление, раскаяние, уязвимость зрения', nature: 'bad' },
    { name: 'Альдебаран',    lon: 60 + 10.1,  sign: '9° Близнецов', meaning: 'Начало нового цикла, честный успех', nature: 'good' },
    { name: 'Регул',         lon: 120 + 30.0, sign: '29° Льва',     meaning: 'Материальный и карьерный успех (не гарантирует личного счастья)', nature: 'good' },
    { name: 'Виндемиатрикс', lon: 180 + 10.2, sign: '10° Весов',    meaning: 'Вред, разрыв отношений, опасность', nature: 'bad' },
    { name: 'Спика',         lon: 180 + 24.1, sign: '23° Весов',    meaning: 'Покровительство, защита, счастье (без акцента на деньгах)', nature: 'good' },
    { name: 'Антарес',       lon: 240 + 10.1, sign: '9° Стрельца',  meaning: 'Распад, завершение цикла', nature: 'bad' },
  ];

  const HOUSE_MEANINGS = {
    1:  { name: '1 дом',  strength: 'угловой (сильный)',    short: 'Кверент, его состояние, безопасность, вариант «как есть»', room: 'Входная дверь, прихожая, личное место' },
    2:  { name: '2 дом',  strength: 'последующий (средний)',short: 'Деньги кверента, имущество, вклады, потерянные вещи', room: 'Кухня, кладовая, шкаф' },
    3:  { name: '3 дом',  strength: 'падающий (средний)',   short: 'Документы, письма, поездки рядом, братья/сёстры, соседи', room: 'Коридор, лестница, проходное место, место учёбы' },
    4:  { name: '4 дом',  strength: 'угловой (сильный)',    short: 'Недвижимость, дом, родители, родина, исход дела', room: 'Жилая комната, подвал, комната старших' },
    5:  { name: '5 дом',  strength: 'последующий (средний)',short: 'Дети, беременность, удовольствия, творчество, прибыль от недвижимости', room: 'Детская, комната отдыха и игр' },
    6:  { name: '6 дом',  strength: 'падающий (слабый)',    short: 'Болезни, наёмные работники, подчинённые, домашние животные', room: 'Подсобка, место для инструментов или питомца, гараж' },
    7:  { name: '7 дом',  strength: 'угловой (сильный)',    short: 'Партнёр, брак, клиенты, конкуренты, вторая сторона сделки, перемены', room: 'Комната или личное место партнёра' },
    8:  { name: '8 дом',  strength: 'последующий (слабый)', short: 'Деньги партнёра/клиентов, прибыль от сделки, долги, наследство, тревоги', room: 'Санузел, мусорка' },
    9:  { name: '9 дом',  strength: 'падающий (средний)',   short: 'Дальние поездки, заграница, высшее обучение, учитель, сны, письма от других', room: 'Рабочий кабинет, коридор 2 этажа' },
    10: { name: '10 дом', strength: 'угловой (сильный)',    short: 'Работа, карьера, бизнес, статус, начальник, судья, стоимость недвижимости', room: 'Гостиная, парадная комната, верхний этаж/чердак' },
    11: { name: '11 дом', strength: 'последующий (средний)',short: 'Зарплата и доход от работы, друзья, покровители, надежды и желания', room: 'Гостевая комната' },
    12: { name: '12 дом', strength: 'падающий (слабый)',    short: 'Тайны, скрытые враги, саморазрушение, фобии, ограничения', room: 'Чулан, кладовка, гараж' },
  };

  const ASPECT_DEFS = [
    { id: 'conjunction', angle: 0,   sym: '☌', name: 'Соединение', signDiffs: [0],     tone: 'pos',  meaning: 'Да! Прямое слияние и запуск события' },
    { id: 'sextile',     angle: 60,  sym: '⚹', name: 'Секстиль',   signDiffs: [2, 10], tone: 'pos',  meaning: 'Благоприятная возможность («недотрин» - нужна лёгкая инициатива)' },
    { id: 'square',      angle: 90,  sym: '□', name: 'Квадрат',    signDiffs: [3, 9],  tone: 'hard', meaning: 'Событие возможно, но через трудности, препятствия и задержку' },
    { id: 'trine',       angle: 120, sym: '△', name: 'Трин',       signDiffs: [4, 8],  tone: 'pos',  meaning: 'Событие складывается легко и гармонично' },
    { id: 'opposition',  angle: 180, sym: '☍', name: 'Оппозиция',  signDiffs: [6],     tone: 'neg',  meaning: '«Игра не стоит свеч»: соединятся чтобы разойтись или пожалеют о случившемся' },
  ];

  // =========================================================================
  // ПАРСИНГ ДАТЫ И ВРЕМЕНИ (ЦИФРАМИ, БЕЗ КАЛЕНДАРИКА)
  // =========================================================================
  function parseDateRu(str) {
    const m = String(str || '').trim().match(/^(\d{1,2})[.\-\/](\d{1,2})[.\-\/](\d{4})$/);
    if (!m) return null;
    const day = Number(m[1]), month = Number(m[2]), year = Number(m[3]);
    if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1900 || year > 2100) return null;
    const dt = new Date(Date.UTC(year, month - 1, day));
    if (dt.getUTCDate() !== day || dt.getUTCMonth() !== month - 1) return null;
    return {
      day, month, year,
      formatted: `${String(day).padStart(2, '0')}.${String(month).padStart(2, '0')}.${year}`
    };
  }

  function parseTimeRu(str) {
    const m = String(str || '').trim().match(/^(\d{1,2})[:.\-\s](\d{1,2})(?:[:.\-\s](\d{1,2}))?$/);
    if (!m) return null;
    const hour = Number(m[1]), minute = Number(m[2]), second = m[3] !== undefined ? Number(m[3]) : 0;
    if (hour < 0 || hour > 23 || minute < 0 || minute > 59 || second < 0 || second > 59) return null;
    return {
      hour, minute, second,
      formatted: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
    };
  }

  function formatDeg(lon) {
    const d = norm360(lon);
    const signIdx = Math.floor(d / 30);
    const rem = d - signIdx * 30;
    const deg = Math.floor(rem);
    const min = Math.floor((rem - deg) * 60);
    const s = SIGNS[signIdx];
    return {
      signIdx,
      sign: s,
      degInSign: rem,
      deg,
      min,
      short: `${deg}°${String(min).padStart(2, '0')}' ${s.sym}`,
      text: `${deg}°${String(min).padStart(2, '0')}' ${s.gen}`,
      textNom: `${deg}°${String(min).padStart(2, '0')}' ${s.name}`,
    };
  }

  function findCity(query) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) return CITIES[0];
    let hit = CITIES.find(c => c.name.toLowerCase() === q);
    if (!hit) hit = CITIES.find(c => c.name.toLowerCase().startsWith(q));
    if (!hit) hit = CITIES.find(c => c.name.toLowerCase().includes(q));
    return hit || null;
  }

  // =========================================================================
  // АСТРОНОМИЧЕСКИЕ РАСЧЁТЫ (ТРОПИЧЕСКИЕ ДОЛГОТЫ, ИСТИННЫЙ УЗЕЛ, ПЛАЦИДУС)
  // =========================================================================
  function eqdToEcliptic(vecEqd, epsDeg) {
    const eps = epsDeg * D2R;
    const x = vecEqd.x;
    const y = vecEqd.y * Math.cos(eps) + vecEqd.z * Math.sin(eps);
    const z = -vecEqd.y * Math.sin(eps) + vecEqd.z * Math.cos(eps);
    return { lon: norm360(Math.atan2(y, x) * R2D), x, y, z };
  }

  function getBodyLon(body, time) {
    const rot = Astronomy.Rotation_EQJ_EQD(time);
    const eps = Astronomy.e_tilt(time).tobl;
    const vecJ = Astronomy.GeoVector(body, time, true);
    const vecD = Astronomy.RotateVector(rot, vecJ);
    return eqdToEcliptic(vecD, eps).lon;
  }

  function getTrueNodeLon(time) {
    const dt = 0.001;
    const rot = Astronomy.Rotation_EQJ_EQD(time);
    const eps = Astronomy.e_tilt(time).tobl;
    const p1 = eqdToEcliptic(Astronomy.RotateVector(rot, Astronomy.GeoMoon(time.AddDays(-dt))), eps);
    const p2 = eqdToEcliptic(Astronomy.RotateVector(rot, Astronomy.GeoMoon(time.AddDays(dt))), eps);
    const p0 = eqdToEcliptic(Astronomy.RotateVector(rot, Astronomy.GeoMoon(time)), eps);
    const vx = p2.x - p1.x, vy = p2.y - p1.y, vz = p2.z - p1.z;
    const hx = p0.y * vz - p0.z * vy;
    const hy = p0.z * vx - p0.x * vz;
    return norm360(Math.atan2(hx, -hy) * R2D);
  }

  function signedAngleDiff(a, b) {
    let d = norm360(a) - norm360(b);
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    return d;
  }

  function calcPlacidusCusps(time, latDeg, lonDeg) {
    const gstHours = Astronomy.SiderealTime(time);
    const ramc = norm360(gstHours * 15 + lonDeg);
    const eps = Astronomy.e_tilt(time).tobl * D2R;
    const phi = latDeg * D2R;
    const ramcR = ramc * D2R;

    let mc = norm360(Math.atan2(Math.sin(ramcR), Math.cos(ramcR) * Math.cos(eps)) * R2D);
    if (Math.cos(mc * D2R) * Math.cos(ramcR) < 0) mc = norm360(mc + 180);
    const asc = norm360(Math.atan2(Math.cos(ramcR), -(Math.sin(ramcR) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps))) * R2D);

    let systemUsed = 'Плацидус';

    function placidusCusp(f, upper) {
      let ra = upper ? norm360(ramc + f * 90) : norm360(ramc + 180 - f * 90);
      for (let i = 0; i < 80; i++) {
        const raR = ra * D2R;
        const tanDec = Math.tan(eps) * Math.sin(raR);
        const arg = Math.tan(phi) * tanDec;
        if (Math.abs(arg) >= 0.9999) return null;
        const ad = Math.asin(arg) * R2D;
        const targetRa = upper
          ? norm360(ramc + f * (90 + ad))
          : norm360(ramc + 180 - f * (90 - ad));
        const diff = signedAngleDiff(targetRa, ra);
        ra = norm360(ra + diff * 0.6);
        if (Math.abs(diff) < 1e-7) break;
      }
      const raR = ra * D2R;
      return norm360(Math.atan2(Math.sin(raR), Math.cos(raR) * Math.cos(eps)) * R2D);
    }

    let c11 = placidusCusp(1 / 3, true);
    let c12 = placidusCusp(2 / 3, true);
    let c2 = placidusCusp(2 / 3, false);
    let c3 = placidusCusp(1 / 3, false);

    // Резерв Порфирия только за полярным кругом, где Плацидус геометрически не существует
    if (c11 === null || c12 === null || c2 === null || c3 === null) {
      systemUsed = 'Порфирий (высокая широта)';
      const ic = norm360(mc + 180);
      const q1 = norm360(ic - asc);
      const q4 = norm360(asc - mc);
      c2 = norm360(asc + q1 / 3);
      c3 = norm360(asc + (2 * q1) / 3);
      c11 = norm360(mc + q4 / 3);
      c12 = norm360(mc + (2 * q4) / 3);
    }

    const cusps = [
      asc,
      c2,
      c3,
      norm360(mc + 180),
      norm360(c11 + 180),
      norm360(c12 + 180),
      norm360(asc + 180),
      norm360(c2 + 180),
      norm360(c3 + 180),
      mc,
      c11,
      c12,
    ];
    return { cusps, asc, mc, dsc: cusps[6], ic: cusps[3], ramc, systemUsed };
  }

  function findHouseOfLon(lon, cusps) {
    const l = norm360(lon);
    for (let i = 0; i < 12; i++) {
      const start = cusps[i];
      const end = cusps[(i + 1) % 12];
      const span = norm360(end - start);
      const dist = norm360(l - start);
      if (dist < span) return i + 1;
    }
    return 1;
  }

  // =========================================================================
  // ДОСТОИНСТВА И РЕЦЕПЦИИ (СЛАЙДЫ 15-19)
  // =========================================================================
  function getTermRuler(signIdx, degInSign) {
    const list = EGYPTIAN_TERMS[signIdx];
    for (const [planet, limit] of list) {
      if (degInSign < limit) return planet;
    }
    return list[list.length - 1][0];
  }

  function getFaceRuler(signIdx, degInSign) {
    const decan = Math.min(2, Math.floor(degInSign / 10));
    const idx = (signIdx * 3 + decan) % 7;
    return CHALDEAN_ORDER[idx];
  }

  function getEssentialDignity(planetId, lon, isDay) {
    if (!SEPTENER_IDS.includes(planetId)) {
      return { score: 0, tags: [], level: 'extra', summary: 'Дополнительный фактор (не управитель)' };
    }
    const f = formatDeg(lon);
    const s = f.sign;
    const tags = [];
    let score = 0;

    if (s.ruler === planetId) { tags.push('Обитель (+5)'); score += 5; }
    if (s.exalt === planetId) { tags.push('Экзальтация (+4)'); score += 4; }
    const tripP = TRIPLICITY_PTOLEMY[s.elem];
    const tripD = TRIPLICITY_DOROTHEUS[s.elem];
    const inTripP = isDay ? tripP.day === planetId : tripP.night === planetId;
    const inTripD = (isDay ? tripD.day === planetId : tripD.night === planetId) || tripD.common === planetId;
    if (inTripP) { tags.push('Триплицитет (+3)'); score += 3; }
    else if (inTripD) { tags.push('Триплицитет по Дорофею (+2)'); score += 2; }

    if (getTermRuler(f.signIdx, f.degInSign) === planetId) { tags.push('Терм (+2)'); score += 2; }
    if (getFaceRuler(f.signIdx, f.degInSign) === planetId) { tags.push('Фас (+1)'); score += 1; }
    if (s.detriment === planetId) { tags.push('Изгнание (-5)'); score -= 5; }
    if (s.fall === planetId) { tags.push('Падение (-4)'); score -= 4; }

    const isPeregrine = tags.length === 0;
    let roleKind = 'neutral'; // benefic | malefic | neutral
    if (s.ruler === planetId || s.exalt === planetId) {
      roleKind = 'benefic';
    } else if (s.detriment === planetId || s.fall === planetId) {
      roleKind = 'malefic';
    } else if (isPeregrine) {
      // Перегрин: Марс/Сатурн - вредитель, Венера/Юпитер - больше благодетель, остальные нейтральные
      if (planetId === 'Mars' || planetId === 'Saturn') {
        tags.push('Перегрин (вредитель по природе)');
        roleKind = 'malefic';
      } else if (planetId === 'Venus' || planetId === 'Jupiter') {
        tags.push('Перегрин (больше благодетель)');
        roleKind = 'benefic';
      } else {
        tags.push('Перегрин (нейтральный, пассивная позиция)');
        roleKind = 'neutral';
      }
    } else if (inTripP || inTripD) {
      roleKind = 'mild_benefic';
    }

    let level = 'neutral';
    if (score >= 4) level = 'strong';
    else if (score >= 1) level = 'moderate';
    else if (score <= -4) level = 'debilitated';
    else if (isPeregrine) level = 'peregrine';

    return {
      score,
      tags,
      isPeregrine,
      roleKind,
      level,
      summary: tags.join(', ')
    };
  }

  // Как planetA относится к planetB (какие достоинства имеет planetB в месте нахождения planetA)
  function getReception(planetA, planetBId, isDay) {
    if (!planetA || !SEPTENER_IDS.includes(planetBId) || planetA.id === planetBId) {
      return { score: 0, label: 'нет рецепции', tone: 'neutral', detail: '' };
    }
    const f = formatDeg(planetA.lon);
    const s = f.sign;
    const hits = [];
    let score = 0;

    if (s.ruler === planetBId) { hits.push('в обители (сильно любит / ценит)'); score += 5; }
    if (s.exalt === planetBId) { hits.push('в экзальтации (превозносит / идеализирует)'); score += 4; }
    const tripP = TRIPLICITY_PTOLEMY[s.elem];
    if ((isDay ? tripP.day : tripP.night) === planetBId) { hits.push('в триплицитете (дружеское тепло)'); score += 3; }
    if (getTermRuler(f.signIdx, f.degInSign) === planetBId) { hits.push('в терме (лёгкая симпатия)'); score += 2; }
    if (getFaceRuler(f.signIdx, f.degInSign) === planetBId) { hits.push('в фасе (поверхностный интерес)'); score += 1; }
    if (s.detriment === planetBId) { hits.push('в изгнании (отторжение / неприятие)'); score -= 5; }
    if (s.fall === planetBId) { hits.push('в падении (разочарование / неприязнь)'); score -= 4; }

    if (!hits.length) return { score: 0, label: 'равнодушие', tone: 'neutral', detail: 'Нет рецепций' };
    const tone = score >= 3 ? 'good' : (score <= -3 ? 'bad' : (score > 0 ? 'mild' : 'neutral'));
    return { score, label: hits[0], tone, detail: hits.join('; ') };
  }

  // =========================================================================
  // АСПЕКТЫ МЕЖДУ ПЛАНЕТАМИ (СЛАЙДЫ 2, 20, 22, 24 + ПРАВИЛА ЛУНЫ БЕЗ КУРСА)
  // =========================================================================
  function calcMajorAspects(planetsMap) {
    const ids = ALL_BODY_IDS;
    const aspects = [];

    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        const p1 = planetsMap[ids[i]];
        const p2 = planetsMap[ids[j]];
        const signDiff = (p2.signIdx - p1.signIdx + 12) % 12;

        // Аспекты формируются только в соответствующих знаках (слайд 20)
        const def = ASPECT_DEFS.find(a => a.signDiffs.includes(signDiff));
        if (!def) continue;

        // Внутри соответствующих знаков сравниваем градусы внутри знака
        const d1 = p1.degInSign;
        const d2 = p2.degInSign;
        const degDiff = Math.abs(d1 - d2);

        // Быстрая планета догоняет медленную?
        const faster = Math.abs(p1.speed) >= Math.abs(p2.speed) ? p1 : p2;
        const slower = faster === p1 ? p2 : p1;

        // Проверка сходимости через фактическое изменение разницы градусов в знаке
        const relSpeed = faster.speed - slower.speed;
        const curDelta = slower.degInSign - faster.degInSign; // сколько градусов до совпадения градусов в знаке
        let applying = false;
        let degToExact = degDiff;
        let daysToExact = null;
        let inSignBeforeExit = false;

        if (Math.abs(relSpeed) > 1e-5) {
          const tDays = curDelta / relSpeed;
          if (tDays >= 0) {
            // Сходящийся: проверяем, не выйдет ли кто-то из знака раньше
            const meetDegFast = faster.degInSign + faster.speed * tDays;
            const meetDegSlow = slower.degInSign + slower.speed * tDays;
            if (meetDegFast >= 0 && meetDegFast <= 30 && meetDegSlow >= 0 && meetDegSlow <= 30) {
              applying = true;
              inSignBeforeExit = true;
              daysToExact = tDays;
              degToExact = Math.abs(faster.speed * tDays);
            }
          }
        }

        // Для расходящегося или не успевшего в знаке: фильтруем слишком далёкие расходящиеся (для высших орб 8°, для Септенера в одном знаке показываем сходящиеся до конца знака и расходящиеся до 10°)
        const bothSeptener = p1.septener && p2.septener;
        const isClose = degDiff <= (bothSeptener ? 10 : 5);
        if (!inSignBeforeExit && !isClose) continue;
        if (!bothSeptener && degDiff > 6) continue;

        aspects.push({
          p1: p1.id,
          p2: p2.id,
          p1Name: p1.name,
          p2Name: p2.name,
          p1Sym: p1.sym,
          p2Sym: p2.sym,
          faster: faster.id,
          slower: slower.id,
          type: def.id,
          angle: def.angle,
          sym: def.sym,
          name: def.name,
          tone: def.tone,
          meaning: def.meaning,
          orb: Number(degDiff.toFixed(2)),
          degToExact: Number(degToExact.toFixed(2)),
          daysToExact: daysToExact !== null ? Number(daysToExact.toFixed(3)) : null,
          applying,
          separating: !applying,
          bothSeptener,
        });
      }
    }

    aspects.sort((a, b) => a.orb - b.orb);
    return aspects;
  }

  // Луна без курса и ближайшие прошлый/будущий аспекты Луны
  function analyzeMoonCourse(planetsMap, aspects) {
    const moon = planetsMap.Moon;
    const degLeftInSign = Number((30 - moon.degInSign).toFixed(2));
    const moonSeptAspects = aspects.filter(a => a.bothSeptener && (a.p1 === 'Moon' || a.p2 === 'Moon'));

    const applyingList = moonSeptAspects
      .filter(a => a.applying)
      .sort((a, b) => a.degToExact - b.degToExact);
    const separatingList = moonSeptAspects
      .filter(a => a.separating)
      .sort((a, b) => a.orb - b.orb);

    const nextAspect = applyingList[0] || null;
    const prevAspect = separatingList[0] || null;

    let vocStatus = 'active';
    let vocLabel = 'Луна активна (есть сходящийся аспект)';
    let vocNote = '';

    if (!nextAspect) {
      if (degLeftInSign < 3) {
        vocStatus = 'changing_sign';
        vocLabel = `Луна в конце знака (${degLeftInSign}° до смены знака)`;
        vocNote = 'До смены знака меньше 3°, поэтому «всё останется как есть» уже не работает - скоро будет смена обстоятельств';
      } else {
        vocStatus = 'voc';
        vocLabel = 'Луна без курса (нет аспектов до конца знака)';
        vocNote = 'Классический признак «всё останется так же, резких перемен не произойдёт» (или беспокойство напрасно)';
      }
    } else if (nextAspect.degToExact > 8) {
      vocStatus = 'delayed';
      vocLabel = `Луна идёт к аспекту через ${nextAspect.degToExact}° (> 8°)`;
      vocNote = 'До конца знака аспект есть, но дальше 8° - событие произойдёт, но не сразу, через длительное время';
    } else {
      const otherId = nextAspect.p1 === 'Moon' ? nextAspect.p2 : nextAspect.p1;
      vocNote = `Ближайший сходящийся аспект: ${nextAspect.name} с ${PLANET_META[otherId].name} через ${nextAspect.degToExact}°`;
    }

    return {
      degLeftInSign,
      vocStatus,
      vocLabel,
      vocNote,
      prevAspect,
      nextAspect,
      applyingList,
      separatingList,
    };
  }

  // =========================================================================
  // ГЛАВНАЯ ФУНКЦИЯ ПОСТРОЕНИЯ ХОРАРНОЙ КАРТЫ
  // =========================================================================
  function buildChart(opts) {
    const parsedDate = parseDateRu(opts.dateStr);
    const parsedTime = parseTimeRu(opts.timeStr);
    if (!parsedDate || !parsedTime) {
      return { error: 'Проверь дату (ДД.ММ.ГГГГ) и время (ЧЧ:ММ)' };
    }

    const tzOffset = Number(opts.tzOffset);
    const lat = Number(opts.lat);
    const lon = Number(opts.lon);
    if (!Number.isFinite(tzOffset) || !Number.isFinite(lat) || !Number.isFinite(lon)) {
      return { error: 'Укажи город или координаты и часовой пояс' };
    }

    const utcMs = Date.UTC(
      parsedDate.year,
      parsedDate.month - 1,
      parsedDate.day,
      parsedTime.hour,
      parsedTime.minute,
      parsedTime.second
    ) - tzOffset * 3600 * 1000;

    const utcDate = new Date(utcMs);
    const time = Astronomy.MakeTime(utcDate);
    const dtHours = 1 / 24;
    const tPrev = time.AddDays(-dtHours);
    const tNext = time.AddDays(dtHours);

    const housesInfo = calcPlacidusCusps(time, lat, lon);
    const cusps = housesInfo.cusps;

    const sunLon = getBodyLon('Sun', time);
    const sunHouse = findHouseOfLon(sunLon, cusps);
    const isDay = sunHouse >= 7 && sunHouse <= 12;

    const planetsMap = {};
    for (const id of ALL_BODY_IDS) {
      const lonNow = getBodyLon(id, time);
      const lonPrev = getBodyLon(id, tPrev);
      const lonNext = getBodyLon(id, tNext);
      const speed = signedAngleDiff(lonNext, lonPrev) * 12; // градусов в сутки
      const meta = PLANET_META[id];
      const f = formatDeg(lonNow);
      const house = findHouseOfLon(lonNow, cusps);
      const retro = id !== 'Sun' && id !== 'Moon' && speed < 0;
      const stationary = meta.statSpeed > 0 && Math.abs(speed) < meta.statSpeed;
      const dignity = getEssentialDignity(id, lonNow, isDay);

      // Антис: зеркально относительно оси 0° Рака - 0° Козерога (слайд 32)
      const antisciaLon = norm360(180 - lonNow);
      const antisciaFmt = formatDeg(antisciaLon);

      // Акцидентальные признаки (слайд 19)
      const accidental = [];
      const hInfo = HOUSE_MEANINGS[house];
      accidental.push(`${house} дом (${hInfo.strength})`);
      if (retro) accidental.push('Ретроградная (возврат / пересмотр / слабость)');
      if (stationary) accidental.push('Стационарная (уязвимость, нет хода)');
      if (f.degInSign >= 27) accidental.push('Конец знака (>27°) - ситуация скоро изменится');

      if (id !== 'Sun') {
        const sunDist = Math.abs(signedAngleDiff(lonNow, sunLon));
        const sameSignAsSun = f.signIdx === Math.floor(sunLon / 30);
        if (sunDist <= 17 / 60) {
          accidental.push('Казими (в сердце Солнца <=17\') - наилучшее усиление');
        } else if (sameSignAsSun && sunDist <= 8) {
          accidental.push(`Сожжение (${sunDist.toFixed(1)}° от Солнца) - сильное повреждение`);
        } else if (Math.abs(sunDist - 180) <= 8) {
          accidental.push('Оппозиция к Солнцу - сильное поражение');
        }
      }

      if (id === 'Moon' && lonNow >= 195 && lonNow <= 225) {
        accidental.push('Сожжённый путь (15° Весов - 15° Скорпиона) - эмоциональная тревожность');
      }

      // Неподвижные звёзды (слайд 30)
      const stars = [];
      for (const st of FIXED_STARS) {
        const dStar = Math.abs(signedAngleDiff(lonNow, st.lon));
        if (dStar <= 1.5) {
          stars.push({ ...st, orb: Number(dStar.toFixed(2)) });
          accidental.push(`Соединение со звездой ${st.name} (${st.meaning})`);
        }
      }

      planetsMap[id] = {
        ...meta,
        lon: lonNow,
        speed: Number(speed.toFixed(4)),
        speedRatio: meta.avgSpeed > 0 ? Number((Math.abs(speed) / meta.avgSpeed).toFixed(2)) : 1,
        retro,
        stationary,
        signIdx: f.signIdx,
        sign: f.sign,
        degInSign: f.degInSign,
        deg: f.deg,
        min: f.min,
        posShort: f.short,
        posText: f.text,
        house,
        houseInfo: hInfo,
        dignity,
        accidental,
        stars,
        antisciaLon,
        antisciaText: antisciaFmt.text,
        combust: id !== 'Sun' && f.signIdx === Math.floor(sunLon / 30) && Math.abs(signedAngleDiff(lonNow, sunLon)) <= 8 && Math.abs(signedAngleDiff(lonNow, sunLon)) > 17 / 60,
        cazimi: id !== 'Sun' && Math.abs(signedAngleDiff(lonNow, sunLon)) <= 17 / 60,
        viaCombusta: id === 'Moon' && lonNow >= 195 && lonNow <= 225,
      };
    }

    // Истинные Лунные узлы
    const nnLon = getTrueNodeLon(time);
    const snLon = norm360(nnLon + 180);
    for (const [id, nLon] of [['TrueNode', nnLon], ['SouthNode', snLon]]) {
      const f = formatDeg(nLon);
      const h = findHouseOfLon(nLon, cusps);
      planetsMap[id] = {
        ...PLANET_META[id],
        lon: nLon,
        speed: -0.053,
        retro: true,
        stationary: false,
        signIdx: f.signIdx,
        sign: f.sign,
        degInSign: f.degInSign,
        deg: f.deg,
        min: f.min,
        posShort: f.short,
        posText: f.text,
        house: h,
        houseInfo: HOUSE_MEANINGS[h],
        dignity: { score: 0, tags: [], level: 'extra', summary: PLANET_META[id].desc },
        accidental: [`${h} дом (${HOUSE_MEANINGS[h].strength})`],
        stars: [],
        antisciaLon: norm360(180 - nLon),
        antisciaText: formatDeg(norm360(180 - nLon)).text,
      };
    }

    // Проверка соединений планет с Узлами (слайд 19)
    for (const id of SEPTENER_IDS) {
      const p = planetsMap[id];
      if (Math.abs(signedAngleDiff(p.lon, nnLon)) <= 3) {
        p.accidental.push('Соединение с Северным узлом - помощь и усиление');
        p.withNorthNode = true;
      }
      if (Math.abs(signedAngleDiff(p.lon, snLon)) <= 3) {
        p.accidental.push('Соединение с Южным узлом - ущерб и ослабление');
        p.withSouthNode = true;
      }
    }

    // Парс Фортуны по формуле со слайда 31 (Asc + Луна - Солнце)
    const fortLon = norm360(housesInfo.asc + planetsMap.Moon.lon - planetsMap.Sun.lon);
    const fortF = formatDeg(fortLon);
    const fortH = findHouseOfLon(fortLon, cusps);
    planetsMap.Fortuna = {
      ...PLANET_META.Fortuna,
      lon: fortLon,
      speed: 0,
      retro: false,
      stationary: false,
      signIdx: fortF.signIdx,
      sign: fortF.sign,
      degInSign: fortF.degInSign,
      deg: fortF.deg,
      min: fortF.min,
      posShort: fortF.short,
      posText: fortF.text,
      house: fortH,
      houseInfo: HOUSE_MEANINGS[fortH],
      dispositor: fortF.sign.ruler,
      dignity: { score: 0, tags: [], level: 'extra', summary: `Диспозитор: ${PLANET_META[fortF.sign.ruler].name}` },
      accidental: [`${fortH} дом`, `Диспозитор Фортуны: ${PLANET_META[fortF.sign.ruler].name}`],
      stars: [],
    };

    // Дома с управителями (Септенер) и планетами внутри
    const houses = cusps.map((lonCusp, idx) => {
      const num = idx + 1;
      const f = formatDeg(lonCusp);
      const rulerId = f.sign.ruler;
      const nextSign = SIGNS[(f.signIdx + 1) % 12];
      const planetsIn = Object.values(planetsMap)
        .filter(p => p.house === num && p.id !== 'Fortuna')
        .map(p => p.id);
      return {
        num,
        lon: lonCusp,
        signIdx: f.signIdx,
        sign: f.sign,
        degInSign: f.degInSign,
        posShort: f.short,
        posText: f.text,
        rulerId,
        rulerName: PLANET_META[rulerId].name,
        rulerSym: PLANET_META[rulerId].sym,
        nextSignRulerId: nextSign.ruler,
        planetsIn,
        info: HOUSE_MEANINGS[num],
      };
    });

    const aspects = calcMajorAspects(planetsMap);
    const moonCourse = analyzeMoonCourse(planetsMap, aspects);

    // Радикальность Асцендента (слайд 3)
    const ascFmt = formatDeg(housesInfo.asc);
    let ascRadicality = 'ok';
    let ascWarning = '';
    if (ascFmt.degInSign < 3) {
      ascRadicality = 'early';
      ascWarning = `Ранний Асцендент (${ascFmt.text}, < 3°): вопрос задан слишком рано, обстоятельства ещё до конца не сложились - ситуацию стоит перепроверить позже`;
    } else if (ascFmt.degInSign > 27) {
      ascRadicality = 'late';
      ascWarning = `Поздний Асцендент (${ascFmt.text}, > 27°): ситуация уже практически решилась или менять что-то поздно`;
    }

    return {
      meta: {
        dateStr: parsedDate.formatted,
        timeStr: parsedTime.formatted,
        tzOffset,
        tzLabel: `UTC${tzOffset >= 0 ? '+' : ''}${tzOffset}`,
        lat,
        lon,
        cityName: opts.cityName || `${lat.toFixed(2)}°N, ${lon.toFixed(2)}°E`,
        utcIso: utcDate.toISOString(),
        houseSystem: housesInfo.systemUsed,
        isDay,
        sectLabel: isDay ? 'Дневная карта' : 'Ночная карта',
      },
      angles: {
        asc: { lon: housesInfo.asc, ...ascFmt },
        mc:  { lon: housesInfo.mc,  ...formatDeg(housesInfo.mc) },
        dsc: { lon: housesInfo.dsc, ...formatDeg(housesInfo.dsc) },
        ic:  { lon: housesInfo.ic,  ...formatDeg(housesInfo.ic) },
      },
      ascRadicality,
      ascWarning,
      houses,
      planets: planetsMap,
      aspects,
      moonCourse,
    };
  }

  // =========================================================================
  // КЛАССИФИКАЦИЯ ВОПРОСА И ХОРАРНЫЙ РАЗБОР
  // =========================================================================
  const BARREN_SIGNS = new Set([2, 4, 5]); // Близнецы, Лев, Дева
  const FERTILE_SIGNS = new Set([3, 7, 11]); // Рак, Скорпион, Рыбы

  const QUESTION_TOPICS = [
    {
      id: 'work_compare',
      name: 'Сравнение двух работ: нынешняя или новая',
      house: 10,
      extraHouses: [11, 1],
      patterns: [/(на какой работ|нынешн\w*\s+или\s+(следующ|нов)|текущ\w*\s+или\s+(следующ|нов)|(работ|должност)\w*.*(нынешн|текущ).*(следующ|нов)|(нынешн|текущ).*работ.*(нов|следующ))/i],
      note: 'Нынешняя работа = У10 и её деньги = У11; новая работа = управитель следующего знака от К10 и её деньги = следующий знак от К11. Сожжение новой работы = скрытые условия, а сильный знак в 6/8/12 доме = обещания на словах расходятся с реальностью'
    },
    {
      id: 'study',
      name: 'Обучение, курс, наставник, поездки и информация',
      house: 9,
      extraHouses: [3, 2],
      patterns: [/(идти ли учит|стоит ли учит|на обучен|к преподавател|к наставник|обучен\w* у |покупать ли курс|идти ли на курс|подводные камни.*обучен|университет|экзамен|заграниц|путешеств|поездк|виза|сон |снилось|правда ли|верна ли информац|смс|письмо|звонок|документ)/i],
      note: '9 дом = обучение, преподаватель, глубина программы; 1 дом = состояние кверента (не покупка ли на эмоциях). Отдельно проверяем подводные камни, ретро-Меркурий и условия возврата'
    },
    {
      id: 'choice',
      name: 'Выбор: менять или оставить как есть',
      house: 7,
      extraHouses: [1],
      patterns: [/(или остат|остаться или|менять или|уходить или|уезжать или|переезжать или|уволиться или|выбрать между|что выбрать|стоит ли менять|стоит ли уходить|переехать к)/i],
      note: '1 дом = оставить как есть, 7 дом = перемены. Сравниваем силу (обитель устойчивее экзальтации), соединение, смену знака, Узлы и баланс «за» и «против»'
    },
    {
      id: 'children',
      name: 'Дети, беременность и творчество',
      house: 5,
      extraHouses: [1],
      patterns: [/(беремен|роды|родит|ребен|ребён|сын|дочь|зачат|малыш|творчеств|книг)/i],
      note: 'Смотрим 5 дом, плодородные/бесплодные знаки Луны и У5, стационарность сигнификаторов, зависимость от 7 дома и аспекты к У5'
    },
    {
      id: 'love',
      name: 'Любовь, отношения и партнёрство',
      house: 7,
      extraHouses: [1, 5],
      patterns: [/(отношен|любов|любит|муж|парень|мужчин|женщин|девушк|бывш|брак|замуж|женит|развод|помирим|вернет|вернёт|встретим|свидан|измен|чувств|напишет ли он|позвонит ли он)/i],
      note: 'Кверент = У1 + Луна, партнёр = У7 (+ Солнце/Венера как влечение). Главное - взаимные рецепции; без хороших рецепций аспект не даёт события (слайд 56 + ответ №5)'
    },
    {
      id: 'realestate',
      name: 'Недвижимость, квартира, дом и участок',
      house: 4,
      extraHouses: [10, 7],
      patterns: [/(квартир|дом |дома |дач|участ|недвижим|ипотек|переезд|переехат|аренд|ремонт|продам ли.*дом|купить.*квартир)/i],
      note: 'У4 = сам объект и его состояние, У10 = цена, У1 и У7 = участники сделки (слайд 42)'
    },
    {
      id: 'health',
      name: 'Здоровье и самочувствие',
      house: 1,
      extraHouses: [6],
      patterns: [/(здоров|болезн|выздоров|операц|врач|лечен|анализ|симптом|болит|укус|самочувств|диагноз)/i],
      note: 'Сам человек = У1, болезнь/нагрузка = 6 дом и поражающие планеты. Астрология не заменяет врача (слайды 47-54)'
    },
    {
      id: 'search',
      name: 'Поиск пропавшей вещи или питомца',
      house: 2,
      extraHouses: [4, 6],
      patterns: [/(где мой|где моя|где моё|где мои|пропал|потерял|найдется|найдётся|куда дел|где документ|где кот|где собак)/i],
      note: '2 дом = потерянная вещь, 4 дом = спрятанная/не на месте, 6/12 = животные. Дом указывает комнату, стихия - высоту и среду (слайды 35-38)'
    },
    {
      id: 'career',
      name: 'Работа, бизнес, карьера и статус',
      house: 10,
      extraHouses: [11, 2],
      patterns: [/(работ|карьер|бизнес|проект|запуск|начальник|должност|увол|собеседован|найм|професс|статус|блог|курс|продаж|клиент|масштаб|потолок)/i],
      note: '10 дом = дело/работа/статус, 11 дом = зарплата и доход от работы, 8 дом = деньги клиентов, 7 дом = конкуренты/клиенты (слайды 65-67)'
    },
    {
      id: 'money',
      name: 'Деньги, доход, долги и вложения',
      house: 2,
      extraHouses: [8, 11],
      patterns: [/(деньг|доход|денег|заработ|прибыл|долг|выплат|вклад|инвест|акци|брокер|счет|счёт|кредит|зарплат|финанс|выгодн|куплю ли|продам ли)/i],
      note: '2 дом = свои деньги и имущество, 8 дом = деньги клиентов/партнёра и долги, 11 дом = зарплата и выплаты (слайд 35)'
    },
    {
      id: 'court',
      name: 'Суд, спор и разбирательство',
      house: 10,
      extraHouses: [7, 4],
      patterns: [/(суд|иск|судья|адвокат|приговор|выиграю ли спор|тяжб)/i],
      note: '1 дом = вы, 7 дом = противник, 10 дом = судья, 4 дом = приговор. Кто первым делает аспект с У4, тот побеждает (слайд 62)'
    },
  ];

  function detectQuestionTopic(question) {
    const q = String(question || '').trim();
    for (const t of QUESTION_TOPICS) {
      if (t.patterns.some(re => re.test(q))) return t;
    }
    return {
      id: 'general',
      name: 'Общий событийный вопрос (желание и исход дела)',
      house: 11,
      extraHouses: [4, 10],
      note: 'Смотрим связь кверента (У1 и Луна) с 11 домом (исполнение желания) и 4 домом (общий исход дела)'
    };
  }

  function findLightMechanics(sig1Id, sig2Id, chart) {
    const res = { translation: null, collection: null, prohibition: null };
    if (sig1Id === sig2Id) return res;
    const sept = SEPTENER_IDS.filter(id => id !== sig1Id && id !== sig2Id);
    const s1 = chart.planets[sig1Id];
    const s2 = chart.planets[sig2Id];

    // Передача света (слайд 22): более быстрая планета отделяется от одного и сходится с другим
    for (const midId of sept) {
      const mid = chart.planets[midId];
      if (Math.abs(mid.speed) <= Math.abs(s1.speed) || Math.abs(mid.speed) <= Math.abs(s2.speed)) continue;
      const sep1 = chart.aspects.find(a => a.separating && a.orb <= 8 && ((a.p1 === midId && a.p2 === sig1Id) || (a.p2 === midId && a.p1 === sig1Id)));
      const app2 = chart.aspects.find(a => a.applying && ((a.p1 === midId && a.p2 === sig2Id) || (a.p2 === midId && a.p1 === sig2Id)));
      if (sep1 && app2) {
        res.translation = { planet: mid.name, sym: mid.sym, from: s1.name, to: s2.name, aspect: app2.name };
        break;
      }
      const sep2 = chart.aspects.find(a => a.separating && a.orb <= 8 && ((a.p1 === midId && a.p2 === sig2Id) || (a.p2 === midId && a.p1 === sig2Id)));
      const app1 = chart.aspects.find(a => a.applying && ((a.p1 === midId && a.p2 === sig1Id) || (a.p2 === midId && a.p1 === sig1Id)));
      if (sep2 && app1) {
        res.translation = { planet: mid.name, sym: mid.sym, from: s2.name, to: s1.name, aspect: app1.name };
        break;
      }
    }

    // Собирание света (слайд 22): оба сигнификатора идут на сходящийся аспект к более медленной планете
    for (const slowId of sept) {
      const slow = chart.planets[slowId];
      if (Math.abs(slow.speed) >= Math.abs(s1.speed) || Math.abs(slow.speed) >= Math.abs(s2.speed)) continue;
      const a1 = chart.aspects.find(a => a.applying && ((a.p1 === slowId && a.p2 === sig1Id) || (a.p2 === slowId && a.p1 === sig1Id)));
      const a2 = chart.aspects.find(a => a.applying && ((a.p1 === slowId && a.p2 === sig2Id) || (a.p2 === slowId && a.p1 === sig2Id)));
      if (a1 && a2) {
        res.collection = { planet: slow.name, sym: slow.sym, a1: a1.name, a2: a2.name };
        break;
      }
    }

    // Прерывание света (слайд 24): если есть прямой сходящийся аспект, проверяем, не влезет ли третья планета раньше
    const directApp = chart.aspects.find(a => a.applying && ((a.p1 === sig1Id && a.p2 === sig2Id) || (a.p2 === sig1Id && a.p1 === sig2Id)));
    if (directApp) {
      const fastId = directApp.faster;
      const cut = chart.aspects.find(a =>
        a.bothSeptener && a.applying &&
        a.p1 !== sig2Id && a.p2 !== sig2Id &&
        (a.p1 === fastId || a.p2 === fastId) &&
        a.degToExact < directApp.degToExact - 0.1
      );
      if (cut) {
        const blockerId = cut.p1 === fastId ? cut.p2 : cut.p1;
        res.prohibition = { planet: chart.planets[blockerId].name, sym: chart.planets[blockerId].sym, aspect: cut.name, deg: cut.degToExact };
      }
    }

    return res;
  }

  function estimateTiming(aspect, chart, question) {
    if (!aspect || !aspect.applying) return null;
    const fast = chart.planets[aspect.faster];
    const deg = Math.max(0.5, aspect.degToExact);
    const numInt = Math.max(1, Math.round(deg));
    const numRange = deg < 1.2 ? 'около 1' : `${Math.floor(deg)}-${Math.ceil(deg)}`;
    const hiNum = Math.ceil(deg);
    const pluralRu = (n, one, few, many) => {
      const m10 = n % 10, m100 = n % 100;
      if (m100 >= 11 && m100 <= 19) return many;
      if (m10 === 1) return one;
      if (m10 >= 2 && m10 <= 4) return few;
      return many;
    };
    const wWeeks = pluralRu(hiNum, 'неделю', 'недели', 'недель');
    const wMonths = pluralRu(hiNum, 'месяц', 'месяца', 'месяцев');
    const wDays = pluralRu(hiNum, 'день', 'дня', 'дней');
    const wHours = pluralRu(hiNum, 'час', 'часа', 'часов');
    const qual = fast.sign.qual;
    const h = fast.house;
    const isAngular = [1, 4, 7, 10].includes(h);
    const isCadent = [3, 6, 9, 12].includes(h);
    const q = String(question || '').toLowerCase();

    // Масштаб вопроса задаёт естественный диапазон времени (слайд 27: «выбираем диапазон в соответствии с контекстом вопроса»)
    const isLongScale = /(год|года|лет|планк|доход|бизнес|карьер|квартир|недвижим|замуж|брак|беремен|масштаб|обнуля|потолок|миллион|млн|переезд)/i.test(q);
    const isShortScale = /(сегодня|завтра|смс|напишет|позвонит|пробк|где мой|где моя|найд|документ|встретим|ближайш.*дн)/i.test(q);

    let speedLabel = 'средний темп';
    let units = 'недель';
    let humanTime = '';

    if (isLongScale && !isShortScale) {
      if (qual === 'cardinal') {
        speedLabel = 'быстрый кардинальный знак';
        units = 'недель или месяцев';
        humanTime = `Первые заметные сдвиги могут пойти уже через ${numRange} ${wWeeks}, а полноценный разворот по ситуации - примерно через ${numRange} ${wMonths}.`;
      } else if (qual === 'fixed') {
        speedLabel = 'долгий фиксированный знак';
        units = 'месяцев (до года и дольше)';
        humanTime = `Процесс не быстрый, но основательный: ориентир - около ${numRange} ${wMonths}, а в больших системных задачах может растянуться дольше.`;
      } else {
        speedLabel = 'средний мутабельный знак (с паузами)';
        units = 'месяцев';
        humanTime = `Ориентир по времени - примерно ${numRange} ${wMonths}, причём движение может идти волнами, с короткими паузами на перестройку.`;
      }
    } else if (isShortScale) {
      if (qual === 'cardinal') {
        speedLabel = 'быстрый кардинальный знак';
        units = isAngular ? 'дней' : 'часов или дней';
        humanTime = `Ситуация развернётся быстро: ориентир - около ${numRange} ${isAngular ? wDays : `${wHours} или ${wDays}`}.`;
      } else if (qual === 'fixed') {
        speedLabel = 'долгий фиксированный знак';
        units = 'недель';
        humanTime = `Быстро не решится: ориентир - около ${numRange} ${wWeeks}.`;
      } else {
        speedLabel = 'средний мутабельный знак';
        units = 'дней или недель';
        humanTime = `Ориентир - примерно ${numRange} ${wDays} (или ${wWeeks}, если вмешаются паузы).`;
      }
    } else {
      if (qual === 'cardinal') {
        speedLabel = 'быстрый кардинальный знак';
        units = isAngular ? 'дней или недель' : 'недель';
        humanTime = `Развязка придёт довольно быстро - ориентир около ${numRange} ${wWeeks} (в бытовых делах - ${wDays}).`;
      } else if (qual === 'fixed') {
        speedLabel = 'долгий фиксированный знак';
        units = 'месяцев';
        humanTime = `Событие зреет не спеша - ориентир около ${numRange} ${wMonths}.`;
      } else {
        speedLabel = 'средний мутабельный знак';
        units = isCadent ? 'дней или недель' : 'недель или месяцев';
        humanTime = `Средний темп: ориентир около ${numRange} ${isCadent ? `${wDays} или ${wWeeks}` : `${wWeeks} или ${wMonths}`}.`;
      }
    }

    const delayNote = aspect.type === 'square' ? ' При этом на пути есть задержка и необходимость преодолеть препятствие, так что закладывай небольшой запас по времени.' : '';
    return {
      degrees: aspect.degToExact,
      numInt,
      humanText: humanTime + delayNote,
      text: `Ориентир по градусам до точного аспекта: ${aspect.degToExact}° (${numRange} ед. времени). ${fast.name} в ${fast.sign.prep} (${speedLabel}) и ${h} доме -> чаще всего это ${numRange} ${units}.${delayNote}`
    };
  }

  // Перевод хорарной карты на живой, понятный человеческий язык БЕЗ стены астрологических терминов
  function buildHumanStory(chart, ctx) {
    const { topic, pQuerent, pQuesited, pMoon, recQtoT, recTtoQ, mainApplying, mainSeparating, activeLight, timing, searchHint, verdict } = ctx;
    const houseLifeArea = {
      1: 'личном состоянии и собственных решениях',
      2: 'личных деньгах и ресурсах',
      3: 'общении, соцсетях, контенте и коротких задачах',
      4: 'своём фундаменте, доме и независимой базе (своя площадка, крепкая основа)',
      5: 'творчестве, авторских продуктах, детях и том, что приносит радость',
      6: 'рутине, найме, рабочей нагрузке и здоровье',
      7: 'партнёрстве, клиентах, сделках и второй стороне',
      8: 'чужих деньгах, оплатах клиентов, долгах и переживаниях',
      9: 'обучении, наставничестве, масштабе и передаче знаний',
      10: 'карьере, статусе, публичной реализации и главном деле',
      11: 'доходах от дела, команде, друзьях и больших планах',
      12: 'скрытых процессах, усталости, паузах и том, что происходит за кадром',
    };

    const sections = [];

    // 1. Где ты сейчас и что привело к вопросу
    const s1Parts = [];
    if (chart.ascRadicality === 'late') {
      s1Parts.push('Вопрос задан в самом финале затянувшегося этапа: старый сценарий уже исчерпал себя и вплотную подошёл к точке перелома, поэтому терпеть прежний расклад больше не получается.');
    } else if (chart.ascRadicality === 'early') {
      s1Parts.push('Ситуация ещё совсем свежая и не до конца оформилась: не все факты и договорённости сейчас на столе, поэтому картина будет дозревать.');
    } else {
      s1Parts.push('Вопрос задан вовремя и по делу: карта ясно отражает текущую точку и показывает, куда движутся события.');
    }
    s1Parts.push(`Твой главный фокус сейчас сосредоточен на ${houseLifeArea[pQuerent.house] || 'текущих задачах'}, а эмоционально тебя больше всего занимает тема, связанная с ${houseLifeArea[pMoon.house] || 'ситуацией'}.`);

    if (chart.moonCourse.prevAspect) {
      const prevOtherId = chart.moonCourse.prevAspect.p1 === 'Moon' ? chart.moonCourse.prevAspect.p2 : chart.moonCourse.prevAspect.p1;
      const prevPl = chart.planets[prevOtherId];
      if (prevOtherId === 'Saturn' || prevOtherId === 'Mars' || chart.moonCourse.prevAspect.tone === 'neg' || chart.moonCourse.prevAspect.tone === 'hard') {
        s1Parts.push(`Перед этим вопросом ты прошла через полосу ограничений, тормозов и напряжения в сфере ${houseLifeArea[prevPl.house]} - именно этот груз и создал ощущение тупика. Хорошая новость: этот тяжёлый пик уже остаётся позади.`);
      } else {
        s1Parts.push(`Недавно уже был живой импульс и попытка сдвинуть дело через сферу ${houseLifeArea[prevPl.house]}, но пока она не дала того масштаба, который тебе нужен.`);
      }
    } else if (mainSeparating) {
      s1Parts.push('Недавно уже была попытка сблизиться с желаемым результатом, но она осталась в прошлом и не закрепилась надолго.');
    }
    sections.push({
      tag: '1 · Что происходит сейчас и откуда пришёл вопрос',
      title: chart.ascRadicality === 'late' ? 'Старый цикл дошёл до самого конца' : 'Твоя текущая точка по карте вопроса',
      text: s1Parts.join(' ')
    });

    // 2. В чём главный затык прямо сейчас
    const s2Parts = [];
    if (pQuesited.combust) {
      s2Parts.push('Главная причина торможения в том, что сам результат (твоя цель, новая работа или деньги) сейчас словно «в тени» или сгорает в перегрузе: часть условий скрыта, в договорённостях есть недосказанность, либо система не успевает переварить объём.');
    }
    if (pQuerent.stationary || pQuesited.stationary) {
      s2Parts.push('В карте видна точка полной остановки перед разворотом: прямо сейчас обстоятельства заморожены и не дают быстрого хода, поэтому давить силой в этот момент бесполезно.');
    }
    if (pQuesited.dignity.score >= 3 && [6, 8, 12].includes(pQuesited.house)) {
      s2Parts.push('Важный подводный камень: на словах и на бумаге вариант выглядит очень привлекательно, но на практике реализация уходит в тяжёлый скрытый труд - обещанное может разойтись с реальностью или радости от этих денег окажется меньше, чем ожидалось.');
    }
    if (topic.id === 'study' && pQuerent.dignity.score <= -4) {
      s2Parts.push('Ты сейчас в эмоциональном и уязвимом состоянии - высок риск оплатить обучение на ярких обещаниях и эмоциях, а через пару недель пересмотреть решение и пожалеть.');
    }
    if (topic.id === 'study' && chart.planets.Mercury && chart.planets.Mercury.retro) {
      s2Parts.push('Сейчас период возвратов и пересмотров в бумагах и программах: детали курса могут меняться на ходу, а с возвратом средств или обратной связью вероятны задержки.');
    }
    if (topic.id === 'children') {
      if (BARREN_SIGNS.has(pMoon.signIdx) || BARREN_SIGNS.has(pQuesited.signIdx)) {
        s2Parts.push('Общий фон карты сейчас сдержанный и малоплодный - это сильный аргумент, что в ближайший загаданный срок событие может не состояться без изменения условий.');
      }
      if (pQuerent.house === 7 || pQuesited.house === 7) {
        s2Parts.push('Исход вопроса сейчас очень сильно завязан на партнёра и его реальную готовность, а не только на твоё желание.');
      }
    }
    if (pQuesited.dignity.score <= -4) {
      s2Parts.push(`Сейчас та сфера, о которой ты спрашиваешь, находится в ослабленном, уязвимом положении и пытается держаться в неподходящих условиях - из-за этого при попытке ускориться случаются сбои и откаты.`);
    } else if (pQuesited.dignity.isPeregrine) {
      s2Parts.push('У самой цели сейчас нет твёрдой опоры и понятных правил - она «болтается в воздухе», поэтому само собой ничего не складывается без твоей чёткой структуры.');
    } else if (pQuesited.dignity.score >= 3) {
      s2Parts.push('Сама цель и потенциал в вопросе на удивление крепкие и здоровые - проблема не в том, что «дело плохое», а в том, как выстроены условия и путь к нему.');
    }

    if (pQuerent.dignity.isPeregrine) {
      s2Parts.push('При этом ты сама сейчас в позиции выжидания или усталости, когда сложно увидеть один простой рычаг вместо десятка разрозненных действий.');
    }

    // Проверяем внешние удары (Уран в 10 или 1 доме, Нептун в ключевых домах)
    if (chart.planets.Uranus.house === 10 || chart.planets.Uranus.house === 1 || chart.planets.Uranus.house === topic.house) {
      s2Parts.push('Отдельно карта прямо подсвечивает фактор внезапной внешней нестабильности: резкие перемены, сбои площадок, алгоритмов или чужих правил буквально выбивают почву из-под ног каждый раз, когда опора строится снаружи.');
    }
    if (chart.planets.Neptune.house === 1 || chart.planets.Neptune.house === topic.house || chart.planets.Neptune.house === 10) {
      s2Parts.push('Вокруг вопроса есть туман, иллюзии или недосказанность - важно проверять договорённости и цифры, не опираясь на догадки.');
    }
    if (recQtoT.score <= -3 || recTtoQ.score <= -3) {
      s2Parts.push(topic.id === 'love'
        ? 'Между вами сейчас есть внутреннее напряжение, обида или несовпадение ожиданий - без честного разговора и потепления в отношении друг к другу шаги будут буксовать.'
        : 'Между твоим нынешним способом действовать и самой целью есть внутреннее трение: старый формат уже не подходит под новый масштаб и сам отторгает рост.');
    }
    if (!s2Parts.length) {
      s2Parts.push('Серьёзных скрытых повреждений в карте не видно - основное ограничение сейчас связано с нехваткой чёткого плана и синхронизации по времени.');
    }
    sections.push({
      tag: '2 · В чём реальный затык',
      title: pQuesited.combust || pQuesited.dignity.score <= -4 ? 'Почему систему выбивает и где утекает сила' : 'Что сейчас сдерживает результат',
      text: s2Parts.join(' ')
    });

    // 3. Куда всё разворачивается, где опора и что поможет
    const s3Parts = [];
    s3Parts.push(verdict.plainAnswer);

    if (mainApplying && mainApplying.type !== 'opposition') {
      if (mainApplying.tone === 'pos') {
        s3Parts.push('Между тобой и желаемым результатом впереди уже складывается прямой и мягкий разворот - событие начинает собираться само, если не мешать ему суетой и паникой.');
      } else if (mainApplying.type === 'square') {
        s3Parts.push('Связка с результатом впереди есть, но она пройдёт через усилие, переговоры или доработку деталей - с наскока не возьмётся, зато при спокойном упорстве сработает.');
      }
    }
    if (activeLight.collection) {
      s3Parts.push('Сильный плюс карты: есть третья объединяющая сила (система, масштабный союзник, наставник или крупная площадка), которая сводит воедино тебя и твою цель.');
    } else if (activeLight.translation) {
      s3Parts.push('В ситуации помогает посредник, рекомендация или стороннее обстоятельство, которое свяжет тебя с результатом, даже если напрямую путь кажется закрытым.');
    }
    if (activeLight.prohibition) {
      s3Parts.push('Осторожно: по дороге может вмешаться посторонний фактор или чужая спешка, способная перебить планы - держи фокус и не отвлекайся на лишние предложения.');
    }
    if (chart.moonCourse.vocStatus === 'changing_sign') {
      s3Parts.push('Обстоятельства уже стоят на пороге перемен: совсем скоро сменится внешний фон, и ситуация перестанет стоять на месте.');
    } else if (chart.moonCourse.vocStatus === 'voc') {
      s3Parts.push('Прямо сейчас резких внешних перемен не видно - ситуация склонна остаться в прежнем виде, пока не появятся новые вводные.');
    }

    const fortH = chart.planets.Fortuna.house;
    s3Parts.push(`Главная точка выгоды и ресурса сейчас находится в ${houseLifeArea[fortH]} - именно туда стоит переводить основной фокус, там сейчас больше всего реальной отдачи.`);
    if (searchHint) s3Parts.push(searchHint);

    sections.push({
      tag: '3 · Куда всё идёт и где твоя точка опоры',
      title: verdict.title,
      text: s3Parts.join(' ')
    });

    // 4. Ориентир по срокам + понятные шаги
    const actions = [];
    if (fortH === 4 || pQuesited.house === 4) {
      actions.push('Переводи центр тяжести на свой собственный фундамент: своя независимая база, понятная структура и активы, которые не зависят от чужих блокировок и настроений.');
    } else {
      actions.push(`Направь главную энергию в сферу, где сейчас точка выгоды (${houseLifeArea[fortH]}), а не распыляйся на десяток второстепенных задач.`);
    }
    if (topic.id === 'study') {
      actions.push('Перед оплатой включи холодную голову: запроси подробную программу по модулям, реальные цифры и кейсы учеников вместо общих отзывов и письменно зафиксируй условия возврата (по возможности выбирай рассрочку).');
    } else if (topic.id === 'work_compare') {
      actions.push('Сравнивай варианты не по красивым обещаниям на собеседовании, а по письменным условиям, реальной нагрузке, премиям и прозрачности правил.');
    } else if (pQuesited.combust || pQuesited.dignity.score <= -4) {
      actions.push('Убери лишнюю суету и перегруз: не пытайся переделывать всё сразу и догонять все тренды - сначала приведи в порядок один главный продукт или шаг.');
    } else if (topic.id === 'love') {
      actions.push('Сначала проясни реальное отношение и ожидания между вами без додумываний, и только потом делай крупные шаги.');
    } else {
      actions.push('Зафиксируй один понятный шаг на ближайшую неделю и не меняй правила игры на полпути.');
    }
    if (timing) {
      actions.push(timing.humanText);
    } else if (chart.ascRadicality === 'early' || chart.moonCourse.vocStatus === 'voc') {
      actions.push('Не руби сплеча сегодня: дай ситуации чуть дозреть или измени условия, и только потом возвращайся к этому вопросу.');
    } else {
      actions.push('Опирайся на спокойный ритм и поддержку сильного окружения или выстроенной системы, а не на рывки из усталости.');
    }

    return { sections, actions };
  }

  function analyzeHorary(chart, question) {
    if (!chart || chart.error) return { error: chart ? chart.error : 'Нет карты' };
    const q = String(question || '').trim();
    const topic = detectQuestionTopic(q);

    const h1 = chart.houses[0];
    const hQ = chart.houses[topic.house - 1];
    const querentId = h1.rulerId;
    let quesitedId = hQ.rulerId;
    let usedNextSignRuler = false;

    // Слайд 9: если управитель дома квезита совпадает с управителем 1 дома, для поиска события берём Луну или управителя следующего знака
    if (quesitedId === querentId && topic.house !== 1) {
      quesitedId = hQ.nextSignRulerId;
      usedNextSignRuler = true;
    }

    const pQuerent = chart.planets[querentId];
    const pQuesited = chart.planets[quesitedId];
    const pMoon = chart.planets.Moon;
    const isDay = chart.meta.isDay;

    // Рецепции между кверентом и квезитом
    const recQtoT = getReception(pQuerent, quesitedId, isDay);
    const recTtoQ = getReception(pQuesited, querentId, isDay);
    const recMtoT = quesitedId !== 'Moon' ? getReception(pMoon, quesitedId, isDay) : { score: 0, label: 'Луна сама квезит', tone: 'neutral' };
    const recTtoM = quesitedId !== 'Moon' ? getReception(pQuesited, 'Moon', isDay) : { score: 0, label: 'Луна сама квезит', tone: 'neutral' };

    // Прямые аспекты У1 <-> У-квезита и Луна <-> У-квезита
    const pairAspects = chart.aspects.filter(a =>
      (a.p1 === querentId && a.p2 === quesitedId) || (a.p2 === querentId && a.p1 === quesitedId)
    );
    const moonToQAspects = quesitedId !== 'Moon'
      ? chart.aspects.filter(a => (a.p1 === 'Moon' && a.p2 === quesitedId) || (a.p2 === 'Moon' && a.p1 === quesitedId))
      : [];

    const mainApplying = pairAspects.find(a => a.applying) || moonToQAspects.find(a => a.applying) || null;
    const mainSeparating = pairAspects.find(a => a.separating) || moonToQAspects.find(a => a.separating) || null;
    const light = findLightMechanics(querentId, quesitedId, chart);
    const lightMoon = quesitedId !== 'Moon' ? findLightMechanics('Moon', quesitedId, chart) : { translation: null, collection: null, prohibition: null };
    const activeLight = {
      translation: light.translation || lightMoon.translation,
      collection: light.collection || lightMoon.collection,
      prohibition: light.prohibition || lightMoon.prohibition,
    };

    // Подсчёт баланса и вынесение вердикта
    let verdictCode = 'maybe';
    let verdictTitle = 'Ситуация в развитии, нужны уточнения';
    let plainAnswer = '';
    const pros = [];
    const cons = [];

    if (topic.id === 'work_compare') {
      // Сравнение нынешней работы (10 + 11 дома) и новой/следующей (следующие знаки от 10 и 11)
      const h10 = chart.houses[9];
      const h11 = chart.houses[10];
      const curJob = chart.planets[h10.rulerId];
      const newJob = chart.planets[h10.nextSignRulerId];
      const curPay = chart.planets[h11.rulerId];
      const newPay = chart.planets[h11.nextSignRulerId];

      const scoreOpt = (pJob, pPay) => {
        let sc = pJob.dignity.score + ([1, 4, 7, 10].includes(pJob.house) ? 3 : ([6, 8, 12].includes(pJob.house) ? -3 : 0));
        if (pJob.combust) sc -= 4;
        sc += Math.round(pPay.dignity.score * 0.7) + ([1, 2, 10, 11].includes(pPay.house) ? 2 : ([6, 8, 12].includes(pPay.house) ? -3 : 0));
        return sc;
      };
      const curScore = scoreOpt(curJob, curPay);
      const newScore = scoreOpt(newJob, newPay);

      if (curJob.dignity.score >= 4 && [1, 4, 7, 10].includes(curJob.house)) {
        cons.push(`Нынешняя работа (${curJob.name} в ${curJob.house} доме) стоит в сильном достоинстве и угловом доме - максимальная устойчивость и предсказуемость`);
      }
      if (newJob.combust) {
        cons.push(`Новая работа (${newJob.name}) находится в сожжении/тени Солнца - условия скрыты, на переговорах есть недосказанность`);
      }
      if (newPay.dignity.score >= 3 && [6, 8, 12].includes(newPay.house)) {
        cons.push(`Деньги новой работы (${newPay.name} в ${newPay.house} доме): на словах и на бумаге оклад звучит привлекательно, но слабый дом означает тяжёлую нагрузку или расхождение обещаний с реальностью`);
      }
      if (newScore > curScore + 1) {
        pros.push(`По сумме устойчивости и дохода новая работа (${newJob.name}, деньги - ${newPay.name}) перевешивает текущую`);
        verdictCode = 'change';
        verdictTitle = 'Новая работа выглядит сильнее и перспективнее';
        plainAnswer = 'По раскладу сил на момент вопроса переход на новую работу выглядит выгоднее и живее текущего места. Всё равно зафиксируй оклад, премии и объём задач письменно до выхода.';
      } else if (curScore >= newScore + 1) {
        cons.push(`По надёжности и реальным условиям текущая работа (${curJob.name}) сейчас выигрывает у нового варианта (${newJob.name})`);
        verdictCode = 'status_quo';
        verdictTitle = 'Нынешняя работа надёжнее и спокойнее';
        plainAnswer = 'На момент вопроса текущее место даёт заметно больше устойчивости и предсказуемости. В новом варианте есть риск скрытых условий, тяжёлой нагрузки или расхождения красивых обещаний с реальностью - не спеши менять надёжную опору на туманные слова.';
      } else {
        verdictCode = 'maybe';
        verdictTitle = 'Варианты близки - решат письменные детали';
        plainAnswer = 'У текущей и новой работы примерно равный баланс плюсов и минусов. Не принимай решение на словах: запроси чёткие цифры по окладу, премиям, графику и испытательному сроку, и только потом сравнивай.';
      }
    } else if (topic.id === 'choice') {
      // Специальный алгоритм выбора со слайда 58 (1 дом «как есть» vs 7 дом «перемены») + кейс «менять ли партнёра»
      const isRelChoice = /(муж|жен|партн|парн|девушк|брак|отношен)/i.test(q);
      const qScore = pQuerent.dignity.score + ([1, 4, 7, 10].includes(pQuerent.house) ? 2 : ([6, 8, 12].includes(pQuerent.house) ? -2 : 0));
      const tScore = pQuesited.dignity.score + ([1, 4, 7, 10].includes(pQuesited.house) ? 2 : ([6, 8, 12].includes(pQuesited.house) ? -2 : 0));
      const strongUnion = isRelChoice && ((pQuerent.dignity.score >= 4 || pMoon.dignity.score >= 4) && pQuesited.dignity.score >= 4) &&
        chart.aspects.some(a => a.type === 'conjunction' && ((a.p1 === quesitedId && (a.p2 === querentId || a.p2 === 'Moon')) || (a.p2 === quesitedId && (a.p1 === querentId || a.p1 === 'Moon'))));

      if (strongUnion) {
        cons.push(`Оба главных сигнификатора (${pQuesited.name} и ${pMoon.dignity.score >= 4 ? 'Луна' : pQuerent.name}) в сильном достоинстве и соединении - фундамент пары крепкий, резких перемен не нужно`);
        if (pQuesited.dignity.tags && pQuesited.dignity.tags.some(t => /экзальтац/i.test(t))) {
          cons.push('Экзальтация даёт яркое, но чуть преувеличенное восприятие - спокойная опора и бытовая договорённость сейчас важнее эмоций');
        }
        verdictCode = 'status_quo';
        verdictTitle = 'Фундамент живой - рубить с плеча и менять партнёра не нужно';
        plainAnswer = 'Карта показывает крепкую связь и сильный ресурс внутри пары: конфликты здесь разрешаются миром, а кардинально менять ничего не нужно. Вместо разрыва переведи внимание в себя, спокойно перераспредели быт и верни себе личное время и отдых.';
      } else {
        if (tScore > qScore) pros.push(`Вариант перемен (7 дом, ${pQuesited.name}) по силе лучше текущего положения (1 дом, ${pQuerent.name})`);
        else if (qScore > tScore) cons.push(`Текущее положение (1 дом, ${pQuerent.name}) сильнее и устойчивее варианта перемен (7 дом, ${pQuesited.name})`);

        if (chart.planets.SouthNode.house === 1 || chart.planets.TrueNode.house === 7) {
          pros.push('Положение Лунных узлов (Южный в 1 или Северный в 7) голосует за перемены');
        }
        if (chart.planets.TrueNode.house === 1 || chart.planets.SouthNode.house === 7) {
          cons.push('Положение Лунных узлов поддерживает текущее положение');
        }
        if (chart.moonCourse.vocStatus === 'voc') {
          cons.push('Луна без курса - резкие перемены сейчас не дадут ожидаемого эффекта, проще оставить как есть');
        }
        if (recTtoQ.score >= 3) pros.push(`Новый вариант хорошо принимает тебя (${recTtoQ.label})`);
        if (recTtoQ.score <= -3) cons.push(`Новый вариант относится к тебе недружелюбно (${recTtoQ.label})`);

        if (pros.length > cons.length) {
          verdictCode = 'change';
          verdictTitle = 'Перевес в пользу перемен';
          plainAnswer = 'По раскладу сил на момент вопроса новый вариант выглядит перспективнее и живее, чем оставлять всё по-старому. Если сомневаешься, перемены сейчас дадут больше воздуха и развития, чем застревание в прежней точке.';
        } else if (cons.length > pros.length) {
          verdictCode = 'status_quo';
          verdictTitle = 'Лучше пока оставить как есть';
          plainAnswer = 'На момент вопроса текущая позиция устойчивее и безопаснее резких перемен. Новый вариант пока выглядит слабее или сулит лишнее напряжение - не торопись рубить сплеча.';
        } else {
          verdictCode = 'maybe';
          verdictTitle = 'Весы примерно равны - не спешить с резким шагом';
          plainAnswer = 'Силы «оставить» и «поменять» на момент вопроса почти равны. Это знак не принимать решение на эмоциях сегодня, а собрать недостающие факты и дождаться более ясного окна.';
        }
      }
    } else {
      // Стандартный событийный / отношенческий хорар
      if (mainApplying) {
        if (mainApplying.type === 'opposition') {
          cons.push(`Сходящаяся оппозиция (${mainApplying.p1Name} ☍ ${mainApplying.p2Name}): по правилу курса - «игра не стоит свеч», результат может разочаровать`);
        } else if (mainApplying.type === 'square') {
          pros.push(`Есть сходящийся квадрат (${mainApplying.p1Name} □ ${mainApplying.p2Name} через ${mainApplying.degToExact}°): событие возможно, но с задержкой и преодолением`);
        } else {
          pros.push(`Есть прямой сходящийся ${mainApplying.name.toLowerCase()} (${mainApplying.p1Name} ${mainApplying.sym} ${mainApplying.p2Name} через ${mainApplying.degToExact}°) - прямое указание на событие`);
        }
      } else if (activeLight.translation) {
        pros.push(`Нет прямого аспекта, но работает передача света через ${activeLight.translation.planet} - событие может случиться через посредника или третью сторону`);
      } else if (activeLight.collection) {
        pros.push(`Работает собирание света через ${activeLight.collection.planet} - стороны сводит общий человек или обстоятельство`);
      } else {
        cons.push('Нет прямого сходящегося аспекта между твоими сигнификаторами и предметом вопроса');
      }

      if (activeLight.prohibition) {
        cons.push(`Есть прерывание света: ${activeLight.prohibition.planet} вмешивается раньше (${activeLight.prohibition.aspect} через ${activeLight.prohibition.deg}°) и может сорвать или перебить событие`);
      }

      if (recTtoQ.score >= 3 || recTtoM.score >= 3) {
        pros.push(`Хорошая рецепция со стороны предмета/человека вопроса (${recTtoQ.score >= 3 ? recTtoQ.label : recTtoM.label})`);
      } else if (recTtoQ.score <= -3) {
        cons.push(`Негативная рецепция со стороны предмета/человека вопроса (${recTtoQ.label})`);
      } else if (topic.id === 'love') {
        cons.push('Слабые или нейтральные рецепции: в отношениях без тёплых рецепций даже сходящийся аспект не даёт устойчивого события');
      }

      if (pQuesited.dignity.score >= 3) pros.push(`Предмет вопроса (${pQuesited.name}) силён по достоинству - качество и ресурс хорошие`);
      if (pQuesited.dignity.score <= -4 || pQuesited.combust) cons.push(`Предмет вопроса (${pQuesited.name}) ослаблен или повреждён (${pQuesited.combust ? 'сожжение' : pQuesited.dignity.summary})`);
      if (pQuesited.dignity.score >= 3 && [6, 8, 12].includes(pQuesited.house)) {
        cons.push(`Ловушка «сильный знак в слабом ${pQuesited.house} доме»: на бумаге и на словах предложение выглядит красиво, но в реальности может потребовать тяжёлых усилий или разочаровать`);
      }
      if (pQuerent.stationary || pQuesited.stationary) {
        cons.push(`Стационарная планета (${pQuerent.stationary ? pQuerent.name : pQuesited.name}): остановка движения блокирует быструю реализацию в загаданный срок`);
      }
      if (topic.id === 'children') {
        if (BARREN_SIGNS.has(pMoon.signIdx)) cons.push(`Луна в бесплодном знаке (${pMoon.sign.name}) - серьёзный тормоз для беременности в ближайший срок`);
        if (FERTILE_SIGNS.has(pMoon.signIdx) || FERTILE_SIGNS.has(pQuesited.signIdx)) pros.push('Плодородный знак поддерживает тему детей и зачатия');
        if (pQuerent.house === 7 || pQuesited.house === 7) cons.push('Попадание сигнификатора в 7 дом: результат напрямую зависит от партнёра');
      }
      if (topic.id === 'study') {
        if (pQuerent.dignity.score <= -4) cons.push('Кверент в слабом достоинстве: риск купить обучение на эмоциях и потом пересмотреть решение');
        if (chart.planets.Mercury && chart.planets.Mercury.retro) cons.push('Ретроградный Меркурий: вероятны пересмотры программы, задержки обратной связи или сложности с возвратом');
      }

      if (chart.moonCourse.vocStatus === 'voc') {
        cons.push('Луна без курса: ситуация пока склонна остаться как есть без резких сдвигов');
      } else if (chart.moonCourse.vocStatus === 'changing_sign') {
        pros.push('Луна в последних 3° знака: скоро произойдёт смена обстоятельств');
      }

      const goodRec = (recTtoQ.score >= 2 || recTtoM.score >= 2 || recQtoT.score >= 2);
      const hasConnection = Boolean(mainApplying && mainApplying.type !== 'opposition') || Boolean(activeLight.translation) || Boolean(activeLight.collection);

      if (hasConnection && !activeLight.prohibition && (topic.id !== 'love' || goodRec)) {
        if (mainApplying && (mainApplying.type === 'square' || mainApplying.degToExact > 8)) {
          verdictCode = 'yes_delay';
          verdictTitle = 'Скорее да, но через задержку или усилие';
          plainAnswer = 'Событие в карте собирается, дверь открыта, но легко и мгновенно оно не проскочит: понадобятся терпение, шаг навстречу и снятие одного-двух препятствий по дороге.';
        } else {
          verdictCode = 'yes';
          verdictTitle = 'Положительный вектор (событие складывается)';
          plainAnswer = 'На момент вопроса обстоятельства складываются в твою пользу: между тобой и целью есть живая связка. Важно не тормозить и поддержать ситуацию спокойным конкретным шагом.';
        }
      } else if (chart.moonCourse.vocStatus === 'voc' && !hasConnection) {
        verdictCode = 'status_quo';
        verdictTitle = 'Пока всё останется как есть';
        plainAnswer = 'Сейчас обстоятельства замерли и не готовы к быстрому развороту: резкого сдвига в ближайшее время не видно. Лучше не давить на ситуацию, а подождать смены фона или пересмотреть условия.';
      } else if (mainApplying && mainApplying.type === 'opposition') {
        verdictCode = 'no';
        verdictTitle = 'Осторожно: результат может не оправдать усилий';
        plainAnswer = 'Даже если шаг и случится, напряжение вокруг него слишком велико - высок риск разочароваться или откатиться назад. Проверь, точно ли тебе нужен этот вариант именно на таких условиях.';
      } else if (cons.length >= pros.length + 1) {
        verdictCode = 'no';
        verdictTitle = 'Сейчас зелёного света нет';
        plainAnswer = 'На момент вопроса прямого сцепления с желаемым результатом не видно: либо мешают внешние условия, либо другая сторона сейчас не готова. Это не приговор навсегда - при смене обстоятельств картину можно пересмотреть.';
      } else {
        verdictCode = 'maybe';
        verdictTitle = 'Неоднозначный момент - результат зависит от твоих шагов';
        plainAnswer = 'В карте есть и поддержка, и тормозящие факторы. Само по себе всё не сложится - исход будет зависеть от того, проявишь ли ты инициативу и договоришься ли о понятных условиях.';
      }
    }

    const timing = estimateTiming(mainApplying, chart, q);

    // Заметные дополнительные сигналы (Уран/Нептун/Плутон в ключевых домах, звёзды, Сожжённый путь)
    const extraSignals = [];
    for (const outerId of ['Uranus', 'Neptune', 'Pluto']) {
      const op = chart.planets[outerId];
      if ([1, topic.house].includes(op.house)) {
        extraSignals.push(`${op.name} в ${op.house} доме: ${op.desc}`);
      }
    }
    if (pMoon.viaCombusta) {
      extraSignals.push('Луна на Сожжённом пути (15° Весов - 15° Скорпиона): повышенная эмоциональная тревожность, важно не пороть горячку');
    }
    if (pQuerent.stars.length) pQuerent.stars.forEach(s => extraSignals.push(`${pQuerent.name} на звезде ${s.name}: ${s.meaning}`));
    if (pQuesited.stars.length) pQuesited.stars.forEach(s => extraSignals.push(`${pQuesited.name} на звезде ${s.name}: ${s.meaning}`));
    extraSignals.push(`Парс Фортуны в ${chart.planets.Fortuna.posText} (${chart.planets.Fortuna.house} дом) - показывает, где сейчас главная ценность и фокус выгоды`);

    // Подсказка по поиску (слайды 37-38)
    let searchHint = null;
    if (topic.id === 'search') {
      const elemHints = {
        earth: 'на полу, низко или под чем-то',
        air: 'высоко, на полке, в светлом или проветриваемом месте',
        fire: 'возле стен, на уровне рук, рядом с теплом/техникой',
        water: 'во влажном, тёплом или уютном месте',
      };
      searchHint = `Сигнификатор вещи (${pQuesited.name}) в ${pQuesited.house} доме (${pQuesited.houseInfo.room}) и знаке ${pQuesited.sign.gen} (стихия: ${elemHints[pQuesited.sign.elem]}).`;
    }

    // Ключевые планеты для подсветки на астрологической карте
    const highlightPlanets = Array.from(new Set([querentId, quesitedId, 'Moon', ...(topic.id === 'love' ? ['Venus', 'Sun'] : [])]));
    const highlightHouses = Array.from(new Set([1, topic.house, ...(topic.extraHouses || [])]));
    const verdict = { code: verdictCode, title: verdictTitle, plainAnswer };
    const humanStory = buildHumanStory(chart, {
      topic, pQuerent, pQuesited, pMoon, recQtoT, recTtoQ, mainApplying, mainSeparating, activeLight, timing, searchHint, verdict
    });

    return {
      question: q,
      topic,
      querent: { house: 1, rulerId: querentId, planet: pQuerent },
      quesited: { house: topic.house, rulerId: quesitedId, planet: pQuesited, usedNextSignRuler },
      receptions: { qToT: recQtoT, tToQ: recTtoQ, mToT: recMtoT, tToM: recTtoM },
      mainApplying,
      mainSeparating,
      light: activeLight,
      timing,
      pros,
      cons,
      extraSignals,
      searchHint,
      verdict,
      humanStory,
      highlightPlanets,
      highlightHouses,
    };
  }

  return {
    CITIES,
    SIGNS,
    PLANET_META,
    SEPTENER_IDS,
    ALL_BODY_IDS,
    HOUSE_MEANINGS,
    ASPECT_DEFS,
    FIXED_STARS,
    parseDateRu,
    parseTimeRu,
    formatDeg,
    findCity,
    buildChart,
    analyzeHorary,
    getEssentialDignity,
    getReception,
    detectQuestionTopic,
  };
}));
