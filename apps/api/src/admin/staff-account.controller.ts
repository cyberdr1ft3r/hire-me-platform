import { Body, Controller, HttpCode, Inject, Post, Req } from '@nestjs/common';
import { StaffPasswordCompletionSchema } from '@hire-me/contracts';
import type { RequestWithUser } from '../auth/auth.types.js';
import { RateLimitService } from '../auth/rate-limit.service.js';
import { badRequest } from './admin.errors.js';
import { StaffAccountService } from './staff-account.service.js';

@Controller('v1/staff-account')
export class StaffAccountController {
  constructor(
    @Inject(StaffAccountService) private readonly staff: StaffAccountService,
    @Inject(RateLimitService) private readonly rateLimit: RateLimitService,
  ) {}

  @Post('complete')
  @HttpCode(200)
  async complete(@Req() request: RequestWithUser, @Body() body: unknown) {
    this.rateLimit.assertAllowed(
      'staff-credential:' + (request.ip ?? request.socket?.remoteAddress ?? 'unknown'),
      12,
    );
    const parsed = StaffPasswordCompletionSchema.safeParse(body);
    if (!parsed.success) throw badRequest('INVALID_STAFF_LINK', 'Check the link and password.');
    await this.staff.complete(parsed.data);
    return { status: 'ok' };
  }
}
