import { NextRequest, NextResponse } from 'next/server'
import { openai } from '@/lib/ai/openai'
import { z } from 'zod'

// Force Node.js runtime for OpenAI compatibility
export const runtime = 'nodejs'

// Validation schema
const generatePromptSchema = z.object({
  postContent: z.string().min(10, 'Post content must be at least 10 characters'),
})

export async function POST(req: NextRequest) {
  try {
    // Parse and validate input
    const body = await req.json()
    const validated = generatePromptSchema.parse(body)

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

    // Remove HTML tags for analysis
    const plainText = validated.postContent
      .replace(/<[^>]*>/g, '')
      .replace(/\s+/g, ' ')
      .trim()

    console.log('Generating image prompt from text:', plainText.substring(0, 100) + '...')

    // Call OpenAI GPT-4o to analyze text and suggest image prompt
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: `Ты эксперт по визуальному контенту для Telegram постов. Твоя задача - проанализировать текст поста и предложить описание изображения для DALL-E.

Правила:
- Описание должно быть на английском языке (DALL-E лучше понимает английский)
- Описание должно быть конкретным и визуальным
- Избегай абстрактных концепций, фокусируйся на конкретных объектах, цветах, композиции
- Длина описания: 50-100 слов
- Стиль описания должен соответствовать тону поста

Формат ответа JSON:
{
  "suggestedPrompt": "описание изображения на английском",
  "keywords": ["ключевое_слово1", "ключевое_слово2", ...],
  "tone": "promotional" | "professional" | "casual",
  "reasoning": "короткое объяснение почему это подходящее изображение"
}`,
        },
        {
          role: 'user',
          content: `Проанализируй этот Telegram пост и предложи описание подходящего изображения:

"""
${plainText}
"""`,
        },
      ],
      temperature: 0.7,
      max_tokens: 300,
      response_format: { type: 'json_object' },
    })

    const result = JSON.parse(completion.choices[0]?.message?.content || '{}')

    if (!result.suggestedPrompt) {
      throw new Error('Failed to generate prompt from OpenAI')
    }

    console.log('Generated prompt:', result.suggestedPrompt)

    return NextResponse.json({
      suggestedPrompt: result.suggestedPrompt,
      keywords: result.keywords || [],
      tone: result.tone || 'professional',
      reasoning: result.reasoning || '',
      usage: {
        prompt_tokens: completion.usage?.prompt_tokens || 0,
        completion_tokens: completion.usage?.completion_tokens || 0,
        total_tokens: completion.usage?.total_tokens || 0,
      },
    })
  } catch (error) {
    console.error('Prompt generation error:', error)

    // Zod validation errors
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0].message }, { status: 400 })
    }

    // OpenAI errors
    if (error instanceof Error && error.message.includes('API key')) {
      return NextResponse.json(
        {
          error: 'OpenAI API authentication failed',
          details: 'Invalid API key. Please check your OPENAI_API_KEY in .env.local',
        },
        { status: 401 }
      )
    }

    // Generic error
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'

    return NextResponse.json(
      {
        error: 'Prompt generation failed',
        details: process.env.NODE_ENV === 'development' ? errorMessage : undefined,
      },
      { status: 500 }
    )
  }
}
