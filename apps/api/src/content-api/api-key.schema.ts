import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export enum ApiKeyScope {
  READ = 'read',
  WRITE = 'write'
}

/**
 * Integration API keys for external apps (E4-S4). Stored hashed like refresh
 * tokens. Keys can only act on the owner's PRIVATE content — a key can never
 * write global content, no matter the scope.
 */
@Schema({ timestamps: true })
export class ApiKey {
  @Prop({ type: String, required: true, unique: true, index: true })
  keyHash!: string;

  @Prop({ type: String, required: true, index: true })
  ownerId!: string;

  @Prop({ type: String, required: true })
  tenantId!: string;

  @Prop({ type: String, required: true })
  label!: string;

  @Prop({ type: [String], enum: ApiKeyScope, default: [ApiKeyScope.READ] })
  scopes!: ApiKeyScope[];

  @Prop({ type: Boolean, default: false })
  revoked!: boolean;

  @Prop({ type: String })
  prefix!: string; // first chars for identification in UI (e.g. "jk_live_ab12")

  @Prop({ type: Number, default: 0 })
  usageCount!: number;

  @Prop({ type: Date })
  lastUsedAt?: Date;
}

export type ApiKeyDocument = HydratedDocument<ApiKey>;
export const ApiKeySchema = SchemaFactory.createForClass(ApiKey);
