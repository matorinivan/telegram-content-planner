# Настройка Vercel Blob Storage

Для загрузки шаблонов, логотипов и референсных изображений требуется настроить Vercel Blob Storage.

## Шаги настройки:

### 1. Создайте Blob Store на Vercel

1. Перейдите на https://vercel.com/dashboard
2. Выберите свой проект
3. Откройте вкладку **"Storage"**
4. Нажмите **"Create Database"** → выберите **"Blob"**
5. Введите имя (например: `telegram-planner-uploads`)
6. Нажмите **"Create"**

### 2. Получите токен доступа

После создания Blob Store:

1. На странице Storage откройте созданный Blob Store
2. Перейдите в раздел **".env.local"** или **"Settings"**
3. Скопируйте значение переменной `BLOB_READ_WRITE_TOKEN`
4. Токен выглядит так: `vercel_blob_rw_XXXXXXXXXXXXX`

### 3. Добавьте токен в .env.local

Создайте файл `.env.local` в корне проекта (если ещё не создан):

```bash
cp .env.local.example .env.local
```

Откройте `.env.local` и добавьте полученный токен:

```env
BLOB_READ_WRITE_TOKEN="vercel_blob_rw_XXXXXXXXXXXXX"
```

### 4. Перезапустите dev сервер

```bash
npm run dev
```

## Проверка работы

После настройки вы сможете:
- ✅ Загружать шаблоны изображений
- ✅ Загружать логотипы
- ✅ Загружать референсные изображения для анализа Vision API

Если загрузка не работает, проверьте:
1. Токен правильно скопирован в `.env.local`
2. Нет пробелов или кавычек вокруг токена
3. Dev сервер перезапущен после добавления токена

## Лимиты

- **Максимальный размер файла:** 20MB (лимит OpenAI Vision API)
- **Поддерживаемые форматы:** JPG, PNG, WEBP, GIF
- **Тип файлов:** Только изображения

## Альтернативы (для production)

В production рекомендуется использовать:
- Vercel Blob (текущее решение) ✅
- AWS S3
- Cloudflare R2
- Supabase Storage

---

**Примечание:** Vercel Blob включает бесплатный tier с ограничениями. Для production проверьте лимиты на https://vercel.com/docs/storage/vercel-blob/usage-and-pricing
