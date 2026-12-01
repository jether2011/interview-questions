import { BadRequestException, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { TotpEnrollment, TotpEnrollmentDocument, EmailOtp, EmailOtpDocument } from './totp.schema';
import {
  generateTotpSecret, verifyTotp, otpauthUri, generateBackupCodes,
  encryptSecret, decryptSecret
} from './totp';
import { hashToken, generateOpaqueToken } from '../auth/token-crypto';
import { MailerService } from '../mailer/mailer.service';

const MAX_OTP_ATTEMPTS = 5;
const OTP_TTL_MS = 10 * 60 * 1000;

@Injectable()
export class TotpService {
  constructor(
    @InjectModel(TotpEnrollment.name) private readonly enrollModel: Model<TotpEnrollmentDocument>,
    @InjectModel(EmailOtp.name) private readonly otpModel: Model<EmailOtpDocument>,
    @Inject(MailerService) private readonly mailer: MailerService
  ) {}

  /** enrollment step 1: mint secret, return otpauth uri for QR rendering */
  async startEnrollment(userId: string, email: string) {
    const secret = generateTotpSecret();
    await this.enrollModel.updateOne(
      { userId },
      { $set: { encryptedSecret: encryptSecret(secret), confirmed: false, backupCodeHashes: [] } },
      { upsert: true }
    ).exec();
    // secret returned once for QR — stored encrypted, never logged
    return { otpauthUrl: otpauthUri(secret, email), secret };
  }

  /** enrollment step 2: user proves possession with a valid code → confirmed + backup codes */
  async confirmEnrollment(userId: string, code: string) {
    const doc = await this.enrollModel.findOne({ userId }).exec();
    if (!doc) throw new BadRequestException('enrollment not started');
    const secret = decryptSecret(doc.encryptedSecret);
    if (!verifyTotp(secret, code)) throw new UnauthorizedException('invalid code');

    const backupCodes = generateBackupCodes();
    doc.confirmed = true;
    doc.backupCodeHashes = backupCodes.map(hashToken);
    await doc.save();
    // plaintext codes shown exactly once
    return { confirmed: true, backupCodes };
  }

  async status(userId: string) {
    const doc = await this.enrollModel.findOne({ userId }).lean().exec();
    return { enrolled: !!doc?.confirmed, backupCodesRemaining: doc?.backupCodeHashes.length ?? 0 };
  }

  /** login challenge: TOTP code or single-use backup code */
  async verifyChallenge(userId: string, code: string): Promise<boolean> {
    const doc = await this.enrollModel.findOne({ userId }).exec();
    if (!doc?.confirmed) return true; // not enrolled — no challenge required yet

    const secret = decryptSecret(doc.encryptedSecret);
    if (verifyTotp(secret, code)) return true;

    // backup code path — single-use enforced by removal
    const hash = hashToken(code);
    const idx = doc.backupCodeHashes.indexOf(hash);
    if (idx !== -1) {
      doc.backupCodeHashes.splice(idx, 1);
      await doc.save();
      return true;
    }
    return false;
  }

  /** E10-S2 — email OTP fallback: TTL expiry + brute-force cap */
  async sendEmailOtp(userId: string, email: string): Promise<void> {
    const code = generateOpaqueToken().slice(0, 8).toUpperCase().replace(/[^A-Z0-9]/g, '4').slice(0, 6);
    const numeric = Array.from({ length: 6 }, () => Math.floor(Math.random() * 10)).join('');
    const finalCode = code.length === 6 ? code : numeric;
    await this.otpModel.updateOne(
      { userId },
      { $set: { codeHash: hashToken(finalCode), expiresAt: new Date(Date.now() + OTP_TTL_MS), attempts: 0, locked: false } },
      { upsert: true }
    ).exec();
    await this.mailer.send(email, 'Your JInterview Lab sign-in code', `code: ${finalCode} (valid 10 minutes)`);
  }

  async verifyEmailOtp(userId: string, code: string): Promise<boolean> {
    const doc = await this.otpModel.findOne({ userId }).exec();
    if (!doc || doc.locked) return false;
    if (doc.expiresAt.getTime() < Date.now()) return false;

    doc.attempts += 1;
    if (doc.attempts > MAX_OTP_ATTEMPTS) {
      doc.locked = true;
      await doc.save();
      return false;
    }

    if (doc.codeHash === hashToken(code)) {
      await this.otpModel.deleteOne({ userId }).exec(); // single-use
      return true;
    }
    await doc.save();
    return false;
  }
}
