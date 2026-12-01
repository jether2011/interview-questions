import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema({ timestamps: true })
export class TotpEnrollment {
  @Prop({ type: String, required: true, unique: true, index: true })
  userId!: string;

  /** AES-256-GCM encrypted — secret never stored or logged in plaintext */
  @Prop({ type: String, required: true })
  encryptedSecret!: string;

  @Prop({ type: Boolean, default: false })
  confirmed!: boolean;

  /** backup codes as sha256 hashes — single-use enforced by deletion */
  @Prop({ type: [String], default: [] })
  backupCodeHashes!: string[];
}

export type TotpEnrollmentDocument = HydratedDocument<TotpEnrollment>;
export const TotpEnrollmentSchema = SchemaFactory.createForClass(TotpEnrollment);

@Schema({ timestamps: true })
export class EmailOtp {
  @Prop({ type: String, required: true, index: true })
  userId!: string;

  @Prop({ type: String, required: true })
  codeHash!: string;

  @Prop({ type: Date, required: true, index: { expireAfterSeconds: 0 } })
  expiresAt!: Date;

  @Prop({ type: Number, default: 0 })
  attempts!: number;

  @Prop({ type: Boolean, default: false })
  locked!: boolean;
}

export type EmailOtpDocument = HydratedDocument<EmailOtp>;
export const EmailOtpSchema = SchemaFactory.createForClass(EmailOtp);
