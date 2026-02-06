import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth/session'
import { z } from 'zod'

// Validation schema
const createTemplateSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  type: z.enum(['IMAGE_TEMPLATE', 'LOGO', 'BRAND_STYLE']),
  imageUrl: z.string().optional(),
  prompt: z.string().optional(),
  style: z.string().optional(),
  logoUrl: z.string().optional(),
  position: z.string().optional(),
})

// GET /api/templates - List all templates for current user
export async function GET(req: NextRequest) {
  try {
    const userId = await requireAuth()

    const { searchParams } = new URL(req.url)
    const type = searchParams.get('type') as 'IMAGE_TEMPLATE' | 'LOGO' | 'BRAND_STYLE' | null

    const where: any = { userId }
    if (type) {
      where.type = type
    }

    const templates = await prisma.template.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ templates })
  } catch (error) {
    console.error('Error fetching templates:', error)
    return NextResponse.json(
      { error: 'Failed to fetch templates' },
      { status: 500 }
    )
  }
}

// POST /api/templates - Create a new template
export async function POST(req: NextRequest) {
  try {
    const userId = await requireAuth()

    const body = await req.json()
    const validated = createTemplateSchema.parse(body)

    const template = await prisma.template.create({
      data: {
        ...validated,
        userId,
      },
    })

    return NextResponse.json({ template }, { status: 201 })
  } catch (error) {
    console.error('Error creating template:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0].message },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to create template' },
      { status: 500 }
    )
  }
}
