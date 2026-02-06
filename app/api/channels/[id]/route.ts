import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { telegramId, username, title, description, photoUrl } = body

    const updateData: any = {}
    if (telegramId) updateData.telegramId = BigInt(telegramId)
    if (username) updateData.username = username
    if (title) updateData.title = title
    if (description !== undefined) updateData.description = description
    if (photoUrl !== undefined) updateData.photoUrl = photoUrl

    const channel = await prisma.channel.update({
      where: { id },
      data: updateData,
    })

    return NextResponse.json({
      success: true,
      data: {
        ...channel,
        telegramId: channel.telegramId.toString(),
      },
    })
  } catch (error) {
    console.error('Error updating channel:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to update channel',
      },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    // Delete channel (cascade will delete all posts)
    await prisma.channel.delete({
      where: { id },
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
