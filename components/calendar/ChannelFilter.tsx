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
    <div className="flex items-center gap-2 overflow-x-auto pb-2">
      <button
        onClick={() => onSelectChannel(null)}
        className={cn(
          'flex items-center gap-2 px-4 py-2 rounded-lg border transition-all whitespace-nowrap',
          selectedChannelId === null
            ? 'bg-primary text-primary-foreground border-primary shadow-sm'
            : 'border-border hover:bg-muted'
        )}
      >
        <Megaphone className="w-4 h-4" />
        <span className="font-medium">Все каналы</span>
      </button>

      {channels.map((channel) => (
        <button
          key={channel.id}
          onClick={() => onSelectChannel(channel.id)}
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-lg border transition-all whitespace-nowrap',
            selectedChannelId === channel.id
              ? 'bg-primary text-primary-foreground border-primary shadow-sm'
              : 'border-border hover:bg-muted'
          )}
        >
          <div className="w-2 h-2 rounded-full bg-current" />
          <span className="font-medium">{channel.title}</span>
          <span className="text-xs opacity-70">@{channel.username}</span>
        </button>
      ))}
    </div>
  )
}
