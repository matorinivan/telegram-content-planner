import OpenAI from 'openai'

const openai = new OpenAI()

// === TYPES ===

export interface TrendForAI {
  title: string
  description: string
  url?: string | null
}

export interface GeneratePostOptions {
  style?: string
  channelDescription?: string
  maxLength?: number
}

// === SUMMARIZATION ===

/**
 * Generate a concise summary of a trend in Russian
 */
export async function summarizeTrend(trend: TrendForAI): Promise<string> {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: `Ты помощник для создания контента. Сделай краткое саммари новости на русском языке (2-3 предложения).

Правила:
- Только факты, без воды
- Пиши простым языком
- Не добавляй своё мнение
- Если информации мало, не выдумывай`,
      },
      {
        role: 'user',
        content: `Заголовок: ${trend.title}

Описание: ${trend.description}`,
      },
    ],
    max_tokens: 200,
    temperature: 0.3,
  })

  return response.choices[0].message.content || ''
}

// === POST GENERATION ===

const STYLE_PROMPTS: Record<string, string> = {
  informative: 'Информативный стиль: факты, цифры, экспертное мнение',
  casual: 'Разговорный стиль: легко, с юмором, как будто рассказываешь другу',
  professional: 'Профессиональный стиль: деловой тон, структурированный текст',
  engaging: 'Вовлекающий стиль: вопросы читателю, интригующие факты',
  news: 'Новостной стиль: объективно, кратко, по существу',
  opinion: 'Авторский стиль: с личным мнением и выводами',
}

/**
 * Generate a Telegram post from a trend using AI
 */
export async function generatePostFromTrend(
  trend: TrendForAI,
  options: GeneratePostOptions = {}
): Promise<string> {
  const { style = 'informative', channelDescription, maxLength = 1000 } = options

  const stylePrompt = STYLE_PROMPTS[style] || STYLE_PROMPTS.informative

  const systemPrompt = `Ты опытный SMM-специалист. Напиши пост для Telegram канала на основе новости.

${channelDescription ? `Описание канала: ${channelDescription}` : ''}

Стиль: ${stylePrompt}

Формат поста:
- Цепляющий заголовок (можно с 1-2 эмодзи)
- Основная информация (2-3 коротких абзаца)
- Вывод или призыв к обсуждению
- Максимум ${maxLength} символов

Правила:
- Пиши на русском языке
- Не используй хештеги
- Не добавляй ссылку (она будет добавлена отдельно)
- Делай абзацы короткими для удобного чтения на телефоне`

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: systemPrompt,
      },
      {
        role: 'user',
        content: `Новость: ${trend.title}

Краткое содержание: ${trend.description}`,
      },
    ],
    max_tokens: 600,
    temperature: 0.7,
  })

  return response.choices[0].message.content || ''
}

// === CATEGORY DETECTION ===

const CATEGORIES = [
  'Технологии',
  'Бизнес',
  'Криптовалюты',
  'Политика',
  'Наука',
  'Спорт',
  'Развлечения',
  'Здоровье',
  'Финансы',
  'Образование',
  'Другое',
]

/**
 * Detect category of a trend using AI
 */
export async function detectTrendCategory(trend: TrendForAI): Promise<string> {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: `Определи категорию новости. Выбери ОДНУ из списка:
${CATEGORIES.join(', ')}

Ответь ТОЛЬКО названием категории, без объяснений.`,
      },
      {
        role: 'user',
        content: `${trend.title}\n\n${trend.description}`,
      },
    ],
    max_tokens: 20,
    temperature: 0,
  })

  const category = response.choices[0].message.content?.trim() || 'Другое'

  // Validate that it's one of our categories
  return CATEGORIES.includes(category) ? category : 'Другое'
}

// === BATCH PROCESSING ===

/**
 * Summarize multiple trends in batch (more efficient)
 */
export async function summarizeTrendsBatch(
  trends: TrendForAI[]
): Promise<Map<number, string>> {
  const results = new Map<number, string>()

  // Process in parallel with concurrency limit
  const CONCURRENCY = 5
  for (let i = 0; i < trends.length; i += CONCURRENCY) {
    const batch = trends.slice(i, i + CONCURRENCY)
    const promises = batch.map((trend, idx) =>
      summarizeTrend(trend)
        .then((summary) => ({ index: i + idx, summary }))
        .catch(() => ({ index: i + idx, summary: '' }))
    )

    const batchResults = await Promise.all(promises)
    batchResults.forEach(({ index, summary }) => {
      results.set(index, summary)
    })
  }

  return results
}

// === RELEVANCE SCORING ===

/**
 * Score trend relevance to channel niche using AI
 */
export async function scoreTrendRelevance(
  trend: TrendForAI,
  channelNiche: string
): Promise<number> {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: `Оцени релевантность новости для канала в нише "${channelNiche}".
Ответь ТОЛЬКО числом от 0 до 100, где:
- 0-20: совсем не релевантно
- 21-40: слабо релевантно
- 41-60: умеренно релевантно
- 61-80: хорошо релевантно
- 81-100: идеально релевантно`,
      },
      {
        role: 'user',
        content: `${trend.title}\n\n${trend.description}`,
      },
    ],
    max_tokens: 10,
    temperature: 0,
  })

  const scoreStr = response.choices[0].message.content?.trim() || '50'
  const score = parseInt(scoreStr, 10)

  return isNaN(score) ? 50 : Math.min(100, Math.max(0, score))
}
