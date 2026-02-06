import { NextRequest, NextResponse } from 'next/server'
import { put } from '@vercel/blob'

export const runtime = 'nodejs'

// POST /api/templates/upload - Upload template file (logo, image)
export async function POST(req: NextRequest) {
  try {
    // Check if Vercel Blob is configured
    if (
      !process.env.BLOB_READ_WRITE_TOKEN ||
      process.env.BLOB_READ_WRITE_TOKEN === 'vercel_blob_...'
    ) {
      return NextResponse.json(
        {
          error: 'Vercel Blob not configured',
          details: 'Add BLOB_READ_WRITE_TOKEN to .env.local',
        },
        { status: 500 }
      )
    }

    const formData = await req.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      )
    }

    // Validate file type (images only)
    if (!file.type.startsWith('image/')) {
      return NextResponse.json(
        { error: 'Only image files are allowed' },
        { status: 400 }
      )
    }

    // Validate file size (max 20MB - OpenAI Vision API limit)
    const maxSize = 20 * 1024 * 1024 // 20MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'File size must be less than 20MB' },
        { status: 400 }
      )
    }

    console.log('Uploading template file to Vercel Blob:', {
      name: file.name,
      type: file.type,
      size: file.size,
    })

    // Upload to Vercel Blob
    const filename = `templates/${Date.now()}-${file.name}`
    const blob = await put(filename, file, {
      access: 'public',
    })

    console.log('Template file uploaded successfully:', blob.url)

    return NextResponse.json({
      url: blob.url,
      pathname: blob.pathname,
      contentType: blob.contentType,
      size: file.size,
    })
  } catch (error) {
    console.error('Template upload error:', error)

    const errorMessage = error instanceof Error ? error.message : 'Unknown error'

    return NextResponse.json(
      {
        error: 'File upload failed',
        details: process.env.NODE_ENV === 'development' ? errorMessage : undefined,
      },
      { status: 500 }
    )
  }
}
