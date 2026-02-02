# Telegram Content Planner - Контекст проекта

## Обзор
SMM-платформа для планирования и автопубликации контента в Telegram каналы с аналитикой, парсингом трендов и AI-генерацией.

## Технологический стек
- **Frontend:** Next.js 16 + React 19 + TypeScript + Tailwind CSS
- **Database:** PostgreSQL + Prisma ORM (планируется Supabase)
- **Auth:** Telegram Login Widget
- **Hosting:** Vercel
- **Парсинг:** RSS feeds + Telegram channels
- **AI:** OpenAI/Claude API

---

## Текущий статус: Фаза 1 - Базовая инфраструктура (в процессе)

### ✅ Что уже сделано:

#### 1. Структура проекта
- ✅ Next.js проект с App Router инициализирован
- ✅ TypeScript настроен
- ✅ Tailwind CSS настроен
- ✅ Создана структура папок:
  - `app/` - страницы и API routes
  - `components/` - React компоненты
  - `lib/` - утилиты и конфигурация
  - `types/` - TypeScript типы
  - `hooks/` - React хуки
  - `prisma/` - схема БД

#### 2. Конфигурационные файлы
- ✅ [next.config.ts](next.config.ts) - настройки Next.js с remote patterns для изображений
- ✅ [postcss.config.mjs](postcss.config.mjs) - PostCSS для Tailwind
- ✅ [package.json](package.json) - scripts для dev, build, db:push, db:studio
- ✅ [.env.local.example](.env.local.example) - пример переменных окружения

#### 3. Базовые файлы
- ✅ [app/globals.css](app/globals.css) - глобальные стили + CSS переменные
- ✅ [app/layout.tsx](app/layout.tsx) - корневой layout
- ✅ [app/page.tsx](app/page.tsx) - главная страница с hero и фичами
- ✅ [types/index.ts](types/index.ts) - все TypeScript типы (User, Channel, Post, Analytics и т.д.)
- ✅ [lib/utils.ts](lib/utils.ts) - утилиты (formatDate, formatNumber, календарь и т.д.)
- ✅ [lib/prisma.ts](lib/prisma.ts) - Prisma client setup

#### 4. UI компоненты
- ✅ [components/ui/Button.tsx](components/ui/Button.tsx) - кнопка с вариантами (primary, secondary, ghost, danger)
- ✅ [components/ui/Card.tsx](components/ui/Card.tsx) - карточка с Header, Title, Content
- ✅ [components/ui/Input.tsx](components/ui/Input.tsx) - input с label и ошибками
- ✅ [components/ui/Modal.tsx](components/ui/Modal.tsx) - модальное окно
- ✅ [components/ui/Tabs.tsx](components/ui/Tabs.tsx) - табы (для переключения каналов)
- ✅ [components/ui/index.ts](components/ui/index.ts) - экспорты

#### 5. Зависимости установлены
```json
{
  "@prisma/client": "✅",
  "clsx": "✅",
  "tailwind-merge": "✅",
  "date-fns": "✅",
  "zustand": "✅",
  "@tailwindcss/postcss": "✅"
}
```

### ⏳ Что нужно сделать дальше:

#### Следующий шаг: Layout с Sidebar и Header
1. Создать `components/layout/Sidebar.tsx` с навигацией
2. Создать `components/layout/Header.tsx` с профилем и переключателем каналов
3. Создать `app/dashboard/layout.tsx` - обертка с sidebar

#### После Layout:
1. **Prisma Schema** - создать `prisma/schema.prisma` с моделями:
   - User (telegramId, username, firstName и т.д.)
   - Channel (telegramId, username, title, botToken)
   - Post (content, mediaUrl, scheduledAt, status)
   - Analytics (views, forwards, reactions)
   - RssSource (url, title, category)

2. **Настройка БД:**
   - Создать Supabase проект
   - Скопировать DATABASE_URL в `.env.local`
   - Запустить `npm run db:push`

3. **Фаза 2: Авторизация**
   - Telegram Login Widget
   - API route для auth callback
   - Session management (JWT + cookies)
   - Middleware для protected routes

4. **Фаза 3: Календарь**
   - CalendarGrid компонент
   - DayCell с постами
   - ViewSwitcher (1/7/30 дней)
   - Drag & drop

5. **Фаза 4: Редактор постов**
   - TipTap rich text editor
   - Загрузка медиа (Vercel Blob)
   - Превью Telegram UI
   - Inline кнопки

---

## Команды для разработки

```bash
# Запуск dev сервера
npm run dev

# Работа с БД
npm run db:push      # Применить схему к БД
npm run db:studio    # Открыть Prisma Studio
npm run db:generate  # Генерировать Prisma Client

# Production
npm run build
npm start
```

---

## Переменные окружения

Скопируйте `.env.local.example` в `.env.local` и заполните:

```env
# Database (Supabase)
DATABASE_URL="postgresql://..."

# Telegram Bot
TELEGRAM_BOT_TOKEN="..."
TELEGRAM_BOT_USERNAME="..."

# Auth Secret
AUTH_SECRET="..." # openssl rand -base64 32

# OpenAI API
OPENAI_API_KEY="sk-..."

# Vercel Blob
BLOB_READ_WRITE_TOKEN="..."

# App URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

---

## Структура папок

```
telegram-content-planner/
├── app/
│   ├── layout.tsx              ✅ Создан
│   ├── page.tsx                ✅ Создан
│   ├── globals.css             ✅ Создан
│   ├── api/                    📁 Создана структура
│   ├── dashboard/              📁 Создана структура
│   ├── calendar/               📁 Создана структура
│   ├── editor/[id]/            📁 Создана структура
│   ├── channels/               📁 Создана структура
│   ├── analytics/              📁 Создана структура
│   └── trends/                 📁 Создана структура
├── components/
│   ├── ui/                     ✅ 5 компонентов готовы
│   ├── calendar/               📁 Создана, ждёт компонентов
│   ├── editor/                 📁 Создана, ждёт компонентов
│   ├── channels/               📁 Создана, ждёт компонентов
│   ├── analytics/              📁 Создана, ждёт компонентов
│   ├── trends/                 📁 Создана, ждёт компонентов
│   ├── ai/                     📁 Создана, ждёт компонентов
│   └── layout/                 📁 Создана, ждёт Sidebar/Header
├── lib/
│   ├── prisma.ts               ✅ Создан
│   └── utils.ts                ✅ Создан
├── types/
│   └── index.ts                ✅ Создан (все типы)
├── hooks/                      📁 Создана структура
├── prisma/                     📁 Создана, нужна schema.prisma
├── next.config.ts              ✅ Создан
├── postcss.config.mjs          ✅ Создан
├── package.json                ✅ Настроен
└── .env.local.example          ✅ Создан
```

---

## Важные детали реализации

### Календарь (Фаза 3)
- Три вида: день (1), неделя (7), месяц (30 дней)
- Каждая ячейка = день с несколькими постами
- Drag & drop между днями для переноса постов
- Quick-add: клик на день → быстрое создание поста
- Цветовая кодировка статусов: draft (серый), scheduled (синий), published (зелёный)

### Редактор (Фаза 4)
- TipTap для форматирования (жирный, курсив, ссылки, моноширинный - как в Telegram)
- MediaUploader для картинок/видео → Vercel Blob
- ButtonEditor для inline-кнопок (текст + URL/callback_data)
- TelegramPreview - точная копия UI Telegram с превью поста
- Автосохранение черновиков каждые 30 сек

### Мультиканальность (Фаза 6)
- Табы как в браузере (Chrome-стиль)
- Каждый таб = отдельный канал
- Переключение сохраняет состояние календаря
- Кнопка "Опубликовать во все каналы"

### Аналитика (Фаза 7)
- Графики: Chart.js или Recharts
- Метрики: просмотры, репосты, реакции (разбивка по эмодзи)
- Лучшее время публикации (анализ исторических данных)
- Экспорт в CSV/PDF

### Парсинг трендов (Фаза 8)
- RSS: rss-parser для RSS лент
- Telegram: Bot API для чтения публичных каналов
- Фильтры по категориям/ключевым словам
- Уведомления при появлении горячих тем

### AI-генерация (Фаза 9)
- OpenAI GPT-4 или Claude API
- Генерация постов из промпта
- Рерайт существующего текста
- Генерация идей на основе трендов
- Автоподбор хештегов

---

## Полезные ссылки

- [План разработки](~/.claude/plans/wobbly-drifting-flame.md)
- [Telegram Bot API Docs](https://core.telegram.org/bots/api)
- [Prisma Docs](https://www.prisma.io/docs)
- [Next.js App Router](https://nextjs.org/docs/app)
- [Tailwind CSS](https://tailwindcss.com/docs)

---

## Как продолжить работу

1. **Сразу после запуска нового чата**, Claude прочитает этот файл
2. Проверьте текущий статус выше (секция "Что нужно сделать дальше")
3. Обновляйте ✅ и ⏳ по мере прогресса
4. Добавляйте важные решения и детали в раздел "Важные детали реализации"

---

*Последнее обновление: 2026-02-02*
*Фаза: 1 (Базовая инфраструктура)*
*Прогресс: ~40%*

---

## Обновление: shadcn/ui Design System (2026-02-02)

### ✅ Что сделано:

**Миграция на shadcn/ui:**
- CSS переменные переведены на HSL формат
- Все компоненты обновлены с новыми стилями:
  - Button: новые варианты (default, destructive, outline, secondary, ghost, link)
  - Card: добавлены CardDescription и CardFooter
  - Input, Modal, Tabs: улучшенные фокус-состояния и анимации
- Главная страница: градиентный фон, hover эффекты
- Dashboard: улучшенные карточки статистики с анимациями
- Sidebar и Header: accent цвета при наведении

**Стили соответствуют:** https://ui.shadcn.com/
