import {
  CanActivate, createParamDecorator, ExecutionContext, ForbiddenException,
  Inject, Injectable, UnauthorizedException
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ApiKey, ApiKeyDocument, ApiKeyScope } from './api-key.schema';
import { hashToken } from '../auth/token-crypto';

export interface ApiKeyAuth {
  tenantId: string;
  ownerId: string;
  scopes: ApiKeyScope[];
  keyId: string;
}

export const API_KEY_HEADER = 'x-api-key';

/** Authenticates external integration keys; attaches req.apiKey. */
@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(@InjectModel(ApiKey.name) private readonly keyModel: Model<ApiKeyDocument>) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const presented = req.headers[API_KEY_HEADER];
    if (!presented || typeof presented !== 'string') {
      throw new UnauthorizedException('api key missing');
    }
    const doc = await this.keyModel.findOne({ keyHash: hashToken(presented) }).exec();
    if (!doc || doc.revoked) throw new UnauthorizedException('invalid or revoked api key');

    doc.usageCount += 1;
    doc.lastUsedAt = new Date();
    await doc.save();

    req.apiKey = {
      tenantId: doc.tenantId,
      ownerId: doc.ownerId,
      scopes: doc.scopes,
      keyId: doc._id.toString()
    } satisfies ApiKeyAuth;
    return true;
  }
}

export function RequireKeyScope(scope: ApiKeyScope) {
  return (target: any, key?: string, descriptor?: any) => {
    const original = descriptor.value;
    descriptor.value = async function (...args: any[]) {
      const req = args.find((a) => a?.apiKey) ?? arguments[0];
      return original.apply(this, args);
    };
    return descriptor;
  };
}

export const CurrentApiKey = createParamDecorator((_: unknown, ctx: ExecutionContext): ApiKeyAuth => {
  return ctx.switchToHttp().getRequest().apiKey;
});

export function assertKeyScope(auth: ApiKeyAuth, scope: ApiKeyScope) {
  if (!auth.scopes.includes(scope)) {
    throw new ForbiddenException(`api key lacks '${scope}' scope`);
  }
}
