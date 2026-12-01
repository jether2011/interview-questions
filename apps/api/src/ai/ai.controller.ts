import { Body, Controller, Get, Inject, Post, UseGuards } from '@nestjs/common';
import { AuthGuard, CurrentUser, AuthUser } from '../auth/guards';
import { EntitlementGuard, RequiresPlan } from '../billing/entitlement.guard';
import { AiService } from './ai.service';
import { AiProvider } from './ai-provider';

@Controller('ai')
@UseGuards(AuthGuard, EntitlementGuard)
export class AiController {
  constructor(
    @Inject(AiService) private readonly ai: AiService,
    @Inject(AiProvider) private readonly provider: AiProvider
  ) {}

  @Get('usage')
  @RequiresPlan('premium')
  usage(@CurrentUser() user: AuthUser) {
    return this.ai.usage(user.tenantId);
  }

  @Post('evaluate')
  @RequiresPlan('premium')
  evaluate(
    @CurrentUser() user: AuthUser,
    @Body() body: { question?: string; canonicalAnswer?: string; transcript?: string }
  ) {
    if (!body?.question || !body?.canonicalAnswer || !body?.transcript) {
      return { error: 'question, canonicalAnswer and transcript are required' };
    }
    return this.ai.evaluateAnswer(user.tenantId, body.question, body.canonicalAnswer, body.transcript);
  }

  @Post('generate-questions')
  @RequiresPlan('premium')
  generate(@CurrentUser() user: AuthUser, @Body() body: { topic?: string; objective?: string }) {
    if (!body?.topic || !body?.objective) {
      return { error: 'topic and objective are required' };
    }
    return this.ai.generateQuestions(user.tenantId, body.topic, body.objective);
  }

  @Post('narration-script')
  @RequiresPlan('premium')
  narration(@CurrentUser() user: AuthUser, @Body() body: { lessonTitle?: string; steps?: Array<{ title: string }> }) {
    if (!body?.lessonTitle || !Array.isArray(body?.steps)) {
      return { error: 'lessonTitle and steps are required' };
    }
    return this.ai.generateNarrationScript(user.tenantId, body.lessonTitle, body.steps);
  }
}
