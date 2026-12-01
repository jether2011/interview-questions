import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthUser } from '../auth/guards';
import { ProgressKind, UserProgress, UserProgressDocument } from './progress.schema';

@Injectable()
export class ProgressService {
  constructor(@InjectModel(UserProgress.name) private readonly progressModel: Model<UserProgressDocument>) {}

  list(user: AuthUser, kind?: ProgressKind) {
    const filter: Record<string, unknown> = { tenantId: user.tenantId, userId: user.sub };
    if (kind) filter.kind = kind;
    return this.progressModel.find(filter).lean().exec();
  }

  async upsert(user: AuthUser, kind: ProgressKind, key: string, value: Record<string, unknown>) {
    return this.progressModel.findOneAndUpdate(
      { tenantId: user.tenantId, userId: user.sub, kind, key },
      { $set: { value } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).lean().exec();
  }

  async remove(user: AuthUser, kind: ProgressKind, key: string) {
    await this.progressModel.deleteOne({ tenantId: user.tenantId, userId: user.sub, kind, key }).exec();
    return { removed: true };
  }
}
