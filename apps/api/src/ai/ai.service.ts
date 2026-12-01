import { ForbiddenException, Inject, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AiProvider, AiMessage } from './ai-provider';
import { AiUsage, AiUsageDocument } from './ai.schemas';
import { BillingService } from '../billing/billing.service';

/** monthly token budgets per plan — data-driven enforcement (E8-S2) */
export const AI_TOKEN_BUDGETS: Record<string, number> = {
  free: 0,
  lite: 0,
  pro: 0,
  premium: 500_000
};

const RUBRIC_PROMPT = `You are a staff-level interviewer evaluating a candidate answer.
Compare the transcript against the canonical answer. Return JSON ONLY:
{"score": 0-10, "strengths": ["..."], "gaps": ["..."], "seniorNuance": "...",
"verdict": "strong|adequate|weak", "improvementPrompt": "..."}`;

const GENERATION_PROMPT = `You generate interview practice questions for senior engineers.
Return JSON ONLY: {"questions": [{"question": "...", "answer": "...", "focus": "..."}]}
Answers must be direct, technically correct, no filler.`;

@Injectable()
export class AiService {
  constructor(
    @Inject(AiProvider) private readonly provider: AiProvider,
    @Inject(BillingService) private readonly billing: BillingService,
    @InjectModel(AiUsage.name) private readonly usageModel: Model<AiUsageDocument>
  ) {}

  private monthKey(): string {
    return new Date().toISOString().slice(0, 7);
  }

  async usage(tenantId: string) {
    return this.usageModel.findOne({ tenantId, month: this.monthKey() }).lean().exec();
  }

  /** budget check BEFORE calling the provider — premium only, metered */
  private async enforceBudget(tenantId: string): Promise<void> {
    const plan = await this.billing.effectivePlanKey(tenantId);
    const budget = AI_TOKEN_BUDGETS[plan] ?? 0;
    if (budget === 0) {
      throw new ForbiddenException({
        message: `plan '${plan}' has no AI access`, code: 'UPGRADE_REQUIRED',
        currentPlan: plan, requiredPlan: 'premium', upgradeUrl: '/pricing'
      });
    }
    const usage = await this.usage(tenantId);
    if ((usage?.tokensUsed ?? 0) >= budget) {
      throw new ForbiddenException({
        message: 'monthly AI token budget exhausted', code: 'AI_BUDGET_EXHAUSTED',
        budget, used: usage?.tokensUsed ?? 0, upgradeUrl: '/pricing'
      });
    }
  }

  private async meter(tenantId: string, tokens: number): Promise<void> {
    await this.usageModel.updateOne(
      { tenantId, month: this.monthKey() },
      { $inc: { tokensUsed: tokens, requestCount: 1 } },
      { upsert: true }
    ).exec();
  }

  private async complete(tenantId: string, messages: AiMessage[], json = true) {
    await this.enforceBudget(tenantId);
    const result = await this.provider.complete(messages, { json });
    await this.meter(tenantId, result.tokensUsed);
    return result;
  }

  /** E8-S2 — answer evaluation coach */
  async evaluateAnswer(tenantId: string, question: string, canonicalAnswer: string, transcript: string) {
    const result = await this.complete(tenantId, [
      { role: 'system', content: RUBRIC_PROMPT },
      { role: 'user', content: `QUESTION:\n${question}\n\nCANONICAL ANSWER:\n${canonicalAnswer}\n\nCANDIDATE TRANSCRIPT:\n${transcript}` }
    ]);
    return { feedback: safeJson(result.content), degraded: result.degraded, provider: result.provider };
  }

  /** E8-S3 — private question generation (content lands private-only by caller path) */
  async generateQuestions(tenantId: string, topic: string, objective: string) {
    const result = await this.complete(tenantId, [
      { role: 'system', content: GENERATION_PROMPT },
      { role: 'user', content: `TOPIC: ${topic}\nOBJECTIVE: ${objective}\nGenerate 3 questions.` }
    ]);
    return { generated: safeJson(result.content), degraded: result.degraded };
  }

  /** E8-S4 — narration script for visual lessons (validates against composition contract) */
  async generateNarrationScript(tenantId: string, lessonTitle: string, steps: Array<{ title: string }>) {
    const result = await this.complete(tenantId, [
      { role: 'system', content: 'You write narration scripts for technical motion-design lessons. Return JSON ONLY: {"steps": [{"id": "...", "narration": "...", "emphasis": ["..."]}]}' },
      { role: 'user', content: `LESSON: ${lessonTitle}\nSTEPS: ${steps.map((s) => s.title).join(' | ')}` }
    ]);
    return { script: safeJson(result.content), degraded: result.degraded };
  }
}

function safeJson(content: string): unknown {
  try {
    return JSON.parse(content);
  } catch {
    return { raw: content };
  }
}
