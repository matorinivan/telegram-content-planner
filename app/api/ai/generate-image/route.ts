import { NextRequest, NextResponse } from 'next/server'
import { openai } from '@/lib/ai/openai'
import { getImagePrompt, type ImageStyleType } from '@/lib/ai/prompts'
import { uploadAiImage } from '@/lib/ai/image-storage'
import { z } from 'zod'

// Force Node.js runtime for OpenAI compatibility
export const runtime = 'nodejs'

// Validation schema
const generateImageSchema = z.object({
  prompt: z.string().min(3, 'Prompt must be at least 3 characters'),
  style: z.enum([
    'realistic',
    'artistic',
    'cartoon',
    'minimalist',
    'vintage',
    'render3d',
    'watercolor',
    'sketch',
    'neon',
    'pastel',
    'corporate',
  ]),
  size: z.enum(['1024x1024', '1024x1792', '1792x1024']),
  quality: z.enum(['standard', 'hd']).optional().default('standard'),
})

export async function POST(req: NextRequest) {
  try {
    // Parse and validate input
    const body = await req.json()
    const validated = generateImageSchema.parse(body)

    // Check API key
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'sk-...') {
      return NextResponse.json(
        {
          error: 'OpenAI API key not configured',
          details:
            'Please add your OPENAI_API_KEY to .env.local. Get it from platform.openai.com',
        },
        { status: 500 }
      )
    }

    // Generate enhanced prompt
    const enhancedPrompt = getImagePrompt(
      validated.prompt,
      validated.style as ImageStyleType,
      validated.size
    )

    console.log('Generating image with DALL-E 3:', {
      prompt: enhancedPrompt.substring(0, 100) + '...',
      size: validated.size,
      quality: validated.quality,
    })

    // Call OpenAI DALL-E 3 API
    const response = await openai.images.generate({
      model: 'dall-e-3',
      prompt: enhancedPrompt,
      n: 1,
      size: validated.size as '1024x1024' | '1024x1792' | '1792x1024',
      quality: validated.quality as 'standard' | 'hd',
      response_format: 'url',
    })

    const generatedImageUrl = response.data?.[0]?.url
    const revisedPrompt = response.data?.[0]?.revised_prompt

    if (!generatedImageUrl) {
      throw new Error('No image URL returned from OpenAI')
    }

    console.log('Image generated successfully, uploading to Vercel Blob...')

    // Check if Vercel Blob is configured
    if (
      !process.env.BLOB_READ_WRITE_TOKEN ||
      process.env.BLOB_READ_WRITE_TOKEN === 'vercel_blob_...'
    ) {
      // Return temporary URL if Blob storage is not configured
      console.warn('Vercel Blob not configured, returning temporary URL')
      return NextResponse.json({
        imageUrl: generatedImageUrl,
        revisedPrompt,
        warning:
          'Vercel Blob not configured. Image URL will expire in 1 hour. Add BLOB_READ_WRITE_TOKEN to .env.local for permanent storage.',
      })
    }

    // Upload to Vercel Blob for permanent storage
    try {
      const permanentUrl = await uploadAiImage(generatedImageUrl)
      console.log('Image uploaded to Vercel Blob successfully')

      return NextResponse.json({
        imageUrl: permanentUrl,
        revisedPrompt,
      })
    } catch (uploadError) {
      console.error('Error uploading to Vercel Blob:', uploadError)

      // Fallback to temporary URL if upload fails
      return NextResponse.json({
        imageUrl: generatedImageUrl,
        revisedPrompt,
        warning: 'Image uploaded temporarily. Permanent storage failed.',
      })
    }
  } catch (error) {
    console.error('Image generation error:', error)

    // Zod validation errors
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0].message },
        { status: 400 }
      )
    }

    // OpenAI errors
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        return NextResponse.json(
          {
            error: 'OpenAI API authentication failed',
            details: 'Invalid API key. Please check your OPENAI_API_KEY in .env.local',
          },
          { status: 401 }
        )
      }

      if (error.message.includes('content_policy_violation')) {
        return NextResponse.json(
          {
            error: 'Content policy violation',
            details:
              'Your prompt was rejected by OpenAI content policy. Please try a different description.',
          },
          { status: 400 }
        )
      }

      if (error.message.includes('rate_limit')) {
        return NextResponse.json(
          {
            error: 'Rate limit exceeded',
            details: 'Too many requests. Please wait a moment and try again.',
          },
          { status: 429 }
        )
      }
    }

    // Generic error
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'

    return NextResponse.json(
      {
        error: 'Image generation failed',
        details: process.env.NODE_ENV === 'development' ? errorMessage : undefined,
      },
      { status: 500 }
    )
  }
}
