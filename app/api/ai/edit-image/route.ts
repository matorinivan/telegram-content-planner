import { NextRequest, NextResponse } from 'next/server'
import { openai } from '@/lib/ai/openai'
import { put } from '@vercel/blob'
import { IMAGE_STYLES, type ImageStyleType } from '@/lib/ai/prompts'

export const runtime = 'nodejs'

// POST /api/ai/edit-image - Create or edit image with gpt-image-1.5
export async function POST(req: NextRequest) {
  try {
    const {
      imageUrls,  // Array of image URLs for editing (optional)
      prompt,
      style = 'realistic',
      size = '1024x1024',
      quality = 'auto'
    } = await req.json()

    // Validate inputs
    if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
      return NextResponse.json(
        { error: 'Не указан промпт' },
        { status: 400 }
      )
    }

    // Enrich prompt with style
    const styleConfig = IMAGE_STYLES[style as ImageStyleType]
    const enhancedPrompt = `${prompt}

Apply style: ${styleConfig.prompt}`

    console.log('Generating/editing image with gpt-image-1.5:', {
      hasImages: !!imageUrls?.length,
      imageCount: imageUrls?.length || 0,
      prompt: prompt.substring(0, 100),
      style,
      size,
      quality,
    })

    let response: any
    let mode: 'edited' | 'generated'

    // Download images if provided (for editing)
    if (imageUrls && Array.isArray(imageUrls) && imageUrls.length > 0) {
      const images: File[] = []
      for (const imageUrl of imageUrls) {
        const imageResponse = await fetch(imageUrl)
        if (!imageResponse.ok) {
          throw new Error(`Не удалось загрузить изображение: ${imageUrl}`)
        }
        const imageBlob = await imageResponse.blob()
        const imageFile = new File([imageBlob], 'image.png', { type: 'image/png' })
        images.push(imageFile)
      }
      console.log(`Downloaded ${images.length} images for editing`)

      // Edit mode - use openai.images.edit()
      response = await openai.images.edit({
        model: 'gpt-image-1.5',
        image: images, // Array of images (up to 16)
        prompt: enhancedPrompt,
        n: 1,
        size: size === 'auto' ? undefined : (size as '1024x1024' | '1536x1024' | '1024x1536'),
        quality: quality === 'auto' ? undefined : (quality as 'high' | 'medium' | 'low'),
        // Note: response_format not supported for gpt-image-1.5 (always returns base64)
      })
      mode = 'edited'
    } else {
      // Generation mode - use openai.images.generate()
      response = await openai.images.generate({
        model: 'gpt-image-1.5',
        prompt: enhancedPrompt,
        n: 1,
        size: size === 'auto' ? undefined : (size as '1024x1024' | '1536x1024' | '1024x1536'),
        quality: quality === 'auto' ? undefined : (quality as 'high' | 'medium' | 'low'),
        // Note: response_format not supported for gpt-image-1.5 (always returns base64)
      })
      mode = 'generated'
    }

    const base64Image = response.data?.[0]?.b64_json

    if (!base64Image) {
      throw new Error('OpenAI не вернул изображение')
    }

    console.log(`Image ${mode} successfully with gpt-image-1.5`)

    // Check if Vercel Blob is configured
    if (
      !process.env.BLOB_READ_WRITE_TOKEN ||
      process.env.BLOB_READ_WRITE_TOKEN === 'vercel_blob_rw_...'
    ) {
      // Return base64 data URL if Blob storage is not configured
      console.warn('Vercel Blob not configured, returning base64 data URL')

      const dataUrl = `data:image/png;base64,${base64Image}`

      return NextResponse.json({
        imageUrl: dataUrl,
        originalPrompt: prompt,
        mode,
        warning: 'Vercel Blob not configured. Image returned as data URL. Add BLOB_READ_WRITE_TOKEN to .env.local for permanent storage.',
      })
    }

    // Upload to Vercel Blob for permanent storage
    try {
      const imageBuffer = Buffer.from(base64Image, 'base64')
      const generatedImageBlob = new Blob([imageBuffer], { type: 'image/png' })
      const filename = `ai-generated/${Date.now()}.png`
      const { url: permanentUrl } = await put(filename, generatedImageBlob, {
        access: 'public',
      })

      console.log('Image uploaded to Blob:', permanentUrl)

      return NextResponse.json({
        imageUrl: permanentUrl,
        originalPrompt: prompt,
        mode,
      })
    } catch (uploadError) {
      console.error('Error uploading to Vercel Blob:', uploadError)

      // Fallback to base64 data URL if upload fails
      const dataUrl = `data:image/png;base64,${base64Image}`

      return NextResponse.json({
        imageUrl: dataUrl,
        originalPrompt: prompt,
        mode,
        warning: 'Permanent storage failed. Image returned as data URL.',
      })
    }
  } catch (error) {
    console.error('Image generation/editing error:', error)

    // Handle specific OpenAI errors
    if (error instanceof Error) {
      if (error.message.includes('invalid_image')) {
        return NextResponse.json(
          { error: 'Недействительное изображение' },
          { status: 400 }
        )
      }

      if (error.message.includes('rate_limit')) {
        return NextResponse.json(
          { error: 'Превышен лимит запросов. Попробуйте через минуту' },
          { status: 429 }
        )
      }

      if (error.message.includes('insufficient_quota')) {
        return NextResponse.json(
          { error: 'Недостаточно квоты OpenAI API' },
          { status: 402 }
        )
      }

      if (error.message.includes('content_policy_violation')) {
        return NextResponse.json(
          { error: 'Контент нарушает политику OpenAI' },
          { status: 400 }
        )
      }
    }

    const errorMessage = error instanceof Error ? error.message : 'Unknown error'

    return NextResponse.json(
      {
        error: 'Не удалось сгенерировать/отредактировать изображение',
        details: process.env.NODE_ENV === 'development' ? errorMessage : undefined,
      },
      { status: 500 }
    )
  }
}
