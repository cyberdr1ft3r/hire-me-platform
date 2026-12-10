import { Module } from '@nestjs/common';

import { AccountingModule } from './accounting/accounting.module.js';
import { AgendaModule } from './agenda/agenda.module.js';
import { AdminModule } from './admin/admin.module.js';
import { AuthModule } from './auth/auth.module.js';
import { CandidatesModule } from './candidates/candidates.module.js';
import { ClientPortalModule } from './client-portal/client-portal.module.js';
import { ClientsModule } from './clients/clients.module.js';
import { CommercialModule } from './commercial/commercial.module.js';
import { DocumentGenerationModule } from './document-generation/document-generation.module.js';
import { DocumentSigningModule } from './document-signing/document-signing.module.js';
import { DocumentsModule } from './documents/documents.module.js';
import { HealthController } from './health/health.controller.js';
import { JournalModule } from './journal/journal.module.js';
import { MeetingsModule } from './meetings/meetings.module.js';
import { MessagingModule } from './messaging/messaging.module.js';
import { MissionsModule } from './missions/missions.module.js';
import { PublicApplicationsModule } from './public-applications/public-applications.module.js';
import { ReportingModule } from './reporting/reporting.module.js';
import { TasksModule } from './tasks/tasks.module.js';
import { TrainingModule } from './training/training.module.js';

@Module({
  imports: [
    AccountingModule,
    AdminModule,
    AuthModule,
    CandidatesModule,
    ClientsModule,
    ClientPortalModule,
    CommercialModule,
    DocumentsModule,
    DocumentGenerationModule,
    DocumentSigningModule,
    JournalModule,
    MeetingsModule,
    MessagingModule,
    MissionsModule,
    AgendaModule,
    PublicApplicationsModule,
    ReportingModule,
    TasksModule,
    TrainingModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
