# Telegram Content Planner

> SMM-платформа для планирования и автопубликации контента в Telegram каналы с AI-генерацией

## Технологии

- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS
- **Backend:** Next.js API Routes, Prisma ORM
- **Database:** PostgreSQL (Supabase)
- **Auth:** Telegram Login Widget + NextAuth.js v5
- **AI:** OpenAI API (GPT-4o, gpt-image-1.5)
- **Publishing:** Telegram Bot API
- **Hosting:** Vercel

## Текущая цель

✅ Telegram авторизация реализована (5 спринтов completed)
⏳ Требуется тестирование auth flow и перезапуск dev server

## Правила работы

1. **Читай документацию в docs/ перед изменениями**
2. **Обновляй только реально работающие фичи в STATUS.md**
3. **Будущие планы пиши только в ROADMAP.md**
4. **Не добавляй нереализованные фичи в основные файлы**

## Документация

- **[docs/STATUS.md](docs/STATUS.md)** - что работает (авторизация, календарь, редактор, AI, БД, публикация)
- **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)** - техническая архитектура (auth flow, middleware, API routes)
- **[docs/DEV.md](docs/DEV.md)** - команды разработки (npm run dev, db:push, env setup)
- **[docs/ROADMAP.md](docs/ROADMAP.md)** - будущие фазы (мультиканальность, аналитика, парсинг, AI expansion)

## Быстрый старт

```bash
# Установить зависимости
npm install

# Настроить .env.local (см. docs/DEV.md)
cp .env.local.example .env.local

# Применить schema
npm run db:push

# Запустить
npm run dev
```

---

*Последнее обновление: 2026-02-03*
