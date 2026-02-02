import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui'

export default function DashboardPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold mb-2">Добро пожаловать!</h1>
        <p className="text-[var(--muted)]">
          Управляйте своими Telegram каналами в одном месте
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[var(--muted)]">Каналов</p>
                <p className="text-2xl font-bold mt-1">0</p>
              </div>
              <div className="text-3xl">📢</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[var(--muted)]">Запланировано</p>
                <p className="text-2xl font-bold mt-1">0</p>
              </div>
              <div className="text-3xl">📅</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[var(--muted)]">Опубликовано</p>
                <p className="text-2xl font-bold mt-1">0</p>
              </div>
              <div className="text-3xl">✅</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[var(--muted)]">Просмотров</p>
                <p className="text-2xl font-bold mt-1">0</p>
              </div>
              <div className="text-3xl">👁️</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Быстрые действия</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <button className="w-full p-4 text-left rounded-lg hover:bg-[var(--border)] transition-colors flex items-center gap-3">
              <span className="text-2xl">➕</span>
              <div>
                <p className="font-medium">Создать пост</p>
                <p className="text-sm text-[var(--muted)]">Новый пост для публикации</p>
              </div>
            </button>

            <button className="w-full p-4 text-left rounded-lg hover:bg-[var(--border)] transition-colors flex items-center gap-3">
              <span className="text-2xl">📢</span>
              <div>
                <p className="font-medium">Добавить канал</p>
                <p className="text-sm text-[var(--muted)]">Подключить новый Telegram канал</p>
              </div>
            </button>

            <button className="w-full p-4 text-left rounded-lg hover:bg-[var(--border)] transition-colors flex items-center gap-3">
              <span className="text-2xl">🔥</span>
              <div>
                <p className="font-medium">Посмотреть тренды</p>
                <p className="text-sm text-[var(--muted)]">Горячие новости в вашей нише</p>
              </div>
            </button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Последние посты</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-[var(--muted)]">
              <p>Постов пока нет</p>
              <p className="text-sm mt-1">Создайте первый пост, чтобы начать</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
