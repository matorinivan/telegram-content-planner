'use client'

import { Channel } from '@/types'
import { cn } from '@/lib/utils'
import { Megaphone } from '@/components/icons'

interface ChannelFilterProps {
  channels: Channel[]
  selectedChannelId: string | null
  onSelectChannel: (channelId: string | null) => void
}

export function ChannelFilter({
  channels,
  selectedChannelId,
  onSelectChannel,
}: ChannelFilterProps) {
  return (
    <div className="flex items-center gap-[8px] overflow-x-auto pb-[8px]">
      <button
        onClick={() => onSelectChannel(null)}
        className={cn(
          'flex items-center gap-[8px] px-[16px] py-[10px] rounded-[10px] border transition-all duration-200 whitespace-nowrap active:scale-[0.98]',
          selectedChannelId === null
            ? 'bg-[#0088CC] text-white border-[#0088CC] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
            : 'border-[#E5E5EA] hover:bg-[#F0F0F0] text-[#000000]'
        )}
      >
        <Megaphone className="w-[16px] h-[16px]" />
        <span className="font-medium text-[15px]">Все каналы</span>
      </button>

      {channels.map((channel) => (
        <button
          key={channel.id}
          onClick={() => onSelectChannel(channel.id)}
          className={cn(
            'flex items-center gap-[8px] px-[16px] py-[10px] rounded-[10px] border transition-all duration-200 whitespace-nowrap active:scale-[0.98]',
            selectedChannelId === channel.id
              ? 'bg-[#0088CC] text-white border-[#0088CC] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
              : 'border-[#E5E5EA] hover:bg-[#F0F0F0] text-[#000000]'
          )}
        >
          <div className="w-[8px] h-[8px] rounded-full bg-current" />
          <span className="font-medium text-[15px]">{channel.title}</span>
          <span className="text-[13px] opacity-70">@{channel.username}</span>
        </button>
      ))}
    </div>
  )
}
