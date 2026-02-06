# Roadmap - Будущие фазы

> **Примечание:** Все фазы ниже НЕ реализованы. Это план на будущее.

---

## Фаза 6: Мультиканальность 🔄

**Статус:** ❌ Не реализовано

### Описание

Управление несколькими Telegram каналами одновременно с возможностью переключения между ними и синхронизации контента.

### Ключевые фичи

1. **Табы каналов (Chrome-стиль)**
   - Горизонтальная полоса с табами в верхней части календаря
   - Каждый таб = отдельный канал
   - Активный таб подсвечен
   - Клик на таб → переключение канала
   - Кнопка "+" для добавления нового канала

2. **Сохранение состояния**
   - При переключении канала сохраняется:
     - Текущий вид (1/7/30 дней)
     - Выбранная дата
     - Фильтры
   - Восстановление при возврате к табу

3. **Drag & drop между каналами**
   - Перетаскивание поста из одного таба в другой
   - Дублирование поста в другой канал
   - Массовое копирование (выбрать несколько постов)

4. **Кросс-публикация**
   - Кнопка "Опубликовать во все каналы"
   - Выбор каналов из списка (checkboxes)
   - Массовая публикация одного поста

### UI концепция

```
┌─────────────────────────────────────────────────────┐
│ [📢 Tech News]  [🎮 Gaming]  [🍕 Food]  [+]          │
├─────────────────────────────────────────────────────┤
│                                                      │
│  [Календарь активного канала]                       │
│                                                      │
└─────────────────────────────────────────────────────┘
```

### Технические детали

- **State management:** Zustand store для активного канала
- **URL sync:** Query param `?channel=channel-id`
- **localStorage:** Сохранение последнего активного канала

### Время реализации
~2 недели (80 часов)

---

## Фаза 7: Аналитика и метрики 📊

**Статус:** ❌ Не реализовано

### Описание

Подробная аналитика эффективности постов с графиками, метриками и рекомендациями.

### Ключевые фичи

1. **Dashboard с метриками**
   - Просмотры (views)
   - Репосты (forwards)
   - Реакции (reactions) - разбивка по эмодзи
   - Переходы по ссылкам (link clicks)
   - Охват (reach)
   - Вовлеченность (engagement rate)

2. **Графики (Chart.js / Recharts)**
   - Line chart: динамика просмотров по времени
   - Bar chart: топ-постов по просмотрам
   - Pie chart: распределение реакций
   - Heatmap: лучшее время публикации

3. **Сравнение постов**
   - Side-by-side comparison
   - Какой формат работает лучше (текст, изображение, видео)
   - Какая длина текста эффективнее

4. **Рекомендации AI**
   - "Лучшее время для публикации: 18:00-20:00"
   - "Посты с изображениями получают на 40% больше просмотров"
   - "Хештеги увеличивают охват на 25%"

5. **Экспорт отчетов**
   - CSV export
   - PDF report с графиками
   - Weekly/Monthly email digest

### Data Source

**Telegram Bot API методы:**
- `getUpdates` - получение обновлений
- Statistics API (если доступно для канала)

**Database models:**
```prisma
model Analytics {
  id        String   @id @default(cuid())
  postId    String
  views     Int      @default(0)
  forwards  Int      @default(0)
  reactions Json     // { "👍": 10, "❤️": 5 }
  linkClicks Int     @default(0)
  timestamp DateTime @default(now())

  post Post @relation(fields: [postId], references: [id], onDelete: Cascade)
}
```

### Технические детали

- **Charts:** Recharts library
- **Export:** jsPDF + csv-stringify
- **Cron job:** Update analytics каждые 15 минут

### Время реализации
~3 недели (120 часов)

---

## Фаза 8: Парсинг трендов и мониторинг 🔥

**Статус:** ❌ Не реализовано

### Описание

Автоматический мониторинг трендовых тем из RSS-лент и Telegram каналов для генерации идей контента.

### Ключевые фичи

1. **RSS Feeds парсинг**
   - Добавление RSS источников
   - Категоризация по темам
   - Фильтры по ключевым словам
   - Обновление каждые 30 минут

2. **Telegram каналы мониторинг**
   - Подписка на публичные каналы
   - Парсинг новых постов
   - Обнаружение трендовых тем
   - Анализ популярности (views, forwards)

3. **Trending topics detection**
   - Алгоритм определения горячих тем
   - Кластеризация схожих новостей
   - Scoring по актуальности
   - Уведомления о новых трендах

4. **Content ideas generation**
   - AI предлагает идеи постов на основе трендов
   - "В тренде сейчас: ChatGPT 5 release - хотите создать пост?"
   - Генерация промпта для AI на основе тренда

5. **Keyword tracking**
   - Отслеживание упоминаний конкретных слов
   - Alerts при появлении ключевых слов
   - История упоминаний

### Database models

```prisma
model RssSource {
  id          String   @id @default(cuid())
  url         String   @unique
  title       String
  category    String?
  keywords    String[] // Фильтр по словам
  isActive    Boolean  @default(true)
  lastFetchAt DateTime?
  userId      String
  createdAt   DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model TrendingTopic {
  id          String   @id @default(cuid())
  title       String
  description String   @db.Text
  category    String
  score       Float    // Popularity score
  sources     Json     // Список источников
  createdAt   DateTime @default(now())
  expiresAt   DateTime
}
```

### Технические детали

- **RSS parsing:** `rss-parser` library
- **Telegram monitoring:** Bot API + webhooks
- **Trending algorithm:** TF-IDF + time decay
- **Cron job:** Fetch RSS каждые 30 минут
- **Notifications:** WebSocket или Server-Sent Events

### Время реализации
~4 недели (160 часов)

---

## Фаза 9: Расширенная AI генерация 🤖

**Статус:** ❌ Не реализовано

### Описание

Продвинутые AI функции для создания и оптимизации контента.

### Ключевые фичи

1. **Рерайт существующего текста**
   - Выделить текст → "Переписать с AI"
   - Опции:
     - Сделать короче
     - Сделать длиннее
     - Изменить тон
     - Упростить язык
     - Добавить эмодзи

2. **Генерация хештегов**
   - Автоматический анализ текста поста
   - Предложение 5-10 релевантных хештегов
   - Тренды хештегов (какие популярны сейчас)

3. **Оптимизация по трендам**
   - AI анализирует текущие тренды
   - Адаптирует текст поста под трендовую тему
   - "Ваш пост про iPhone - добавим упоминание нового релиза iOS?"

4. **A/B тестирование вариантов**
   - Генерация 3-х вариантов текста
   - Пользователь выбирает лучший
   - Или публикация всех 3-х в разное время с отслеживанием метрик

5. **История генераций**
   - Сохранение всех AI генераций
   - Возможность вернуться к предыдущим вариантам
   - Сравнение вариантов side-by-side

6. **Персонализация голоса бренда**
   - Настройка "Brand Voice Guidelines"
   - Примеры постов для обучения AI
   - AI учится на успешных постах
   - Consistency в стиле всех постов

### Database models

```prisma
model AiPreference {
  id     String @id @default(cuid())
  userId String @unique
  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)

  brandVoice Json? // { personality, keywords, avoidTerms, defaultTone }
  generationDefaults Json?

  examples  BrandExample[]
  templates Template[]
}

model BrandExample {
  id              String       @id @default(cuid())
  aiPreferenceId  String
  aiPreference    AiPreference @relation(fields: [aiPreferenceId], references: [id], onDelete: Cascade)

  title   String
  content String @db.Text
  tone    String
  reason  String @db.Text

  createdAt DateTime @default(now())
}

model GeneratedContent {
  id     String         @id @default(cuid())
  userId String
  user   User           @relation(fields: [userId], references: [id], onDelete: Cascade)
  type   GenerationType

  originalPrompt String @db.Text
  enhancedPrompt String @db.Text
  result         String @db.Text
  used           Boolean @default(false)
  postId         String?
  post           Post? @relation(fields: [postId], references: [id])

  createdAt DateTime @default(now())
}

enum GenerationType {
  TEXT
  IMAGE
}
```

### Технические детали

- **Rephrase:** GPT-4o с custom system prompt
- **Hashtags:** TF-IDF + GPT suggestions
- **Brand voice:** Few-shot learning с примерами
- **History:** Хранение всех вызовов API

### Время реализации
~5 недель (200 часов)

---

## Дополнительные идеи (Backlog) 💡

### Интеграции
- ❌ Instagram posting
- ❌ VK posting
- ❌ Twitter/X posting
- ❌ LinkedIn posting

### Collaboration
- ❌ Team accounts (несколько пользователей на один аккаунт)
- ❌ Role-based permissions (Admin, Editor, Viewer)
- ❌ Approval workflow (Draft → Review → Approved → Published)
- ❌ Comments на постах

### Автоматизация
- ❌ Auto-repost старых постов
- ❌ Content recycling (превращение длинных постов в серию коротких)
- ❌ Smart scheduling (AI предлагает лучшее время)
- ❌ RSS-to-Post (автоматическое создание постов из RSS)

### Monetization
- ❌ Paid plans (Free / Pro / Enterprise)
- ❌ Post boost (продвижение постов)
- ❌ Affiliate links tracking
- ❌ Sponsored content management

---

## Итого

**Общий timeline:**
- Фаза 6 (Мультиканальность): 2 недели
- Фаза 7 (Аналитика): 3 недели
- Фаза 8 (Парсинг трендов): 4 недели
- Фаза 9 (Расширенная AI): 5 недель

**Total:** ~3.5 месяца (14 недель) для реализации всех фаз

**Приоритет реализации:**
1. Фаза 6 (Мультиканальность) - самая востребованная
2. Фаза 7 (Аналитика) - помогает понять эффективность
3. Фаза 9 (Расширенная AI) - улучшает качество контента
4. Фаза 8 (Парсинг трендов) - nice-to-have

---

См. также:
- [Status](STATUS.md) - что уже работает
- [Architecture](ARCHITECTURE.md) - техническая архитектура
- [Dev](DEV.md) - команды разработки
