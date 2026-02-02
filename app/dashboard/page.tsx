import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui'

export default function DashboardPage() {
  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Добро пожаловать!</h1>
        <p className="text-muted-foreground">
          Управляйте своими Telegram каналами в одном месте
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-medium">Каналов</p>
                <p className="text-3xl font-bold mt-2">0</p>
              </div>
              <div className="text-4xl">📢</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-medium">Запланировано</p>
                <p className="text-3xl font-bold mt-2">0</p>
              </div>
              <div className="text-4xl">📅</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-medium">Опубликовано</p>
                <p className="text-3xl font-bold mt-2">0</p>
              </div>
              <div className="text-4xl">✅</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-medium">Просмотров</p>
                <p className="text-3xl font-bold mt-2">0</p>
              </div>
              <div className="text-4xl">👁️</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Быстрые действия</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <button className="w-full p-4 text-left rounded-lg hover:bg-accent transition-colors flex items-center gap-4 group">
              <div className="text-3xl group-hover:scale-110 transition-transform">➕</div>
              <div>
                <p className="font-medium">Создать пост</p>
                <p className="text-sm text-muted-foreground">Новый пост для публикации</p>
              </div>
            </button>

            <button className="w-full p-4 text-left rounded-lg hover:bg-accent transition-colors flex items-center gap-4 group">
              <div className="text-3xl group-hover:scale-110 transition-transform">📢</div>
              <div>
                <p className="font-medium">Добавить канал</p>
                <p className="text-sm text-muted-foreground">Подключить новый Telegram канал</p>
              </div>
            </button>

            <button className="w-full p-4 text-left rounded-lg hover:bg-accent transition-colors flex items-center gap-4 group">
              <div className="text-3xl group-hover:scale-110 transition-transform">🔥</div>
              <div>
                <p className="font-medium">Посмотреть тренды</p>
                <p className="text-sm text-muted-foreground">Горячие новости в вашей нише</p>
              </div>
            </button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Последние посты</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
              <div className="text-5xl mb-4">📝</div>
              <p className="font-medium">Постов пока нет</p>
              <p className="text-sm mt-1">Создайте первый пост, чтобы начать</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
