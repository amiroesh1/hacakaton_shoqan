const ANTHROPIC_API_BASE = "https://api.anthropic.com/v1";
const MODEL_PRIMARY = "claude-3-5-haiku-20241022";
const MODEL_FALLBACK = "claude-3-haiku-20240307";
const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 4000;

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function getAnthropicApiKey(): string | null {
  const key = process.env.ANTHROPIC_API_KEY;
  return key && key.trim().length > 0 ? key.trim() : null;
}

export type ClaudeGenerateParams = {
  prompt: string;
  system?: string;
  maxTokens?: number;
};

export type ClaudeChatParams = {
  system: string;
  messages: { role: "user" | "assistant"; content: string }[];
  maxTokens?: number;
};

async function callClaude(body: Record<string, unknown>, model?: string): Promise<string> {
  const key = getAnthropicApiKey();
  if (!key) throw new Error("ANTHROPIC_API_KEY is not set");

  const url = `${ANTHROPIC_API_BASE}/messages`;
  const payload = { ...body, model: model ?? body.model };
  let lastError: Error & { status?: number } | null = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify(payload),
    });

    const data = (await res.json()) as {
      content?: { type: string; text?: string }[];
      error?: { message?: string; type?: string };
    };

    if (res.ok) {
      const parts = (data?.content ?? []).filter((c) => c.type === "text" && c.text);
      const text = parts.map((c) => (c as { text?: string }).text).join("").trim();
      return text || "";
    }

    const msg = data?.error?.message ?? res.statusText ?? "Anthropic API error";
    lastError = new Error(msg) as Error & { status?: number };
    lastError.status = res.status;

    if (res.status === 429 && attempt < MAX_RETRIES) {
      await sleep(RETRY_DELAY_MS);
      continue;
    }
    throw lastError;
  }

  throw lastError ?? new Error("Anthropic API error");
}

export async function generateWithClaude(params: ClaudeGenerateParams): Promise<string> {
  const body = {
    model: MODEL_PRIMARY,
    max_tokens: Math.min(4096, params.maxTokens ?? 1024),
    system: params.system ? params.system.slice(0, 32000) : undefined,
    messages: [{ role: "user" as const, content: params.prompt.slice(0, 32000) }],
  };
  try {
    return await callClaude(body);
  } catch (e) {
    const msg = (e as Error)?.message ?? "";
    if ((e as Error & { status?: number })?.status === 404 || /model|invalid/i.test(msg)) {
      return callClaude(body, MODEL_FALLBACK);
    }
    throw e;
  }
}

export async function chatWithClaude(params: ClaudeChatParams): Promise<string> {
  const messages = params.messages.slice(-20).map((m) => ({
    role: m.role,
    content: m.content,
  }));
  const body = {
    model: MODEL_PRIMARY,
    max_tokens: Math.min(4096, params.maxTokens ?? 512),
    system: params.system.slice(0, 8000),
    messages,
  };
  try {
    return await callClaude(body);
  } catch (e) {
    const msg = (e as Error)?.message ?? "";
    if ((e as Error & { status?: number })?.status === 404 || /model|invalid/i.test(msg)) {
      return callClaude({ ...body, model: MODEL_FALLBACK }, MODEL_FALLBACK);
    }
    throw e;
  }
}
