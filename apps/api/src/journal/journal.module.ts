import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PrismaModule } from '../persistence/prisma/prisma.module.js';
import { JournalController } from './journal.controller.js';

@Module({ imports: [AuthModule, PrismaModule], controllers: [JournalController] })
export class JournalModule {}
