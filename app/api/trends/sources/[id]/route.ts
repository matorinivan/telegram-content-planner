import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth/session'
import { z } from 'zod'

// Schema for updating a source
const UpdateSourceSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  isActive: z.boolean().optional(),
  config: z.any().optional(),
})

// GET /api/trends/sources/:id - Get a single source
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireAuth()
    const { id } = await params

    const source = await prisma.trendSource.findFirst({
      where: { id, userId },
      include: {
        _count: {
          select: { trends: true },
        },
      },
    })

    if (!source) {
      return NextResponse.json(
        { success: false, error: 'Source not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: source,
    })
  } catch (error) {
    console.error('Error fetching source:', error)

    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { success: false, error: 'Failed to fetch source' },
      { status: 500 }
    )
  }
}

// DELETE /api/trends/sources/:id - Delete a source
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireAuth()
    const { id } = await params

    // Verify ownership
    const source = await prisma.trendSource.findFirst({
      where: { id, userId },
    })

    if (!source) {
      return NextResponse.json(
        { success: false, error: 'Source not found' },
        { status: 404 }
      )
    }

    // Delete the source (cascade will delete associated trends)
    await prisma.trendSource.delete({
      where: { id },
    })

    return NextResponse.json({
      success: true,
      message: 'Source deleted',
    })
  } catch (error) {
    console.error('Error deleting source:', error)

    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { success: false, error: 'Failed to delete source' },
      { status: 500 }
    )
  }
}

// PATCH /api/trends/sources/:id - Update a source
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireAuth()
    const { id } = await params

    // Verify ownership
    const source = await prisma.trendSource.findFirst({
      where: { id, userId },
    })

    if (!source) {
      return NextResponse.json(
        { success: false, error: 'Source not found' },
        { status: 404 }
      )
    }

    const body = await request.json()
    const validated = UpdateSourceSchema.parse(body)

    // Build update data
    const updateData: Record<string, any> = {}
    if (validated.name !== undefined) {
      updateData.name = validated.name
    }
    if (validated.isActive !== undefined) {
      updateData.isActive = validated.isActive
    }
    if (validated.config !== undefined) {
      updateData.config = validated.config
    }

    // Update the source
    const updated = await prisma.trendSource.update({
      where: { id },
      data: updateData,
      include: {
        _count: {
          select: { trends: true },
        },
      },
    })

    return NextResponse.json({
      success: true,
      data: updated,
    })
  } catch (error) {
    console.error('Error updating source:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid data', details: error.errors },
        { status: 400 }
      )
    }

    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to update source',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
