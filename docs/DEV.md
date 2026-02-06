# Руководство по разработке

## Быстрый старт

```bash
# 1. Клонировать репозиторий
git clone <repo-url>
cd telegram-content-planner

# 2. Установить зависимости
npm install

# 3. Настроить переменные окружения
cp .env.local.example .env.local
# Заполнить значения в .env.local (см. ниже)

# 4. Применить схему БД
npm run db:push

# 5. Запустить dev сервер
npm run dev
```

Откройте http://localhost:3000

---

## Команды

### Разработка

```bash
# Запуск dev сервера (с Turbopack)
npm run dev

# Запуск обычного dev сервера
npm run dev:normal
```

### База данных

```bash
# Применить schema к БД (без миграций)
npm run db:push

# Открыть Prisma Studio (GUI для БД)
npm run db:studio

# Генерировать Prisma Client
npm run db:generate

# Создать миграцию (для production)
npx prisma migrate dev --name <migration-name>
```

### Production

```bash
# Собрать проект
npm run build

# Запустить production сервер
npm start

# Проверка типов
npm run type-check
```

### Утилиты

```bash
# Линтинг
npm run lint

# Форматирование
npm run format
```

---

## Переменные окружения

Создайте файл `.env.local` в корне проекта:

```env
# === Database ===
# PostgreSQL connection string (получить на supabase.com)
DATABASE_URL="postgresql://postgres.[project-id]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres"

# === Telegram Bot ===
# Создать бота через @BotFather в Telegram
TELEGRAM_BOT_TOKEN="7788966305:AAGFbxE_DUZj..."

# Username бота для Telegram Login Widget
NEXT_PUBLIC_TELEGRAM_BOT_USERNAME="telegram_content_planner_bot"

# === Authentication ===
# Генерировать: openssl rand -base64 32
AUTH_SECRET="your-secret-key-here"

# === OpenAI API ===
# Получить на platform.openai.com/api-keys
OPENAI_API_KEY="sk-proj-..."

# === Brave Search API (для web search) ===
# Получить на brave.com/search/api
BRAVE_SEARCH_API_KEY="BSAxxxx..."

# === Vercel Blob (опционально) ===
# Получить на vercel.com/dashboard/stores
# Если не указан - используется base64 fallback
BLOB_READ_WRITE_TOKEN="vercel_blob_rw_..."

# === App URL ===
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

---

## Как получить API ключи

### 1. Supabase (DATABASE_URL)

1. Перейти на https://supabase.com
2. Создать новый проект
3. Перейти в Settings → Database
4. Скопировать Connection string (Pooler)
5. Заменить `[password]` на ваш пароль

### 2. Telegram Bot (TELEGRAM_BOT_TOKEN)

1. Открыть Telegram → найти @BotFather
2. Отправить `/newbot`
3. Указать название бота
4. Указать username (должен заканчиваться на `_bot`)
5. Скопировать токен
6. Отправить `/setdomain` → выбрать бота → указать домен (для Login Widget)

### 3. OpenAI (OPENAI_API_KEY)

1. Перейти на https://platform.openai.com/api-keys
2. Нажать "Create new secret key"
3. Указать имя ключа
4. Скопировать ключ (показывается только раз!)
5. Добавить деньги на баланс: https://platform.openai.com/account/billing

**Стоимость:**
- GPT-4o (текст): $2.50/1M входных токенов, $10/1M выходных
- gpt-image-1.5 (изображения): зависит от качества

### 4. Brave Search (BRAVE_SEARCH_API_KEY)

1. Перейти на https://brave.com/search/api
2. Создать аккаунт
3. Нажать "Get API Key"
4. Выбрать Free Plan (2000 запросов/месяц)
5. Скопировать API key

### 5. Vercel Blob (опционально)

1. Перейти на https://vercel.com/dashboard/stores
2. Создать Blob Store
3. Скопировать BLOB_READ_WRITE_TOKEN

**Примечание:** Если не настроено - изображения сохраняются как base64 data URLs

---

## Troubleshooting

### Ошибка: "Port 3000 is in use"

```bash
# Найти процесс на порту 3000
lsof -i :3000

# Убить процесс
kill -9 <PID>

# Или использовать другой порт
PORT=3001 npm run dev
```

### Ошибка: "Prisma Client not generated"

```bash
npm run db:generate
```

### Ошибка: "Unable to acquire lock at .next/dev/lock"

```bash
# Очистить .next папку
rm -rf .next

# Перезапустить dev сервер
npm run dev
```

### Ошибка: "DATABASE_URL is not defined"

1. Проверить что файл `.env.local` существует
2. Проверить что DATABASE_URL указан
3. Перезапустить dev сервер

### Ошибка: "Unauthorized" при создании поста

1. Убедиться что вы вошли через Telegram
2. Проверить что middleware активен ([middleware.ts](../middleware.ts):25)
3. Проверить cookies в DevTools

### Ошибка Telegram: "Bad Request: message caption is too long"

- Лимит с изображением: **1024 символа**
- Лимит без изображения: **4096 символов**
- Решение: сократить текст или убрать изображение

---

## Структура проекта

```
telegram-content-planner/
├── app/                      # Next.js App Router
│   ├── api/                  # API routes
│   │   ├── ai/              # AI генерация (текст, изображения)
│   │   ├── auth/            # Авторизация (Telegram callback)
│   │   ├── channels/        # CRUD каналов
│   │   ├── cron/            # Cron jobs (автопубликация)
│   │   └── posts/           # CRUD постов
│   ├── calendar/            # Страница календаря
│   ├── channels/            # Управление каналами
│   ├── analytics/           # Аналитика (будущее)
│   └── trends/              # Парсинг трендов (будущее)
├── components/              # React компоненты
│   ├── ai/                  # AI генераторы
│   ├── calendar/            # Календарь, посты
│   ├── editor/              # TipTap редактор
│   ├── layout/              # Sidebar, Header
│   └── ui/                  # Базовые UI компоненты
├── lib/                     # Утилиты
│   ├── ai/                  # OpenAI интеграция
│   ├── auth/                # NextAuth config, session
│   ├── prisma.ts            # Prisma client
│   ├── telegram.ts          # Telegram Bot API
│   └── utils.ts             # Хелперы
├── prisma/
│   ├── schema.prisma        # Database schema
│   └── seed.ts              # Seed данные
├── types/
│   └── index.ts             # TypeScript типы
└── docs/                    # Документация
    ├── STATUS.md            # Текущий статус
    ├── ROADMAP.md           # Будущие фазы
    ├── ARCHITECTURE.md      # Техническая архитектура
    └── DEV.md               # Это руководство
```

---

## Git workflow

```bash
# Создать feature branch
git checkout -b feature/название-фичи

# Коммит изменений
git add .
git commit -m "feat: описание изменений"

# Push в remote
git push origin feature/название-фичи

# Создать Pull Request на GitHub
```

### Commit conventions

- `feat:` - новая фича
- `fix:` - исправление бага
- `docs:` - изменения в документации
- `style:` - форматирование, отсутствие изменений кода
- `refactor:` - рефакторинг кода
- `test:` - добавление тестов
- `chore:` - обновление зависимостей, конфигурация

---

См. также:
- [Status](STATUS.md) - что уже работает
- [Architecture](ARCHITECTURE.md) - техническая архитектура
- [Roadmap](ROADMAP.md) - будущие фазы
