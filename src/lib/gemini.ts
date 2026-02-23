const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta";
const MODEL = "gemini-1.5-flash";
const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 4000;

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function getGeminiApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY;
  return key && key.trim().length > 0 ? key.trim() : null;
}

type GeminiPart = { text: string };
type GeminiContent = { role: "user" | "model"; parts: GeminiPart[] };

export type GeminiGenerateParams = {
  prompt: string;
  systemInstruction?: string;
  temperature?: number;
  maxOutputTokens?: number;
};

export type GeminiChatParams = {
  systemInstruction: string;
  messages: { role: "user" | "assistant"; content: string }[];
  temperature?: number;
  maxOutputTokens?: number;
};

function buildRequestBody(
  params: GeminiGenerateParams | GeminiChatParams,
  isChat: boolean
): Record<string, unknown> {
  const temperature = "temperature" in params ? params.temperature ?? 0.6 : 0.6;
  const maxOutputTokens = "maxOutputTokens" in params ? params.maxOutputTokens ?? 512 : 384;

  const generationConfig = {
    temperature: Math.min(1, Math.max(0, temperature)),
    maxOutputTokens: Math.min(8192, Math.max(1, maxOutputTokens)),
  };

  if (isChat && "messages" in params) {
    const contents: GeminiContent[] = [];
    for (const m of params.messages) {
      const role = m.role === "assistant" ? "model" : "user";
      contents.push({ role, parts: [{ text: m.content }] });
    }
    return {
      systemInstruction: params.systemInstruction
        ? { parts: [{ text: params.systemInstruction.slice(0, 8000) }] }
        : undefined,
      contents: contents,
      generationConfig,
    };
  }

  const p = params as GeminiGenerateParams;
  return {
    systemInstruction: p.systemInstruction
      ? { parts: [{ text: p.systemInstruction.slice(0, 8000) }] }
      : undefined,
    contents: [{ role: "user" as const, parts: [{ text: p.prompt.slice(0, 30000) }] }],
    generationConfig,
  };
}

type GeminiResponse = {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
  error?: { message?: string; code?: number };
};

async function callGemini(body: Record<string, unknown>): Promise<string> {
  const key = getGeminiApiKey();
  if (!key) throw new Error("GEMINI_API_KEY is not set");

  const url = `${GEMINI_API_BASE}/models/${MODEL}:generateContent?key=${encodeURIComponent(key)}`;
  let lastError: Error & { status?: number } | null = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = (await res.json()) as GeminiResponse;
    const status = res.status ?? data?.error?.code ?? 0;

    if (res.ok) {
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? "";
      return text;
    }

    const msg = data?.error?.message ?? res.statusText ?? "Gemini API error";
    lastError = new Error(msg) as Error & { status?: number };
    lastError.status = status;

    if (status === 429 && attempt < MAX_RETRIES) {
      await sleep(RETRY_DELAY_MS);
      continue;
    }
    throw lastError;
  }

  throw lastError ?? new Error("Gemini API error");
}

export async function generateWithGemini(params: GeminiGenerateParams): Promise<string> {
  const body = buildRequestBody(params, false);
  return callGemini(body);
}

export async function chatWithGemini(params: GeminiChatParams): Promise<string> {
  const body = buildRequestBody(params, true);
  return callGemini(body);
}
