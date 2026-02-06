import { NextRequest, NextResponse } from 'next/server'
import { openai } from '@/lib/ai/openai'
import {
  getStyleInstructions,
  MAX_TOKENS_BY_LENGTH,
  type WritingStyleType,
  type LengthType,
} from '@/lib/ai/prompts'
import { formatAiGeneratedText } from '@/lib/ai/text-formatter'
import { z } from 'zod'

// Force Node.js runtime for OpenAI compatibility
export const runtime = 'nodejs'

// Validation schema
const generateTextSchema = z.object({
  prompt: z.string().min(3, 'Prompt must be at least 3 characters'),
  style: z.enum([
    'business',
    'sales',
    'friendly',
    'lifestyle',
    'announcement',
    'news',
    'instruction',
    'educational',
    'motivational',
    'humorous',
    'expert',
    'question',
    'success-story',
    'review',
    'personal',
    'provocative',
    'minimalist',
    'emotional',
    'storytelling',
    'call-to-action',
  ]),
  length: z.enum(['short', 'medium', 'long']),
  useEmojis: z.boolean().default(true),
})

// Web search function definition for OpenAI
const WEB_SEARCH_TOOL = {
  type: 'function' as const,
  function: {
    name: 'web_search',
    description: 'Search the internet for current information, places, restaurants, addresses, recent events, or specific data. Use this when the user asks for real-world information that requires up-to-date data.',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'The search query in Russian or English',
        },
        maxResults: {
          type: 'number',
          description: 'Maximum number of results to return (1-10)',
          default: 5,
        },
      },
      required: ['query'],
    },
  },
}

// Perform web search using Brave Search API
async function performWebSearch(query: string, maxResults: number = 5): Promise<string> {
  try {
    // Check if Brave Search API is configured
    const apiKey = process.env.BRAVE_SEARCH_API_KEY

    if (!apiKey || apiKey === 'your-brave-api-key') {
      console.warn('Brave Search API not configured, returning mock data')
      // Return mock data for development
      return `Mock search results for "${query}":\n\n1. Example Result 1 - Relevant information about ${query}\n2. Example Result 2 - More details about ${query}\n3. Example Result 3 - Additional context\n\nNote: Configure BRAVE_SEARCH_API_KEY in .env.local for real search results.`
    }

    const searchUrl = new URL('https://api.search.brave.com/res/v1/web/search')
    searchUrl.searchParams.set('q', query)
    searchUrl.searchParams.set('count', String(Math.min(maxResults, 20)))
    searchUrl.searchParams.set('text_decorations', 'false')
    searchUrl.searchParams.set('search_lang', 'ru')

    console.log('🔍 Performing web search with Brave:', { query, maxResults })

    const response = await fetch(searchUrl.toString(), {
      headers: {
        'Accept': 'application/json',
        'Accept-Encoding': 'gzip',
        'X-Subscription-Token': apiKey,
      },
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Brave Search API error: ${response.statusText} - ${errorText}`)
    }

    const data = await response.json()

    // Format results as text
    const results = (data.web?.results || [])
      .slice(0, maxResults)
      .map((item: any, index: number) =>
        `${index + 1}. ${item.title}\n   ${item.description}\n   ${item.url}`
      )
      .join('\n\n')

    console.log(`✅ Found ${data.web?.results?.length || 0} search results from Brave`)

    return results || 'No results found'
  } catch (error) {
    console.error('Web search error:', error)
    return `Search failed: ${error instanceof Error ? error.message : 'Unknown error'}`
  }
}

export async function POST(req: NextRequest) {
  try {
    // Parse and validate input
    const body = await req.json()
    const validated = generateTextSchema.parse(body)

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

    // Generate style instructions (without user prompt)
    const styleInstructions = getStyleInstructions(
      validated.style as WritingStyleType,
      validated.length as LengthType,
      validated.useEmojis
    )

    // Web search system instructions (more imperative)
    const webSearchInstructions = `CRITICAL REQUIREMENT - WEB SEARCH:

When the user requests ANY of the following, you MUST call web_search BEFORE generating the post:

MANDATORY web_search cases (call IMMEDIATELY):
1. Top/best lists: "топ 5", "лучшие", "топ-10", "best", "top 10"
2. Specific places with locations: "рестораны Екатеринбурга", "cafes in Moscow"
3. Real addresses, phone numbers, or contact information
4. Current events: "события", "events", "мероприятия" (with dates/years)
5. Recent news or updates (anything mentioning specific years)
6. Links to articles or external resources

WORKFLOW:
1. User request contains keywords above → IMMEDIATELY call web_search
2. Use search query in Russian for Russian locations (e.g., "рестораны Екатеринбург топ")
3. Wait for real search results
4. Write post using ONLY actual data from search results
5. Include real names, addresses, descriptions from results

NEVER:
- Invent place names ("Example Restaurant 1", "Sample Cafe")
- Use outdated information or old years
- Generate content without searching when search is required

If search fails or returns no results, inform the user honestly - don't fabricate data.`

    // Combine system instructions
    const systemMessage = `${webSearchInstructions}

---

${styleInstructions}`

    // Detect if web search is required based on keywords
    const requiresSearch = /топ|лучш|restaurant|cafe|hotel|кафе|ресторан|адрес|событи|мероприяти|top|best/i.test(validated.prompt)

    console.log('🤖 Generating text with GPT-4o, tools enabled')
    console.log('🔍 Search required:', requiresSearch)
    if (requiresSearch) {
      const matchedKeywords = validated.prompt.match(/топ|лучш|restaurant|cafe|hotel|кафе|ресторан|адрес|событи|мероприяти|top|best/gi)
      console.log('🔍 Matched keywords:', matchedKeywords)
    }

    // Properly structured messages (system + user)
    const messages: any[] = [
      {
        role: 'system',
        content: systemMessage
      },
      {
        role: 'user',
        content: validated.prompt  // User's actual request
      }
    ]

    let completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages,
      tools: [WEB_SEARCH_TOOL],
      tool_choice: requiresSearch
        ? { type: 'function', function: { name: 'web_search' } }  // Force call if required
        : 'auto',  // Let GPT decide otherwise
      temperature: 0.7,
      max_tokens: MAX_TOKENS_BY_LENGTH[validated.length as LengthType],
    })

    let message = completion.choices[0]?.message

    // Check if GPT wants to use tools
    if (message?.tool_calls && message.tool_calls.length > 0) {
      console.log('🔧 GPT requested tool calls:', message.tool_calls.length)
      console.log('🔧 Tools:', message.tool_calls.map((t: any) => ({
        name: t.function?.name || 'unknown',
        args: t.function?.arguments || '{}'
      })))

      // Add assistant's message to conversation
      messages.push(message)

      // Execute each tool call
      for (const toolCall of message.tool_calls) {
        const toolCallAny = toolCall as any
        if (toolCallAny.function?.name === 'web_search') {
          try {
            const args = JSON.parse(toolCallAny.function.arguments)
            console.log('🔍 Executing web_search:', args)

            const searchResults = await performWebSearch(
              args.query,
              args.maxResults || 5
            )

            // Check if we got mock data
            const isMockData = searchResults.includes('Mock search results') ||
                               searchResults.includes('Example Result')

            if (isMockData) {
              console.warn('⚠️  Using mock data - Google Search API not configured')
            }

            // Add tool result to conversation
            messages.push({
              role: 'tool',
              tool_call_id: toolCall.id,
              content: searchResults,
            })

            console.log('✅ Search results added to context')
          } catch (error) {
            console.error('❌ Tool execution error:', error)
            messages.push({
              role: 'tool',
              tool_call_id: toolCall.id,
              content: `Search failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
            })
          }
        }
      }

      // Call GPT again with search results
      console.log('🤖 Calling GPT again with search results')
      completion = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages,
        temperature: 0.7,
        max_tokens: MAX_TOKENS_BY_LENGTH[validated.length as LengthType],
      })

      message = completion.choices[0]?.message
    }

    let generatedText = message?.content

    if (!generatedText) {
      throw new Error('No text generated from OpenAI')
    }

    console.log('✅ Text generated successfully')

    // Post-processing: format text for Telegram with proper HTML
    generatedText = formatAiGeneratedText(generatedText)

    return NextResponse.json({
      text: generatedText,
      usage: {
        prompt_tokens: completion.usage?.prompt_tokens || 0,
        completion_tokens: completion.usage?.completion_tokens || 0,
        total_tokens: completion.usage?.total_tokens || 0,
      },
    })
  } catch (error) {
    console.error('Text generation error:', error)

    // Zod validation errors
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0].message },
        { status: 400 }
      )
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
        error: 'Text generation failed',
        details: process.env.NODE_ENV === 'development' ? errorMessage : undefined,
      },
      { status: 500 }
    )
  }
}
