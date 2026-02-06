import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth/session'
import { z } from 'zod'

const BulkDeleteSchema = z.object({
  ids: z.array(z.string()).min(1).max(100),
})

// POST /api/trends/sources/bulk-delete - Delete multiple sources
export async function POST(request: NextRequest) {
  try {
    const userId = await requireAuth()

    const body = await request.json()
    const { ids } = BulkDeleteSchema.parse(body)

    // Verify all sources belong to the user
    const sources = await prisma.trendSource.findMany({
      where: {
        id: { in: ids },
        userId,
      },
      select: { id: true },
    })

    const validIds = sources.map((s) => s.id)

    if (validIds.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No valid sources found' },
        { status: 404 }
      )
    }

    // Delete all sources (cascade will delete associated trends)
    const result = await prisma.trendSource.deleteMany({
      where: {
        id: { in: validIds },
      },
    })

    return NextResponse.json({
      success: true,
      deleted: result.count,
      message: `Deleted ${result.count} source(s)`,
    })
  } catch (error) {
    console.error('Error bulk deleting sources:', error)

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
      { success: false, error: 'Failed to delete sources' },
      { status: 500 }
    )
  }
}
