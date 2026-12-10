import { Module } from '@nestjs/common';

import { AdminAuditService } from './admin-audit.service.js';
import { AdminController } from './admin.controller.js';
import { AdminSecurityController } from './admin-security.controller.js';
import { AdminService } from './admin.service.js';
import { StaffAccountController } from './staff-account.controller.js';
import { StaffAccountService } from './staff-account.service.js';
import { BillingSettingsService } from './billing-settings.service.js';
import { AuthModule } from '../auth/auth.module.js';
import { PrismaModule } from '../persistence/prisma/prisma.module.js';

@Module({
  imports: [AuthModule, PrismaModule],
  controllers: [AdminController, StaffAccountController, AdminSecurityController],
  providers: [AdminAuditService, AdminService, BillingSettingsService, StaffAccountService],
  exports: [BillingSettingsService],
})
export class AdminModule {}
