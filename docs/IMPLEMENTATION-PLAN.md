# Implementation Plan: Complete Trends System + Phase 9 AI Features

**Дата создания:** 2026-02-07
**Статус:** Готов к реализации
**Приоритеты:** Trends System (100%) → Phase 9 AI (Rephrase, Hashtags, History, Brand Voice)

---

## 📋 Обзор проекта

Telegram Content Planner - это **85% завершенная SMM-платформа** для планирования и автопубликации контента в Telegram каналы с AI-генерацией.

### Что уже работает

✅ **Telegram авторизация** (100%)
✅ **Календарь контента** с drag & drop (95%)
✅ **WYSIWYG редактор** с форматированием (90%)
✅ **AI генерация текста** - GPT-4o, 20 стилей (100%)
✅ **AI генерация изображений** - DALL-E 3 (95%)
✅ **База данных** PostgreSQL + Prisma (100%)
✅ **Автопубликация** в Telegram через cron (90%)

### Что нужно доделать

**Priority 1: Trends System (15% осталось)**
- Сохранение категорий при парсинге
- UI пагинация для списка трендов
- Кэширование AI саммари
- Retry механизм для failed fetches

**Priority 2: Phase 9 Advanced AI (0% - новые фичи)**
- Rephrase текста (shorter/longer/tone/simplify/emoji)
- Auto-генерация хештегов
- История всех AI генераций
- Per-channel Brand Voice персонализация

---

## 🎯 Цели реализации

### Почему это нужно

1. **Trends System** на 85% готов, но не хватает критических фич: автокатегоризация, пагинация, кэширование. Завершение даст пользователям полноценный workflow вдохновения для контента.

2. **Phase 9 AI** расширит возможности создания контента: рефразирование текста, автохештеги, история генераций, персонализация brand voice per-channel.

### Ожидаемые результаты

- ✅ Trends System на 100% с автокатегоризацией и эффективной загрузкой данных
- ✅ Пользователи могут рефразировать текст прямо в редакторе (5 операций)
- ✅ Автогенерация хештегов анализирует контент и предлагает релевантные теги
- ✅ Все AI генерации сохраняются в истории для сравнения и повторного использования
- ✅ Per-channel brand voice для консистентного мультибрендового управления

---

## 📅 Подход к реализации

### Последовательная реализация по приоритетам

**Неделя 1 (Дни 1-2): Завершить Trends System**
- Исправить сохранение категорий в cron job
- Реализовать UI пагинацию (20 items per page)
- Добавить кэширование AI саммари в БД
- Добавить retry механизм для failed fetches
- **Результат:** Trends System 100% готов

**Неделя 2 (Дни 3-5): Database Setup + Core AI Features**
- Добавить Prisma модели (GeneratedContent, AiPreference, BrandExample)
- Реализовать Rephrase Text API + интеграция в редактор
- Реализовать Auto-Hashtag Generation API + UI
- **Результат:** Пользователи могут рефразировать и генерировать хештеги

**Неделя 3 (Дни 6-8): History & Brand Voice**
- Реализовать Generation History API + UI компонент
- Реализовать per-channel Brand Voice settings
- Интегрировать brand voice во все text generation
- **Результат:** Полный AI workflow с историей и кастомизацией

**Неделя 4 (Дни 9-10): Testing & Documentation**
- End-to-end тестирование всех фич
- Обновить STATUS.md и ROADMAP.md
- Создать user документацию для новых фич

---

## 🔧 Priority 1: Завершение Trends System (6 часов)

### Текущее состояние

**Что уже работает:**
- ✅ Cron job настроен в `vercel.json` (каждые 30 минут)
- ✅ Database модели: TrendSource, Trend с индексами
- ✅ 13 API routes (CRUD, summarize, to-post, refresh, bulk-delete)
- ✅ 5 типов источников: brave_search, rss, telegram_channel, telegram_query, news_query
- ✅ Frontend UI с TrendCard, модалками, управлением источниками
- ✅ AI функции: summarizeTrend(), detectTrendCategory(), scoreTrendRelevance()

**Что отсутствует:**
1. Категории НЕ сохраняются при cron fetch (только возвращаются API)
2. UI пагинация НЕ реализована (API поддерживает limit/offset, но UI грузит всё)
3. AI саммари регенерируются каждый раз (не кэшируются в БД)
4. Нет retry механизма для failed API calls

---

### Task 1.1: Сохранение категорий при Cron Fetch (1 час)

**Файл:** `/app/api/cron/fetch-trends/route.ts`

**Изменения:**

```typescript
// После line 147 (после AI scoring), добавить loop детекции категорий
import { detectTrendCategory } from '@/lib/ai/trends'

// Добавить после AI scoring (line ~147)
console.log(`🏷️  Detecting categories for ${aiScoredItems.length} items...`)
for (const item of aiScoredItems) {
  try {
    const category = await detectTrendCategory({
      title: item.title,
      description: item.description || '',
    })
    item.category = category
    console.log(`  ✓ ${item.title.slice(0, 40)} → ${category}`)
  } catch (error) {
    console.warn(`  ✗ Failed to detect category:`, error)
    item.category = 'Другое'
  }
}

// Обновить createMany data (around line 160)
await prisma.trend.createMany({
  data: items.map((item) => ({
    sourceId: source.id,
    title: item.title,
    description: item.description,
    url: item.url,
    imageUrl: item.imageUrl,
    publishedAt: item.publishedAt,
    fetchedAt: new Date(),
    score: item.score || 0,
    category: item.category || null, // ДОБАВИТЬ ЭТУ СТРОКУ
  })),
  skipDuplicates: true,
})
```

**Проверка:** После запуска cron, проверить БД что `trend.category` заполнено.

---

### Task 1.2: Реализация UI пагинации (2 часа)

**Файл:** `/app/trends/page.tsx`

**Изменения:**

```typescript
// Добавить pagination state (after line ~30)
const [page, setPage] = useState(0)
const [hasMore, setHasMore] = useState(true)
const ITEMS_PER_PAGE = 20

// Обновить fetchTrends для append вместо replace
const fetchTrends = async (loadMore = false) => {
  setIsLoading(true)
  try {
    const offset = loadMore ? trends.length : 0
    const params = new URLSearchParams({
      limit: ITEMS_PER_PAGE.toString(),
      offset: offset.toString(),
      ...(selectedSource && { sourceId: selectedSource }),
      ...(showOnlyNew && { isUsed: 'false' }),
    })

    const response = await fetch(`/api/trends?${params}`)
    const data = await response.json()

    if (loadMore) {
      setTrends((prev) => [...prev, ...data.trends])
    } else {
      setTrends(data.trends)
    }

    setHasMore(data.trends.length === ITEMS_PER_PAGE)
  } catch (error) {
    console.error('Failed to fetch trends:', error)
  } finally {
    setIsLoading(false)
  }
}

// Добавить кнопку "Load More" внизу списка (after line ~450)
{hasMore && !isLoading && (
  <div className="flex justify-center py-6">
    <button
      onClick={() => fetchTrends(true)}
      className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
    >
      Load More Trends ({trends.length} loaded)
    </button>
  </div>
)}

{isLoading && (
  <div className="flex justify-center py-6">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
  </div>
)}
```

**Проверка:** Открыть /trends, скроллить вниз, кликнуть "Load More", проверить что 20 новых items загрузились.

---

### Task 1.3: Кэширование AI Summaries в БД (1 час)

**Файл:** `/app/api/trends/[id]/summarize/route.ts`

**Изменения:**

```typescript
// Добавить проверку в начале (after line ~30, после fetching trend)
// Проверка существующего summary
if (trend.summary && trend.summary.trim().length > 0) {
  console.log(`✓ Using cached summary for trend ${trendId}`)
  return NextResponse.json({
    success: true,
    summary: trend.summary,
    cached: true,
  })
}

// После генерации summary (after line ~50)
// Сохранить summary в БД
await prisma.trend.update({
  where: { id: trendId },
  data: {
    summary,
    category: category || trend.category, // Также обновить category если не установлено
  },
})

console.log(`✓ Saved summary to database for trend ${trendId}`)

return NextResponse.json({
  success: true,
  summary,
  category,
  cached: false,
})
```

**Проверка:** Кликнуть "AI Summary" на тренде дважды, второй запрос должен быть мгновенным (cached).

---

### Task 1.4: Добавление Retry механизма (2 часа)

**Файл:** `/lib/trends.ts`

**Добавить retry wrapper утилиту:**

```typescript
// Добавить после imports (around line 10)
async function withRetry<T>(
  fn: () => Promise<T>,
  retries = 3,
  delay = 1000,
  context = 'operation'
): Promise<T> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await fn()
    } catch (error) {
      const isLastAttempt = attempt === retries
      if (isLastAttempt) {
        console.error(`❌ ${context} failed after ${retries} attempts:`, error)
        throw error
      }

      const waitTime = delay * Math.pow(2, attempt - 1) // Exponential backoff
      console.warn(`⚠️  ${context} failed (attempt ${attempt}/${retries}), retrying in ${waitTime}ms...`)
      await new Promise((resolve) => setTimeout(resolve, waitTime))
    }
  }
  throw new Error('Retry failed') // Never reach here
}
```

**Обернуть fetch calls с retry:**

```typescript
// Обновить fetchBraveNews (around line 50)
export async function fetchBraveNews(config: BraveSearchConfig): Promise<TrendItem[]> {
  return withRetry(
    async () => {
      // Existing fetch logic
      const response = await fetch(url, { headers })
      if (!response.ok) throw new Error(`Brave Search failed: ${response.statusText}`)
      // ... rest of code
    },
    3,
    1000,
    `Brave Search for "${config.keywords}"`
  )
}

// Обновить fetchRssFeed (around line 150)
export async function fetchRssFeed(config: RssConfig): Promise<TrendItem[]> {
  return withRetry(
    async () => {
      // Existing parser.parseURL logic
    },
    3,
    2000,
    `RSS feed ${config.url}`
  )
}

// Обновить fetchTelegramChannel (around line 250)
export async function fetchTelegramChannel(config: TelegramChannelConfig): Promise<TrendItem[]> {
  return withRetry(
    async () => {
      // Existing HTML fetch + parse logic
    },
    3,
    1500,
    `Telegram channel @${config.username}`
  )
}
```

**Проверка:** Временно сломать feed URL, проверить в логах retry attempts с exponential backoff.

---

## 🤖 Priority 2: Phase 9 Advanced AI Features

### Database Schema Updates (2 часа)

**Файл:** `/prisma/schema.prisma`

**Добавить новые модели (after User model, around line 60):**

```prisma
// Generation history tracking
model GeneratedContent {
  id             String          @id @default(cuid())
  userId         String
  user           User            @relation(fields: [userId], references: [id], onDelete: Cascade)
  type           GenerationType

  originalPrompt String          @db.Text
  enhancedPrompt String?         @db.Text
  result         String          @db.Text
  metadata       Json?           // { style, length, operation, options }

  used           Boolean         @default(false)
  postId         String?
  post           Post?           @relation(fields: [postId], references: [id], onUpdate: Cascade, onDelete: SetNull)

  createdAt      DateTime        @default(now())

  @@index([userId, createdAt(sort: Desc)])
  @@index([postId])
  @@index([type])
}

enum GenerationType {
  TEXT
  IMAGE
  REPHRASE
  HASHTAGS
  VARIANT
}

// Per-channel brand voice
model AiPreference {
  id        String   @id @default(cuid())
  channelId String   @unique
  channel   Channel  @relation(fields: [channelId], references: [id], onDelete: Cascade)

  brandVoice Json?    // { personality, tone[], keywords[], avoidTerms[], targetAudience, guidelines }
  defaults   Json?    // { defaultStyle, defaultLength, useEmojis }

  examples  BrandExample[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([channelId])
}

// Brand voice example posts
model BrandExample {
  id             String       @id @default(cuid())
  aiPreferenceId String
  aiPreference   AiPreference @relation(fields: [aiPreferenceId], references: [id], onDelete: Cascade)

  title          String
  content        String       @db.Text
  tone           String
  reason         String       @db.Text

  createdAt      DateTime     @default(now())

  @@index([aiPreferenceId])
}
```

**Обновить User model:**
```prisma
model User {
  // ... existing fields
  generatedContent GeneratedContent[]  // ADD THIS
  // ... existing relations
}
```

**Обновить Channel model:**
```prisma
model Channel {
  // ... existing fields
  aiPreference AiPreference?  // ADD THIS (one-to-one)
  // ... existing relations
}
```

**Обновить Post model:**
```prisma
model Post {
  // ... existing fields
  generatedContents GeneratedContent[]  // ADD THIS
  // ... existing relations
}
```

**Запустить миграцию:**
```bash
npm run db:push
npm run db:generate
```

**Проверка:** Открыть Prisma Studio, проверить наличие новых моделей.

---

## 📝 Полный список критических файлов для модификации

### Priority 1: Trends System (4 файла)
1. `/app/api/cron/fetch-trends/route.ts` - Добавить category detection loop
2. `/app/trends/page.tsx` - Добавить pagination state и "Load More" button
3. `/app/api/trends/[id]/summarize/route.ts` - Добавить cache check и save
4. `/lib/trends.ts` - Добавить withRetry() wrapper для всех fetch functions

### Priority 2: Phase 9 AI (15 файлов)
5. `/prisma/schema.prisma` - Добавить 3 новые модели
6. `/app/api/ai/rephrase-text/route.ts` - **НОВЫЙ ФАЙЛ**
7. `/app/api/ai/generate-hashtags/route.ts` - **НОВЫЙ ФАЙЛ**
8. `/app/api/ai/history/route.ts` - **НОВЫЙ ФАЙЛ**
9. `/app/api/ai/history/[id]/route.ts` - **НОВЫЙ ФАЙЛ**
10. `/app/api/ai/brand-voice/route.ts` - **НОВЫЙ ФАЙЛ**
11. `/app/api/ai/brand-voice/examples/route.ts` - **НОВЫЙ ФАЙЛ**
12. `/components/editor/WysiwygEditor.tsx` - Добавить Rephrase button и Hashtag generator
13. `/components/ai/GenerationHistory.tsx` - **НОВЫЙ ФАЙЛ**
14. `/components/ai/BrandVoiceSettings.tsx` - **НОВЫЙ ФАЙЛ**
15. `/app/channels/[id]/brand-voice/page.tsx` - **НОВЫЙ ФАЙЛ**
16. `/app/api/ai/generate-text/route.ts` - Интегрировать brand voice loading
17. `/components/ai/AiTextGenerator.tsx` - Добавить History button

---

## ⏱️ Timeline реализации

| Неделя | Дни | Фокус | Результат |
|--------|-----|-------|-----------|
| Week 1 | 1-2 | Complete Trends System | Trends 100% functional с категориями, pagination, caching |
| Week 2 | 3-5 | Database + Rephrase + Hashtags | Users can rephrase и generate hashtags |
| Week 3 | 6-8 | Generation History + Brand Voice | Full AI workflow с историей и per-channel customization |
| Week 4 | 9-10 | Testing + Documentation | Production-ready с обновленной документацией |

**Общее время:** ~10 рабочих дней (60 часов)

---

## ✅ Критерии успеха

### Trends System (100%)
- ✅ Cron запускается каждые 30 минут, категории сохраняются
- ✅ UI пагинация загружает по 20 items за раз
- ✅ AI summaries кэшируются, нет дублирующих API calls
- ✅ Failed fetches retry 3x с exponential backoff
- ✅ Все 5 типов источников работают надежно

### Phase 9 AI (100%)
- ✅ Users могут rephrase текст с 5 операциями
- ✅ Hashtag generation предлагает 8-10 релевантных тегов
- ✅ Все генерации сохраняются в истории
- ✅ История фильтруется по типу, reusable
- ✅ Per-channel brand voice settings работают
- ✅ AI следует brand guidelines консистентно
- ✅ Generation history трекает 3+ месяца

### Production Readiness
- ✅ Все фичи протестированы end-to-end
- ✅ STATUS.md обновлен с новыми фичами
- ✅ ROADMAP.md обновлен (Phase 9 complete)
- ✅ DEV.md обновлен с новыми API routes
- ✅ Нет console errors или warnings
- ✅ Mobile responsive UI

---

## ⚠️ Риски и митигация

### Risk 1: OpenAI API Costs
**Митигация:**
- Использовать gpt-4o-mini для hashtags и summaries (10x дешевле)
- Лимит brand examples до 5 max (уменьшить token usage)
- Агрессивно кэшировать все AI responses
- Установить daily spending limit в OpenAI dashboard

### Risk 2: Database Performance
**Митигация:**
- Добавить indexes на GeneratedContent (userId, createdAt, type)
- Реализовать pagination (limit 50 items per request)
- Auto-cleanup job: удалять history старше 90 дней
- Мониторить query performance в production

### Risk 3: UI Complexity
**Митигация:**
- Группировать related features в dropdowns (Rephrase options)
- Progressive disclosure (History как modal, не always visible)
- Keyboard shortcuts для power users
- Onboarding tooltips для новых фич

### Risk 4: Brand Voice Quality
**Митигация:**
- Требовать минимум 3 example posts
- Показывать "Match Score" (насколько AI следует guidelines)
- Разрешить editing system prompt для power users
- Собирать user feedback на generated content

---

## 📝 Примечания

- **Brand Voice - per-channel** (не per-user) как запрошено
- **Все 4 Phase 9 фичи** выбранные пользователем включены
- **Последовательный подход** (сначала Trends, потом Phase 9) как запрошено
- Общий timeline: **~10 рабочих дней** при 6 часов/день
- Database migration требуется early (Week 2, Day 3)
- Можно деплоить инкрементально после каждой недели для early feedback
- OpenAI API usage увеличится, нужно мониторить costs closely
- Рассмотреть rate limiting если много users генерируют контент одновременно

---

**Статус:** Готов к реализации. Ожидает approval для начала.

**Версия:** 1.0
**Последнее обновление:** 2026-02-07
