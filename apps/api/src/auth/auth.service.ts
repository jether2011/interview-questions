import { Inject, Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import { Model, Types } from 'mongoose';
import * as argon2 from 'argon2';
import { randomUUID } from 'node:crypto';
import { UsersService } from '../users/users.service';
import { UserDocument, UserRole } from '../users/user.schema';
import { RefreshToken, RefreshTokenDocument } from './refresh-token.schema';
import { PasswordResetToken, PasswordResetTokenDocument } from './password-reset.schema';
import { MailerService } from '../mailer/mailer.service';
import { EmailEventsService } from '../email/email-events.service';
import { generateOpaqueToken, hashToken } from './token-crypto';

const ACCESS_TTL_SECONDS = 15 * 60;
const REFRESH_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const RESET_TTL_MS = 60 * 60 * 1000;

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(UsersService) private readonly users: UsersService,
    @Inject(JwtService) private readonly jwt: JwtService,
    @Inject(MailerService) private readonly mailer: MailerService,
    @Inject(EmailEventsService) private readonly emailEvents: EmailEventsService,
    @InjectModel(RefreshToken.name) private readonly refreshModel: Model<RefreshTokenDocument>,
    @InjectModel(PasswordResetToken.name) private readonly resetModel: Model<PasswordResetTokenDocument>
  ) {}

  private signAccess(user: UserDocument): string {
    return this.jwt.sign(
      { sub: user._id.toString(), role: user.role, tenantId: user.tenantId },
      { expiresIn: ACCESS_TTL_SECONDS }
    );
  }

  private async issueRefresh(user: UserDocument, familyId?: string): Promise<string> {
    const token = generateOpaqueToken();
    await this.refreshModel.create({
      tokenHash: hashToken(token),
      userId: user._id,
      familyId: familyId ?? randomUUID(),
      expiresAt: new Date(Date.now() + REFRESH_TTL_MS)
    });
    return token;
  }

  async issuePair(user: UserDocument): Promise<TokenPair> {
    return { accessToken: this.signAccess(user), refreshToken: await this.issueRefresh(user) };
  }

  async register(email: string, password: string): Promise<UserDocument> {
    const existing = await this.users.findByEmail(email);
    if (existing) throw new ConflictException('email already registered');
    const passwordHash = await argon2.hash(password, { type: argon2.argon2id });
    const verifyToken = generateOpaqueToken();
    const user = await this.users.create({
      email,
      passwordHash,
      emailVerificationTokenHash: hashToken(verifyToken),
      emailVerificationExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
    });
    await this.mailer.send(email, 'Verify your JInterview Lab account', `verification token: ${verifyToken}`);
    await this.emailEvents.onUserRegistered(email).catch(() => undefined);
    return user;
  }

  /** ADMIN_EMAILS promotion happens at first login, not registration. */
  async login(email: string, password: string): Promise<{ user: UserDocument; pair: TokenPair }> {
    const user = await this.users.findByEmail(email);
    if (!user) {
      // equalize timing against user-enumeration
      await argon2.hash('dummy-password-for-timing', { type: argon2.argon2id });
      throw new UnauthorizedException('invalid credentials');
    }
    const ok = await argon2.verify(user.passwordHash, password).catch(() => false);
    if (!ok) throw new UnauthorizedException('invalid credentials');

    const admins = (process.env.ADMIN_EMAILS ?? '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
    if (admins.includes(user.email) && user.role !== UserRole.ADMIN) {
      user.role = UserRole.ADMIN;
      await user.save();
    }
    return { user, pair: await this.issuePair(user) };
  }

  /**
   * Rotate: the presented token must exist, be unexpired, unrevoked and not
   * previously rotated. Presenting a rotated token = theft → kill the family.
   */
  async rotate(presentedToken: string): Promise<TokenPair> {
    const doc = await this.refreshModel.findOne({ tokenHash: hashToken(presentedToken) }).exec();
    if (!doc) throw new UnauthorizedException('invalid refresh token');

    if (doc.rotated || doc.revoked) {
      await this.refreshModel.updateMany({ familyId: doc.familyId }, { revoked: true }).exec();
      throw new UnauthorizedException('refresh token reuse detected — session family revoked');
    }
    if (doc.expiresAt.getTime() < Date.now()) {
      throw new UnauthorizedException('refresh token expired');
    }

    doc.rotated = true;
    await doc.save();

    const user = await this.users.findById(doc.userId.toString());
    if (!user) throw new UnauthorizedException('user no longer exists');

    return {
      accessToken: this.signAccess(user),
      refreshToken: await this.issueRefresh(user, doc.familyId)
    };
  }

  async logout(presentedToken: string): Promise<void> {
    await this.refreshModel.updateOne({ tokenHash: hashToken(presentedToken) }, { revoked: true }).exec();
  }

  async requestPasswordReset(email: string): Promise<void> {
    const user = await this.users.findByEmail(email);
    // Never reveal whether the account exists.
    if (!user) return;
    const token = generateOpaqueToken();
    await this.resetModel.create({
      tokenHash: hashToken(token),
      userId: user._id,
      expiresAt: new Date(Date.now() + RESET_TTL_MS)
    });
    await this.mailer.send(user.email, 'Reset your JInterview Lab password', `reset token: ${token}`);
  }

  async confirmPasswordReset(token: string, newPassword: string): Promise<void> {
    const doc = await this.resetModel.findOne({ tokenHash: hashToken(token) }).exec();
    if (!doc || doc.used || doc.expiresAt.getTime() < Date.now()) {
      throw new UnauthorizedException('invalid or expired reset token');
    }
    doc.used = true; // single-use enforced
    await doc.save();
    const passwordHash = await argon2.hash(newPassword, { type: argon2.argon2id });
    await this.users.updatePassword(doc.userId.toString(), passwordHash);
    // kill all live sessions after a password change
    await this.refreshModel.updateMany({ userId: new Types.ObjectId(doc.userId.toString()) }, { revoked: true }).exec();
  }
}
