import {
  Body, Controller, Delete, Get, Param, Put, Query, UnprocessableEntityException, UseGuards
} from '@nestjs/common';
import { z, ZodError } from 'zod';
import { AuthGuard, AuthUser, CurrentUser } from '../auth/guards';
import { ProgressKind } from './progress.schema';
import { ProgressService } from './progress.service';

/** serialized value cap — generous enough for whiteboard scenes, small enough to bound abuse */
const VALUE_CAP_BYTES = 900_000;

const valueSchemas: Record<ProgressKind, z.ZodTypeAny> = {
  [ProgressKind.QUESTION_DONE]: z.object({ done: z.literal(true) }).strict(),
  [ProgressKind.TOPIC_STATUS]: z.object({ status: z.enum(['learning', 'done']) }).strict(),
  [ProgressKind.SCENARIO_COMPLETE]: z.object({ done: z.literal(true) }).strict(),
  [ProgressKind.SCENARIO_CHECKLIST]: z.object({ checked: z.array(z.number().int().nonnegative()).max(100) }).strict(),
  [ProgressKind.WHITEBOARD]: z.object({
    elements: z.array(z.unknown()).max(2000),
    appState: z.record(z.string(), z.unknown()).optional(),
    files: z.record(z.string(), z.unknown()).optional()
  }).strict()
};

const putSchema = z.object({ value: z.record(z.string(), z.unknown()) });

function kindOf(raw: string): ProgressKind {
  if ((Object.values(ProgressKind) as string[]).includes(raw)) return raw as ProgressKind;
  throw new UnprocessableEntityException({ message: 'unknown progress kind', kind: raw });
}

function keyOf(raw: string): string {
  const key = decodeURIComponent(raw);
  if (!key || key.length > 300) throw new UnprocessableEntityException({ message: 'invalid progress key' });
  return key;
}

@Controller('me/progress')
@UseGuards(AuthGuard)
export class ProgressController {
  constructor(private readonly progress: ProgressService) {}

  @Get()
  list(@CurrentUser() user: AuthUser, @Query('kind') kind?: string) {
    return this.progress.list(user, kind ? kindOf(kind) : undefined);
  }

  @Put(':kind/:key')
  async put(@CurrentUser() user: AuthUser, @Param('kind') rawKind: string, @Param('key') rawKey: string, @Body() body: unknown) {
    const kind = kindOf(rawKind);
    const key = keyOf(rawKey);
    let value: Record<string, unknown>;
    try {
      const parsed = putSchema.parse(body);
      value = valueSchemas[kind].parse(parsed.value) as Record<string, unknown>;
    } catch (err) {
      if (err instanceof ZodError) {
        throw new UnprocessableEntityException({ message: 'validation failed', issues: err.issues });
      }
      throw err;
    }
    if (Buffer.byteLength(JSON.stringify(value), 'utf8') > VALUE_CAP_BYTES) {
      throw new UnprocessableEntityException({ message: 'value too large', cap: VALUE_CAP_BYTES });
    }
    return this.progress.upsert(user, kind, key, value);
  }

  @Delete(':kind/:key')
  remove(@CurrentUser() user: AuthUser, @Param('kind') rawKind: string, @Param('key') rawKey: string) {
    return this.progress.remove(user, kindOf(rawKind), keyOf(rawKey));
  }
}
