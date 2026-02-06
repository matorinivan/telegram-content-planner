# Автопубликация запланированных постов

## Как это работает

Система автоматически публикует посты в назначенное время через:
- **Development (localhost):** Локальный scheduler скрипт
- **Production (Vercel):** Vercel Cron Jobs

---

## Development - Локальная разработка

### Запуск scheduler в разработке:

**Вариант 1: В отдельном терминале (рекомендуется)**

```bash
# Терминал 1: Запустить dev сервер
npm run dev

# Терминал 2: Запустить scheduler
npm run scheduler
```

**Вариант 2: Вручную проверить (для тестирования)**

Откройте в браузере:
```
http://localhost:3000/api/cron/publish-scheduled
```

Или через curl:
```bash
curl http://localhost:3000/api/cron/publish-scheduled
```

### Что делает scheduler:

- ⏰ Проверяет каждую минуту (60 секунд)
- 🔍 Ищет посты со статусом `SCHEDULED` и `scheduledAt <= сейчас`
- 📤 Публикует найденные посты в Telegram
- ✅ Обновляет статус на `PUBLISHED` при успехе
- ❌ Обновляет статус на `FAILED` при ошибке

### Логи scheduler:

```
🚀 Development Scheduler Started
⏰ Checking for scheduled posts every 60 seconds
🔗 Endpoint: http://localhost:3000/api/cron/publish-scheduled
---
[10:30:45] 🔍 Checking for scheduled posts...
[10:30:45] ✅ Published: 1, ❌ Failed: 0
  └─ ✅ Post clxxx123 → Telegram message 12345
```

---

## Production - Vercel

### Автоматическая настройка:

Файл `vercel.json` уже настроен:

```json
{
  "crons": [
    {
      "path": "/api/cron/publish-scheduled",
      "schedule": "* * * * *"
    }
  ]
}
```

**Расписание:** `* * * * *` = каждую минуту

### После деплоя на Vercel:

1. Перейти в Dashboard → ваш проект → Settings → Cron Jobs
2. Убедиться, что cron job активен
3. Посмотреть логи выполнения

### Проверить вручную на Vercel:

```
https://your-app.vercel.app/api/cron/publish-scheduled
```

---

## Как создать запланированный пост

### В UI:

1. Открыть календарь: `http://localhost:3000/calendar`
2. Кликнуть на день для создания поста
3. Написать текст, добавить изображение (опционально)
4. **Важно:** Выбрать дату и время в поле "Дата публикации"
5. Нажать "Создать пост"

### Через API:

```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Тестовый пост",
    "scheduledAt": "2026-02-03T15:00:00Z",
    "status": "SCHEDULED",
    "channelId": "clxxx...",
    "userId": "clxxx..."
  }'
```

---

## Troubleshooting

### Посты не публикуются автоматически:

**Development:**
1. ✅ Убедитесь, что scheduler запущен: `npm run scheduler`
2. ✅ Проверьте логи scheduler в терминале
3. ✅ Убедитесь, что dev сервер работает на `http://localhost:3000`

**Production:**
1. ✅ Проверьте Vercel Cron Jobs в настройках проекта
2. ✅ Посмотрите логи Vercel Functions
3. ✅ Убедитесь, что `vercel.json` задеплоен

### Посты публикуются с ошибками (status: FAILED):

1. Проверьте логи в консоли/Vercel
2. Частые причины:
   - ❌ Неверный `botToken` в настройках канала
   - ❌ Неверный `telegramId` канала
   - ❌ Бот не является администратором канала
   - ❌ Проблемы с форматированием текста (invalid HTML)
   - ❌ Недоступное изображение (битая ссылка)

### Как проверить настройки канала:

```bash
# В Prisma Studio
npm run db:studio

# Открыть таблицу Channel
# Проверить:
# - botToken начинается с цифр и содержит ":"
# - telegramId в формате "@channel_name" или "-100..."
```

---

## Частота проверки

По умолчанию: **каждую минуту**

### Изменить частоту:

**Development (`scripts/dev-scheduler.js`):**
```javascript
const CHECK_INTERVAL = 60000 // 60000 = 1 минута, 300000 = 5 минут
```

**Production (`vercel.json`):**
```json
{
  "schedule": "*/5 * * * *"  // Каждые 5 минут
}
```

**Cron выражения:**
- `* * * * *` - каждую минуту
- `*/5 * * * *` - каждые 5 минут
- `0 * * * *` - каждый час (в начале часа)
- `0 9 * * *` - каждый день в 9:00 UTC

---

## Полезные ссылки

- [Vercel Cron Jobs Docs](https://vercel.com/docs/cron-jobs)
- [Cron Expression Generator](https://crontab.guru/)
- [Telegram Bot API - sendMessage](https://core.telegram.org/bots/api#sendmessage)
