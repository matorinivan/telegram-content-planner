import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth/session'

// GET /api/trends - Get all trends for the user
export async function GET(request: NextRequest) {
  try {
    const userId = await requireAuth()

    const { searchParams } = new URL(request.url)
    const sourceId = searchParams.get('sourceId')
    const category = searchParams.get('category')
    const isUsed = searchParams.get('isUsed')
    const limit = parseInt(searchParams.get('limit') || '50', 10)
    const offset = parseInt(searchParams.get('offset') || '0', 10)

    // Build where clause
    const where: any = {
      source: {
        userId,
      },
    }

    if (sourceId) {
      where.sourceId = sourceId
    }

    if (category) {
      where.category = category
    }

    if (isUsed !== null && isUsed !== undefined) {
      where.isUsed = isUsed === 'true'
    }

    // Get total count
    const total = await prisma.trend.count({ where })

    // Get trends with pagination
    const trends = await prisma.trend.findMany({
      where,
      include: {
        source: {
          select: {
            id: true,
            name: true,
            type: true,
          },
        },
      },
      orderBy: [
        { score: 'desc' },
        { fetchedAt: 'desc' },
      ],
      take: limit,
      skip: offset,
    })

    // Get unique categories for filters
    const categories = await prisma.trend.groupBy({
      by: ['category'],
      where: {
        source: { userId },
        category: { not: null },
      },
    })

    return NextResponse.json({
      success: true,
      data: {
        trends,
        total,
        limit,
        offset,
        categories: categories.map((c) => c.category).filter(Boolean),
      },
    })
  } catch (error) {
    console.error('Error fetching trends:', error)

    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { success: false, error: 'Failed to fetch trends' },
      { status: 500 }
    )
  }
}

// DELETE /api/trends - Delete old trends (cleanup)
export async function DELETE(request: NextRequest) {
  try {
    const userId = await requireAuth()

    const { searchParams } = new URL(request.url)
    const olderThanDays = parseInt(searchParams.get('olderThanDays') || '7', 10)

    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - olderThanDays)

    // Delete old trends that belong to user's sources
    const result = await prisma.trend.deleteMany({
      where: {
        source: { userId },
        fetchedAt: { lt: cutoffDate },
        isUsed: false, // Don't delete used trends
      },
    })

    return NextResponse.json({
      success: true,
      deleted: result.count,
    })
  } catch (error) {
    console.error('Error deleting old trends:', error)

    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { success: false, error: 'Failed to delete trends' },
      { status: 500 }
    )
  }
}
