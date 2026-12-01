import { Injectable, Logger } from '@nestjs/common';

export interface AiMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AiCompletion {
  content: string;
  tokensUsed: number;
  provider: string;
  degraded: boolean;
}

export interface AiProviderPort {
  name: string;
  complete(messages: AiMessage[], opts?: { maxTokens?: number; json?: boolean }): Promise<AiCompletion>;
}

/**
 * Deterministic local fallback — the feature NEVER hard-fails. Output is
 * structural and honest about being degraded. This is what chaos tests hit.
 */
export class LocalFallbackProvider implements AiProviderPort {
  readonly name = 'local-fallback';

  async complete(messages: AiMessage[], _opts: { maxTokens?: number; json?: boolean } = {}): Promise<AiCompletion> {
    const last = messages.filter((m) => m.role === 'user').pop()?.content ?? '';
    return {
      content: JSON.stringify({
        degraded: true,
        notice: 'AI provider unavailable — deterministic fallback response',
        echo: last.slice(0, 200)
      }),
      tokensUsed: 0,
      provider: this.name,
      degraded: true
    };
  }
}

/** OpenAI adapter — thin, no SDK dependency, plain fetch against the API. */
export class OpenAiProvider implements AiProviderPort {
  readonly name = 'openai';

  constructor(
    private readonly apiKey: string,
    private readonly model: string = process.env.OPENAI_MODEL ?? 'gpt-4o-mini',
    private readonly baseUrl: string = 'https://api.openai.com/v1'
  ) {}

  async complete(messages: AiMessage[], opts: { maxTokens?: number; json?: boolean } = {}): Promise<AiCompletion> {
    const res = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${this.apiKey}` },
      body: JSON.stringify({
        model: this.model,
        messages,
        max_tokens: opts.maxTokens ?? 1200,
        ...(opts.json ? { response_format: { type: 'json_object' } } : {})
      }),
      signal: AbortSignal.timeout(30000)
    });
    if (!res.ok) {
      throw new Error(`openai ${res.status}: ${await res.text().catch(() => 'unknown')}`);
    }
    const data = (await res.json()) as any;
    return {
      content: data.choices?.[0]?.message?.content ?? '',
      tokensUsed: data.usage?.total_tokens ?? 0,
      provider: this.name,
      degraded: false
    };
  }
}

/**
 * Resilient provider (E8-S1): tries the primary, ANY failure degrades to
 * the deterministic fallback. Callers always get a response — degraded
 * flag tells the UI to show honest state.
 */
@Injectable()
export class AiProvider implements AiProviderPort {
  private readonly logger = new Logger(AiProvider.name);
  private readonly primary: AiProviderPort | null;
  private readonly fallback = new LocalFallbackProvider();

  constructor() {
    const key = process.env.OPENAI_API_KEY;
    const provider = process.env.AI_PROVIDER ?? 'openai';
    this.primary = key && provider === 'openai' ? new OpenAiProvider(key) : null;
  }

  get name(): string {
    return this.primary?.name ?? this.fallback.name;
  }

  async complete(messages: AiMessage[], opts: { maxTokens?: number; json?: boolean } = {}): Promise<AiCompletion> {
    if (!this.primary) {
      return this.fallback.complete(messages, opts);
    }
    try {
      return await this.primary.complete(messages, opts);
    } catch (err) {
      this.logger.warn(`ai provider degraded: ${(err as Error).message}`);
      return this.fallback.complete(messages, opts);
    }
  }
}
