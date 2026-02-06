import { NextRequest, NextResponse } from 'next/server'
import { openai } from '@/lib/ai/openai'

// Force Node.js runtime for OpenAI compatibility
export const runtime = 'nodejs'

// Validation constants
const MAX_IMAGE_SIZE = 20 * 1024 * 1024 // 20MB (OpenAI limit)

interface AnalysisResult {
  style: string
  styleDescription: string
  colors: string[]
  dominantColor: string
  composition: string
  mood: string
  suggestedKeywords: string[]
}

export async function POST(req: NextRequest) {
  try {
    const { imageUrl } = await req.json()

    // Validate URL
    if (!imageUrl || typeof imageUrl !== 'string') {
      return NextResponse.json(
        { error: 'Не указан URL изображения' },
        { status: 400 }
      )
    }

    // Check image accessibility
    const imageResponse = await fetch(imageUrl, { method: 'HEAD' })

    if (!imageResponse.ok) {
      return NextResponse.json(
        { error: 'Не удалось загрузить изображение по указанному URL' },
        { status: 400 }
      )
    }

    // Check size
    const contentLength = imageResponse.headers.get('content-length')
    if (contentLength && parseInt(contentLength) > MAX_IMAGE_SIZE) {
      return NextResponse.json(
        { error: 'Размер изображения превышает 20MB' },
        { status: 400 }
      )
    }

    // Check file type
    const contentType = imageResponse.headers.get('content-type')
    if (!contentType?.startsWith('image/')) {
      return NextResponse.json(
        { error: 'URL не указывает на изображение' },
        { status: 400 }
      )
    }

    console.log('Analyzing image with GPT-4o Vision:', { imageUrl })

    // Analyze with GPT-4o Vision
    const analysis = await openai.chat.completions.create({
      model: 'gpt-4o', // gpt-4o supports vision and is cheaper
      messages: [
        {
          role: 'system',
          content: `Ты эксперт по визуальному анализу изображений для генерации похожих изображений с DALL-E.

Твоя задача - тщательно проанализировать изображение и предоставить детальное описание для воссоздания похожего стиля.`
        },
        {
          role: 'user',
          content: [
            {
              type: 'image_url',
              image_url: {
                url: imageUrl,
                detail: 'high' // High quality analysis
              }
            },
            {
              type: 'text',
              text: `Проанализируй это изображение и предоставь детальный разбор в JSON формате:

{
  "style": "краткое название стиля (например: photorealistic, digital art, watercolor)",
  "styleDescription": "подробное описание визуального стиля (2-3 предложения)",
  "colors": ["hex1", "hex2", "hex3", "hex4", "hex5"], // 5 основных цветов
  "dominantColor": "#hex", // самый доминирующий цвет
  "composition": "описание композиции и расположения элементов",
  "mood": "описание настроения и атмосферы",
  "suggestedKeywords": ["keyword1", "keyword2", ...] // 5-7 ключевых слов для DALL-E на английском
}

ВАЖНО:
- Будь максимально конкретным в описании стиля
- Цвета должны быть в hex формате (#RRGGBB)
- Ключевые слова на английском языке
- Описания на русском языке`
            }
          ]
        }
      ],
      max_tokens: 1000,
      temperature: 0.3, // Low temperature for accuracy
      response_format: { type: 'json_object' }
    })

    const content = analysis.choices[0].message.content

    if (!content) {
      throw new Error('GPT-4o не вернул результат анализа')
    }

    const analysisResult: AnalysisResult = JSON.parse(content)

    // Generate DALL-E prompt based on analysis
    const suggestedPrompt = generateDallePrompt(analysisResult)

    console.log('Image analysis completed:', {
      style: analysisResult.style,
      colors: analysisResult.colors.length,
      prompt: suggestedPrompt.substring(0, 100) + '...'
    })

    return NextResponse.json({
      analysis: analysisResult,
      suggestedPrompt,
      usage: {
        promptTokens: analysis.usage?.prompt_tokens,
        completionTokens: analysis.usage?.completion_tokens,
        totalTokens: analysis.usage?.total_tokens
      }
    })

  } catch (error) {
    console.error('Image analysis error:', error)

    // Handle specific OpenAI errors
    if (error instanceof Error) {
      if (error.message.includes('invalid_image_url')) {
        return NextResponse.json(
          { error: 'Недействительный URL изображения' },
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
    }

    // General error
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'

    return NextResponse.json(
      {
        error: 'Ошибка анализа изображения',
        details: process.env.NODE_ENV === 'development' ? errorMessage : undefined
      },
      { status: 500 }
    )
  }
}

/**
 * Generate optimized DALL-E prompt based on analysis
 */
function generateDallePrompt(analysis: AnalysisResult): string {
  const parts: string[] = []

  // Style
  parts.push(analysis.style)

  // Keywords
  if (analysis.suggestedKeywords.length > 0) {
    parts.push(analysis.suggestedKeywords.join(', '))
  }

  // Color palette
  const colorDesc = `color palette: ${analysis.colors.slice(0, 3).join(', ')}`
  parts.push(colorDesc)

  // Composition
  parts.push(analysis.composition)

  // Mood
  parts.push(`mood: ${analysis.mood}`)

  return parts.join(', ')
}
