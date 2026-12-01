import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { RenderJob, RenderJobDocument, RenderStatus } from './video.schemas';
import { EntitlementService } from '../content-api/entitlement.service';
import { ForbiddenException } from '@nestjs/common';

/**
 * Renderer port — the real implementation drives headless Chrome via
 * @remotion/renderer inside the worker container (E9-S2 infra). The mock
 * implementation proves the job lifecycle in tests and dev.
 */
export interface RendererPort {
  render(job: RenderJobDocument): Promise<{ mp4Url: string; posterUrl?: string; durationSeconds?: number }>;
}

export class MockRenderer implements RendererPort {
  async render(job: RenderJobDocument) {
    return {
      mp4Url: `/media/renders/${job.lessonSlug}-${job._id}.mp4`,
      posterUrl: `/media/renders/${job.lessonSlug}-${job._id}-poster.jpg`,
      durationSeconds: 12
    };
  }
}

@Injectable()
export class VideoService {
  private readonly logger = new Logger(VideoService.name);
  private readonly renderer: RendererPort = new MockRenderer();

  constructor(
    @InjectModel(RenderJob.name) private readonly jobModel: Model<RenderJobDocument>,
    @Inject(EntitlementService) private readonly entitlements: EntitlementService
  ) {}

  /** enqueue with plan quota enforcement (videoRendersPerMonth) */
  async enqueueRender(tenantId: string, lessonSlug: string, compositionId: string, props: Record<string, unknown>) {
    const { plan, limits } = await this.entitlements.limitsFor(tenantId);
    if (limits.videoRendersPerMonth === 0) {
      throw new ForbiddenException({
        message: `plan '${plan}' includes no video renders`, code: 'UPGRADE_REQUIRED',
        currentPlan: plan, upgradeUrl: '/pricing'
      });
    }
    if (limits.videoRendersPerMonth !== -1) {
      const monthStart = new Date();
      monthStart.setUTCDate(1); monthStart.setUTCHours(0, 0, 0, 0);
      const count = await this.jobModel.countDocuments({ tenantId, createdAt: { $gte: monthStart } }).exec();
      if (count >= limits.videoRendersPerMonth) {
        throw new ForbiddenException({
          message: `monthly render quota reached (${limits.videoRendersPerMonth})`,
          code: 'RENDER_QUOTA_EXHAUSTED', upgradeUrl: '/pricing'
        });
      }
    }
    const job = await this.jobModel.create({ tenantId, lessonSlug, compositionId, compositionProps: props });
    // async execution — worker picks it up; in-process mock for now
    void this.execute(job._id.toString());
    return job;
  }

  /** job execution with isolation — failure surfaces in status, never kills the process */
  async execute(jobId: string): Promise<void> {
    const job = await this.jobModel.findById(jobId).exec();
    if (!job || job.status !== RenderStatus.QUEUED) return;
    job.status = RenderStatus.RENDERING;
    job.startedAt = new Date();
    await job.save();
    try {
      const output = await this.renderer.render(job);
      job.status = RenderStatus.DONE;
      job.output = output;
      job.finishedAt = new Date();
    } catch (err) {
      job.status = RenderStatus.FAILED;
      job.error = (err as Error).message;
      job.finishedAt = new Date();
      this.logger.error(`render ${jobId} failed: ${(err as Error).message}`);
    }
    await job.save();
  }

  async status(tenantId: string, jobId: string) {
    const job = await this.jobModel.findOne({ _id: jobId, tenantId }).lean().exec();
    if (!job) throw new NotFoundException('job not found');
    return job;
  }

  async list(tenantId: string) {
    return this.jobModel.find({ tenantId }).sort({ createdAt: -1 }).limit(20).lean().exec();
  }
}
