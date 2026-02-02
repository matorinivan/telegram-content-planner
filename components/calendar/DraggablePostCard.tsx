'use client'

import { useDraggable } from '@dnd-kit/core'
import { Post } from '@/types'
import { PostCard } from './PostCard'

interface DraggablePostCardProps {
  post: Post
  compact?: boolean
}

export function DraggablePostCard({ post, compact }: DraggablePostCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: post.id,
    data: {
      post,
    },
  })

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        cursor: isDragging ? 'grabbing' : 'grab',
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 50 : 1,
      }
    : {
        cursor: 'grab',
      }

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      <PostCard post={post} compact={compact} />
    </div>
  )
}
