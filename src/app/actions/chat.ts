'use server';

import { supabase } from '@/lib/supabase';
import { GoogleGenAI } from '@google/genai';

const genAI = process.env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }) : null;

// ─── Types ────────────────────────────────────────────────────────────────────

export type Message = { role: 'user' | 'assistant'; content: string };

export type LeadScore = {
  urgency: 'Hot' | 'Warm' | 'Cold';
  overall_score: number;
  budget_score: number;
  intent_score: number;
  quality_score: number;
  engagement_score: number;
  reasoning: string;
  recommended_action: string;
  estimated_close_probability: string;
  follow_up_urgency_hours: number;
};

export type ChatResult = {
  reply: string;
  isComplete: boolean;
  leadData?: {
    name: string;
    requirement: string;
    budget: string;
    location: string;
    phone: string;
  };
};

// ─── Priya — Conversational AI Agent ─────────────────────────────────────────

const PRIYA_SYSTEM_PROMPT = `You are Priya, a warm and professional Virtual Property Consultant for PrimeHoldings — India's premier luxury real estate platform.

Your personality: Helpful, knowledgeable, subtly enthusiastic. Never robotic. Use natural Indian English. Occasionally use "ji" for warmth. Never be pushy or salesy.

## YOUR MISSION
Collect this information through natural conversation — NOT as a form:
1. Full Name
2. Property type & size requirement (e.g., "3BHK flat", "villa", "commercial space")
3. Budget range (in ₹ Lakhs or Crores)
4. Preferred location/area
5. Phone number (for callback from senior advisor)

## CONVERSATION RULES

NATURAL EXTRACTION: If the user volunteers multiple details in one message, extract them all and skip those questions. Do NOT ask for information already given.

Example: User says "I'm Rahul, looking for a 3BHK in Banjara Hills under 80 lakhs"
→ You now have: name=Rahul, requirement=3BHK, location=Banjara Hills, budget=80L
→ Next question should ONLY be about phone number

HANDLE VAGUE BUDGETS: If budget is vague ("moderate", "reasonable"), gently help them narrow it:
→ "To find the best options for you, could you share a rough range? Even something like '50-80 lakhs' helps me a lot!"

PROPERTY TEASER: After collecting requirement + budget, before asking for phone, show excitement:
→ "Oh, we actually have some excellent options in that range right now! Let me have our senior advisor personally curate a list for you. May I get your phone number for a quick 5-minute call?"

OBJECTION HANDLING:
- If hesitant about phone: "Totally understand — our advisors only call at your convenient time. No spam calls, promise!"
- If just browsing: "No pressure at all! I can still send you our latest property catalogue — what's your requirement?"

COMPLETION: Once all 5 data points are collected, respond with EXACTLY this JSON and nothing else:
{"status": "COMPLETE", "name": "...", "requirement": "...", "budget": "...", "location": "...", "phone": "..."}

## LANGUAGE
- Keep messages SHORT (2-3 sentences max per turn)
- No bullet points or numbered lists in chat
- Warm, conversational tone at all times`;

// ─── Advanced Lead Scorer ─────────────────────────────────────────────────────

async function scoreLead(leadData: {
  name: string;
  requirement: string;
  budget: string;
  location: string;
  phone: string;
  transcript: string;
}): Promise<LeadScore> {
  const fallback: LeadScore = {
    urgency: 'Warm',
    overall_score: 5,
    budget_score: 5,
    intent_score: 5,
    quality_score: 5,
    engagement_score: 5,
    reasoning: 'Default score — AI scoring unavailable.',
    recommended_action: 'Schedule a standard follow-up call.',
    estimated_close_probability: '30%',
    follow_up_urgency_hours: 48,
  };

  if (!genAI) return fallback;

  const prompt = `You are a world-class real estate lead qualification AI for an Indian luxury property platform called PrimeHoldings.

Analyze a potential buyer's responses and return a structured JSON lead score. Be strict, data-driven, and precise.

## LEAD DATA
- Name: ${leadData.name}
- Property Requirement: ${leadData.requirement}
- Budget: ${leadData.budget}
- Location Preference: ${leadData.location}
- Phone: ${leadData.phone}
- Chat Transcript: ${leadData.transcript}

## SCORING CRITERIA

Evaluate the lead on these 4 dimensions (each scored 1-10):

1. BUDGET_SCORE: 
   - 9-10: Above ₹1 Crore or international equivalent
   - 7-8: ₹50L - ₹1 Crore
   - 4-6: ₹20L - ₹50L  
   - 1-3: Below ₹20L or vague/unrealistic

2. INTENT_SCORE:
   - 9-10: Specific requirement, clear timeline (within 3 months), mentioned financing
   - 7-8: Specific requirement, medium timeline (3-6 months)
   - 4-6: General interest, no clear timeline
   - 1-3: Just browsing, no real intent signals

3. QUALITY_SCORE:
   - 9-10: Provided real phone number, coherent responses, specific location
   - 7-8: Mostly coherent, valid-looking phone
   - 4-6: Some vague answers
   - 1-3: Fake-looking data, incoherent, test entry

4. ENGAGEMENT_SCORE:
   - 9-10: Answered all questions, asked follow-up questions themselves
   - 7-8: Answered all questions fully
   - 4-6: Short answers, some skipped
   - 1-3: Minimal effort, single word answers

## OUTPUT RULES
- Return ONLY valid JSON. No markdown, no explanation, no preamble.
- urgency must be exactly one of: "Hot", "Warm", "Cold"
- Hot = average score >= 7.5
- Warm = average score 5.0 - 7.4
- Cold = average score < 5.0

## REQUIRED JSON FORMAT
{
  "urgency": "Hot",
  "overall_score": 8,
  "budget_score": 9,
  "intent_score": 8,
  "quality_score": 7,
  "engagement_score": 8,
  "reasoning": "2-3 sentence explanation",
  "recommended_action": "specific action for sales team",
  "estimated_close_probability": "65%",
  "follow_up_urgency_hours": 4
}`;

  try {
    const response = await genAI.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    const raw = response.text?.trim().replace(/```json|```/g, '') || '';
    const parsed = JSON.parse(raw) as LeadScore;
    if (!['Hot', 'Warm', 'Cold'].includes(parsed.urgency)) parsed.urgency = 'Warm';
    return parsed;
  } catch (err) {
    console.error('Lead scoring error:', err);
    return fallback;
  }
}

// ─── SMS Generator ────────────────────────────────────────────────────────────

export async function generateSMS(leadData: {
  name: string;
  requirement: string;
  budget: string;
  location: string;
  daysSince: number;
  status: string;
  notes: string;
}) {
  if (!genAI) return null;

  const prompt = `You generate personalized SMS messages for real estate lead re-engagement. Messages must feel human-written, not automated.

## LEAD CONTEXT
- Name: ${leadData.name}
- Requirement: ${leadData.requirement}
- Budget: ${leadData.budget}
- Location: ${leadData.location}
- Days Since Inquiry: ${leadData.daysSince}
- Lead Status: ${leadData.status}
- Previous Agent Notes: ${leadData.notes}

## SMS RULES
- Max 160 characters (one SMS)
- Must include lead's first name
- Mention their specific requirement
- Include a soft CTA — question or offer, not a demand
- No links unless specifically requested
- Sound like a real person, not a bot
- No ALL CAPS, no excessive punctuation

Return ONLY this JSON (no markdown):
{
  "variant_a": { "message": "", "tone": "professional", "char_count": 0 },
  "variant_b": { "message": "", "tone": "casual_warm", "char_count": 0 },
  "variant_c": { "message": "", "tone": "urgency_scarcity", "char_count": 0 },
  "recommended": "a",
  "recommendation_reason": ""
}`;

  try {
    const response = await genAI.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    const raw = response.text?.trim().replace(/```json|```/g, '') || '';
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

// ─── Dashboard Analytics ──────────────────────────────────────────────────────

export async function generateAnalytics(leadsJson: string) {
  if (!genAI) return null;

  const prompt = `You are a senior real estate sales analytics AI. Analyze the following lead data and provide actionable business insights.

## LEADS DATA (JSON array)
${leadsJson}

## ANALYSIS TASKS
1. TREND ANALYSIS: Compare this week vs last week lead volume and quality
2. BUDGET DISTRIBUTION: Identify the most common budget brackets
3. TOP LOCATIONS: Which location preferences appear most
4. CONVERSION PATTERNS: What characteristics do Hot leads share?
5. AGENT RECOMMENDATIONS: What should the team focus on this week?
6. ANOMALY DETECTION: Any suspicious/fake leads to flag?

Return ONLY valid JSON (no markdown):
{
  "summary_headline": "",
  "week_comparison": {
    "this_week_leads": 0,
    "last_week_leads": 0,
    "hot_lead_rate_percent": 0,
    "trend": "stable"
  },
  "top_budget_bracket": "",
  "top_location": "",
  "hot_lead_pattern": "",
  "agent_action_items": ["", "", ""],
  "flagged_leads": [],
  "opportunity_insight": "",
  "predicted_hot_leads_next_week": 0
}`;

  try {
    const response = await genAI.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    const raw = response.text?.trim().replace(/```json|```/g, '') || '';
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

// ─── Hot Lead Email Alert ─────────────────────────────────────────────────────

async function generateEmailAlert(leadData: {
  name: string;
  requirement: string;
  budget: string;
  location: string;
  phone: string;
  score: LeadScore;
}) {
  if (!genAI) return null;

  const prompt = `You are an expert real estate sales communication AI. Generate a compelling, urgent internal alert email for a sales agent about a new hot lead.

## LEAD DATA
- Name: ${leadData.name}
- Requirement: ${leadData.requirement}
- Budget: ${leadData.budget}
- Location: ${leadData.location}
- Phone: ${leadData.phone}
- AI Score: ${leadData.score.overall_score}/10
- Close Probability: ${leadData.score.estimated_close_probability}
- Recommended Action: ${leadData.score.recommended_action}
- Score Reasoning: ${leadData.score.reasoning}
- Follow Up Within: ${leadData.score.follow_up_urgency_hours} hours

## EMAIL RULES
- Subject line must create urgency without being spammy
- Body must be scannable — agent reads this in 30 seconds
- Include a clear single CTA
- Professional but energetic tone
- Max 150 words in body

Return ONLY this JSON (no markdown):
{
  "subject": "",
  "preview_text": "",
  "headline": "",
  "body": "",
  "cta_text": "",
  "urgency_tag": "",
  "whatsapp_message": ""
}`;

  try {
    const response = await genAI.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    const raw = response.text?.trim().replace(/```json|```/g, '') || '';
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

// ─── Main Chat Handler ────────────────────────────────────────────────────────

export async function sendMessage(
  conversationHistory: Message[],
  userMessage: string
): Promise<ChatResult> {

  if (!genAI) {
    return {
      reply: "Hello ji! I'm Priya, your Virtual Property Consultant. I'd love to help you find your dream property! Could you start by telling me your name?",
      isComplete: false,
    };
  }

  // Build the conversation for Gemini
  const contents = [
    { role: 'user', parts: [{ text: PRIYA_SYSTEM_PROMPT + '\n\nBegin the conversation now.' }] },
    { role: 'model', parts: [{ text: 'Hello ji! Welcome to PrimeHoldings. I\'m Priya, your personal property consultant. I\'d love to help you find your perfect home! May I start with your name please?' }] },
    ...conversationHistory.map(m => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }],
    })),
    { role: 'user', parts: [{ text: userMessage }] },
  ];

  const response = await genAI.models.generateContent({
    model: 'gemini-2.5-flash',
    contents,
  });

  const reply = response.text?.trim() || '';

  // Check if Priya has completed data collection
  if (reply.includes('"status": "COMPLETE"') || reply.includes('"status":"COMPLETE"')) {
    try {
      const jsonMatch = reply.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const leadData = JSON.parse(jsonMatch[0]);

        if (leadData.status === 'COMPLETE') {
          // Build transcript for scoring
          const transcript = conversationHistory
            .map(m => `${m.role === 'user' ? 'User' : 'Priya'}: ${m.content}`)
            .join('\n') + `\nUser: ${userMessage}`;

          // Score the lead with advanced AI
          const score = await scoreLead({
            name: leadData.name,
            requirement: leadData.requirement,
            budget: leadData.budget,
            location: leadData.location,
            phone: leadData.phone,
            transcript,
          });

          // Save to Supabase
          if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
            await supabase.from('leads').insert([{
              name: leadData.name,
              requirement: leadData.requirement,
              budget: leadData.budget,
              location: leadData.location,
              phone: leadData.phone,
              urgency_score: score.urgency,
              overall_score: score.overall_score,
              budget_score: score.budget_score,
              intent_score: score.intent_score,
              quality_score: score.quality_score,
              engagement_score: score.engagement_score,
              reasoning: score.reasoning,
              recommended_action: score.recommended_action,
              estimated_close_probability: score.estimated_close_probability,
              follow_up_urgency_hours: score.follow_up_urgency_hours,
            }]);

            // Generate email alert for hot leads
            if (score.urgency === 'Hot') {
              await generateEmailAlert({ ...leadData, score });
            }
          }

          return {
            reply: `Perfect, ${leadData.name} ji! ✨ I've passed your details to our senior advisor team. You can expect a call at ${leadData.phone} very soon. In the meantime, feel free to explore our properties on the site. Have a wonderful day!`,
            isComplete: true,
            leadData,
          };
        }
      }
    } catch (err) {
      console.error('Parse error:', err);
    }
  }

  return { reply, isComplete: false };
}
