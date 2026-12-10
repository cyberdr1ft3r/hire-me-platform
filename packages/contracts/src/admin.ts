import { z } from 'zod';

const OptionalBillingTextSchema = z.string().trim().min(1).max(1000).nullable();

export const CompanyBillingSettingsSchema = z.object({
  sellerLegalName: OptionalBillingTextSchema,
  sellerLegalForm: OptionalBillingTextSchema,
  sellerCapital: OptionalBillingTextSchema,
  sellerAddress: OptionalBillingTextSchema,
  sellerIce: OptionalBillingTextSchema,
  sellerTaxId: OptionalBillingTextSchema,
  sellerRegistrationNumber: OptionalBillingTextSchema,
  sellerPatente: OptionalBillingTextSchema,
  sellerPhone: OptionalBillingTextSchema,
  sellerEmail: z.string().trim().email().max(254).nullable(),
  sellerWebsite: z.string().trim().url().max(500).nullable(),
  paymentTerms: OptionalBillingTextSchema,
  paymentMethod: OptionalBillingTextSchema,
  bankDetails: OptionalBillingTextSchema,
  invoicePrefix: z
    .string()
    .trim()
    .regex(/^[A-Z][A-Z0-9]{1,9}$/)
    .nullable(),
  invoiceDigits: z.number().int().min(3).max(8).nullable(),
  invoiceNumberingEnabled: z.boolean(),
  updatedAt: z.string().datetime().nullable(),
});

export const CompanyBillingSettingsResponseSchema = z.object({
  settings: CompanyBillingSettingsSchema,
});

export const CompanyBillingSettingsUpdateRequestSchema = CompanyBillingSettingsSchema.omit({
  updatedAt: true,
}).superRefine((value, context) => {
  if (value.invoiceNumberingEnabled && (!value.invoicePrefix || !value.invoiceDigits)) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'A prefix and digit width are required before invoice numbering can be enabled.',
      path: ['invoiceNumberingEnabled'],
    });
  }
});

export const InvoiceNumberBaselineRequestSchema = z.object({
  year: z.number().int().min(2000).max(2200),
  highestExternalNumber: z.number().int().min(0),
  confirmed: z.literal(true),
});

export const InvoiceNumberSequenceSchema = z.object({
  prefix: z.string(),
  year: z.number().int(),
  digits: z.number().int(),
  lastNumber: z.number().int().nonnegative(),
  externalHighestNumber: z.number().int().nonnegative(),
  confirmedAt: z.string().datetime(),
});

export const InvoiceNumberSequenceResponseSchema = z.object({
  sequence: InvoiceNumberSequenceSchema,
});

export type CompanyBillingSettings = z.infer<typeof CompanyBillingSettingsSchema>;
export type CompanyBillingSettingsResponse = z.infer<typeof CompanyBillingSettingsResponseSchema>;
export type CompanyBillingSettingsUpdateRequest = z.infer<
  typeof CompanyBillingSettingsUpdateRequestSchema
>;
export type InvoiceNumberBaselineRequest = z.infer<typeof InvoiceNumberBaselineRequestSchema>;
export type InvoiceNumberSequenceResponse = z.infer<typeof InvoiceNumberSequenceResponseSchema>;

export const AdminUserStatusSchema = z.enum(['ACTIVE', 'SUSPENDED', 'ARCHIVED']);
export const AdminUserTypeSchema = z.enum(['INTERNAL', 'CLIENT', 'GUEST']);
export const AdminRoleNameSchema = z.enum([
  'SUPER_ADMIN',
  'ADMIN',
  'HR_MANAGER',
  'MANAGER',
  'TEAM_LEADER',
  'EMPLOYEE',
  'FINANCE_MANAGER',
  'GUEST',
  'CLIENT_USER',
]);
export const AdminRoleStatusSchema = z.enum(['ACTIVE', 'ARCHIVED']);
export const AdminPermissionStatusSchema = z.enum(['ACTIVE', 'DEPRECATED']);
export const AdminPermissionScopeTypeSchema = z.enum([
  'GLOBAL',
  'ALL_DATA',
  'TEAM',
  'ASSIGNED',
  'CLIENT',
  'EXPLICIT',
]);

export const AdminPermissionSchema = z.object({
  id: z.string().uuid(),
  code: z.string().min(1),
  description: z.string(),
  scopeType: AdminPermissionScopeTypeSchema,
  status: AdminPermissionStatusSchema,
});

export const AdminRoleSchema = z.object({
  id: z.string().uuid(),
  name: AdminRoleNameSchema,
  description: z.string(),
  status: AdminRoleStatusSchema,
  permissions: z.array(AdminPermissionSchema),
});

export const AdminRefreshSessionSummarySchema = z.object({
  id: z.string().uuid(),
  createdAt: z.string().datetime(),
  expiresAt: z.string().datetime(),
  lastUsedAt: z.string().datetime().nullable(),
  revokedAt: z.string().datetime().nullable(),
});

export const AdminUserSummarySchema = z.object({
  id: z.string().uuid(),
  displayName: z.string(),
  email: z.string().email(),
  normalizedEmail: z.string().email(),
  status: AdminUserStatusSchema,
  userType: AdminUserTypeSchema,
  locale: z.string(),
  lastLoginAt: z.string().datetime().nullable(),
  archivedAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  roles: z.array(AdminRoleNameSchema),
  effectivePermissions: z.array(z.string()),
  activeSessionCount: z.number().int().nonnegative(),
});

export const AdminUserDetailSchema = AdminUserSummarySchema.extend({
  sessions: z.array(AdminRefreshSessionSummarySchema),
});

export const AdminUserListResponseSchema = z.object({
  users: z.array(AdminUserSummarySchema),
  pagination: z.object({
    page: z.number().int().positive(),
    pageSize: z.number().int().positive(),
    total: z.number().int().nonnegative(),
  }),
});

export const AdminUserDetailResponseSchema = z.object({
  user: AdminUserDetailSchema,
});

export const AdminCreateUserRequestSchema = z.object({
  displayName: z.string().trim().min(1).max(120),
  email: z.string().email().max(254),
  initialPassword: z.string().min(12).max(256),
  locale: z.string().trim().min(2).max(12).default('en'),
});

export const AdminInviteUserRequestSchema = AdminCreateUserRequestSchema.omit({
  initialPassword: true,
}).strict();
export const StaffPasswordCompletionSchema = z.strictObject({
  token: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
  password: z.string().min(12).max(256),
});

export const AdminUpdateUserRequestSchema = z
  .object({
    displayName: z.string().trim().min(1).max(120).optional(),
    locale: z.string().trim().min(2).max(12).optional(),
  })
  .refine((value) => value.displayName !== undefined || value.locale !== undefined, {
    message: 'At least one editable field is required.',
  });

export const AdminAssignRoleRequestSchema = z.object({
  roleName: AdminRoleNameSchema,
});

export const AdminUpdateUserStatusRequestSchema = z.object({
  status: AdminUserStatusSchema,
});

export const AdminUserListQuerySchema = z.object({
  page: z.coerce.number().int().positive().max(500).default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().trim().max(120).optional(),
  status: AdminUserStatusSchema.optional(),
});

export const AdminRoleListResponseSchema = z.object({
  roles: z.array(AdminRoleSchema),
});

export const AdminPermissionListResponseSchema = z.object({
  permissions: z.array(AdminPermissionSchema),
});

export const AdminEffectivePermissionsResponseSchema = z.object({
  userId: z.string().uuid(),
  permissions: z.array(z.string()),
});

export const AdminSessionListResponseSchema = z.object({
  sessions: z.array(AdminRefreshSessionSummarySchema),
});

export type AdminUserStatus = z.infer<typeof AdminUserStatusSchema>;
export type AdminRoleName = z.infer<typeof AdminRoleNameSchema>;
export type AdminPermission = z.infer<typeof AdminPermissionSchema>;
export type AdminRole = z.infer<typeof AdminRoleSchema>;
export type AdminRefreshSessionSummary = z.infer<typeof AdminRefreshSessionSummarySchema>;
export type AdminUserSummary = z.infer<typeof AdminUserSummarySchema>;
export type AdminUserDetail = z.infer<typeof AdminUserDetailSchema>;
export type AdminUserListResponse = z.infer<typeof AdminUserListResponseSchema>;
export type AdminUserDetailResponse = z.infer<typeof AdminUserDetailResponseSchema>;
export type AdminCreateUserRequest = z.infer<typeof AdminCreateUserRequestSchema>;
export type AdminUpdateUserRequest = z.infer<typeof AdminUpdateUserRequestSchema>;
export type AdminAssignRoleRequest = z.infer<typeof AdminAssignRoleRequestSchema>;
export type AdminUpdateUserStatusRequest = z.infer<typeof AdminUpdateUserStatusRequestSchema>;
export type AdminUserListQuery = z.infer<typeof AdminUserListQuerySchema>;
export type AdminRoleListResponse = z.infer<typeof AdminRoleListResponseSchema>;
export type AdminPermissionListResponse = z.infer<typeof AdminPermissionListResponseSchema>;
export type AdminEffectivePermissionsResponse = z.infer<
  typeof AdminEffectivePermissionsResponseSchema
>;
export type AdminSessionListResponse = z.infer<typeof AdminSessionListResponseSchema>;

export const AdminUserActivityActionSchema = z.enum([
  'admin.user.created',
  'admin.user.updated',
  'admin.user.role_assigned',
  'admin.user.role_removed',
  'admin.user.status_updated',
  'admin.user.session_revoked',
  'admin.user.sessions_revoked',
  'admin.user.invitation_sent',
  'admin.user.reset_sent',
  'admin.user.password_set',
]);
export const AdminUserActivityResponseSchema = z.strictObject({
  events: z
    .array(
      z.strictObject({
        id: z.string().uuid(),
        action: AdminUserActivityActionSchema,
        occurredAt: z.string().datetime(),
        actorName: z.string().nullable(),
        roleName: AdminRoleNameSchema.nullable(),
        status: AdminUserStatusSchema.nullable(),
      }),
    )
    .max(25),
});
export type AdminUserActivityResponse = z.infer<typeof AdminUserActivityResponseSchema>;

export const AdminSetupActionSchema = z.enum([
  ...AdminUserActivityActionSchema.options,
  'admin.billing_settings.updated',
  'admin.invoice_number_baseline.confirmed',
]);
export const AdminSignInActionSchema = z.enum(['auth.login.succeeded', 'auth.login.failed']);
export const AdminSecurityActionSchema = z.enum([
  ...AdminSetupActionSchema.options,
  ...AdminSignInActionSchema.options,
]);
export const AdminSecurityViewSchema = z.enum(['audit', 'sign-ins']);
export const AdminSecurityCapabilitiesSchema = z.strictObject({ canView: z.boolean() });
export const AdminSecurityQuerySchema = z
  .strictObject({
    person: z.string().trim().min(1).max(120).optional(),
    action: AdminSecurityActionSchema.optional(),
    from: z.iso.date().optional(),
    to: z.iso.date().optional(),
    cursor: z.string().uuid().optional(),
  })
  .refine(({ from, to }) => !from || !to || from <= to);
export const AdminSecurityResponseSchema = z.strictObject({
  events: z
    .array(
      z.strictObject({
        id: z.string().uuid(),
        action: AdminSecurityActionSchema,
        occurredAt: z.string().datetime(),
        actorName: z.string().nullable(),
        targetName: z.string().nullable(),
        roleName: AdminRoleNameSchema.nullable(),
        status: AdminUserStatusSchema.nullable(),
      }),
    )
    .max(25),
  nextCursor: z.string().uuid().nullable(),
});
export type AdminSecurityQuery = z.infer<typeof AdminSecurityQuerySchema>;
export type AdminSecurityView = z.infer<typeof AdminSecurityViewSchema>;
export type AdminSecurityResponse = z.infer<typeof AdminSecurityResponseSchema>;
