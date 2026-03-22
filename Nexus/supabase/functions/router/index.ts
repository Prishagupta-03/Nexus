import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const { prompt } = await req.json()
    const OPENROUTER_API_KEY = Deno.env.get('OPENROUTER_API_KEY')

    const systemPrompt = `You are an AI router for Nexus. Analyze the user's prompt and recommend the best model from the following list.

Valid model IDs:
- "anthropic/claude-3.5-sonnet": deep reasoning, long docs, nuanced writing, complex refactoring
- "google/gemini-pro-1.5": multimodal, real-time, Google ecosystem
- "openai/gpt-4o": general purpose, function calling, broad knowledge
- "x-ai/grok-beta": recent events, X/Twitter context, fast answers
- "meta-llama/llama-3.1-70b-instruct": open-source, privacy-sensitive, open experimentation
- "mistralai/mistral-large": multilingual, EU compliance, efficient coding

Output must be ONLY valid JSON matching this schema: 
{ "recommended_model": string, "reason": string, "confidence": number }`

    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'openai/gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt }
        ],
        response_format: { type: 'json_object' }
      })
    })

    const data = await res.json()
    const content = data?.choices?.[0]?.message?.content || "{}"
    const result = JSON.parse(content)

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500, headers: corsHeaders })
  }
})
