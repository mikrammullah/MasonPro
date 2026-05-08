import { Workflow, ChatMessage } from '../types';
import { loadApiKey } from './storageService';

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-sonnet-4-20250514';

interface AnthropicMessage {
  role: 'user' | 'assistant';
  content: string | ContentBlock[];
}

interface ContentBlock {
  type: 'text' | 'image';
  text?: string;
  source?: {
    type: 'base64';
    media_type: string;
    data: string;
  };
}

async function getHeaders(): Promise<HeadersInit> {
  const apiKey = await loadApiKey();
  return {
    'Content-Type': 'application/json',
    'x-api-key': apiKey,
    'anthropic-version': '2023-06-01',
  };
}

// ─── Workflow Generation ──────────────────────────────────────────────────────

export async function fetchWorkflow(taskId: string, taskName: string): Promise<Workflow> {
  const headers = await getHeaders();

  const prompt = `You are a professional masonry and construction expert. Generate a complete on-site field guide for the task: "${taskName}".

Respond ONLY in valid JSON — no markdown, no code fences, no preamble. Use exactly this structure:
{
  "materials": ["..."],
  "tools": ["..."],
  "steps": ["..."],
  "tips": ["..."],
  "safety": ["..."]
}

Requirements:
- materials: 6-8 specific items with quantities where applicable
- tools: 5-8 specific tools
- steps: 8-10 clear, actionable steps starting with a verb
- tips: 5-6 professional tips for quality results (each 1-2 sentences)
- safety: 5-6 essential safety rules, starting with action verb`;

  const response = await fetch(ANTHROPIC_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 1200,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error((err as any)?.error?.message ?? `API error ${response.status}`);
  }

  const data = await response.json();
  const raw: string = data.content
    .filter((b: any) => b.type === 'text')
    .map((b: any) => b.text)
    .join('')
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/```\s*$/, '')
    .trim();

  const parsed = JSON.parse(raw);

  return {
    taskId,
    taskName,
    materials: parsed.materials ?? [],
    tools: parsed.tools ?? [],
    steps: parsed.steps ?? [],
    tips: parsed.tips ?? [],
    safety: parsed.safety ?? [],
  };
}

// ─── Chat ─────────────────────────────────────────────────────────────────────

const CHAT_SYSTEM = `You are MasonPro AI — a concise, practical masonry and construction expert assistant designed for on-site use by construction workers.

Rules:
- Answer in plain, direct language — workers are on-site, not in an office
- Be specific: give exact measurements, ratios, mix proportions, drying times
- Keep responses under 180 words
- If a safety risk is mentioned, call it out immediately
- If an image is provided, describe what you see and give relevant advice
- Never use markdown formatting — plain text only`;

export async function sendChatMessage(
  messages: ChatMessage[],
  imageBase64?: string,
  imageMimeType?: string,
): Promise<string> {
  const headers = await getHeaders();

  const apiMessages: AnthropicMessage[] = messages.map((msg, idx) => {
    const isLastUser = idx === messages.length - 1 && msg.role === 'user';

    if (isLastUser && imageBase64 && imageMimeType) {
      return {
        role: 'user',
        content: [
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: imageMimeType,
              data: imageBase64,
            },
          },
          { type: 'text', text: msg.content },
        ] as ContentBlock[],
      };
    }

    return { role: msg.role, content: msg.content };
  });

  const response = await fetch(ANTHROPIC_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 512,
      system: CHAT_SYSTEM,
      messages: apiMessages,
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error((err as any)?.error?.message ?? `API error ${response.status}`);
  }

  const data = await response.json();
  return data.content
    .filter((b: any) => b.type === 'text')
    .map((b: any) => b.text as string)
    .join('')
    .trim();
}
