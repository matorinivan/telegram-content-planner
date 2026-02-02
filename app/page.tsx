import Link from 'next/link'
import { Button } from '@/components/ui'
import { Card, CardContent } from '@/components/ui'

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-gradient-to-b from-background to-muted/20">
      <div className="max-w-4xl text-center">
        <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
          Telegram Content Planner
        </h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          Планируйте, создавайте и публикуйте контент в Telegram каналы.
          Аналитика, парсинг трендов и AI-генерация в одном месте.
        </p>

        <div className="flex gap-4 justify-center mb-16">
          <Link href="/dashboard">
            <Button size="lg" className="text-base">
              Начать работу
            </Button>
          </Link>
          <Link href="/calendar">
            <Button size="lg" variant="outline" className="text-base">
              Календарь
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="text-3xl mb-3">📅</div>
              <h3 className="font-semibold text-lg mb-2">Планировщик</h3>
              <p className="text-sm text-muted-foreground">
                Календарь на 1/7/30 дней с drag & drop
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="text-3xl mb-3">✏️</div>
              <h3 className="font-semibold text-lg mb-2">Редактор</h3>
              <p className="text-sm text-muted-foreground">
                Форматирование текста и превью как в Telegram
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="text-3xl mb-3">📊</div>
              <h3 className="font-semibold text-lg mb-2">Аналитика</h3>
              <p className="text-sm text-muted-foreground">
                Статистика просмотров и реакций
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
