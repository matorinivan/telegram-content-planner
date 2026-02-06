# Техническая архитектура

## Обзор

Telegram Content Planner - это full-stack приложение построенное на Next.js 16 с интеграцией Telegram Bot API, OpenAI API и PostgreSQL.

**Ключевые характеристики:**
- Server-side рендеринг через Next.js App Router
- Cookie-based session management
- PostgreSQL + Prisma ORM
- AI-powered контент генерация
- Автопубликация через Telegram Bot API

---

## 1. Авторизация (Authentication Flow)

### Telegram Login Widget → Custom Callback

```
User clicks "Login via Telegram"
    ↓
Telegram Widget opens
    ↓
User confirms in Telegram app
    ↓
Redirect to /api/auth/telegram/callback?id=...&first_name=...&hash=...
    ↓
Backend verifies HMAC signature
    ↓
Find or create User in database
    ↓
Create Session (30 days TTL)
    ↓
Set cookie: next-auth.session-token
    ↓
Redirect to /calendar
```

### Файлы

**Backend:**
- [app/api/auth/telegram/callback/route.ts](../app/api/auth/telegram/callback/route.ts)
  - HMAC verification (crypto.createHmac + sha256)
  - User create/update logic
  - Session creation
  - Cookie setting

**Utilities:**
- [lib/auth/session.ts](../lib/auth/session.ts)
  - `getUserIdFromSession()` - получить userId из cookie
  - `requireAuth()` - throws если не авторизован (для API routes)

**Middleware:**
- [middleware.ts](../middleware.ts)
  - Проверка session для protected routes
  - Проверка expiration
  - Проверка user.isActive
  - Редирект на `/?error=unauthorized` если нет доступа

**Frontend:**
- [components/auth/TelegramLoginButton.tsx](../components/auth/TelegramLoginButton.tsx)
  - Telegram Widget (script injection)
  - Настройка data-auth-url

### Session Storage

**Database model (Prisma):**
```prisma
model Session {
  id            String   @id @default(cuid())
  sessionToken  String   @unique
  userId        String
  expires       DateTime
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

**Cookie:**
- Name: `next-auth.session-token`
- HttpOnly: true
- Secure: true (production)
- SameSite: lax
- MaxAge: 30 days

---

## 2. Middleware (Protected Routes)

### Логика проверки

```typescript
// middleware.ts
export async function middleware(req: NextRequest) {
  const sessionToken = req.cookies.get('next-auth.session-token')?.value

  if (!sessionToken) {
    return redirect('/?error=unauthorized')
  }

  const session = await prisma.session.findUnique({
    where: { sessionToken },
    include: { user: true }
  })

  if (!session || session.expires < new Date() || !session.user.isActive) {
    return redirect('/?error=session_expired')
  }

  return NextResponse.next()
}
```

### Protected paths

```typescript
export const config = {
  matcher: [
    '/calendar/:path*',
    '/editor/:path*',
    '/channels/:path*',
    '/analytics/:path*',
    '/trends/:path*',
    '/api/posts/:path*',
    '/api/channels/:path*',
    '/api/analytics/:path*',
  ]
}
```

---

## 3. API Routes (Session-based Auth)

### Паттерн использования requireAuth()

```typescript
// app/api/posts/route.ts
import { requireAuth } from '@/lib/auth/session'

export async function GET(req: NextRequest) {
  try {
    const userId = await requireAuth()

    const posts = await prisma.post.findMany({
      where: { userId } // Всегда фильтруем по userId
    })

    return NextResponse.json({ success: true, data: posts })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }
    // Other errors...
  }
}
```

### Все API routes с requireAuth()

- `GET /api/posts` - список постов текущего пользователя
- `POST /api/posts` - создать пост (userId из session)
- `PUT /api/posts/[id]` - обновить пост
- `DELETE /api/posts/[id]` - удалить пост
- `GET /api/channels` - список каналов
- `POST /api/channels` - добавить канал

**Ключевой момент:** Frontend НЕ передает userId - берется из session на backend

---

## 4. Database Models (Prisma Schema)

### User Model

```prisma
model User {
  id           String    @id @default(cuid())
  telegramId   String    @unique
  username     String?
  firstName    String
  lastName     String?
  photoUrl     String?
  role         UserRole  @default(USER)
  isActive     Boolean   @default(true)
  lastLoginAt  DateTime?
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt

  sessions Session[]
  channels Channel[]
  posts    Post[]
}

enum UserRole {
  USER
  ADMIN
}
```

**Индексы:**
- `telegramId` (unique) - быстрый поиск при авторизации
- `username` - для поиска по @username

### Channel Model

```prisma
model Channel {
  id          String   @id @default(cuid())
  telegramId  BigInt   @unique
  username    String
  title       String
  description String?
  photoUrl    String?
  botToken    String
  userId      String
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user  User   @relation(fields: [userId], references: [id], onDelete: Cascade)
  posts Post[]
}
```

**Индексы:**
- `userId` - все каналы пользователя
- `telegramId` (unique) - один канал = один telegramId

### Post Model

```prisma
model Post {
  id             String      @id @default(cuid())
  content        String      @db.Text
  mediaUrl       String?
  mediaType      MediaType?
  buttons        Json?
  scheduledAt    DateTime?
  status         PostStatus  @default(DRAFT)
  publishedAt    DateTime?
  telegramMsgId  BigInt?
  channelId      String
  userId         String
  createdAt      DateTime    @default(now())
  updatedAt      DateTime    @updatedAt

  channel Channel @relation(fields: [channelId], references: [id], onDelete: Cascade)
  user    User    @relation(fields: [userId], references: [id], onDelete: Cascade)
}

enum PostStatus {
  DRAFT
  SCHEDULED
  PUBLISHED
  FAILED
}

enum MediaType {
  PHOTO
  VIDEO
  DOCUMENT
}
```

**Индексы:**
- `userId` - все посты пользователя
- `channelId` - все посты канала
- `scheduledAt` - для cron job автопубликации
- `status` - фильтрация по статусу
- `publishedAt` - сортировка опубликованных

---

## 5. AI Integration

### 5.1. Генерация текста (GPT-4o)

**Flow:**
```
User input:
  - Prompt: "Топ 5 ресторанов Екатеринбурга"
  - Style: "Дружелюбный"
  - Length: "Средний"
  - Use emojis: true
    ↓
Backend detects keywords (топ, ресторан)
  → requiresSearch = true
    ↓
Call GPT-4o with tool_choice: { type: 'function', function: { name: 'web_search' } }
    ↓
GPT calls web_search tool
    ↓
Backend executes Brave Search API
    ↓
Return search results to GPT
    ↓
GPT generates post using real data
    ↓
Apply HTML formatting (<strong>, <em>, <p>)
    ↓
Return to frontend
```

**Files:**
- [app/api/ai/generate-text/route.ts](../app/api/ai/generate-text/route.ts) - main endpoint
- [lib/ai/prompts.ts](../lib/ai/prompts.ts) - WRITING_STYLES (20 styles), LENGTH_CONFIGS
- [lib/ai/text-formatter.ts](../lib/ai/text-formatter.ts) - HTML formatting utilities

**Tool definition:**
```typescript
const WEB_SEARCH_TOOL = {
  type: 'function',
  function: {
    name: 'web_search',
    description: 'Search the web for current information',
    parameters: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Search query' },
        maxResults: { type: 'number', description: 'Max results (default 5)' }
      },
      required: ['query']
    }
  }
}
```

### 5.2. Генерация изображений (gpt-image-1.5)

**Flow:**
```
User input:
  - Prompt: "Красивый закат на пляже"
  - Style: "Реалистичный"
  - Size: "1024x1024"
  - Quality: "auto"
  - Attached images: [] (пусто - создание)
    ↓
Backend enriches prompt with style:
  "Красивый закат на пляже\n\nApply style: photorealistic, high quality..."
    ↓
Call gpt-image-1.5 API:
  - model: "gpt-image-1.5"
  - images: undefined (нет прикрепленных)
  - action: "auto" (модель решает - создание)
    ↓
OpenAI returns temporary URL (expires in 1 hour)
    ↓
Download image from OpenAI URL
    ↓
Upload to Vercel Blob (or base64 fallback)
    ↓
Return permanent URL to frontend
```

**Files:**
- [app/api/ai/edit-image/route.ts](../app/api/ai/edit-image/route.ts) - main endpoint (handles both create & edit)
- [lib/ai/prompts.ts](../lib/ai/prompts.ts) - IMAGE_STYLES (11 styles)

**Vercel Blob fallback:**
```typescript
// If Vercel Blob not configured
if (!process.env.BLOB_READ_WRITE_TOKEN) {
  console.warn('Vercel Blob not configured, returning base64 data URL')
  return NextResponse.json({
    imageUrl: `data:image/png;base64,${base64Image}`,
    warning: 'Vercel Blob not configured...'
  })
}
```

---

## 6. Telegram Publishing

### Автопубликация (Cron Job)

**Endpoint:** `GET /api/cron/publish-scheduled`

**Логика:**
```
Cron runs every minute (Vercel Cron)
    ↓
Find posts where:
  - status = SCHEDULED
  - scheduledAt <= now
    ↓
For each post:
  1. Get channel.botToken
  2. Convert HTML to Telegram format
  3. Send via Telegram Bot API (sendMessage/sendPhoto)
  4. Update post:
     - status = PUBLISHED
     - publishedAt = now
     - telegramMsgId = message_id from response
```

**Telegram API methods:**

**sendMessage (текст без медиа):**
```typescript
await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    chat_id: `@${channel.username}`,
    text: formattedText,
    parse_mode: 'HTML',
    reply_markup: inlineKeyboard // Если есть кнопки
  })
})
```

**sendPhoto (текст + изображение):**
```typescript
const formData = new FormData()
formData.append('chat_id', `@${channel.username}`)
formData.append('photo', mediaUrl)
formData.append('caption', formattedText)
formData.append('parse_mode', 'HTML')
if (inlineKeyboard) {
  formData.append('reply_markup', JSON.stringify(inlineKeyboard))
}

await fetch(`https://api.telegram.org/bot${botToken}/sendPhoto`, {
  method: 'POST',
  body: formData
})
```

### HTML to Telegram Format

**Конвертация:** [lib/telegram.ts](../lib/telegram.ts):convertHtmlToTelegramFormat()

**Поддерживаемые теги:**
- `<strong>`, `<b>` → жирный
- `<em>`, `<i>` → курсив
- `<code>` → моноширинный
- `<a href="...">` → ссылка
- `<p>` → `\n\n` (двойной перенос)

**Ограничения:**
- С медиа: caption max 1024 символа
- Без медиа: text max 4096 символов

---

## 7. Frontend Architecture

### State Management

**Local state (React hooks):**
- `useState` для UI состояний
- `useEffect` для side effects

**Server state (fetch):**
- Прямые fetch calls к API routes
- No global state manager (no Redux/Zustand currently)

**Session state:**
- `useSession()` hook from NextAuth
- Provides: `{ data: session, status: 'loading'|'authenticated'|'unauthenticated' }`

### Calendar View

**Component hierarchy:**
```
CalendarPage
├── ViewSwitcher (1/7/30 дней)
├── ChannelFilter
└── CalendarGrid
    └── DayCell (для каждого дня)
        └── DraggablePostCard (для каждого поста)
            └── PostCard
```

**Drag & Drop:**
- Library: `@dnd-kit/core`, `@dnd-kit/sortable`
- Flow:
  1. User drags PostCard from one day
  2. onDragEnd handler gets: { active: postId, over: dayId }
  3. Calculate new scheduledAt
  4. PUT /api/posts/[id] with new scheduledAt
  5. Refetch posts to update UI

### TipTap Editor

**Extensions used:**
- `StarterKit` - base functionality
- `Link` - ссылки
- `TextStyle`, `Bold`, `Italic`, `Code` - форматирование

**Custom features:**
- Emoji picker (emoji-picker-react)
- Telegram HTML validation
- Character counter (1024/4096 limits)
- Auto-save drafts (TODO)

---

## 8. Deployment (Vercel)

### Environment Variables

**Production secrets (set on Vercel dashboard):**
- `DATABASE_URL`
- `TELEGRAM_BOT_TOKEN`
- `AUTH_SECRET`
- `OPENAI_API_KEY`
- `BRAVE_SEARCH_API_KEY`
- `BLOB_READ_WRITE_TOKEN`

**Public vars:**
- `NEXT_PUBLIC_TELEGRAM_BOT_USERNAME`
- `NEXT_PUBLIC_APP_URL`

### Cron Jobs

**vercel.json:**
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

**Частота:** Каждую минуту

---

## 9. Безопасность

### HMAC Verification (Telegram Login)

```typescript
function verifyTelegramAuth(data: Record<string, string>): boolean {
  const { hash, ...authData } = data

  const checkString = Object.keys(authData)
    .sort()
    .map(key => `${key}=${authData[key]}`)
    .join('\n')

  const secretKey = crypto
    .createHash('sha256')
    .update(BOT_TOKEN)
    .digest()

  const hmac = crypto
    .createHmac('sha256', secretKey)
    .update(checkString)
    .digest('hex')

  return hmac === hash
}
```

### SQL Injection Protection

- ✅ Prisma ORM автоматически escape параметры
- ✅ Нет raw SQL queries

### XSS Protection

- ✅ React автоматически escape text nodes
- ⚠️ `dangerouslySetInnerHTML` используется для Telegram preview (но с sanitization)

### CSRF Protection

- ✅ Cookie с SameSite: lax
- ✅ HttpOnly cookies (не доступны из JavaScript)

---

## 10. Performance Optimization

### Database Queries

**Индексы для частых запросов:**
```prisma
@@index([userId])           // Post.userId, Channel.userId
@@index([scheduledAt])      // Для cron job
@@index([status])           // Фильтрация постов
```

**N+1 query prevention:**
```typescript
// ❌ BAD - N+1
const posts = await prisma.post.findMany()
for (const post of posts) {
  const channel = await prisma.channel.findUnique({ where: { id: post.channelId } })
}

// ✅ GOOD - single query with include
const posts = await prisma.post.findMany({
  include: { channel: true }
})
```

### Frontend

**Code splitting:**
- Next.js автоматически code-splits по route
- Dynamic imports для больших компонентов (TODO)

**Image optimization:**
- Next.js Image component (TODO)
- Vercel Blob CDN для AI-generated images

---

См. также:
- [Status](STATUS.md) - что уже работает
- [Dev](DEV.md) - команды разработки
- [Roadmap](ROADMAP.md) - будущие фазы
