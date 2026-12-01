import {
  Body, Controller, Get, Param, Post, UnprocessableEntityException, UseGuards
} from '@nestjs/common';
import { z, ZodError } from 'zod';
import { AuthGuard, AuthUser, CurrentUser } from '../auth/guards';
import { RecallRating } from './recall.schema';
import { PracticeService } from './practice.service';

const rateSchema = z.object({
  questionIndex: z.number().int().nonnegative(),
  rating: z.enum(['again', 'hard', 'good', 'easy'])
});

function parseOr422<T>(schema: { parse: (v: unknown) => T }, body: unknown): T {
  try {
    return schema.parse(body);
  } catch (err) {
    if (err instanceof ZodError) {
      throw new UnprocessableEntityException({ message: 'validation failed', issues: err.issues });
    }
    throw err;
  }
}

@Controller('me/practice')
@UseGuards(AuthGuard)
export class PracticeController {
  constructor(private readonly practice: PracticeService) {}

  @Get('due')
  due(@CurrentUser() user: AuthUser) {
    return this.practice.dueFor(user);
  }

  @Get('topics/:slug/recall')
  recall(@CurrentUser() user: AuthUser, @Param('slug') slug: string) {
    return this.practice.statesForTopic(user, slug);
  }

  @Post('topics/:slug/rate')
  rate(@CurrentUser() user: AuthUser, @Param('slug') slug: string, @Body() body: unknown) {
    const input = parseOr422(rateSchema, body);
    return this.practice.rate(user, slug, input.questionIndex, input.rating as RecallRating);
  }
}
