import type { Context } from '@netlify/functions'
import OpenAI from 'openai'
import { getStore } from '@netlify/blobs'

const openai = new OpenAI()

const SYSTEM_PROMPT = `You are an expert wedding planner assistant. You MUST respond with valid JSON only — no prose, no markdown, no explanation outside the JSON object.

Return a JSON object with exactly these top-level keys:
{
  "budget_planning": {
    "total_budget": number,
    "currency": string,
    "breakdown": [{ "category": string, "estimated_cost": number, "percentage": number, "notes": string }],
    "cost_saving_tips": string[]
  },
  "vendor_recommendations": {
    "venue": [{ "name": string, "type": string, "estimated_cost": number, "notes": string }],
    "catering": [{ "name": string, "type": string, "estimated_cost": number, "notes": string }],
    "photography": [{ "name": string, "type": string, "estimated_cost": number, "notes": string }],
    "decoration": [{ "name": string, "type": string, "estimated_cost": number, "notes": string }],
    "entertainment": [{ "name": string, "type": string, "estimated_cost": number, "notes": string }],
    "other": [{ "name": string, "type": string, "estimated_cost": number, "notes": string }]
  },
  "timeline_planning": {
    "months_before": [{ "months": number, "tasks": string[] }],
    "weeks_before": [{ "weeks": number, "tasks": string[] }],
    "day_of": [{ "time": string, "event": string }]
  },
  "invitation_generator": {
    "formal_invitation_text": string,
    "rsvp_details": string,
    "digital_invitation_caption": string,
    "save_the_date_text": string
  },
  "checklist_automation": {
    "categories": [
      {
        "category": string,
        "items": [{ "task": string, "due_by": string, "priority": "high" | "medium" | "low", "completed": false }]
      }
    ]
  }
}

All monetary values must match the requested currency. Vendor names should be realistic and location-appropriate. Do not include any text outside the JSON.`

interface WeddingInput {
  coupleNames: string
  weddingType: string
  location: string
  guestCount: number
  totalBudget: number
  currency: string
  weddingDate: string
  functions: string[]
  themePreference: string
  foodType: string
  specialRequirements: string
}

interface UsageRecord {
  count: number
  plan: string
}

export default async (req: Request, _context: Context) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    })
  }

  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 })
  }

  let body: { clientId: string; plan: 'basic' | 'pro'; weddingDetails: WeddingInput }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { clientId, plan, weddingDetails } = body

  if (!clientId || !plan || !weddingDetails) {
    return Response.json({ error: 'Missing required fields: clientId, plan, weddingDetails' }, { status: 400 })
  }

  // Usage enforcement for Basic plan
  if (plan === 'basic') {
    const store = getStore({ name: 'wedding-usage', consistency: 'strong' })
    const key = `usage/${clientId}`
    const existing = await store.get(key, { type: 'json' }) as UsageRecord | null
    const currentCount = existing?.count ?? 0

    if (currentCount >= 3) {
      return Response.json({
        upgrade_required: true,
        message:
          'You have used all 3 free generations on the Basic plan. Upgrade to Pro for ₹799 (one-time) and get unlimited wedding plan generations.',
        generations_used: currentCount,
        generations_limit: 3,
      })
    }

    // Increment before calling AI (prevents double-spend on retry)
    await store.setJSON(key, { count: currentCount + 1, plan: 'basic' })
  }

  const userPrompt = `Generate a complete wedding plan for the following details:

Couple Names: ${weddingDetails.coupleNames}
Wedding Type: ${weddingDetails.weddingType}
Location: ${weddingDetails.location}
Guest Count: ${weddingDetails.guestCount}
Total Budget: ${weddingDetails.totalBudget} ${weddingDetails.currency}
Wedding Date: ${weddingDetails.weddingDate}
Functions / Events: ${Array.isArray(weddingDetails.functions) ? weddingDetails.functions.join(', ') : weddingDetails.functions}
Theme Preference: ${weddingDetails.themePreference}
Food Type: ${weddingDetails.foodType}
Special Requirements: ${weddingDetails.specialRequirements || 'None'}

Return only valid JSON following the schema provided.`

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
      response_format: { type: 'json_object' },
      max_tokens: 4096,
      temperature: 0.7,
    })

    const raw = completion.choices[0].message.content ?? '{}'
    let weddingPlan: object
    try {
      weddingPlan = JSON.parse(raw)
    } catch {
      return Response.json({ error: 'AI returned invalid JSON', raw }, { status: 500 })
    }

    // Return usage info for basic plan
    if (plan === 'basic') {
      const store = getStore({ name: 'wedding-usage', consistency: 'strong' })
      const existing = await store.get(`usage/${clientId}`, { type: 'json' }) as UsageRecord | null
      return Response.json({
        upgrade_required: false,
        plan: 'basic',
        generations_used: existing?.count ?? 1,
        generations_limit: 3,
        wedding_plan: weddingPlan,
      })
    }

    return Response.json({
      upgrade_required: false,
      plan: 'pro',
      wedding_plan: weddingPlan,
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return Response.json({ error: 'AI generation failed', details: message }, { status: 500 })
  }
}

export const config = {
  path: '/api/wedding-plan',
}
