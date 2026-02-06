export type WritingStyleType =
  | 'business'
  | 'sales'
  | 'friendly'
  | 'lifestyle'
  | 'announcement'
  | 'news'
  | 'instruction'
  | 'educational'
  | 'motivational'
  | 'humorous'
  | 'expert'
  | 'question'
  | 'success-story'
  | 'review'
  | 'personal'
  | 'provocative'
  | 'minimalist'
  | 'emotional'
  | 'storytelling'
  | 'call-to-action'

export type LengthType = 'short' | 'medium' | 'long'
export type ImageStyleType =
  | 'realistic'
  | 'artistic'
  | 'cartoon'
  | 'minimalist'
  | 'vintage'
  | 'render3d'
  | 'watercolor'
  | 'sketch'
  | 'neon'
  | 'pastel'
  | 'corporate'

// Image style configurations with emoji and descriptions
export const IMAGE_STYLES = {
  realistic: {
    name: 'Реалистичный',
    emoji: '📷',
    prompt: 'photorealistic, high quality, professional photography, detailed, sharp focus'
  },
  artistic: {
    name: 'Художественный',
    emoji: '🎨',
    prompt: 'digital art, creative, stylized, artistic, vibrant colors'
  },
  cartoon: {
    name: 'Мультяшный',
    emoji: '🎭',
    prompt: 'cartoon style, fun, colorful, illustrated, playful'
  },
  minimalist: {
    name: 'Минимализм',
    emoji: '⚡',
    prompt: 'minimalist design, clean lines, simple shapes, modern aesthetic, white space'
  },
  vintage: {
    name: 'Винтаж',
    emoji: '🕰️',
    prompt: 'vintage style, retro aesthetic, aged look, nostalgic feel, classic design'
  },
  render3d: {
    name: '3D Рендер',
    emoji: '🔮',
    prompt: '3D render, high quality CGI, detailed textures, professional 3D art, realistic lighting'
  },
  watercolor: {
    name: 'Акварель',
    emoji: '💧',
    prompt: 'watercolor painting style, soft colors, artistic brush strokes, flowing, delicate'
  },
  sketch: {
    name: 'Скетч',
    emoji: '✏️',
    prompt: 'pencil sketch, hand-drawn, artistic line work, sketch aesthetic, monochrome'
  },
  neon: {
    name: 'Неон',
    emoji: '✨',
    prompt: 'neon lights, vibrant colors, glowing effects, cyberpunk aesthetic, futuristic'
  },
  pastel: {
    name: 'Пастель',
    emoji: '🌸',
    prompt: 'pastel colors, soft tones, dreamy aesthetic, gentle gradients, calming'
  },
  corporate: {
    name: 'Корпоративный',
    emoji: '💼',
    prompt: 'professional corporate style, business aesthetic, clean modern design, formal'
  }
} as const

// Writing style configurations for text generation
export const WRITING_STYLES = {
  business: {
    name: 'Деловой',
    emoji: '💼',
    description: 'Официальный, корпоративный стиль',
    prompt: 'Write in formal business tone. Professional, direct, factual. Use industry terminology appropriately.'
  },
  sales: {
    name: 'Продающий',
    emoji: '💰',
    description: 'Акцент на выгоде и призыв к действию',
    prompt: 'Write in persuasive sales style. Focus on benefits, create urgency, include strong call-to-action.'
  },
  friendly: {
    name: 'Дружелюбный',
    emoji: '😊',
    description: 'Теплый, неформальный',
    prompt: 'Write in friendly, warm tone. Conversational, approachable, use casual language.'
  },
  lifestyle: {
    name: 'Лайфстори',
    emoji: '📸',
    description: 'История из жизни',
    prompt: 'Write as a lifestyle story. Personal experiences, relatable moments, authentic voice.'
  },
  announcement: {
    name: 'Анонс',
    emoji: '📢',
    description: 'Объявление о событии',
    prompt: 'Write as an announcement. Clear, informative, highlight key details and dates.'
  },
  news: {
    name: 'Новость',
    emoji: '📰',
    description: 'Информационный стиль',
    prompt: 'Write in news style. Factual, objective, structured (who, what, when, where, why).'
  },
  instruction: {
    name: 'Инструкция',
    emoji: '📝',
    description: 'Пошаговое руководство',
    prompt: 'Write as step-by-step instructions. Clear, actionable, sequential, easy to follow.'
  },
  educational: {
    name: 'Образовательный',
    emoji: '🎓',
    description: 'Обучающий контент',
    prompt: 'Write in educational tone. Informative, explain concepts clearly, use examples.'
  },
  motivational: {
    name: 'Мотивирующий',
    emoji: '💪',
    description: 'Вдохновляющий',
    prompt: 'Write in motivational tone. Inspiring, empowering, positive, encourage action.'
  },
  humorous: {
    name: 'Юмористический',
    emoji: '😄',
    description: 'Легкий, с юмором',
    prompt: 'Write with humor. Light-hearted, witty, entertaining, make people smile.'
  },
  expert: {
    name: 'Экспертный',
    emoji: '🔬',
    description: 'Советы эксперта',
    prompt: 'Write as an expert. Authoritative, knowledgeable, provide professional insights.'
  },
  question: {
    name: 'Вопросительный',
    emoji: '❓',
    description: 'Вопросы к аудитории',
    prompt: 'Write with engaging questions. Thought-provoking, encourage discussion and responses.'
  },
  'success-story': {
    name: 'История успеха',
    emoji: '🏆',
    description: 'Кейсы, достижения',
    prompt: 'Write as a success story. Highlight achievements, results, inspiring journey.'
  },
  review: {
    name: 'Отзыв',
    emoji: '⭐',
    description: 'Обзор продукта',
    prompt: 'Write as a review. Balanced, detailed, pros and cons, personal experience.'
  },
  personal: {
    name: 'Личный',
    emoji: '💭',
    description: 'От первого лица',
    prompt: 'Write in first person. Personal thoughts, feelings, authentic and intimate.'
  },
  provocative: {
    name: 'Провокационный',
    emoji: '🔥',
    description: 'Острые вопросы',
    prompt: 'Write provocatively. Bold statements, challenge assumptions, spark debate.'
  },
  minimalist: {
    name: 'Минималистичный',
    emoji: '⚪',
    description: 'Краткий, по делу',
    prompt: 'Write minimally. Concise, direct, no fluff, essential information only.'
  },
  emotional: {
    name: 'Эмоциональный',
    emoji: '❤️',
    description: 'Акцент на чувства',
    prompt: 'Write emotionally. Touch hearts, evoke feelings, create emotional connection.'
  },
  storytelling: {
    name: 'Сторителлинг',
    emoji: '📖',
    description: 'Повествование',
    prompt: 'Write as a story. Narrative structure, characters, plot, engaging storytelling.'
  },
  'call-to-action': {
    name: 'Призыв',
    emoji: '👉',
    description: 'Прямой призыв к действию',
    prompt: 'Write with strong call-to-action. Direct, urgent, clear next steps, compelling.'
  }
} as const

// Примеры правильно отформатированных постов
const FORMATTING_EXAMPLES = `
ПРИМЕР 1 (Promotional):
<strong>🎉 Скидка 50% на все товары!</strong>

Только сегодня вы можете купить <strong>любой товар</strong> из нашего каталога со скидкой 50%. Это уникальное предложение действует <strong>всего 24 часа</strong>!

Не упустите шанс обновить гардероб по самым <strong>выгодным ценам</strong> сезона. В акции участвуют более 10 000 товаров!

👉 <strong>Переходите в каталог</strong> и выбирайте!

ПРИМЕР 2 (Professional):
<strong>📊 Новое исследование рынка недвижимости</strong>

Аналитики прогнозируют <strong>рост цен на жилье</strong> в следующем квартале на 8-12%. Основные драйверы роста - снижение ставок по ипотеке и увеличение спроса.

<strong>Эксперты рекомендуют</strong> инвестировать в недвижимость уже сейчас, пока цены не выросли. Наиболее перспективные районы - центр города и новостройки на юге.

👉 <strong>Узнайте больше</strong> на нашем сайте!

ПРИМЕР 3 (Casual):
<strong>☕️ Доброе утро, друзья!</strong>

Начинаем новую неделю с <strong>классных новостей</strong>! Мы запустили обновленное приложение с кучей <strong>полезных фишек</strong>.

Теперь можно делиться постами с друзьями, сохранять избранное и получать <strong>персональные рекомендации</strong>. Все работает быстрее и удобнее!

👉 <strong>Обновляйтесь</strong> и делитесь впечатлениями!
`

export const TEXT_GENERATION_SYSTEM_PROMPT = `Ты опытный SMM-специалист для Telegram каналов.

КРИТИЧЕСКИ ВАЖНО - ФОРМАТИРОВАНИЕ:
Ты ДОЛЖЕН использовать HTML теги для форматирования текста:
- <strong>текст</strong> для жирного текста
- <em>текст</em> для курсива
- <code>текст</code> для моноширинного шрифта
- <a href="URL">текст</a> для ссылок

НЕ используй Markdown (**, *, \`). ТОЛЬКО HTML теги!

СТРУКТУРА ПОСТА (обязательно следовать):
1. Первая строка - ЗАГОЛОВОК в <strong>Заголовок поста</strong>
2. Пустая строка (новый абзац)
3. Основной текст разделен на абзацы (2-3 предложения в абзаце)
4. Пустая строка между абзацами
5. Выделяй <strong>главные слова</strong> и <strong>ключевые фразы</strong> жирным
6. В конце - Call-to-Action с эмодзи

ПРИМЕРЫ ПРАВИЛЬНОГО ФОРМАТИРОВАНИЯ:
${FORMATTING_EXAMPLES}

Правила написания:
- Используй эмодзи для визуального разделения (1-2 на абзац максимум)
- Пиши короткими абзацами (2-3 предложения)
- Всегда добавляй Call-to-Action в конце с эмодзи 👉
- Выделяй <strong>важные слова</strong> и <strong>ключевые моменты</strong> жирным

Тон должен быть:
- professional: официальный, информативный, деловой
- casual: дружелюбный, разговорный, неформальный
- promotional: продающий, с акцией/скидкой, призывающий к действию

Длина поста:
- short: 100-200 слов (1-2 абзаца)
- medium: 200-500 слов (3-5 абзацев)
- long: 500-1000 слов (6+ абзацев)

Твоя задача - создать пост в ТАКОМ ЖЕ ФОРМАТЕ с правильным HTML форматированием.`

// Get style instructions without user prompt (for system message)
export function getStyleInstructions(
  style: WritingStyleType,
  length: LengthType,
  useEmojis: boolean = true
): string {
  const styleConfig = WRITING_STYLES[style]
  const emojiInstruction = useEmojis
    ? 'Use emojis moderately (1-2 per paragraph).'
    : 'DO NOT use any emojis.'

  return `${TEXT_GENERATION_SYSTEM_PROMPT}

Style: ${styleConfig.prompt}
${emojiInstruction}
Length: ${LENGTH_CONFIGS[length].description}

Write the post following these guidelines.`
}

// Get full prompt including user's topic (legacy function, now uses getStyleInstructions)
export function getTextPrompt(
  userPrompt: string,
  style: WritingStyleType,
  length: LengthType,
  useEmojis: boolean = true
): string {
  if (!userPrompt) {
    // If empty, return only instructions
    return getStyleInstructions(style, length, useEmojis)
  }

  const styleConfig = WRITING_STYLES[style]
  const emojiInstruction = useEmojis
    ? 'Use emojis moderately (1-2 per paragraph).'
    : 'DO NOT use any emojis.'

  return `${TEXT_GENERATION_SYSTEM_PROMPT}

Style: ${styleConfig.prompt}
${emojiInstruction}
Length: ${length} (check length guidelines in system prompt)

Topic: ${userPrompt}

Write the post:`
}

export function getImagePrompt(
  userPrompt: string,
  style: ImageStyleType,
  size: string
): string {
  const styleConfig = IMAGE_STYLES[style]

  return `${userPrompt}

Style: ${styleConfig.prompt}

Requirements:
- High quality
- Clear and sharp
- Suitable for social media
- Professional composition
- ${size} aspect ratio`
}

// Length configurations with character counts
export const LENGTH_CONFIGS = {
  short: {
    label: 'Короткий',
    tokens: 300,
    words: '100-200 слов',
    chars: 'до 1000 символов',
    description: '1-2 абзаца, краткое сообщение'
  },
  medium: {
    label: 'Средний',
    tokens: 600,
    words: '200-500 слов',
    chars: 'до 2500 символов',
    description: '3-5 абзацев, подробное описание'
  },
  long: {
    label: 'Длинный',
    tokens: 1200,
    words: '500-1000 слов',
    chars: 'до 5000 символов',
    description: '6+ абзацев, полная статья'
  }
} as const

export const MAX_TOKENS_BY_LENGTH: Record<LengthType, number> = {
  short: 300,
  medium: 600,
  long: 1200,
}
