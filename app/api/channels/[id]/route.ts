import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Delete channel (cascade will delete all posts)
    await prisma.channel.delete({
      where: { id: params.id },
    })

    return NextResponse.json({
      success: true,
      message: 'Channel deleted successfully',
    })
  } catch (error) {
    console.error('Error deleting channel:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to delete channel',
      },
      { status: 500 }
    )
  }
}
