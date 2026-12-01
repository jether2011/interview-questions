import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema({ timestamps: true })
export class AuditLog {
  @Prop({ type: String, required: true, index: true })
  actorId!: string;

  @Prop({ type: String, required: true })
  action!: string;

  @Prop({ type: String, required: true, index: true })
  resourceType!: string;

  @Prop({ type: String, required: true })
  resourceId!: string;

  @Prop({ type: Object })
  metadata?: Record<string, unknown>;
}

export type AuditLogDocument = HydratedDocument<AuditLog>;
export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);
