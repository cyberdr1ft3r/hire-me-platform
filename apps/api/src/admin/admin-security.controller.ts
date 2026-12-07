import { Controller, Get, Inject, Param, Query, Req, UseGuards } from '@nestjs/common';
import {
  AdminRoleNameSchema,
  AdminUserStatusSchema,
  AdminSetupActionSchema,
  AdminSignInActionSchema,
  AdminSecurityCapabilitiesSchema,
  AdminSecurityQuerySchema,
  AdminSecurityResponseSchema,
  AdminSecurityViewSchema,
  type AdminSecurityResponse,
} from '@hire-me/contracts';
import { AuthGuard } from '../auth/auth.guard.js';
import type { RequestWithUser } from '../auth/auth.types.js';
import { PermissionGuard } from '../auth/permission.guard.js';
import { RequirePermissions } from '../auth/permissions.decorator.js';
import {
  RoleName,
  UserStatus,
  UserType,
  type Prisma,
} from '../persistence/prisma/generated-client.js';
import { PrismaService } from '../persistence/prisma/prisma.service.js';
import { ADMIN_PERMISSIONS } from './admin.constants.js';
import { badRequest, forbidden } from './admin.errors.js';

const pageSize = 25;
const utc = (day: string) => new Date(day + 'T00:00:00.000Z');
function nextDay(day: string) {
  const date = utc(day);
  date.setUTCDate(date.getUTCDate() + 1);
  return date;
}

@Controller('v1/admin/security')
@UseGuards(AuthGuard, PermissionGuard)
export class AdminSecurityController {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  private async canView(userId: string) {
    return Boolean(
      await this.prisma.userRole.findFirst({
        where: {
          userId,
          archivedAt: null,
          user: { userType: UserType.INTERNAL, status: UserStatus.ACTIVE, archivedAt: null },
          role: { name: RoleName.SUPER_ADMIN, status: 'ACTIVE', archivedAt: null },
        },
        select: { userId: true },
      }),
    );
  }

  @Get('capabilities')
  @RequirePermissions(ADMIN_PERMISSIONS.USERS_VIEW)
  async capabilities(@Req() request: RequestWithUser) {
    return AdminSecurityCapabilitiesSchema.parse({ canView: await this.canView(request.user!.id) });
  }

  @Get(':view')
  @RequirePermissions(ADMIN_PERMISSIONS.USERS_VIEW)
  async list(
    @Req() request: RequestWithUser,
    @Param('view') view: string,
    @Query() query: unknown,
  ) {
    if (!(await this.canView(request.user!.id))) {
      throw forbidden(
        'ADMIN_SECURITY_ACCESS_DENIED',
        'Security history is limited to super administrators.',
      );
    }
    const mode = AdminSecurityViewSchema.safeParse(view);
    const filters = AdminSecurityQuerySchema.safeParse(query);
    if (!mode.success || !filters.success) {
      throw badRequest('INVALID_ADMIN_SECURITY_FILTER', 'Invalid security history filters.');
    }
    const audit = mode.data === 'audit';
    const { from, to, person, cursor, action } = filters.data;
    const actions = audit
      ? [...AdminSetupActionSchema.options]
      : [...AdminSignInActionSchema.options];
    if (action && !actions.some((item) => item === action)) {
      throw badRequest('INVALID_ADMIN_SECURITY_FILTER', 'Event type does not belong to this view.');
    }

    const name: Prisma.UserWhereInput | undefined = person
      ? { displayName: { contains: person, mode: 'insensitive' } }
      : undefined;
    const filtersWhere: Prisma.AuditLogWhereInput = {
      action: action ?? { in: actions },
      ...(from || to
        ? { createdAt: { ...(from ? { gte: utc(from) } : {}), ...(to ? { lt: nextDay(to) } : {}) } }
        : {}),
      AND: [
        ...(audit
          ? []
          : [
              {
                OR: [
                  { targetUser: { is: { userType: UserType.INTERNAL } } },
                  { targetUserId: null, action: 'auth.login.failed' },
                ],
              },
            ]),
        ...(name ? [audit ? { actor: { is: name } } : { targetUser: { is: name } }] : []),
      ],
    };

    let range: Prisma.AuditLogWhereInput | undefined;
    if (cursor) {
      const anchor = await this.prisma.auditLog.findFirst({
        where: { AND: [filtersWhere, { id: cursor }] },
        select: { createdAt: true, id: true },
      });
      if (!anchor) throw badRequest('INVALID_ADMIN_SECURITY_CURSOR', 'Reload security history.');
      range = {
        OR: [
          { createdAt: { lt: anchor.createdAt } },
          { createdAt: anchor.createdAt, id: { lt: anchor.id } },
        ],
      };
    }
    const records = await this.prisma.auditLog.findMany({
      where: range ? { AND: [filtersWhere, range] } : filtersWhere,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: pageSize + 1,
      select: {
        id: true,
        action: true,
        createdAt: true,
        metadataSummary: true,
        actor: { select: { displayName: true } },
        targetUser: { select: { displayName: true } },
      },
    });
    const events = records.slice(0, pageSize).map((row) => {
      const role =
        row.action === 'admin.user.role_assigned' || row.action === 'admin.user.role_removed'
          ? /^Role (?:assigned|removed): ([A-Z_]+)\.$/.exec(row.metadataSummary ?? '')?.[1]
          : undefined;
      const status =
        row.action === 'admin.user.status_updated'
          ? /^User status changed to ([A-Z_]+)\.$/.exec(row.metadataSummary ?? '')?.[1]
          : undefined;
      return {
        id: row.id,
        action: row.action,
        occurredAt: row.createdAt.toISOString(),
        actorName: audit ? (row.actor?.displayName ?? null) : null,
        targetName: row.targetUser?.displayName ?? null,
        roleName: AdminRoleNameSchema.safeParse(role).data ?? null,
        status: AdminUserStatusSchema.safeParse(status).data ?? null,
      };
    });
    return AdminSecurityResponseSchema.parse({
      events,
      nextCursor: records.length > pageSize ? (events.at(-1)?.id ?? null) : null,
    }) satisfies AdminSecurityResponse;
  }
}
