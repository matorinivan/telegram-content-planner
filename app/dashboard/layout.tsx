import { Sidebar } from '@/components/layout/Sidebar'
import { Header } from '@/components/layout/Header'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-white">
      <Sidebar />
      <Header />
      <main className="ml-[260px] mt-[64px] p-[24px]">
        {children}
      </main>
    </div>
  )
}
