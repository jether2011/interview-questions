import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

/**
 * Refresh tokens are opaque, stored only as SHA-256 hashes.
 * Rotation: every use mints a new token and revokes the old one.
 * Reuse detection: presenting an already-rotated token kills the whole family.
 */
@Schema({ timestamps: true })
export class RefreshToken {
  @Prop({ type: String, required: true, unique: true, index: true })
  tokenHash!: string;

  @Prop({ type: Types.ObjectId, required: true, index: true })
  userId!: Types.ObjectId;

  /** Session family — reuse detection revokes all tokens sharing this id. */
  @Prop({ type: String, required: true, index: true })
  familyId!: string;

  @Prop({ type: Date, required: true })
  expiresAt!: Date;

  @Prop({ type: Boolean, default: false })
  revoked!: boolean;

  /** True when rotated away — a second presentation means theft. */
  @Prop({ type: Boolean, default: false })
  rotated!: boolean;
}

export type RefreshTokenDocument = HydratedDocument<RefreshToken>;
export const RefreshTokenSchema = SchemaFactory.createForClass(RefreshToken);
