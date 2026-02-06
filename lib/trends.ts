import Parser from 'rss-parser'

const parser = new Parser()
const BRAVE_API_URL = 'https://api.search.brave.com/res/v1/news/search'

// === TYPES ===

export interface TrendItem {
  title: string
  description: string
  url: string | null
  imageUrl: string | null
  publishedAt: Date
  source: string
}

// Режимы поиска
export type SearchMode = 'exact' | 'all' | 'any'

export interface BraveSearchConfig {
  keywords: string[]
  region?: string
  city?: string  // Город для локального поиска
  count?: number
  searchMode?: SearchMode  // Режим поиска (по умолчанию 'exact')
  freshness?: 'pd' | 'pw' | 'pm' | 'py'  // день/неделя/месяц/год
  excludeWords?: string[]  // Слова для исключения
}

export interface RssConfig {
  url: string
}

export interface TelegramChannelConfig {
  username: string  // Без @
  keywords?: string[]  // Фильтр по ключевым словам
  freshness?: 'pd' | 'pw' | 'pm' | 'py'  // Период фильтрации
}

// === ПРЕДУСТАНОВЛЕННЫЕ ИСТОЧНИКИ ===

export const PRESET_RSS_SOURCES = {
  // Яндекс.Новости по городам
  yandex_kazan: { name: 'Яндекс.Новости Казань', url: 'https://news.yandex.ru/Kazan/index.rss', category: 'local' },
  yandex_moscow: { name: 'Яндекс.Новости Москва', url: 'https://news.yandex.ru/Moscow/index.rss', category: 'local' },
  yandex_spb: { name: 'Яндекс.Новости СПб', url: 'https://news.yandex.ru/Saint_Petersburg/index.rss', category: 'local' },
  yandex_tech: { name: 'Яндекс Технологии', url: 'https://news.yandex.ru/computers.rss', category: 'tech' },
  yandex_business: { name: 'Яндекс Бизнес', url: 'https://news.yandex.ru/business.rss', category: 'business' },
  yandex_auto: { name: 'Яндекс Авто', url: 'https://news.yandex.ru/auto.rss', category: 'auto' },
  yandex_realty: { name: 'Яндекс Недвижимость', url: 'https://news.yandex.ru/realty.rss', category: 'realty' },

  // IT/Бизнес
  vc_ru: { name: 'VC.ru', url: 'https://vc.ru/rss/all', category: 'business' },
  habr: { name: 'Habr', url: 'https://habr.com/ru/rss/articles/', category: 'tech' },
  tjournal: { name: 'TJournal', url: 'https://tjournal.ru/rss/all', category: 'news' },

  // Google News
  google_ru: { name: 'Google News RU', url: 'https://news.google.com/rss?hl=ru&gl=RU&ceid=RU:ru', category: 'news' },
  google_tech: { name: 'Google Tech', url: 'https://news.google.com/rss/topics/CAAqJggKIiBDQkFTRWdvSUwyMHZNRGRqTVhZU0FuSjFHZ0pTVlNnQVAB?hl=ru&gl=RU&ceid=RU:ru', category: 'tech' },
} as const

// === ПРЕДУСТАНОВЛЕННЫЕ TELEGRAM КАНАЛЫ ===

export interface TelegramChannelPreset {
  username: string
  name: string
  category: string
  subscribers?: string
}

export const TELEGRAM_CHANNEL_PRESETS: Record<string, TelegramChannelPreset[]> = {
  // === ТЕХНОЛОГИИ ===
  tech: [
    { username: 'vcnews', name: 'VC.ru Новости', category: 'tech', subscribers: '600K' },
    { username: 'habr_ru', name: 'Хабр', category: 'tech', subscribers: '350K' },
    { username: 'startupoftheday', name: 'Стартап дня', category: 'tech', subscribers: '200K' },
    { username: 'thecodemedia', name: 'The Code', category: 'tech', subscribers: '150K' },
    { username: 'techinsider_ru', name: 'Tech Insider', category: 'tech', subscribers: '180K' },
    { username: 'rozetked', name: 'Rozetked', category: 'tech', subscribers: '250K' },
    { username: 'appleinsider_ru', name: 'AppleInsider.ru', category: 'tech', subscribers: '120K' },
    { username: 'tehnozavr', name: 'Технозавр', category: 'tech', subscribers: '100K' },
    { username: 'iguides', name: 'iGuides', category: 'tech', subscribers: '130K' },
    { username: 'Wylsared', name: 'Wylsacom Red', category: 'tech', subscribers: '300K' },
    { username: 'droaborig', name: 'Droider', category: 'tech', subscribers: '180K' },
    { username: 'tehnikalog', name: 'Техникалог', category: 'tech', subscribers: '90K' },
    { username: 'androidinsider_ru', name: 'AndroidInsider', category: 'tech', subscribers: '85K' },
    { username: 'tjournal', name: 'TJournal', category: 'tech', subscribers: '200K' },
    { username: 'kod_ru', name: 'Код Дурова', category: 'tech', subscribers: '150K' },
  ],

  // === IT И РАЗРАБОТКА ===
  it: [
    { username: 'tproger', name: 'Типичный программист', category: 'it', subscribers: '500K' },
    { username: 'devby', name: 'dev.by', category: 'it', subscribers: '120K' },
    { username: 'proglibrary', name: 'Библиотека программиста', category: 'it', subscribers: '400K' },
    { username: 'webstandards', name: 'Веб-стандарты', category: 'it', subscribers: '80K' },
    { username: 'frontender', name: 'Фронтендер', category: 'it', subscribers: '90K' },
    { username: 'backendportal', name: 'Backend Portal', category: 'it', subscribers: '70K' },
    { username: 'pythonist', name: 'Питонист', category: 'it', subscribers: '180K' },
    { username: 'learn_javascript_ru', name: 'JavaScript', category: 'it', subscribers: '110K' },
    { username: 'javaproglib', name: 'Java Разработчик', category: 'it', subscribers: '85K' },
    { username: 'golangprojects', name: 'Golang Projects', category: 'it', subscribers: '50K' },
    { username: 'rust_lang', name: 'Rust', category: 'it', subscribers: '40K' },
    { username: 'devops_ru', name: 'DevOps Russia', category: 'it', subscribers: '75K' },
    { username: 'docker_ru', name: 'Docker', category: 'it', subscribers: '60K' },
    { username: 'linuxacademyrus', name: 'Linux Academy', category: 'it', subscribers: '95K' },
    { username: 'git_github', name: 'Git & GitHub', category: 'it', subscribers: '65K' },
    { username: 'codinginterview', name: 'Coding Interview', category: 'it', subscribers: '55K' },
  ],

  // === НЕЙРОСЕТИ И AI ===
  ai: [
    { username: 'gonzo_ML', name: 'Gonzo ML', category: 'ai', subscribers: '200K' },
    { username: 'neurohive', name: 'NeurоHive', category: 'ai', subscribers: '150K' },
    { username: 'chatgptru', name: 'ChatGPT Россия', category: 'ai', subscribers: '350K' },
    { username: 'midjourneychannel', name: 'Midjourney', category: 'ai', subscribers: '200K' },
    { username: 'stablediffusion', name: 'Stable Diffusion', category: 'ai', subscribers: '130K' },
    { username: 'ai_newz', name: 'AI Новости', category: 'ai', subscribers: '180K' },
    { username: 'deep_learning', name: 'Deep Learning', category: 'ai', subscribers: '100K' },
    { username: 'openaicom', name: 'OpenAI', category: 'ai', subscribers: '160K' },
    { username: 'aitools', name: 'AI Tools', category: 'ai', subscribers: '120K' },
    { username: 'datasciencerus', name: 'Data Science', category: 'ai', subscribers: '140K' },
    { username: 'gptchat', name: 'GPT Chat', category: 'ai', subscribers: '90K' },
    { username: 'aiart_ru', name: 'AI Арт', category: 'ai', subscribers: '110K' },
    { username: 'machinelearning_ru', name: 'Machine Learning', category: 'ai', subscribers: '85K' },
    { username: 'nlp_channel', name: 'NLP Channel', category: 'ai', subscribers: '60K' },
    { username: 'ai_for_business', name: 'AI для бизнеса', category: 'ai', subscribers: '80K' },
    { username: 'neuralnets', name: 'Нейросети', category: 'ai', subscribers: '95K' },
  ],

  // === БИЗНЕС ===
  business: [
    { username: 'taborig', name: 'Тинькофф Журнал', category: 'business', subscribers: '250K' },
    { username: 'raborig', name: 'РБК', category: 'business', subscribers: '1.2M' },
    { username: 'rusbase', name: 'Rusbase', category: 'business', subscribers: '100K' },
    { username: 'incrussia', name: 'Inc. Russia', category: 'business', subscribers: '70K' },
    { username: 'forbesrussia', name: 'Forbes Russia', category: 'business', subscribers: '600K' },
    { username: 'sekret_firmy', name: 'Секрет фирмы', category: 'business', subscribers: '170K' },
    { username: 'businessru', name: 'Бизнес', category: 'business', subscribers: '130K' },
    { username: 'biznews', name: 'Бизнес Новости', category: 'business', subscribers: '110K' },
    { username: 'moneynews', name: 'Money News', category: 'business', subscribers: '120K' },
    { username: 'franchiza', name: 'Франшизы', category: 'business', subscribers: '50K' },
    { username: 'startupday', name: 'Стартап Дайджест', category: 'business', subscribers: '85K' },
    { username: 'bizmodel', name: 'Бизнес Модели', category: 'business', subscribers: '90K' },
    { username: 'sber_business', name: 'Сбер Бизнес', category: 'business', subscribers: '150K' },
    { username: 'retailrus', name: 'Ритейл Россия', category: 'business', subscribers: '60K' },
    { username: 'ecomrus', name: 'E-commerce Россия', category: 'business', subscribers: '75K' },
  ],

  // === МАРКЕТИНГ ===
  marketing: [
    { username: 'dnative', name: 'Dnative', category: 'marketing', subscribers: '100K' },
    { username: 'cossa', name: 'Cossa', category: 'marketing', subscribers: '60K' },
    { username: 'smmlab', name: 'SMM Lab', category: 'marketing', subscribers: '50K' },
    { username: 'smm_channel', name: 'SMM Channel', category: 'marketing', subscribers: '140K' },
    { username: 'targetolog', name: 'Таргетолог', category: 'marketing', subscribers: '100K' },
    { username: 'digitalrus', name: 'Digital Russia', category: 'marketing', subscribers: '120K' },
    { username: 'seonews', name: 'SEO Новости', category: 'marketing', subscribers: '80K' },
    { username: 'contentrus', name: 'Контент-маркетинг', category: 'marketing', subscribers: '70K' },
    { username: 'copyrus', name: 'Копирайтинг', category: 'marketing', subscribers: '105K' },
    { username: 'emailmarketing', name: 'Email Marketing', category: 'marketing', subscribers: '50K' },
    { username: 'brandingrus', name: 'Брендинг', category: 'marketing', subscribers: '90K' },
    { username: 'instagramsmm', name: 'Instagram SMM', category: 'marketing', subscribers: '150K' },
    { username: 'tiktokrus', name: 'TikTok Россия', category: 'marketing', subscribers: '110K' },
    { username: 'youtuberus', name: 'YouTube Россия', category: 'marketing', subscribers: '80K' },
    { username: 'vkads', name: 'VK Ads', category: 'marketing', subscribers: '60K' },
    { username: 'adsrus', name: 'Реклама', category: 'marketing', subscribers: '75K' },
  ],

  // === КРАСОТА И ЗДОРОВЬЕ ===
  beauty: [
    { username: 'beautyinsider', name: 'Beauty Insider', category: 'beauty', subscribers: '200K' },
    { username: 'cosmo_ru', name: 'Cosmopolitan Russia', category: 'beauty', subscribers: '350K' },
    { username: 'skincare_russia', name: 'Skincare Russia', category: 'beauty', subscribers: '150K' },
    { username: 'makeup_tips', name: 'Makeup Tips', category: 'beauty', subscribers: '180K' },
    { username: 'hairstyle_ideas', name: 'Hairstyle Ideas', category: 'beauty', subscribers: '120K' },
    { username: 'nailart_ru', name: 'Nail Art RU', category: 'beauty', subscribers: '95K' },
    { username: 'parfum_world', name: 'Мир Парфюма', category: 'beauty', subscribers: '70K' },
    { username: 'health_fitness', name: 'Health & Fitness', category: 'beauty', subscribers: '250K' },
    { username: 'yoga_practice', name: 'Yoga Practice', category: 'beauty', subscribers: '110K' },
    { username: 'nutrition_tips', name: 'Nutrition Tips', category: 'beauty', subscribers: '140K' },
    { username: 'wellness_life', name: 'Wellness Life', category: 'beauty', subscribers: '85K' },
    { username: 'medinfo_ru', name: 'МедИнфо', category: 'beauty', subscribers: '130K' },
    { username: 'psychology_ru', name: 'Психология', category: 'beauty', subscribers: '200K' },
    { username: 'detox_diet', name: 'Детокс и Диеты', category: 'beauty', subscribers: '90K' },
    { username: 'antiage_tips', name: 'Anti-Age Tips', category: 'beauty', subscribers: '75K' },
    { username: 'aesthetic_medicine', name: 'Эстетическая медицина', category: 'beauty', subscribers: '60K' },
  ],

  // === КУЛИНАРИЯ ===
  food: [
    { username: 'eda_ru', name: 'Еда.ру', category: 'food', subscribers: '300K' },
    { username: 'recipes_daily', name: 'Рецепты на каждый день', category: 'food', subscribers: '250K' },
    { username: 'cookbook_ru', name: 'Кулинарная книга', category: 'food', subscribers: '180K' },
    { username: 'vkusnyblog', name: 'Вкусный блог', category: 'food', subscribers: '200K' },
    { username: 'tasty_recipes', name: 'Tasty Recipes', category: 'food', subscribers: '150K' },
    { username: 'baking_master', name: 'Мастер выпечки', category: 'food', subscribers: '120K' },
    { username: 'healthy_food', name: 'Здоровое питание', category: 'food', subscribers: '170K' },
    { username: 'vegan_russia', name: 'Веган Россия', category: 'food', subscribers: '80K' },
    { username: 'meat_lovers', name: 'Мясоеды', category: 'food', subscribers: '95K' },
    { username: 'seafood_recipes', name: 'Морепродукты', category: 'food', subscribers: '55K' },
    { username: 'salads_ideas', name: 'Идеи салатов', category: 'food', subscribers: '110K' },
    { username: 'soup_recipes', name: 'Рецепты супов', category: 'food', subscribers: '70K' },
    { username: 'dessert_time', name: 'Время десерта', category: 'food', subscribers: '140K' },
    { username: 'cocktail_bar', name: 'Коктейль бар', category: 'food', subscribers: '85K' },
    { username: 'coffee_lovers', name: 'Coffee Lovers', category: 'food', subscribers: '100K' },
    { username: 'restaurant_news', name: 'Ресторанные новости', category: 'food', subscribers: '65K' },
  ],

  // === АВТО ===
  auto: [
    { username: 'autoru_channel', name: 'Auto.ru', category: 'auto', subscribers: '400K' },
    { username: 'drive2ru', name: 'Drive2', category: 'auto', subscribers: '350K' },
    { username: 'avtomir_news', name: 'Авто Мир', category: 'auto', subscribers: '200K' },
    { username: 'car_reviews', name: 'Обзоры авто', category: 'auto', subscribers: '180K' },
    { username: 'electric_cars', name: 'Электромобили', category: 'auto', subscribers: '120K' },
    { username: 'tesla_russia', name: 'Tesla Russia', category: 'auto', subscribers: '95K' },
    { username: 'bmw_club', name: 'BMW Club', category: 'auto', subscribers: '110K' },
    { username: 'mercedes_fans', name: 'Mercedes Fans', category: 'auto', subscribers: '100K' },
    { username: 'audi_russia', name: 'Audi Russia', category: 'auto', subscribers: '85K' },
    { username: 'toyota_channel', name: 'Toyota Channel', category: 'auto', subscribers: '70K' },
    { username: 'car_tuning', name: 'Тюнинг авто', category: 'auto', subscribers: '150K' },
    { username: 'moto_world', name: 'Мото мир', category: 'auto', subscribers: '130K' },
    { username: 'car_accidents', name: 'ДТП и аварии', category: 'auto', subscribers: '250K' },
    { username: 'auto_news_daily', name: 'Авто новости', category: 'auto', subscribers: '160K' },
    { username: 'used_cars', name: 'Подержанные авто', category: 'auto', subscribers: '90K' },
  ],

  // === НЕДВИЖИМОСТЬ ===
  realty: [
    { username: 'cian_official', name: 'Циан', category: 'realty', subscribers: '200K' },
    { username: 'domclick_ru', name: 'ДомКлик', category: 'realty', subscribers: '150K' },
    { username: 'novostroy_ru', name: 'Новостройки', category: 'realty', subscribers: '120K' },
    { username: 'realty_news', name: 'Новости недвижимости', category: 'realty', subscribers: '100K' },
    { username: 'mortgage_tips', name: 'Ипотека советы', category: 'realty', subscribers: '85K' },
    { username: 'interior_design', name: 'Дизайн интерьера', category: 'realty', subscribers: '250K' },
    { username: 'home_renovation', name: 'Ремонт дома', category: 'realty', subscribers: '180K' },
    { username: 'apartment_ideas', name: 'Идеи квартир', category: 'realty', subscribers: '140K' },
    { username: 'country_house', name: 'Загородный дом', category: 'realty', subscribers: '95K' },
    { username: 'smart_home', name: 'Умный дом', category: 'realty', subscribers: '110K' },
    { username: 'architecture_ru', name: 'Архитектура RU', category: 'realty', subscribers: '130K' },
    { username: 'invest_realty', name: 'Инвестиции в недвижимость', category: 'realty', subscribers: '75K' },
    { username: 'rent_apartment', name: 'Аренда квартир', category: 'realty', subscribers: '90K' },
    { username: 'moscow_realty', name: 'Недвижимость Москвы', category: 'realty', subscribers: '80K' },
    { username: 'spb_realty', name: 'Недвижимость СПб', category: 'realty', subscribers: '65K' },
  ],

  // === ПОЛИТИКА ===
  politics: [
    { username: 'ria_novosti', name: 'РИА Новости', category: 'politics', subscribers: '3M' },
    { username: 'taborig', name: 'ТАСС', category: 'politics', subscribers: '2M' },
    { username: 'izvestia', name: 'Известия', category: 'politics', subscribers: '1M' },
    { username: 'rg_ru', name: 'Российская газета', category: 'politics', subscribers: '500K' },
    { username: 'interfaxonline', name: 'Интерфакс', category: 'politics', subscribers: '400K' },
    { username: 'politics_today', name: 'Политика сегодня', category: 'politics', subscribers: '300K' },
    { username: 'kremlin_pool', name: 'Кремлёвский пул', category: 'politics', subscribers: '250K' },
    { username: 'duma_news', name: 'Новости Думы', category: 'politics', subscribers: '180K' },
    { username: 'foreign_policy', name: 'Внешняя политика', category: 'politics', subscribers: '150K' },
    { username: 'elections_ru', name: 'Выборы России', category: 'politics', subscribers: '120K' },
    { username: 'geopolitics', name: 'Геополитика', category: 'politics', subscribers: '200K' },
    { username: 'political_analytics', name: 'Политическая аналитика', category: 'politics', subscribers: '140K' },
    { username: 'world_politics', name: 'Мировая политика', category: 'politics', subscribers: '170K' },
    { username: 'usa_politics', name: 'Политика США', category: 'politics', subscribers: '110K' },
    { username: 'europe_news', name: 'Новости Европы', category: 'politics', subscribers: '95K' },
  ],

  // === ЭКОНОМИКА ===
  economics: [
    { username: 'kommersant', name: 'Коммерсантъ', category: 'economics', subscribers: '800K' },
    { username: 'vedomosti', name: 'Ведомости', category: 'economics', subscribers: '600K' },
    { username: 'finanz_ru', name: 'Финанз', category: 'economics', subscribers: '300K' },
    { username: 'cbr_official', name: 'Центробанк', category: 'economics', subscribers: '200K' },
    { username: 'stock_market', name: 'Фондовый рынок', category: 'economics', subscribers: '250K' },
    { username: 'invest_ideas', name: 'Инвест Идеи', category: 'economics', subscribers: '180K' },
    { username: 'moex_news', name: 'Мосбиржа', category: 'economics', subscribers: '150K' },
    { username: 'forex_russia', name: 'Форекс Россия', category: 'economics', subscribers: '120K' },
    { username: 'economy_today', name: 'Экономика сегодня', category: 'economics', subscribers: '140K' },
    { username: 'inflation_watch', name: 'Инфляция', category: 'economics', subscribers: '90K' },
    { username: 'ruble_news', name: 'Курс рубля', category: 'economics', subscribers: '200K' },
    { username: 'oil_gas_news', name: 'Нефть и газ', category: 'economics', subscribers: '110K' },
    { username: 'sanctions_news', name: 'Санкции', category: 'economics', subscribers: '160K' },
    { username: 'world_economy', name: 'Мировая экономика', category: 'economics', subscribers: '130K' },
    { username: 'banks_news', name: 'Банки и финансы', category: 'economics', subscribers: '170K' },
  ],

  // === ОНЛАЙН ОБРАЗОВАНИЕ ===
  education: [
    { username: 'skillbox_ru', name: 'Skillbox', category: 'education', subscribers: '300K' },
    { username: 'geekbrains', name: 'GeekBrains', category: 'education', subscribers: '250K' },
    { username: 'netology', name: 'Нетология', category: 'education', subscribers: '200K' },
    { username: 'coursera_ru', name: 'Coursera RU', category: 'education', subscribers: '150K' },
    { username: 'stepik_ru', name: 'Stepik', category: 'education', subscribers: '180K' },
    { username: 'udemy_russia', name: 'Udemy Russia', category: 'education', subscribers: '120K' },
    { username: 'hexlet_io', name: 'Hexlet', category: 'education', subscribers: '90K' },
    { username: 'htmlacademy', name: 'HTML Academy', category: 'education', subscribers: '110K' },
    { username: 'yandex_praktikum', name: 'Яндекс Практикум', category: 'education', subscribers: '200K' },
    { username: 'english_online', name: 'Английский онлайн', category: 'education', subscribers: '250K' },
    { username: 'skyeng', name: 'Skyeng', category: 'education', subscribers: '180K' },
    { username: 'puzzle_english', name: 'Puzzle English', category: 'education', subscribers: '140K' },
    { username: 'design_courses', name: 'Курсы дизайна', category: 'education', subscribers: '95K' },
    { username: 'marketing_courses', name: 'Курсы маркетинга', category: 'education', subscribers: '85K' },
    { username: 'free_courses', name: 'Бесплатные курсы', category: 'education', subscribers: '300K' },
    { username: 'lifelong_learning', name: 'Непрерывное обучение', category: 'education', subscribers: '70K' },
  ],

  // === ЕГЭ И ШКОЛА ===
  school: [
    { username: 'ege_official', name: 'ЕГЭ Официальный', category: 'school', subscribers: '400K' },
    { username: 'oge_channel', name: 'ОГЭ Канал', category: 'school', subscribers: '250K' },
    { username: 'school_online', name: 'Школа Онлайн', category: 'school', subscribers: '180K' },
    { username: 'math_ege', name: 'Математика ЕГЭ', category: 'school', subscribers: '200K' },
    { username: 'russian_ege', name: 'Русский язык ЕГЭ', category: 'school', subscribers: '190K' },
    { username: 'physics_ege', name: 'Физика ЕГЭ', category: 'school', subscribers: '120K' },
    { username: 'chemistry_ege', name: 'Химия ЕГЭ', category: 'school', subscribers: '100K' },
    { username: 'biology_ege', name: 'Биология ЕГЭ', category: 'school', subscribers: '110K' },
    { username: 'history_ege', name: 'История ЕГЭ', category: 'school', subscribers: '95K' },
    { username: 'english_ege', name: 'Английский ЕГЭ', category: 'school', subscribers: '150K' },
    { username: 'informatics_ege', name: 'Информатика ЕГЭ', category: 'school', subscribers: '80K' },
    { username: 'literature_ege', name: 'Литература ЕГЭ', category: 'school', subscribers: '70K' },
    { username: 'university_admission', name: 'Поступление в ВУЗ', category: 'school', subscribers: '160K' },
    { username: 'school_tips', name: 'Советы школьникам', category: 'school', subscribers: '130K' },
    { username: 'parents_school', name: 'Родителям школьников', category: 'school', subscribers: '140K' },
    { username: 'repetitor_online', name: 'Репетитор онлайн', category: 'school', subscribers: '90K' },
  ],

  // === АФИША И СОБЫТИЯ ===
  events: [
    { username: 'afisha_ru', name: 'Афиша', category: 'events', subscribers: '500K' },
    { username: 'timeout_moscow', name: 'Time Out Москва', category: 'events', subscribers: '300K' },
    { username: 'kudago', name: 'KudaGo', category: 'events', subscribers: '250K' },
    { username: 'concert_tickets', name: 'Билеты на концерты', category: 'events', subscribers: '200K' },
    { username: 'theatre_ru', name: 'Театр России', category: 'events', subscribers: '150K' },
    { username: 'cinema_news', name: 'Кино новости', category: 'events', subscribers: '180K' },
    { username: 'music_festivals', name: 'Музыкальные фестивали', category: 'events', subscribers: '120K' },
    { username: 'art_exhibitions', name: 'Выставки искусства', category: 'events', subscribers: '100K' },
    { username: 'standup_comedy', name: 'Стендап комедия', category: 'events', subscribers: '140K' },
    { username: 'night_moscow', name: 'Ночная Москва', category: 'events', subscribers: '110K' },
    { username: 'family_events', name: 'Семейные события', category: 'events', subscribers: '90K' },
    { username: 'free_events', name: 'Бесплатные мероприятия', category: 'events', subscribers: '160K' },
    { username: 'food_festivals', name: 'Фуд фестивали', category: 'events', subscribers: '80K' },
    { username: 'sport_events', name: 'Спортивные события', category: 'events', subscribers: '170K' },
    { username: 'weekend_ideas', name: 'Идеи на выходные', category: 'events', subscribers: '200K' },
  ],

  // === ЛАЙФХАКИ ===
  lifehacks: [
    { username: 'lifehacker_ru', name: 'Лайфхакер', category: 'lifehacks', subscribers: '500K' },
    { username: 'useful_tips', name: 'Полезные советы', category: 'lifehacks', subscribers: '300K' },
    { username: 'sovety_dnya', name: 'Советы дня', category: 'lifehacks', subscribers: '200K' },
    { username: 'money_saving', name: 'Экономия денег', category: 'lifehacks', subscribers: '250K' },
    { username: 'productivity_tips', name: 'Продуктивность', category: 'lifehacks', subscribers: '180K' },
    { username: 'time_management', name: 'Тайм-менеджмент', category: 'lifehacks', subscribers: '150K' },
    { username: 'home_tips', name: 'Советы для дома', category: 'lifehacks', subscribers: '220K' },
    { username: 'cleaning_hacks', name: 'Лайфхаки уборки', category: 'lifehacks', subscribers: '130K' },
    { username: 'diy_ideas', name: 'DIY Идеи', category: 'lifehacks', subscribers: '170K' },
    { username: 'tech_tips', name: 'Технические советы', category: 'lifehacks', subscribers: '140K' },
    { username: 'travel_hacks', name: 'Лайфхаки путешествий', category: 'lifehacks', subscribers: '160K' },
    { username: 'shopping_tips', name: 'Советы по покупкам', category: 'lifehacks', subscribers: '120K' },
    { username: 'self_improvement', name: 'Саморазвитие', category: 'lifehacks', subscribers: '280K' },
    { username: 'motivation_daily', name: 'Мотивация', category: 'lifehacks', subscribers: '350K' },
    { username: 'habit_tracker', name: 'Привычки', category: 'lifehacks', subscribers: '110K' },
  ],

  // === КРИПТОВАЛЮТЫ ===
  crypto: [
    { username: 'forklog', name: 'ForkLog', category: 'crypto', subscribers: '250K' },
    { username: 'coinpost_ru', name: 'Coinpost', category: 'crypto', subscribers: '180K' },
    { username: 'bits_media', name: 'Bits.media', category: 'crypto', subscribers: '120K' },
    { username: 'bitcoinru', name: 'Bitcoin Россия', category: 'crypto', subscribers: '200K' },
    { username: 'eth_rus', name: 'Ethereum Россия', category: 'crypto', subscribers: '130K' },
    { username: 'cryptosignals', name: 'Крипто сигналы', category: 'crypto', subscribers: '280K' },
    { username: 'defi_ru', name: 'DeFi Россия', category: 'crypto', subscribers: '100K' },
    { username: 'nft_news_ru', name: 'NFT Новости', category: 'crypto', subscribers: '140K' },
    { username: 'binance_russian', name: 'Binance Россия', category: 'crypto', subscribers: '350K' },
    { username: 'cryptotrading', name: 'Крипто трейдинг', category: 'crypto', subscribers: '220K' },
    { username: 'altcoinsrus', name: 'Альткоины', category: 'crypto', subscribers: '120K' },
    { username: 'cryptoanalytics', name: 'Крипто аналитика', category: 'crypto', subscribers: '160K' },
    { username: 'web3rus', name: 'Web3 Россия', category: 'crypto', subscribers: '90K' },
    { username: 'metaverserus', name: 'Метавселенная', category: 'crypto', subscribers: '80K' },
    { username: 'miningrus', name: 'Майнинг', category: 'crypto', subscribers: '110K' },
  ],

  // === НОВОСТИ ===
  news: [
    { username: 'breakingmash', name: 'Mash', category: 'news', subscribers: '2.5M' },
    { username: 'meduzalive', name: 'Медуза', category: 'news', subscribers: '1.2M' },
    { username: 'readovkanews', name: 'Readovka', category: 'news', subscribers: '1.5M' },
    { username: 'laborig', name: 'Лентач', category: 'news', subscribers: '2M' },
    { username: 'varlamov', name: 'Варламов', category: 'news', subscribers: '900K' },
    { username: 'shot_media', name: 'Shot', category: 'news', subscribers: '800K' },
    { username: 'bazabazon', name: 'Baza', category: 'news', subscribers: '750K' },
    { username: 'rian_ru', name: 'РИА Новости', category: 'news', subscribers: '3M' },
    { username: 'taborig_tass', name: 'ТАСС', category: 'news', subscribers: '2M' },
    { username: 'raborig', name: 'Интерфакс', category: 'news', subscribers: '500K' },
    { username: 'bbcrussian', name: 'BBC Россия', category: 'news', subscribers: '600K' },
    { username: 'izaborig', name: 'Известия', category: 'news', subscribers: '1M' },
    { username: 'kommersant', name: 'Коммерсантъ', category: 'news', subscribers: '800K' },
    { username: 'raborig_vedomosti', name: 'Ведомости', category: 'news', subscribers: '400K' },
    { username: 'fontankaspb', name: 'Фонтанка', category: 'news', subscribers: '350K' },
  ],

  // === СПОРТ ===
  sports: [
    { username: 'saborig_ru', name: 'Sports.ru', category: 'sports', subscribers: '1.2M' },
    { username: 'championatcom', name: 'Чемпионат', category: 'sports', subscribers: '900K' },
    { username: 'footballrus', name: 'Футбол России', category: 'sports', subscribers: '550K' },
    { username: 'hockeyrus', name: 'Хоккей России', category: 'sports', subscribers: '320K' },
    { username: 'basketballrus', name: 'Баскетбол', category: 'sports', subscribers: '160K' },
    { username: 'tennisrus', name: 'Теннис', category: 'sports', subscribers: '130K' },
    { username: 'mmarus', name: 'MMA Россия', category: 'sports', subscribers: '450K' },
    { username: 'ufcrus', name: 'UFC Россия', category: 'sports', subscribers: '380K' },
    { username: 'boxingrus', name: 'Бокс', category: 'sports', subscribers: '220K' },
    { username: 'f1rus', name: 'Формула 1', category: 'sports', subscribers: '200K' },
    { username: 'olympicsrus', name: 'Олимпиада', category: 'sports', subscribers: '280K' },
    { username: 'esportsrus', name: 'Киберспорт', category: 'sports', subscribers: '550K' },
    { username: 'fitnessmotiv', name: 'Фитнес мотивация', category: 'sports', subscribers: '320K' },
    { username: 'runclub', name: 'Беговой клуб', category: 'sports', subscribers: '150K' },
    { username: 'gymtips', name: 'Тренировки', category: 'sports', subscribers: '240K' },
  ],

  // === ПУТЕШЕСТВИЯ ===
  travel: [
    { username: 'travel_ru', name: 'Путешествия', category: 'travel', subscribers: '500K' },
    { username: 'aviasales', name: 'Aviasales', category: 'travel', subscribers: '800K' },
    { username: 'booking_deals', name: 'Горящие туры', category: 'travel', subscribers: '400K' },
    { username: 'cheap_flights', name: 'Дешёвые билеты', category: 'travel', subscribers: '350K' },
    { username: 'travel_hacks', name: 'Travel Hacks', category: 'travel', subscribers: '250K' },
    { username: 'russia_travel', name: 'Путешествия по России', category: 'travel', subscribers: '300K' },
    { username: 'europe_travel', name: 'Европа', category: 'travel', subscribers: '200K' },
    { username: 'asia_travel', name: 'Азия', category: 'travel', subscribers: '180K' },
    { username: 'beach_holidays', name: 'Пляжный отдых', category: 'travel', subscribers: '150K' },
    { username: 'mountains_hiking', name: 'Горы и походы', category: 'travel', subscribers: '120K' },
    { username: 'camping_ru', name: 'Кемпинг', category: 'travel', subscribers: '90K' },
    { username: 'visa_info', name: 'Визовая информация', category: 'travel', subscribers: '160K' },
    { username: 'hotel_reviews', name: 'Обзоры отелей', category: 'travel', subscribers: '140K' },
    { username: 'travel_photography', name: 'Фото путешествий', category: 'travel', subscribers: '220K' },
    { username: 'solo_travel', name: 'Соло путешествия', category: 'travel', subscribers: '110K' },
  ],

  // === МОДА ===
  fashion: [
    { username: 'vogue_russia', name: 'Vogue Russia', category: 'fashion', subscribers: '500K' },
    { username: 'glamour_ru', name: 'Glamour RU', category: 'fashion', subscribers: '400K' },
    { username: 'fashion_ru', name: 'Fashion Russia', category: 'fashion', subscribers: '300K' },
    { username: 'elle_russia', name: 'Elle Russia', category: 'fashion', subscribers: '350K' },
    { username: 'harpersbazaar_ru', name: "Harper's Bazaar RU", category: 'fashion', subscribers: '250K' },
    { username: 'street_style', name: 'Street Style', category: 'fashion', subscribers: '200K' },
    { username: 'mens_fashion', name: 'Мужская мода', category: 'fashion', subscribers: '150K' },
    { username: 'sneakers_ru', name: 'Кроссовки', category: 'fashion', subscribers: '180K' },
    { username: 'luxury_brands', name: 'Люксовые бренды', category: 'fashion', subscribers: '120K' },
    { username: 'zara_news', name: 'Zara News', category: 'fashion', subscribers: '140K' },
    { username: 'hm_russia', name: 'H&M Russia', category: 'fashion', subscribers: '160K' },
    { username: 'fashion_week', name: 'Fashion Week', category: 'fashion', subscribers: '110K' },
    { username: 'outfit_ideas', name: 'Идеи образов', category: 'fashion', subscribers: '250K' },
    { username: 'accessories_ru', name: 'Аксессуары', category: 'fashion', subscribers: '90K' },
    { username: 'sustainable_fashion', name: 'Эко мода', category: 'fashion', subscribers: '70K' },
  ],
}

export const TELEGRAM_CATEGORIES = [
  { value: 'tech', label: 'Технологии', icon: '💻' },
  { value: 'it', label: 'IT и разработка', icon: '👨‍💻' },
  { value: 'ai', label: 'Нейросети и AI', icon: '🤖' },
  { value: 'business', label: 'Бизнес', icon: '💼' },
  { value: 'marketing', label: 'Маркетинг', icon: '📢' },
  { value: 'beauty', label: 'Красота и здоровье', icon: '💅' },
  { value: 'food', label: 'Кулинария', icon: '🍳' },
  { value: 'auto', label: 'Авто', icon: '🚗' },
  { value: 'realty', label: 'Недвижимость', icon: '🏠' },
  { value: 'politics', label: 'Политика', icon: '🏛️' },
  { value: 'economics', label: 'Экономика', icon: '📊' },
  { value: 'education', label: 'Онлайн образование', icon: '🎓' },
  { value: 'school', label: 'ЕГЭ и школа', icon: '📚' },
  { value: 'events', label: 'Афиша и события', icon: '🎭' },
  { value: 'lifehacks', label: 'Лайфхаки', icon: '💡' },
  { value: 'crypto', label: 'Криптовалюты', icon: '₿' },
  { value: 'news', label: 'Новости', icon: '📰' },
  { value: 'sports', label: 'Спорт', icon: '⚽' },
  { value: 'travel', label: 'Путешествия', icon: '✈️' },
  { value: 'fashion', label: 'Мода', icon: '👗' },
] as const

// === BRAVE SEARCH ===

/**
 * Формирует поисковый запрос в зависимости от режима
 */
function buildSearchQuery(
  keywords: string[],
  searchMode: SearchMode = 'exact',
  excludeWords: string[] = []
): string {
  let query: string

  switch (searchMode) {
    case 'exact':
      // Точная фраза: "двери в казани"
      query = `"${keywords.join(' ')}"`
      break
    case 'all':
      // Все слова (AND логика - по умолчанию в Brave)
      query = keywords.join(' ')
      break
    case 'any':
      // Любое слово (OR логика)
      query = keywords.join(' OR ')
      break
    default:
      query = `"${keywords.join(' ')}"`
  }

  // Добавляем исключения
  if (excludeWords.length > 0) {
    query += ' ' + excludeWords.map(w => `-${w}`).join(' ')
  }

  return query
}

export async function fetchBraveNews(config: BraveSearchConfig): Promise<TrendItem[]> {
  const apiKey = process.env.BRAVE_SEARCH_API_KEY
  if (!apiKey) {
    throw new Error('BRAVE_SEARCH_API_KEY not configured')
  }

  const {
    keywords,
    region = 'RU',
    city,
    count = 20,
    searchMode = 'exact',  // По умолчанию точная фраза
    freshness = 'pw',      // По умолчанию неделя (вместо дня)
    excludeWords = [],
  } = config

  // Если указан город, добавляем его к ключевым словам
  const keywordsWithCity = city
    ? [...keywords, city]
    : keywords

  const query = buildSearchQuery(keywordsWithCity, searchMode, excludeWords)

  // Формируем URL с дополнительными параметрами
  const params = new URLSearchParams({
    q: query,
    count: String(count),
    country: region,
    freshness: freshness,
    safesearch: 'moderate',
    text_decorations: 'false',
  })

  try {
    const response = await fetch(
      `${BRAVE_API_URL}?${params.toString()}`,
      {
        headers: {
          'X-Subscription-Token': apiKey,
          'Accept': 'application/json',
        },
      }
    )

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Brave Search API error:', response.status, errorText)
      throw new Error(`Brave Search API error: ${response.status}`)
    }

    const data = await response.json()

    console.log(`[Brave Search] Query: "${query}", Results: ${data.results?.length || 0}`)

    return (data.results || []).map((item: any) => ({
      title: item.title || '',
      description: item.description || '',
      url: item.url || null,
      imageUrl: item.thumbnail?.src || null,
      publishedAt: item.age ? parseRelativeTime(item.age) : new Date(),
      source: 'brave_search',
    }))
  } catch (error) {
    console.error('Error fetching Brave news:', error)
    throw error
  }
}

// === RSS FEEDS ===

export async function fetchRssFeed(config: RssConfig): Promise<TrendItem[]> {
  const { url } = config

  try {
    const feed = await parser.parseURL(url)

    return feed.items.map((item) => ({
      title: item.title || '',
      description: item.contentSnippet || item.content || '',
      url: item.link || null,
      imageUrl: extractImageFromRssItem(item),
      publishedAt: item.pubDate ? new Date(item.pubDate) : new Date(),
      source: 'rss',
    }))
  } catch (error) {
    console.error('Error fetching RSS feed:', url, error)
    throw error
  }
}

// === SCORING ===

export function calculateTrendScore(trend: TrendItem, keywords: string[]): number {
  let score = 0
  const text = `${trend.title} ${trend.description}`.toLowerCase()

  // +10 за каждое совпадение ключевого слова
  keywords.forEach((kw) => {
    if (text.includes(kw.toLowerCase())) {
      score += 10
    }
  })

  // +5 если есть изображение
  if (trend.imageUrl) {
    score += 5
  }

  // +3 если свежий (< 24 часов)
  const hoursSincePublish =
    (Date.now() - trend.publishedAt.getTime()) / (1000 * 60 * 60)
  if (hoursSincePublish < 24) score += 3
  if (hoursSincePublish < 6) score += 5
  if (hoursSincePublish < 1) score += 10

  return score
}

// === HELPERS ===

/**
 * Parse relative time strings like "2 hours ago" to Date
 */
function parseRelativeTime(ageString: string): Date {
  const now = new Date()

  const match = ageString.match(/(\d+)\s*(hour|minute|day|week|month|second)/i)
  if (!match) return now

  const value = parseInt(match[1], 10)
  const unit = match[2].toLowerCase()

  const msPerUnit: Record<string, number> = {
    second: 1000,
    minute: 60 * 1000,
    hour: 60 * 60 * 1000,
    day: 24 * 60 * 60 * 1000,
    week: 7 * 24 * 60 * 60 * 1000,
    month: 30 * 24 * 60 * 60 * 1000,
  }

  const ms = msPerUnit[unit] || 0
  return new Date(now.getTime() - value * ms)
}

/**
 * Extract image URL from RSS item
 */
function extractImageFromRssItem(item: any): string | null {
  // Check enclosure
  if (item.enclosure?.url) {
    return item.enclosure.url
  }

  // Check media:content
  if (item['media:content']?.['$']?.url) {
    return item['media:content']['$'].url
  }

  // Check itunes:image
  if (item['itunes:image']?.['$']?.href) {
    return item['itunes:image']['$'].href
  }

  // Try to extract from content HTML
  if (item.content) {
    const imgMatch = item.content.match(/<img[^>]+src="([^"]+)"/i)
    if (imgMatch) return imgMatch[1]
  }

  return null
}

// === DEDUPLICATION ===

/**
 * Remove duplicate trends based on similar titles
 */
export function deduplicateTrends(trends: TrendItem[]): TrendItem[] {
  const seen = new Set<string>()
  const result: TrendItem[] = []

  for (const trend of trends) {
    // Normalize title for comparison
    const normalized = trend.title
      .toLowerCase()
      .replace(/[^a-zа-яё0-9]/gi, '')
      .substring(0, 50)

    if (!seen.has(normalized)) {
      seen.add(normalized)
      result.push(trend)
    }
  }

  return result
}

// === TELEGRAM CHANNEL PARSING ===

/**
 * Парсинг публичного Telegram канала через t.me/s/
 */
export async function fetchTelegramChannel(config: TelegramChannelConfig): Promise<TrendItem[]> {
  const { username, keywords, freshness } = config

  // Clean username (remove @ if present)
  const cleanUsername = username.replace(/^@/, '').trim()
  if (!cleanUsername) {
    console.log('[Telegram] Empty username provided')
    return []
  }

  const url = `https://t.me/s/${cleanUsername}`

  try {
    console.log(`[Telegram] Fetching channel @${cleanUsername} from ${url}`)

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'ru-RU,ru;q=0.9,en-US;q=0.8,en;q=0.7',
        'Cache-Control': 'no-cache',
      },
    })

    if (!response.ok) {
      console.error(`[Telegram] Channel @${cleanUsername} error: ${response.status} ${response.statusText}`)
      throw new Error(`Telegram channel fetch error: ${response.status}`)
    }

    const html = await response.text()
    const finalUrl = response.url
    console.log(`[Telegram] Channel @${cleanUsername}: received ${html.length} bytes from ${finalUrl}`)

    // Check if we were redirected away from /s/ URL - means preview is disabled
    if (!finalUrl.includes('/s/') && url.includes('/s/')) {
      console.log(`[Telegram] Channel @${cleanUsername}: redirected to ${finalUrl} - public message preview is DISABLED for this channel`)
      console.log(`[Telegram] The channel owner needs to enable "Show message history" in channel settings`)
      return []
    }

    // Check if channel exists (Telegram returns page with error message for non-existent channels)
    if (html.includes('tgme_page_icon_error') || html.includes("doesn't exist") || html.includes('Channel not found')) {
      console.log(`[Telegram] Channel @${cleanUsername} not found or private`)
      return []
    }

    // Debug: Check for key HTML elements
    const hasBubbles = (html.match(/tgme_widget_message_bubble/g) || []).length
    const hasTextDivs = (html.match(/tgme_widget_message_text/g) || []).length
    const hasMessages = (html.match(/tgme_widget_message /g) || []).length
    console.log(`[Telegram] Channel @${cleanUsername}: HTML contains ${hasBubbles} bubbles, ${hasTextDivs} text divs, ${hasMessages} message wrappers`)

    // If no messages found, the channel might have preview disabled or no recent posts
    if (hasBubbles === 0 && hasTextDivs === 0) {
      console.log(`[Telegram] Channel @${cleanUsername}: no messages found in HTML - channel may have preview disabled or no recent posts`)
      return []
    }

    // Parse HTML for posts
    let posts = parseTelegramHtml(html, cleanUsername)

    console.log(`[Telegram] Channel @${cleanUsername}: parsed ${posts.length} posts from HTML`)

    // Фильтруем по ключевым словам, если указаны
    if (keywords && keywords.length > 0) {
      const beforeFilter = posts.length
      const keywordsLower = keywords.map(k => k.toLowerCase())
      posts = posts.filter(post => {
        const text = `${post.title} ${post.description}`.toLowerCase()
        return keywordsLower.some(kw => text.includes(kw))
      })
      console.log(`[Telegram] Channel @${cleanUsername}: keyword filter (${keywords.join(', ')}) reduced ${beforeFilter} -> ${posts.length} posts`)
    }

    // Фильтруем по периоду, если указан
    if (freshness) {
      const beforeFilter = posts.length
      const now = Date.now()
      const msPerPeriod: Record<string, number> = {
        'pd': 24 * 60 * 60 * 1000,        // день
        'pw': 7 * 24 * 60 * 60 * 1000,    // неделя
        'pm': 30 * 24 * 60 * 60 * 1000,   // месяц
        'py': 365 * 24 * 60 * 60 * 1000,  // год
      }
      const maxAge = msPerPeriod[freshness] || msPerPeriod['pw']
      posts = posts.filter(post => {
        const age = now - post.publishedAt.getTime()
        return age <= maxAge
      })
      console.log(`[Telegram] Channel @${cleanUsername}: freshness filter (${freshness}) reduced ${beforeFilter} -> ${posts.length} posts`)
    }

    console.log(`[Telegram] Channel @${cleanUsername}: final ${posts.length} posts`)

    return posts
  } catch (error) {
    console.error(`[Telegram] Error fetching @${cleanUsername}:`, error)
    // Return empty array instead of throwing to allow other channels to be fetched
    return []
  }
}

/**
 * Очистка текста от HTML тегов и entities
 */
function cleanHtmlText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(parseInt(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, code) => String.fromCharCode(parseInt(code, 16)))
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Извлечение текста сообщения с помощью нескольких паттернов
 */
function extractMessageText(messagePart: string): string {
  // Паттерн 1: Стандартный div с классом tgme_widget_message_text (greedy match до закрывающего тега)
  const patterns = [
    // Standard text div - greedy match to capture nested content
    /class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>\s*(?:<div class="tgme_widget_message_|<\/div>\s*<\/div>|$)/,
    // Alternative: just grab everything inside the text div
    /tgme_widget_message_text[^>]*>([\s\S]*?)<\/div>/,
    // JS-escaped content pattern
    /js-message_text[^>]*>([\s\S]*?)<\/div>/,
    // Simple text extraction from any message container
    /class="[^"]*message[^"]*text[^"]*"[^>]*>([\s\S]*?)<\/div>/i,
  ]

  for (const pattern of patterns) {
    const match = messagePart.match(pattern)
    if (match && match[1]) {
      const cleaned = cleanHtmlText(match[1])
      if (cleaned.length >= 10) {
        return cleaned
      }
    }
  }

  // Fallback: Try to extract any substantial text from the message part
  // Look for text between > and < that's at least 20 chars
  const textBlocks: string[] = []
  const blockPattern = />([^<]{20,})</g
  let blockMatch
  while ((blockMatch = blockPattern.exec(messagePart)) !== null) {
    const cleaned = cleanHtmlText(blockMatch[1])
    if (cleaned.length >= 10) {
      textBlocks.push(cleaned)
    }
  }

  if (textBlocks.length > 0) {
    return textBlocks.join(' ')
  }

  return ''
}

/**
 * Парсинг HTML страницы Telegram канала
 */
function parseTelegramHtml(html: string, channelUsername: string): TrendItem[] {
  const posts: TrendItem[] = []

  // Check for different message container patterns
  // Some channels use different HTML structures
  let messageParts = html.split('tgme_widget_message_bubble')

  // If no bubbles found, try splitting by message wrap
  if (messageParts.length <= 1) {
    messageParts = html.split('tgme_widget_message "')
  }

  // If still no messages, try by data-post attribute
  if (messageParts.length <= 1) {
    messageParts = html.split('data-post="')
  }

  console.log(`[Parser] Found ${messageParts.length - 1} message parts for @${channelUsername}`)

  for (let i = 1; i < messageParts.length; i++) {
    const messagePart = messageParts[i]

    // Extract text using multiple patterns
    const text = extractMessageText(messagePart)

    if (!text || text.length < 10) {
      continue
    }

    // Extract datetime - try multiple patterns
    let publishedAt = new Date()
    const timePatterns = [
      /datetime="([^"]+)"/,
      /data-post-time="([^"]+)"/,
      /time[^>]*>([^<]+)</i,
    ]

    for (const pattern of timePatterns) {
      const timeMatch = messagePart.match(pattern)
      if (timeMatch) {
        try {
          const parsed = new Date(timeMatch[1])
          if (!isNaN(parsed.getTime())) {
            publishedAt = parsed
            break
          }
        } catch {
          // Try next pattern
        }
      }
    }

    // Extract image - look for photo wrapper, background-image, or img src
    let imageUrl: string | null = null
    const imagePatterns = [
      /background-image:\s*url\(['"]?([^'")\s]+)['"]?\)/,
      /tgme_widget_message_photo_wrap[^>]*style="[^"]*url\(['"]?([^'")\s]+)/,
      /<img[^>]*class="[^"]*photo[^"]*"[^>]*src="([^"]+)"/,
      /<img[^>]*src="([^"]+)"/,
    ]

    for (const pattern of imagePatterns) {
      const imgMatch = messagePart.match(pattern)
      if (imgMatch && imgMatch[1]) {
        imageUrl = imgMatch[1]
        break
      }
    }

    // Extract post link from data-post attribute
    let postLink = `https://t.me/${channelUsername}`
    const linkPatterns = [
      /data-post="([^"]+)"/,
      /href="https:\/\/t\.me\/([^"]+)"/,
    ]

    for (const pattern of linkPatterns) {
      const linkMatch = messagePart.match(pattern)
      if (linkMatch && linkMatch[1]) {
        // If it's a full path like "channel/123", use it
        if (linkMatch[1].includes('/')) {
          postLink = `https://t.me/${linkMatch[1]}`
        } else {
          postLink = `https://t.me/${channelUsername}/${linkMatch[1]}`
        }
        break
      }
    }

    // First 100 chars as title
    const title = text.length > 100 ? text.substring(0, 100) + '...' : text

    posts.push({
      title,
      description: text,
      url: postLink,
      imageUrl,
      publishedAt,
      source: `@${channelUsername}`,
    })
  }

  console.log(`[Parser] Successfully parsed ${posts.length} posts for @${channelUsername}`)

  // Return posts sorted by date (newest first), max 30
  return posts
    .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime())
    .slice(0, 30)
}

// === FETCH FROM SOURCE ===

export interface TelegramQueryConfig {
  channels: string[]  // Array of usernames
  keywords?: string[]
  freshness?: 'pd' | 'pw' | 'pm' | 'py'
}

/**
 * Fetch from multiple Telegram channels at once (for telegram_query type)
 */
export async function fetchTelegramQuery(config: TelegramQueryConfig): Promise<TrendItem[]> {
  const { channels, keywords, freshness } = config
  const allPosts: TrendItem[] = []

  console.log(`[Telegram Query] Fetching ${channels.length} channels: ${channels.join(', ')}`)

  // Fetch from each channel in parallel, with small delays to avoid rate limiting
  const results = await Promise.allSettled(
    channels.map((username, index) =>
      new Promise<TrendItem[]>(resolve => {
        // Stagger requests by 100ms to avoid rate limiting
        setTimeout(async () => {
          const posts = await fetchTelegramChannel({ username, keywords, freshness })
          resolve(posts)
        }, index * 100)
      })
    )
  )

  // Collect all successful results
  let successCount = 0
  let failCount = 0
  for (const result of results) {
    if (result.status === 'fulfilled') {
      allPosts.push(...result.value)
      if (result.value.length > 0) successCount++
    } else {
      failCount++
    }
  }

  console.log(`[Telegram Query] Collected ${allPosts.length} total posts from ${successCount} channels (${failCount} failed)`)

  // Deduplicate by URL and sort by date
  const seen = new Set<string>()
  const uniquePosts = allPosts.filter(post => {
    if (!post.url) return true
    if (seen.has(post.url)) return false
    seen.add(post.url)
    return true
  })

  // Sort by date (newest first) and return top 50
  return uniquePosts
    .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime())
    .slice(0, 50)
}

export interface NewsQueryConfig {
  keywords?: string[]
  searchMode?: SearchMode
  freshness?: 'pd' | 'pw' | 'pm' | 'py'
  region?: string
  city?: string
  excludeWords?: string[]
  rssUrls?: string[]
}

/**
 * Fetch from multiple news sources at once (Brave Search + RSS feeds)
 */
export async function fetchNewsQuery(config: NewsQueryConfig): Promise<TrendItem[]> {
  const { keywords, searchMode, freshness, region, city, excludeWords, rssUrls } = config
  const allPosts: TrendItem[] = []
  const fetchPromises: Promise<TrendItem[]>[] = []

  console.log(`[News Query] Keywords: ${keywords?.join(', ') || 'none'}, RSS: ${rssUrls?.length || 0} feeds`)

  // Add Brave Search if keywords provided
  if (keywords && keywords.length > 0) {
    fetchPromises.push(
      fetchBraveNews({
        keywords,
        searchMode,
        freshness,
        region,
        city,
        excludeWords,
      }).catch(error => {
        console.error('[News Query] Brave Search error:', error)
        return []
      })
    )
  }

  // Add RSS feeds
  if (rssUrls && rssUrls.length > 0) {
    for (const url of rssUrls) {
      fetchPromises.push(
        fetchRssFeed({ url }).catch(error => {
          console.error(`[News Query] RSS error for ${url}:`, error)
          return []
        })
      )
    }
  }

  // Fetch all in parallel
  const results = await Promise.allSettled(fetchPromises)

  // Collect all successful results
  let successCount = 0
  for (const result of results) {
    if (result.status === 'fulfilled') {
      allPosts.push(...result.value)
      if (result.value.length > 0) successCount++
    }
  }

  console.log(`[News Query] Collected ${allPosts.length} total posts from ${successCount} sources`)

  // Deduplicate by URL and sort by date
  const seen = new Set<string>()
  const uniquePosts = allPosts.filter(post => {
    if (!post.url) return true
    if (seen.has(post.url)) return false
    seen.add(post.url)
    return true
  })

  // Sort by date (newest first) and return top 50
  return uniquePosts
    .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime())
    .slice(0, 50)
}

export type SourceConfig =
  | { type: 'brave_search'; keywords: string[]; region?: string; city?: string; searchMode?: SearchMode; freshness?: string; excludeWords?: string[] }
  | { type: 'rss'; url: string }
  | { type: 'telegram_channel'; username: string; keywords?: string[]; freshness?: string }
  | { type: 'telegram_query'; channels: string[]; keywords?: string[]; freshness?: string }
  | { type: 'news_query'; keywords?: string[]; searchMode?: SearchMode; freshness?: string; region?: string; city?: string; excludeWords?: string[]; rssUrls?: string[] }

export async function fetchFromSource(config: SourceConfig): Promise<TrendItem[]> {
  switch (config.type) {
    case 'brave_search':
      return fetchBraveNews({
        keywords: config.keywords,
        region: config.region,
        city: config.city,
        searchMode: config.searchMode,
        freshness: config.freshness as any,
        excludeWords: config.excludeWords,
      })
    case 'rss':
      return fetchRssFeed({ url: config.url })
    case 'telegram_channel':
      return fetchTelegramChannel({
        username: config.username,
        keywords: config.keywords,
        freshness: config.freshness as any,
      })
    case 'telegram_query':
      return fetchTelegramQuery({
        channels: config.channels,
        keywords: config.keywords,
        freshness: config.freshness as any,
      })
    case 'news_query':
      return fetchNewsQuery({
        keywords: config.keywords,
        searchMode: config.searchMode,
        freshness: config.freshness as any,
        region: config.region,
        city: config.city,
        excludeWords: config.excludeWords,
        rssUrls: config.rssUrls,
      })
    default:
      throw new Error(`Unknown source type: ${(config as any).type}`)
  }
}
