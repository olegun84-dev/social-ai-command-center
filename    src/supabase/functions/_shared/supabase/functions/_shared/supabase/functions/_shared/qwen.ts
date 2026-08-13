export interface ChatMessage { role: 'system' | 'user' | 'assistant'; content: string; }

export async function qwenChat(opts: {
  messages: ChatMessage[];
  jsonMode?: boolean;
  temperature?: number;
}): Promise<{ content: string; model: string; usage?: any }> {
  const baseUrl = Deno.env.get('QWEN_BASE_URL') ?? 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1';
  const apiKey = Deno.env.get('QWEN_API_KEY');
  const model = Deno.env.get('QWEN_MODEL') ?? 'qwen-plus';

  if (!apiKey) throw new Error('QWEN_API_KEY is not configured.');

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      messages: opts.messages,
      temperature: opts.temperature ?? 0.7,
      ...(opts.jsonMode ? { response_format: { type: 'json_object' } } : {}),
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`AI request failed (${res.status}): ${text.slice(0, 500)}`);
  }
  const data = await res.json();
  return {
    content: data.choices?.[0]?.message?.content ?? '',
    model: data.model ?? model,
    usage: data.usage,
  };
}

export function parseJsonSafe<T>(raw: string, fallback: T): T {
  try {
    const cleaned = raw.trim().replace(/^```json/i, '').replace(/```$/, '');
    return JSON.parse(cleaned) as T;
  } catch {
    try {
      const start = raw.indexOf('{');
      const end = raw.lastIndexOf('}');
      if (start >= 0 && end > start) return JSON.parse(raw.slice(start, end + 1)) as T;
    } catch { /* fall through */ }
    return fallback;
  }
}