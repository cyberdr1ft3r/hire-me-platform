import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  Header,
  Inject,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { z } from 'zod';

import { AuthGuard } from '../auth/auth.guard.js';
import type { RequestWithUser } from '../auth/auth.types.js';
import { PrismaService } from '../persistence/prisma/prisma.service.js';

const journalInput = z
  .object({
    content: z
      .string()
      .max(10000)
      .refine((value) => !value.includes('\u0000')),
  })
  .strict();
const journalSelect = { content: true, updatedAt: true } as const;

/** Private scratchpad. No endpoint accepts an owner identifier from the client. */
@Controller('v1/journal')
@UseGuards(AuthGuard)
export class JournalController {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  private async owner(request: RequestWithUser): Promise<string> {
    const id = request.user!.id;
    const user = await this.prisma.user.findFirst({
      where: { id, userType: 'INTERNAL', status: 'ACTIVE', archivedAt: null },
      select: { id: true },
    });
    if (!user) throw new ForbiddenException();
    return user.id;
  }

  @Get()
  @Header('Cache-Control', 'no-store')
  async read(@Req() request: RequestWithUser) {
    const ownerId = await this.owner(request);
    return (
      (await this.prisma.staffJournal.findUnique({
        where: { ownerId },
        select: journalSelect,
      })) ?? { content: '', updatedAt: null }
    );
  }

  @Put()
  @Header('Cache-Control', 'no-store')
  async save(@Req() request: RequestWithUser, @Body() body: unknown) {
    const ownerId = await this.owner(request);
    const parsed = journalInput.safeParse(body);
    if (!parsed.success) throw new BadRequestException('Invalid journal content.');
    const { content } = parsed.data;
    return this.prisma.staffJournal.upsert({
      where: { ownerId },
      create: { ownerId, content },
      update: { content },
      select: journalSelect,
    });
  }
}
