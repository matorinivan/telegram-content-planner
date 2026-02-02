import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui'
import { Megaphone, Calendar, CheckCircle, Eye, PlusCircle, Flame, FileText, Sparkles } from '@/components/icons'

export default function DashboardPage() {
  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            Добро пожаловать!
          </h1>
          <p className="text-muted-foreground">
            Управляйте своими Telegram каналами в одном месте
          </p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-primary to-primary/80 text-primary-foreground hover:shadow-lg hover:scale-105 transition-all duration-200">
          <Sparkles className="w-4 h-4" />
          <span className="font-medium">AI Помощник</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-blue-500 hover:shadow-lg transition-all duration-200 group">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-medium">Каналов</p>
                <p className="text-3xl font-bold mt-2 bg-gradient-to-br from-foreground to-foreground/60 bg-clip-text text-transparent">0</p>
                <p className="text-xs text-blue-500 mt-1">+0 за неделю</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Megaphone className="w-6 h-6 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500 hover:shadow-lg transition-all duration-200 group">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-medium">Запланировано</p>
                <p className="text-3xl font-bold mt-2 bg-gradient-to-br from-foreground to-foreground/60 bg-clip-text text-transparent">0</p>
                <p className="text-xs text-orange-500 mt-1">на эту неделю</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-orange-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Calendar className="w-6 h-6 text-orange-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500 hover:shadow-lg transition-all duration-200 group">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-medium">Опубликовано</p>
                <p className="text-3xl font-bold mt-2 bg-gradient-to-br from-foreground to-foreground/60 bg-clip-text text-transparent">0</p>
                <p className="text-xs text-green-500 mt-1">за последний месяц</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-green-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <CheckCircle className="w-6 h-6 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500 hover:shadow-lg transition-all duration-200 group">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-medium">Просмотров</p>
                <p className="text-3xl font-bold mt-2 bg-gradient-to-br from-foreground to-foreground/60 bg-clip-text text-transparent">0</p>
                <p className="text-xs text-purple-500 mt-1">средний охват</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-purple-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Eye className="w-6 h-6 text-purple-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="text-xl">Быстрые действия</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <button className="w-full p-4 text-left rounded-lg border border-transparent hover:border-primary/20 hover:bg-primary/5 transition-all flex items-center gap-4 group">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:scale-110 group-hover:bg-primary/20 transition-all">
                <PlusCircle className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-medium">Создать пост</p>
                <p className="text-sm text-muted-foreground">Новый пост для публикации</p>
              </div>
            </button>

            <button className="w-full p-4 text-left rounded-lg border border-transparent hover:border-blue-500/20 hover:bg-blue-500/5 transition-all flex items-center gap-4 group">
              <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center group-hover:scale-110 group-hover:bg-blue-500/20 transition-all">
                <Megaphone className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <p className="font-medium">Добавить канал</p>
                <p className="text-sm text-muted-foreground">Подключить новый Telegram канал</p>
              </div>
            </button>

            <button className="w-full p-4 text-left rounded-lg border border-transparent hover:border-orange-500/20 hover:bg-orange-500/5 transition-all flex items-center gap-4 group">
              <div className="w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center group-hover:scale-110 group-hover:bg-orange-500/20 transition-all">
                <Flame className="w-5 h-5 text-orange-500" />
              </div>
              <div>
                <p className="font-medium">Посмотреть тренды</p>
                <p className="text-sm text-muted-foreground">Горячие новости в вашей нише</p>
              </div>
            </button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="text-xl">Последние посты</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <FileText className="w-8 h-8" />
              </div>
              <p className="font-medium">Постов пока нет</p>
              <p className="text-sm mt-1">Создайте первый пост, чтобы начать</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
