import { Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { createHash } from 'node:crypto';
import { AuthUser } from '../auth/guards';
import { UserRole } from '../users/user.schema';
import { ContentService } from '../content/content.service';
import { RecallRating, RecallState, RecallStateDocument } from './recall.schema';

const DAY_MS = 24 * 60 * 60 * 1000;

export interface RecallStateResponse {
  topicSlug: string;
  questionIndex: number;
  questionKey: string;
  question: string;
  lastRating: RecallRating;
  intervalMs: number;
  dueAt: string;
  reps: number;
  lapses: number;
  updatedAt: string;
}

export function questionKey(question: string): string {
  const normalized = question.trim().replace(/\s+/g, ' ');
  return createHash('sha256').update(normalized, 'utf8').digest('hex');
}

@Injectable()
export class PracticeService {
  constructor(
    @InjectModel(RecallState.name) private readonly recallModel: Model<RecallStateDocument>,
    private readonly content: ContentService
  ) {}

  private ctx(user: AuthUser) {
    return { tenantId: user.tenantId, isAdmin: user.role === UserRole.ADMIN };
  }

  private response(state: RecallStateDocument | RecallState, questionIndex: number): RecallStateResponse {
    const updatedAt = (state as any).updatedAt;
    return {
      topicSlug: state.topicSlug,
      questionIndex,
      questionKey: state.questionKey,
      question: state.question,
      lastRating: state.lastRating,
      intervalMs: state.intervalMs,
      dueAt: new Date(state.dueAt).toISOString(),
      reps: state.reps,
      lapses: state.lapses,
      updatedAt: updatedAt ? new Date(updatedAt).toISOString() : new Date().toISOString()
    };
  }

  private async visibleTopic(user: AuthUser, slug: string): Promise<any> {
    const topic = await this.content.topics.findBySlug(this.ctx(user), slug);
    if (!topic) throw new NotFoundException('topic not found');
    return topic;
  }

  async statesForTopic(user: AuthUser, slug: string): Promise<RecallStateResponse[]> {
    const topic = await this.visibleTopic(user, slug);
    const questions = (topic.questions ?? []) as Array<{ question: string }>;
    const indexByKey = new Map<string, number>();
    questions.forEach((q, index) => {
      const key = questionKey(q.question);
      if (!indexByKey.has(key)) indexByKey.set(key, index);
    });

    const states = await this.recallModel.find({
      tenantId: user.tenantId,
      topicSlug: slug,
      questionKey: { $in: [...indexByKey.keys()] }
    }).lean().exec() as unknown as RecallState[];

    return states
      .map((state) => ({ state, index: indexByKey.get(state.questionKey) }))
      .filter((x): x is { state: RecallState; index: number } => x.index !== undefined)
      .sort((a, b) => a.index - b.index)
      .map(({ state, index }) => this.response(state, index));
  }

  async rate(user: AuthUser, slug: string, questionIndex: number, rating: RecallRating): Promise<RecallStateResponse> {
    const topic = await this.visibleTopic(user, slug);
    const questions = (topic.questions ?? []) as Array<{ question: string }>;
    const question = questions[questionIndex]?.question;
    if (!question) throw new UnprocessableEntityException('questionIndex does not exist in topic');

    const key = questionKey(question);
    const existing = await this.recallModel.findOne({
      tenantId: user.tenantId,
      topicSlug: slug,
      questionKey: key
    }).lean().exec();

    const previousInterval = existing?.intervalMs ?? 0;
    const intervalMs = nextIntervalMs(rating, previousInterval);
    const now = Date.now();

    const state = await this.recallModel.findOneAndUpdate(
      { tenantId: user.tenantId, topicSlug: slug, questionKey: key },
      {
        $set: {
          userId: user.sub,
          tenantId: user.tenantId,
          topicSlug: slug,
          questionKey: key,
          question,
          questionIndex,
          lastRating: rating,
          intervalMs,
          dueAt: new Date(now + intervalMs)
        },
        $inc: { reps: 1, lapses: rating === RecallRating.AGAIN ? 1 : 0 }
      },
      { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true }
    ).exec();

    return this.response(state, questionIndex);
  }

  async dueFor(user: AuthUser, limit = 50): Promise<RecallStateResponse[]> {
    const states = await this.recallModel.find({
      tenantId: user.tenantId,
      dueAt: { $lte: new Date() }
    }).sort({ dueAt: 1 }).limit(limit).lean().exec() as unknown as RecallState[];
    if (states.length === 0) return [];

    const topics = await this.content.topics.find(this.ctx(user));
    const positionBySlugAndKey = new Map<string, number>();
    for (const topic of topics as any[]) {
      for (const [index, q] of ((topic.questions ?? []) as Array<{ question: string }>).entries()) {
        positionBySlugAndKey.set(`${topic.slug}:${questionKey(q.question)}`, index);
      }
    }

    return states
      .map((state) => ({
        state,
        index: positionBySlugAndKey.get(`${state.topicSlug}:${state.questionKey}`)
      }))
      .filter((x): x is { state: RecallState; index: number } => x.index !== undefined)
      .map(({ state, index }) => this.response(state, index));
  }
}

export function nextIntervalMs(rating: RecallRating, previousIntervalMs: number): number {
  if (rating === RecallRating.AGAIN) return 10 * 60 * 1000;
  if (rating === RecallRating.HARD) return previousIntervalMs ? Math.round(previousIntervalMs * 1.2) : DAY_MS;
  if (rating === RecallRating.EASY) return previousIntervalMs ? Math.round(previousIntervalMs * 3) : 4 * DAY_MS;
  return previousIntervalMs ? Math.round(previousIntervalMs * 2) : 2 * DAY_MS;
}
