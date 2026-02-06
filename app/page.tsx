import Link from 'next/link'
import { Button } from '@/components/ui'
import { TelegramLoginButton } from '@/components/auth/TelegramLoginButton'

// Telegram Icon
const TelegramIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z"/>
  </svg>
)

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-[20px] bg-white">
      <div className="max-w-[900px] text-center">
        {/* Logo and Title - Telegram style */}
        <div className="flex items-center justify-center gap-[16px] mb-[24px]">
          <div className="w-[80px] h-[80px] rounded-full bg-[#0088CC] flex items-center justify-center shadow-[0_4px_12px_rgba(0,136,204,0.3)]">
            <TelegramIcon className="w-[44px] h-[44px] text-white" />
          </div>
          <h1 className="text-[48px] font-semibold text-[#000000] leading-tight">
            Content Planner
          </h1>
        </div>

        <p className="text-[18px] text-[#8E8E93] mb-[32px] max-w-[600px] mx-auto leading-[26px]">
          Планируйте, создавайте и публикуйте контент в Telegram каналы.
          Аналитика, парсинг трендов и AI-генерация в одном месте.
        </p>

        {/* Telegram Login - Auth required */}
        <div className="flex flex-col items-center gap-[16px] mb-[64px]">
          <TelegramLoginButton
            botUsername={process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME || 'telegram_content_planner_bot'}
            buttonSize="large"
          />
          <p className="text-[15px] text-[#8E8E93] max-w-[400px]">
            Войдите через Telegram, чтобы начать планирование контента
          </p>

          {/* Quick links for authenticated users */}
          <div className="flex gap-[12px] mt-[8px]">
            <Link href="/calendar">
              <Button size="sm" variant="outline">
                Календарь
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button size="sm" variant="outline">
                Dashboard
              </Button>
            </Link>
          </div>
        </div>

        {/* Features Grid - Telegram style cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-[16px] text-left">
          <div className="bg-white border border-[#E5E5EA] rounded-[18px] p-[24px] hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)] transition-all duration-200 active:scale-[0.98]">
            <div className="w-[56px] h-[56px] rounded-full bg-[#F0F8FF] flex items-center justify-center mb-[16px]">
              <span className="text-[32px]">📅</span>
            </div>
            <h3 className="font-semibold text-[18px] mb-[8px] text-[#000000]">Планировщик</h3>
            <p className="text-[15px] text-[#8E8E93] leading-[21px]">
              Календарь на 1/7/30 дней с drag & drop для удобного планирования постов
            </p>
          </div>

          <div className="bg-white border border-[#E5E5EA] rounded-[18px] p-[24px] hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)] transition-all duration-200 active:scale-[0.98]">
            <div className="w-[56px] h-[56px] rounded-full bg-[#F0F8FF] flex items-center justify-center mb-[16px]">
              <span className="text-[32px]">✏️</span>
            </div>
            <h3 className="font-semibold text-[18px] mb-[8px] text-[#000000]">Редактор</h3>
            <p className="text-[15px] text-[#8E8E93] leading-[21px]">
              Форматирование текста и превью как в Telegram с поддержкой медиа
            </p>
          </div>

          <div className="bg-white border border-[#E5E5EA] rounded-[18px] p-[24px] hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)] transition-all duration-200 active:scale-[0.98]">
            <div className="w-[56px] h-[56px] rounded-full bg-[#F0F8FF] flex items-center justify-center mb-[16px]">
              <span className="text-[32px]">📊</span>
            </div>
            <h3 className="font-semibold text-[18px] mb-[8px] text-[#000000]">Аналитика</h3>
            <p className="text-[15px] text-[#8E8E93] leading-[21px]">
              Статистика просмотров, репостов и реакций ваших постов
            </p>
          </div>
        </div>

        {/* Additional Features */}
        <div className="mt-[48px] grid grid-cols-1 md:grid-cols-2 gap-[16px] text-left">
          <div className="bg-white border border-[#E5E5EA] rounded-[18px] p-[24px] hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)] transition-all duration-200">
            <div className="flex items-start gap-[16px]">
              <div className="w-[48px] h-[48px] rounded-full bg-[#E8F5E9] flex items-center justify-center flex-shrink-0">
                <span className="text-[28px]">🤖</span>
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-[16px] mb-[6px] text-[#000000]">AI-генерация</h4>
                <p className="text-[14px] text-[#8E8E93] leading-[20px]">
                  Генерация постов и рерайт текстов с помощью AI
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#E5E5EA] rounded-[18px] p-[24px] hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)] transition-all duration-200">
            <div className="flex items-start gap-[16px]">
              <div className="w-[48px] h-[48px] rounded-full bg-[#FFF3E0] flex items-center justify-center flex-shrink-0">
                <span className="text-[28px]">🔥</span>
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-[16px] mb-[6px] text-[#000000]">Парсинг трендов</h4>
                <p className="text-[14px] text-[#8E8E93] leading-[20px]">
                  Отслеживание актуальных новостей и тем для контента
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
