import {
  AuthResponseSchema,
  HealthResponseSchema,
  MeetingDetailResponseSchema,
  MeResponseSchema,
  AgendaListQuerySchema,
  AgendaListResponseSchema,
  AdminEffectivePermissionsResponseSchema,
  AdminPermissionListResponseSchema,
  AdminRoleListResponseSchema,
  AdminSessionListResponseSchema,
  AdminUserDetailResponseSchema,
  AdminUserActivityResponseSchema,
  AdminSecurityCapabilitiesSchema,
  AdminSecurityResponseSchema,
  type AdminSecurityView,
  type AdminSecurityQuery,
  AdminInviteUserRequestSchema,
  AdminUserListResponseSchema,
  CompanyBillingSettingsResponseSchema,
  InvoiceNumberSequenceResponseSchema,
  ClientContactDetailResponseSchema,
  ClientContactListResponseSchema,
  ClientDetailResponseSchema,
  ClientListResponseSchema,
  CommercialContractCreateRequestSchema,
  CommercialContractDetailResponseSchema,
  CommercialContractListQuerySchema,
  CommercialContractListResponseSchema,
  CommercialContractStatusActionRequestSchema,
  CommercialPlacementOptionsQuerySchema,
  CommercialPlacementOptionsResponseSchema,
  FinancialMissionContextOptionsQuerySchema,
  FinancialMissionContextOptionsResponseSchema,
  CandidateDetailResponseSchema,
  DocumentContextOptionsResponseSchema,
  DocumentDetailResponseSchema,
  DocumentGenerationRequestSchema,
  DocumentGenerationResponseSchema,
  InvoiceDocumentGenerationRequestSchema,
  DocumentListResponseSchema,
  DocumentVersionListResponseSchema,
  InvoiceCancelRequestSchema,
  InvoiceCreateRequestSchema,
  InvoiceDetailResponseSchema,
  InvoiceIssueRequestSchema,
  InvoiceUpdateRequestSchema,
  InvoiceListQuerySchema,
  InvoiceListResponseSchema,
  CandidateEducationDetailResponseSchema,
  CandidateLanguageDetailResponseSchema,
  CandidateListResponseSchema,
  CandidateSkillDetailResponseSchema,
  CandidateWorkExperienceDetailResponseSchema,
  MissionAssignmentDetailResponseSchema,
  MissionAssignmentListQuerySchema,
  MissionAssignmentListResponseSchema,
  MissionAssignmentUserOptionsQuerySchema,
  MissionAssignmentUserOptionsResponseSchema,
  MissionCandidateDetailResponseSchema,
  MissionCandidateListResponseSchema,
  OfferDetailResponseSchema,
  OfferListResponseSchema,
  PlacementDetailResponseSchema,
  PurchaseOrderCreateRequestSchema,
  PurchaseOrderDetailResponseSchema,
  PurchaseOrderListQuerySchema,
  PurchaseOrderListResponseSchema,
  PurchaseOrderStatusActionRequestSchema,
  QuotationCreateRequestSchema,
  QuotationDetailResponseSchema,
  QuotationListQuerySchema,
  QuotationListResponseSchema,
  QuotationStatusActionRequestSchema,
  MissionDetailResponseSchema,
  InternalPublicApplicationListResponseSchema,
  InternalPublicOpportunityDetailResponseSchema,
  InterviewDetailResponseSchema,
  InterviewListQuerySchema,
  InterviewListResponseSchema,
  EvaluationDetailResponseSchema,
  EvaluationListQuerySchema,
  EvaluationListResponseSchema,
  MissionListResponseSchema,
  PublicApplicationSubmitResponseSchema,
  PublicOpportunityDetailResponseSchema,
  PublicOpportunityListResponseSchema,
  NotificationDetailResponseSchema,
  NotificationListQuerySchema,
  NotificationListResponseSchema,
  NotificationReadAllRequestSchema,
  NotificationReadAllResponseSchema,
  ReportingBreakdownsResponseSchema,
  ReportingDrilldownResponseSchema,
  ReportingPipelineResponseSchema,
  ReportingSummaryResponseSchema,
  ReportingTrendsResponseSchema,
  TaskAssignmentCreateRequestSchema,
  TaskAssignmentRemoveRequestSchema,
  TaskCommentCreateRequestSchema,
  TaskCommentDetailResponseSchema,
  TaskCommentUpdateRequestSchema,
  TaskCreateRequestSchema,
  TaskDetailResponseSchema,
  TaskFilterUserOptionsQuerySchema,
  TaskListResponseSchema,
  TaskListQuerySchema,
  TaskOwnerChangeRequestSchema,
  TaskReminderCreateRequestSchema,
  TaskReminderDetailResponseSchema,
  TaskReminderProcessResponseSchema,
  TaskReminderUpdateRequestSchema,
  TaskStatusChangeRequestSchema,
  TaskUpdateRequestSchema,
  TaskUserOptionsQuerySchema,
  TaskUserOptionsResponseSchema,
  type AgendaListResponse,
  type AuthResponse,
  type HealthResponse,
  type MeetingDetailResponse,
  type MeResponse,
  type AdminAssignRoleRequest,
  type AdminCreateUserRequest,
  type AdminEffectivePermissionsResponse,
  type AdminPermissionListResponse,
  type AdminRoleListResponse,
  type AdminSessionListResponse,
  type AdminUpdateUserRequest,
  type AdminUpdateUserStatusRequest,
  type AdminUserDetailResponse,
  type AdminUserListResponse,
  type CompanyBillingSettingsResponse,
  type CompanyBillingSettingsUpdateRequest,
  type InvoiceNumberBaselineRequest,
  type InvoiceNumberSequenceResponse,
  type ClientContactCreateRequest,
  type ClientContactDetailResponse,
  type ClientContactListResponse,
  type ClientContactStatusUpdateRequest,
  type ClientContactUpdateRequest,
  type ClientCreateRequest,
  type ClientDetailResponse,
  type ClientListResponse,
  type ClientStatusUpdateRequest,
  type ClientUpdateRequest,
  type CommercialContractCreateRequest,
  type CommercialContractDetailResponse,
  type CommercialContractListQuery,
  type CommercialContractListResponse,
  type CommercialContractStatusActionRequest,
  type CommercialPlacementOptionsQuery,
  type CommercialPlacementOptionsResponse,
  type FinancialMissionContextOptionsQuery,
  type FinancialMissionContextOptionsResponse,
  type CandidateCreateRequest,
  type DocumentContextOptionKind,
  type DocumentContextOptionsResponse,
  type DocumentCreateRequest,
  type DocumentDetailResponse,
  type DocumentListResponse,
  type DocumentUpdateRequest,
  type DocumentVersionCreateRequest,
  type DocumentVersionListResponse,
  type InvoiceCancelRequest,
  type InvoiceCreateRequest,
  type InvoiceDetailResponse,
  type InvoiceIssueRequest,
  type InvoiceUpdateRequest,
  type InvoiceListQuery,
  type InvoiceListResponse,
  type CandidateDetailResponse,
  type CandidateEducationCreateRequest,
  type CandidateEducationDetailResponse,
  type CandidateEducationUpdateRequest,
  type CandidateLanguageCreateRequest,
  type CandidateLanguageDetailResponse,
  type CandidateLanguageUpdateRequest,
  type CandidateListResponse,
  type CandidateSkillCreateRequest,
  type CandidateSkillDetailResponse,
  type CandidateSkillUpdateRequest,
  type CandidateStatusUpdateRequest,
  type CandidateUpdateRequest,
  type CandidateWorkExperienceCreateRequest,
  type CandidateWorkExperienceDetailResponse,
  type CandidateWorkExperienceUpdateRequest,
  type MissionAssignmentCreateRequest,
  type MissionAssignmentDetailResponse,
  type MissionAssignmentListQuery,
  type MissionAssignmentListResponse,
  type MissionAssignmentUpdateRequest,
  type MissionAssignmentUserOptionsQuery,
  type MissionAssignmentUserOptionsResponse,
  type MissionCandidateCreateRequest,
  type MissionCandidateDetailResponse,
  type MissionCandidateListResponse,
  type MissionCandidatePresentationRequest,
  type MissionCandidateTransferRequest,
  type MissionCandidateTransitionRequest,
  type OfferCreateRequest,
  type OfferDetailResponse,
  type OfferListResponse,
  type OfferMarkSentRequest,
  type OfferResponseRequest,
  type OfferReviseRequest,
  type OfferWithdrawRequest,
  type PlacementConfirmRequest,
  type PlacementCorrectRequest,
  type PlacementDetailResponse,
  type PurchaseOrderCreateRequest,
  type PurchaseOrderDetailResponse,
  type PurchaseOrderListQuery,
  type PurchaseOrderListResponse,
  type PurchaseOrderStatusActionRequest,
  type QuotationCreateRequest,
  type QuotationDetailResponse,
  type QuotationListQuery,
  type QuotationListResponse,
  type QuotationStatusActionRequest,
  type InternalPublicApplicationListResponse,
  type InternalPublicOpportunityDetailResponse,
  type InternalPublicOpportunityUpdateRequest,
  type InterviewScheduleRequest,
  type InterviewRescheduleRequest,
  type InterviewPostponeRequest,
  type InterviewCompletionRequest,
  type InterviewCancellationRequest,
  type InterviewParticipantCreateRequest,
  type InterviewDetailResponse,
  type InterviewListQuery,
  type InterviewListResponse,
  type EvaluationCreateRequest,
  type EvaluationUpdateRequest,
  type EvaluationDetailResponse,
  type EvaluationListQuery,
  type EvaluationListResponse,
  type MissionClosureRequest,
  type MissionCreateRequest,
  type MissionDetailResponse,
  type MissionLeadRecruiterRequest,
  type MissionListResponse,
  type MissionStatusUpdateRequest,
  type MissionUpdateRequest,
  type PublicApplicationSubmitRequest,
  type PublicApplicationSubmitResponse,
  type PublicOpportunityDetailResponse,
  type PublicOpportunityListResponse,
  type NotificationDetailResponse,
  type NotificationListResponse,
  type NotificationListQuery,
  type NotificationReadAllRequest,
  type NotificationReadAllResponse,
  type ReportingBreakdownsResponse,
  type ReportingDrilldownResponse,
  type ReportingFilterQuery,
  type ReportingPipelineResponse,
  type ReportingSummaryResponse,
  type ReportingTrendsResponse,
  type TaskAssignmentCreateRequest,
  type TaskAssignmentRemoveRequest,
  type TaskCommentCreateRequest,
  type TaskCommentDetailResponse,
  type TaskCommentUpdateRequest,
  type TaskCreateRequest,
  type TaskDetailResponse,
  type TaskFilterUserOptionsQuery,
  type TaskListResponse,
  type TaskListQuery,
  type TaskOwnerChangeRequest,
  type TaskReminderCreateRequest,
  type TaskReminderDetailResponse,
  type TaskReminderProcessResponse,
  type TaskReminderUpdateRequest,
  type TaskStatusChangeRequest,
  type TaskUpdateRequest,
  type TaskUserOptionsQuery,
  type TaskUserOptionsResponse,
  TrainingEnrollmentDetailResponseSchema,
  TrainingEnrollmentOptionQuerySchema,
  TrainingEnrollmentOptionsResponseSchema,
  TrainingEnrollmentListResponseSchema,
  TrainingExternalParticipantCreateRequestSchema,
  TrainingExternalParticipantDetailResponseSchema,
  TrainingExternalParticipantOptionQuerySchema,
  TrainingExternalParticipantOptionsResponseSchema,
  TrainingExternalParticipantStatusUpdateRequestSchema,
  TrainingExternalParticipantUpdateRequestSchema,
  TrainingInternalUserOptionQuerySchema,
  TrainingInternalUserOptionsResponseSchema,
  TrainingParticipationDetailResponseSchema,
  TrainingParticipationListResponseSchema,
  TrainingProgramDetailResponseSchema,
  TrainingProgramListResponseSchema,
  TrainingSessionDetailResponseSchema,
  TrainingSessionListResponseSchema,
  type TrainingAttendanceCorrectionRequest,
  type TrainingAttendanceUpdateRequest,
  type TrainingEnrollmentCertificateStatusUpdateRequest,
  type TrainingEnrollmentCreateRequest,
  type TrainingEnrollmentDetailResponse,
  type TrainingEnrollmentOptionQuery,
  type TrainingEnrollmentOptionsResponse,
  type TrainingEnrollmentListResponse,
  type TrainingEnrollmentStatusUpdateRequest,
  type TrainingEnrollmentWithdrawRequest,
  type TrainingExternalParticipantCreateRequest,
  type TrainingExternalParticipantDetailResponse,
  type TrainingExternalParticipantOptionQuery,
  type TrainingExternalParticipantOptionsResponse,
  type TrainingExternalParticipantStatusUpdateRequest,
  type TrainingExternalParticipantUpdateRequest,
  type TrainingInternalUserOptionQuery,
  type TrainingInternalUserOptionsResponse,
  type TrainingParticipationCreateRequest,
  type TrainingParticipationDetailResponse,
  type TrainingParticipationListResponse,
  type TrainingProgramCreateRequest,
  type TrainingProgramDetailResponse,
  type TrainingProgramListResponse,
  type TrainingProgramStatusUpdateRequest,
  type TrainingProgramUpdateRequest,
  type TrainingSessionCancelRequest,
  type TrainingSessionCreateRequest,
  type TrainingSessionDetailResponse,
  type TrainingSessionListResponse,
  type TrainingSessionRescheduleRequest,
  type TrainingSessionStatusUpdateRequest,
  type TrainingSessionUpdateRequest,
  ClientReceivableSummaryResponseSchema,
  ExpenseDetailResponseSchema,
  ExpenseListResponseSchema,
  InvoiceSettlementResponseSchema,
  OverdueReceivableListResponseSchema,
  PaymentAllocationDetailResponseSchema,
  PaymentDetailResponseSchema,
  PaymentListResponseSchema,
  ProfitabilitySummaryResponseSchema,
  AccountingPlacementOptionsQuerySchema,
  AccountingPlacementOptionsResponseSchema,
  type AccountingPlacementOptionsQuery,
  type AccountingPlacementOptionsResponse,
  type ExpenseCategory,
  type ExpenseCorrectRequest,
  type ExpenseUpdateRequest,
  type PaymentCorrectRequest,
  type PaymentRecordStatus,
  type PaymentUpdateRequest,
  type ClientReceivableSummaryResponse,
  type ExpenseCreateRequest,
  type ExpenseDetailResponse,
  type ExpenseListResponse,
  type InvoiceSettlementResponse,
  type OverdueReceivableListResponse,
  type PaymentAllocationCreateRequest,
  type PaymentAllocationDetailResponse,
  type PaymentAllocationReverseRequest,
  type PaymentCreateRequest,
  type PaymentDetailResponse,
  type PaymentListResponse,
  type ProfitabilityContext,
  type ProfitabilitySummaryResponse,
  type DocumentGenerationRequest,
  type DocumentGenerationResponse,
  type InvoiceDocumentGenerationRequest,
} from '@hire-me/contracts';

import {
  authenticatedFetch,
  logoutAuthSession,
  restoreAuthSession,
  startAuthSession,
} from './auth/authenticated-request.js';

const DEFAULT_API_BASE_URL = 'http://127.0.0.1:3000';

export function getApiBaseUrl(): string {
  const configuredUrl: unknown = import.meta.env.VITE_API_BASE_URL;

  return typeof configuredUrl === 'string' && configuredUrl.length > 0
    ? configuredUrl
    : DEFAULT_API_BASE_URL;
}

export async function fetchHealthStatus(apiBaseUrl = getApiBaseUrl()): Promise<HealthResponse> {
  const response = await fetch(`${apiBaseUrl}/health`);

  if (!response.ok) {
    throw new Error(`API health request failed with status ${response.status}`);
  }

  return HealthResponseSchema.parse(await response.json());
}

export type LoginFailureReason = 'invalid-credentials' | 'unavailable';

/**
 * A deliberately small, presentation-safe login failure contract.
 *
 * The UI may distinguish credentials the API rejected from a service or
 * network failure, but it never receives or renders arbitrary backend text.
 */
export class LoginRequestError extends Error {
  constructor(readonly reason: LoginFailureReason) {
    super(
      reason === 'invalid-credentials' ? 'Authentication failed' : 'Authentication unavailable',
    );
    this.name = 'LoginRequestError';
  }
}

export async function login(
  email: string,
  password: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<AuthResponse> {
  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl}/auth/login`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
  } catch {
    throw new LoginRequestError('unavailable');
  }

  if (response.status === 401 || response.status === 403) {
    throw new LoginRequestError('invalid-credentials');
  }
  if (!response.ok) {
    throw new LoginRequestError('unavailable');
  }

  let auth: AuthResponse;
  try {
    auth = AuthResponseSchema.parse(await response.json());
  } catch {
    throw new LoginRequestError('unavailable');
  }
  startAuthSession(auth);
  return auth;
}

/**
 * Restores the signed-in session from the refresh cookie, or returns null when
 * there is none. Concurrent callers share one refresh request.
 */
export async function restoreSession(apiBaseUrl = getApiBaseUrl()): Promise<AuthResponse | null> {
  return restoreAuthSession(apiBaseUrl);
}

export async function fetchMe(
  accessToken: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<MeResponse> {
  const response = await authenticatedFetch(accessToken, apiBaseUrl, `${apiBaseUrl}/auth/me`);

  if (!response.ok) {
    throw new Error('Current user request failed');
  }

  return MeResponseSchema.parse(await response.json());
}

export async function logout(accessToken: string, apiBaseUrl = getApiBaseUrl()): Promise<void> {
  await logoutAuthSession(accessToken, apiBaseUrl);
}

type AdminListUsersOptions = {
  accessToken: string;
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  apiBaseUrl?: string;
};

export class AdminRequestError extends Error {
  constructor(
    readonly status: number,
    readonly code: string | null,
  ) {
    super(`Administration request failed with status ${status}`);
    this.name = 'AdminRequestError';
  }
}

async function adminRequest(
  accessToken: string,
  path: string,
  init: RequestInit = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<Response> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await authenticatedFetch(
    accessToken,
    apiBaseUrl,
    `${apiBaseUrl}/v1/admin${path}`,
    {
      ...init,
      credentials: 'include',
      headers,
    },
  );

  if (!response.ok) {
    throw new AdminRequestError(response.status, await readStableErrorCode(response));
  }

  return response;
}

export async function listAdminUsers(
  options: AdminListUsersOptions,
): Promise<AdminUserListResponse> {
  const parameters = new URLSearchParams({
    page: String(options.page ?? 1),
    pageSize: String(options.pageSize ?? 20),
  });
  if (options.search) {
    parameters.set('search', options.search);
  }
  if (options.status) {
    parameters.set('status', options.status);
  }

  const response = await adminRequest(
    options.accessToken,
    `/users?${parameters.toString()}`,
    {},
    options.apiBaseUrl,
  );
  return AdminUserListResponseSchema.parse(await response.json());
}

export async function getAdminUser(
  accessToken: string,
  userId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<AdminUserDetailResponse> {
  const response = await adminRequest(accessToken, `/users/${userId}`, {}, apiBaseUrl);
  return AdminUserDetailResponseSchema.parse(await response.json());
}

export async function getAdminSecurityCapabilities(accessToken: string) {
  const response = await adminRequest(accessToken, '/security/capabilities');
  return AdminSecurityCapabilitiesSchema.parse(await response.json());
}

export async function listAdminSecurityEvents(
  accessToken: string,
  view: AdminSecurityView,
  filters: AdminSecurityQuery,
) {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(filters)) {
    if (value) params.set(name, value);
  }
  const response = await adminRequest(
    accessToken,
    '/security/' + view + (params.size ? '?' + params.toString() : ''),
  );
  return AdminSecurityResponseSchema.parse(await response.json());
}

export async function listAdminUserActivity(accessToken: string, userId: string) {
  const response = await adminRequest(
    accessToken,
    `/users/${userId}/activity`,
    {},
    getApiBaseUrl(),
  );
  return AdminUserActivityResponseSchema.parse(await response.json());
}

export async function inviteAdminUser(accessToken: string, input: unknown) {
  const response = await adminRequest(
    accessToken,
    '/users/invite',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(AdminInviteUserRequestSchema.parse(input)),
    },
    getApiBaseUrl(),
  );
  return AdminUserDetailResponseSchema.parse(await response.json());
}

export async function sendAdminCredentialLink(accessToken: string, userId: string) {
  await adminRequest(
    accessToken,
    `/users/${userId}/credential-link`,
    { method: 'POST' },
    getApiBaseUrl(),
  );
}

export async function createAdminUser(
  accessToken: string,
  input: AdminCreateUserRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<AdminUserDetailResponse> {
  const response = await adminRequest(
    accessToken,
    '/users',
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return AdminUserDetailResponseSchema.parse(await response.json());
}

export async function updateAdminUser(
  accessToken: string,
  userId: string,
  input: AdminUpdateUserRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<AdminUserDetailResponse> {
  const response = await adminRequest(
    accessToken,
    `/users/${userId}`,
    { method: 'PATCH', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return AdminUserDetailResponseSchema.parse(await response.json());
}

export async function assignAdminRole(
  accessToken: string,
  userId: string,
  input: AdminAssignRoleRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<AdminUserDetailResponse> {
  const response = await adminRequest(
    accessToken,
    `/users/${userId}/roles`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return AdminUserDetailResponseSchema.parse(await response.json());
}

export async function removeAdminRole(
  accessToken: string,
  userId: string,
  roleName: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<AdminUserDetailResponse> {
  const response = await adminRequest(
    accessToken,
    `/users/${userId}/roles/${roleName}`,
    { method: 'DELETE' },
    apiBaseUrl,
  );
  return AdminUserDetailResponseSchema.parse(await response.json());
}

export async function updateAdminUserStatus(
  accessToken: string,
  userId: string,
  input: AdminUpdateUserStatusRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<AdminUserDetailResponse> {
  const response = await adminRequest(
    accessToken,
    `/users/${userId}/status`,
    { method: 'PATCH', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return AdminUserDetailResponseSchema.parse(await response.json());
}

export async function listAdminRoles(
  accessToken: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<AdminRoleListResponse> {
  const response = await adminRequest(accessToken, '/roles', {}, apiBaseUrl);
  return AdminRoleListResponseSchema.parse(await response.json());
}

export async function listAdminPermissions(
  accessToken: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<AdminPermissionListResponse> {
  const response = await adminRequest(accessToken, '/permissions', {}, apiBaseUrl);
  return AdminPermissionListResponseSchema.parse(await response.json());
}

export async function listAdminSessions(
  accessToken: string,
  userId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<AdminSessionListResponse> {
  const response = await adminRequest(accessToken, `/users/${userId}/sessions`, {}, apiBaseUrl);
  return AdminSessionListResponseSchema.parse(await response.json());
}

export async function revokeAdminSession(
  accessToken: string,
  userId: string,
  sessionId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<AdminSessionListResponse> {
  const response = await adminRequest(
    accessToken,
    `/users/${userId}/sessions/${sessionId}`,
    { method: 'DELETE' },
    apiBaseUrl,
  );
  return AdminSessionListResponseSchema.parse(await response.json());
}

export async function revokeAllAdminSessions(
  accessToken: string,
  userId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<AdminSessionListResponse> {
  const response = await adminRequest(
    accessToken,
    `/users/${userId}/sessions`,
    { method: 'DELETE' },
    apiBaseUrl,
  );
  return AdminSessionListResponseSchema.parse(await response.json());
}

export async function getAdminEffectivePermissions(
  accessToken: string,
  userId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<AdminEffectivePermissionsResponse> {
  const response = await adminRequest(
    accessToken,
    `/users/${userId}/effective-permissions`,
    {},
    apiBaseUrl,
  );
  return AdminEffectivePermissionsResponseSchema.parse(await response.json());
}

export async function getCompanyBillingSettings(
  accessToken: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<CompanyBillingSettingsResponse> {
  const response = await adminRequest(accessToken, '/billing-settings', {}, apiBaseUrl);
  return CompanyBillingSettingsResponseSchema.parse(await response.json());
}

export async function updateCompanyBillingSettings(
  accessToken: string,
  input: CompanyBillingSettingsUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<CompanyBillingSettingsResponse> {
  const response = await adminRequest(
    accessToken,
    '/billing-settings',
    { method: 'PATCH', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return CompanyBillingSettingsResponseSchema.parse(await response.json());
}

export async function confirmInvoiceNumberBaseline(
  accessToken: string,
  input: InvoiceNumberBaselineRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<InvoiceNumberSequenceResponse> {
  const response = await adminRequest(
    accessToken,
    '/billing-settings/numbering-baseline',
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return InvoiceNumberSequenceResponseSchema.parse(await response.json());
}

type ClientListOptions = {
  accessToken: string;
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  industry?: string;
  apiBaseUrl?: string;
};

type ContactListOptions = {
  accessToken: string;
  clientId: string;
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  apiBaseUrl?: string;
};

async function clientRequest(
  accessToken: string,
  path: string,
  init: RequestInit = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<Response> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await authenticatedFetch(
    accessToken,
    apiBaseUrl,
    `${apiBaseUrl}/v1/clients${path}`,
    {
      ...init,
      credentials: 'include',
      headers,
    },
  );

  if (!response.ok) {
    throw new Error(`Client CRM request failed with status ${response.status}`);
  }

  return response;
}

export async function listClients(options: ClientListOptions): Promise<ClientListResponse> {
  const parameters = new URLSearchParams({
    page: String(options.page ?? 1),
    pageSize: String(options.pageSize ?? 20),
  });
  if (options.search) {
    parameters.set('search', options.search);
  }
  if (options.status) {
    parameters.set('status', options.status);
  }
  if (options.industry) {
    parameters.set('industry', options.industry);
  }

  const response = await clientRequest(
    options.accessToken,
    `?${parameters.toString()}`,
    {},
    options.apiBaseUrl,
  );
  return ClientListResponseSchema.parse(await response.json());
}

export async function getClient(
  accessToken: string,
  clientId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<ClientDetailResponse> {
  const response = await clientRequest(accessToken, `/${clientId}`, {}, apiBaseUrl);
  return ClientDetailResponseSchema.parse(await response.json());
}

export async function createClient(
  accessToken: string,
  input: ClientCreateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<ClientDetailResponse> {
  const response = await clientRequest(
    accessToken,
    '',
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return ClientDetailResponseSchema.parse(await response.json());
}

export async function updateClient(
  accessToken: string,
  clientId: string,
  input: ClientUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<ClientDetailResponse> {
  const response = await clientRequest(
    accessToken,
    `/${clientId}`,
    { method: 'PATCH', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return ClientDetailResponseSchema.parse(await response.json());
}

export async function updateClientStatus(
  accessToken: string,
  clientId: string,
  input: ClientStatusUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<ClientDetailResponse> {
  const response = await clientRequest(
    accessToken,
    `/${clientId}/status`,
    { method: 'PATCH', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return ClientDetailResponseSchema.parse(await response.json());
}

export async function archiveClient(
  accessToken: string,
  clientId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<ClientDetailResponse> {
  const response = await clientRequest(
    accessToken,
    `/${clientId}/archive`,
    { method: 'POST' },
    apiBaseUrl,
  );
  return ClientDetailResponseSchema.parse(await response.json());
}

export async function listClientContacts(
  options: ContactListOptions,
): Promise<ClientContactListResponse> {
  const parameters = new URLSearchParams({
    page: String(options.page ?? 1),
    pageSize: String(options.pageSize ?? 20),
  });
  if (options.search) {
    parameters.set('search', options.search);
  }
  if (options.status) {
    parameters.set('status', options.status);
  }

  const response = await clientRequest(
    options.accessToken,
    `/${options.clientId}/contacts?${parameters.toString()}`,
    {},
    options.apiBaseUrl,
  );
  return ClientContactListResponseSchema.parse(await response.json());
}

export async function createClientContact(
  accessToken: string,
  clientId: string,
  input: ClientContactCreateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<ClientContactDetailResponse> {
  const response = await clientRequest(
    accessToken,
    `/${clientId}/contacts`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return ClientContactDetailResponseSchema.parse(await response.json());
}

export async function updateClientContact(
  accessToken: string,
  clientId: string,
  contactId: string,
  input: ClientContactUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<ClientContactDetailResponse> {
  const response = await clientRequest(
    accessToken,
    `/${clientId}/contacts/${contactId}`,
    { method: 'PATCH', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return ClientContactDetailResponseSchema.parse(await response.json());
}

export async function updateClientContactStatus(
  accessToken: string,
  clientId: string,
  contactId: string,
  input: ClientContactStatusUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<ClientContactDetailResponse> {
  const response = await clientRequest(
    accessToken,
    `/${clientId}/contacts/${contactId}/status`,
    { method: 'PATCH', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return ClientContactDetailResponseSchema.parse(await response.json());
}

export async function archiveClientContact(
  accessToken: string,
  clientId: string,
  contactId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<ClientContactDetailResponse> {
  const response = await clientRequest(
    accessToken,
    `/${clientId}/contacts/${contactId}/archive`,
    { method: 'POST' },
    apiBaseUrl,
  );
  return ClientContactDetailResponseSchema.parse(await response.json());
}

type CandidateListOptions = {
  accessToken: string;
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  source?: string;
  apiBaseUrl?: string;
};

type DocumentListOptions = {
  accessToken: string;
  page?: number;
  pageSize?: number;
  search?: string;
  documentType?: string;
  status?: string;
  source?: string;
  lifecycle?: 'current' | 'archived';
  clientId?: string;
  candidateId?: string;
  recruitmentMissionId?: string;
  apiBaseUrl?: string;
};

type DocumentContextOptionsOptions = {
  accessToken: string;
  kind: DocumentContextOptionKind;
  purpose: 'filter' | 'attach';
  search?: string;
  missionCandidateId?: string;
  apiBaseUrl?: string;
};

async function commercialRequest(
  accessToken: string,
  path: string,
  init: RequestInit = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<Response> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await authenticatedFetch(
    accessToken,
    apiBaseUrl,
    `${apiBaseUrl}/v1/commercial${path}`,
    {
      ...init,
      credentials: 'include',
      headers,
    },
  );

  if (!response.ok) {
    throw new CommercialRequestError(response.status, await readStableErrorCode(response));
  }

  return response;
}

/**
 * A failed Commercial request, carrying the HTTP status and the API's stable
 * error code when one was supplied. The server's free-text message is not kept:
 * the Commercial workspace shows its own localized copy.
 */
export class CommercialRequestError extends Error {
  readonly code: string | null;
  readonly status: number;

  constructor(status: number, code: string | null) {
    super(`Commercial request failed with status ${status}`);
    this.name = 'CommercialRequestError';
    this.code = code;
    this.status = status;
  }
}

export async function getQuotation(
  accessToken: string,
  quotationId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<QuotationDetailResponse> {
  const response = await commercialRequest(
    accessToken,
    `/quotations/${quotationId}`,
    {},
    apiBaseUrl,
  );
  return QuotationDetailResponseSchema.parse(await response.json());
}

export async function getCommercialContract(
  accessToken: string,
  contractId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<CommercialContractDetailResponse> {
  const response = await commercialRequest(accessToken, `/contracts/${contractId}`, {}, apiBaseUrl);
  return CommercialContractDetailResponseSchema.parse(await response.json());
}

export async function getPurchaseOrder(
  accessToken: string,
  purchaseOrderId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<PurchaseOrderDetailResponse> {
  const response = await commercialRequest(
    accessToken,
    `/purchase-orders/${purchaseOrderId}`,
    {},
    apiBaseUrl,
  );
  return PurchaseOrderDetailResponseSchema.parse(await response.json());
}

export async function getInvoice(
  accessToken: string,
  invoiceId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<InvoiceDetailResponse> {
  const response = await commercialRequest(accessToken, `/invoices/${invoiceId}`, {}, apiBaseUrl);
  return InvoiceDetailResponseSchema.parse(await response.json());
}

/** D-079 bounded placement source for the invoice form (at most 20 rows, no count). */
export async function listCommercialPlacementOptions(
  accessToken: string,
  query: CommercialPlacementOptionsQuery,
  apiBaseUrl = getApiBaseUrl(),
): Promise<CommercialPlacementOptionsResponse> {
  const parsed = CommercialPlacementOptionsQuerySchema.parse(query);
  const response = await commercialRequest(
    accessToken,
    queryPath('/placement-options', parsed),
    {},
    apiBaseUrl,
  );
  return CommercialPlacementOptionsResponseSchema.parse(await response.json());
}

/** D-086 finance-bounded mission context for Commercial (never `/v1/missions`). */
export async function listCommercialFinancialMissionOptions(
  accessToken: string,
  query: FinancialMissionContextOptionsQuery,
  apiBaseUrl = getApiBaseUrl(),
): Promise<FinancialMissionContextOptionsResponse> {
  const parsed = FinancialMissionContextOptionsQuerySchema.parse(query);
  const response = await commercialRequest(
    accessToken,
    queryPath('/financial-context/missions', parsed),
    {},
    apiBaseUrl,
  );
  return FinancialMissionContextOptionsResponseSchema.parse(await response.json());
}

/** D-086 finance-bounded invoiceable placement context for Commercial. */
export async function listCommercialFinancialPlacementOptions(
  accessToken: string,
  query: CommercialPlacementOptionsQuery,
  apiBaseUrl = getApiBaseUrl(),
): Promise<CommercialPlacementOptionsResponse> {
  const parsed = CommercialPlacementOptionsQuerySchema.parse(query);
  const response = await commercialRequest(
    accessToken,
    queryPath('/financial-context/placements', parsed),
    {},
    apiBaseUrl,
  );
  return CommercialPlacementOptionsResponseSchema.parse(await response.json());
}

export async function listQuotations(
  accessToken: string,
  query: Partial<QuotationListQuery> = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<QuotationListResponse> {
  const parsed = QuotationListQuerySchema.partial().parse(query);
  const response = await commercialRequest(
    accessToken,
    queryPath('/quotations', parsed),
    {},
    apiBaseUrl,
  );
  return QuotationListResponseSchema.parse(await response.json());
}

export async function createQuotation(
  accessToken: string,
  input: QuotationCreateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<QuotationDetailResponse> {
  const parsed = QuotationCreateRequestSchema.parse(input);
  const response = await commercialRequest(
    accessToken,
    '/quotations',
    { method: 'POST', body: JSON.stringify(parsed) },
    apiBaseUrl,
  );
  return QuotationDetailResponseSchema.parse(await response.json());
}

export async function updateQuotationStatus(
  accessToken: string,
  quotationId: string,
  input: QuotationStatusActionRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<QuotationDetailResponse> {
  const parsed = QuotationStatusActionRequestSchema.parse(input);
  const response = await commercialRequest(
    accessToken,
    `/quotations/${quotationId}/status`,
    { method: 'POST', body: JSON.stringify(parsed) },
    apiBaseUrl,
  );
  return QuotationDetailResponseSchema.parse(await response.json());
}

export async function archiveQuotation(
  accessToken: string,
  quotationId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<QuotationDetailResponse> {
  const response = await commercialRequest(
    accessToken,
    `/quotations/${quotationId}/archive`,
    { method: 'POST' },
    apiBaseUrl,
  );
  return QuotationDetailResponseSchema.parse(await response.json());
}

export async function listCommercialContracts(
  accessToken: string,
  query: Partial<CommercialContractListQuery> = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<CommercialContractListResponse> {
  const parsed = CommercialContractListQuerySchema.partial().parse(query);
  const response = await commercialRequest(
    accessToken,
    queryPath('/contracts', parsed),
    {},
    apiBaseUrl,
  );
  return CommercialContractListResponseSchema.parse(await response.json());
}

export async function createCommercialContract(
  accessToken: string,
  input: CommercialContractCreateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<CommercialContractDetailResponse> {
  const parsed = CommercialContractCreateRequestSchema.parse(input);
  const response = await commercialRequest(
    accessToken,
    '/contracts',
    { method: 'POST', body: JSON.stringify(parsed) },
    apiBaseUrl,
  );
  return CommercialContractDetailResponseSchema.parse(await response.json());
}

export async function updateCommercialContractStatus(
  accessToken: string,
  contractId: string,
  input: CommercialContractStatusActionRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<CommercialContractDetailResponse> {
  const parsed = CommercialContractStatusActionRequestSchema.parse(input);
  const response = await commercialRequest(
    accessToken,
    `/contracts/${contractId}/status`,
    { method: 'POST', body: JSON.stringify(parsed) },
    apiBaseUrl,
  );
  return CommercialContractDetailResponseSchema.parse(await response.json());
}

export async function archiveCommercialContract(
  accessToken: string,
  contractId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<CommercialContractDetailResponse> {
  const response = await commercialRequest(
    accessToken,
    `/contracts/${contractId}/archive`,
    { method: 'POST' },
    apiBaseUrl,
  );
  return CommercialContractDetailResponseSchema.parse(await response.json());
}

export async function listPurchaseOrders(
  accessToken: string,
  query: Partial<PurchaseOrderListQuery> = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<PurchaseOrderListResponse> {
  const parsed = PurchaseOrderListQuerySchema.partial().parse(query);
  const response = await commercialRequest(
    accessToken,
    queryPath('/purchase-orders', parsed),
    {},
    apiBaseUrl,
  );
  return PurchaseOrderListResponseSchema.parse(await response.json());
}

export async function createPurchaseOrder(
  accessToken: string,
  input: PurchaseOrderCreateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<PurchaseOrderDetailResponse> {
  const parsed = PurchaseOrderCreateRequestSchema.parse(input);
  const response = await commercialRequest(
    accessToken,
    '/purchase-orders',
    { method: 'POST', body: JSON.stringify(parsed) },
    apiBaseUrl,
  );
  return PurchaseOrderDetailResponseSchema.parse(await response.json());
}

export async function updatePurchaseOrderStatus(
  accessToken: string,
  purchaseOrderId: string,
  input: PurchaseOrderStatusActionRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<PurchaseOrderDetailResponse> {
  const parsed = PurchaseOrderStatusActionRequestSchema.parse(input);
  const response = await commercialRequest(
    accessToken,
    `/purchase-orders/${purchaseOrderId}/status`,
    { method: 'POST', body: JSON.stringify(parsed) },
    apiBaseUrl,
  );
  return PurchaseOrderDetailResponseSchema.parse(await response.json());
}

export async function archivePurchaseOrder(
  accessToken: string,
  purchaseOrderId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<PurchaseOrderDetailResponse> {
  const response = await commercialRequest(
    accessToken,
    `/purchase-orders/${purchaseOrderId}/archive`,
    { method: 'POST' },
    apiBaseUrl,
  );
  return PurchaseOrderDetailResponseSchema.parse(await response.json());
}

export async function listInvoices(
  accessToken: string,
  query: Partial<InvoiceListQuery> = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<InvoiceListResponse> {
  const parsed = InvoiceListQuerySchema.partial().parse(query);
  const response = await commercialRequest(
    accessToken,
    queryPath('/invoices', parsed),
    {},
    apiBaseUrl,
  );
  return InvoiceListResponseSchema.parse(await response.json());
}

export async function createInvoice(
  accessToken: string,
  input: InvoiceCreateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<InvoiceDetailResponse> {
  const parsed = InvoiceCreateRequestSchema.parse(input);
  const response = await commercialRequest(
    accessToken,
    '/invoices',
    { method: 'POST', body: JSON.stringify(parsed) },
    apiBaseUrl,
  );
  return InvoiceDetailResponseSchema.parse(await response.json());
}

export async function updateInvoice(
  accessToken: string,
  invoiceId: string,
  input: InvoiceUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<InvoiceDetailResponse> {
  const parsed = InvoiceUpdateRequestSchema.parse(input);
  const response = await commercialRequest(
    accessToken,
    `/invoices/${invoiceId}`,
    { method: 'PATCH', body: JSON.stringify(parsed) },
    apiBaseUrl,
  );
  return InvoiceDetailResponseSchema.parse(await response.json());
}

export async function issueInvoice(
  accessToken: string,
  invoiceId: string,
  input: InvoiceIssueRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<InvoiceDetailResponse> {
  const parsed = InvoiceIssueRequestSchema.parse(input);
  const response = await commercialRequest(
    accessToken,
    `/invoices/${invoiceId}/issue`,
    { method: 'POST', body: JSON.stringify(parsed) },
    apiBaseUrl,
  );
  return InvoiceDetailResponseSchema.parse(await response.json());
}

export async function cancelInvoice(
  accessToken: string,
  invoiceId: string,
  input: InvoiceCancelRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<InvoiceDetailResponse> {
  const parsed = InvoiceCancelRequestSchema.parse(input);
  const response = await commercialRequest(
    accessToken,
    `/invoices/${invoiceId}/cancel`,
    { method: 'POST', body: JSON.stringify(parsed) },
    apiBaseUrl,
  );
  return InvoiceDetailResponseSchema.parse(await response.json());
}

export async function archiveInvoice(
  accessToken: string,
  invoiceId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<InvoiceDetailResponse> {
  const response = await commercialRequest(
    accessToken,
    `/invoices/${invoiceId}/archive`,
    { method: 'POST' },
    apiBaseUrl,
  );
  return InvoiceDetailResponseSchema.parse(await response.json());
}

/**
 * A failed document request, carrying the HTTP status and the API's stable
 * error code when one was supplied. The server's free-text message is not kept:
 * the Document Center shows its own localized copy.
 */
export class DocumentRequestError extends Error {
  readonly code: string | null;
  readonly status: number;

  constructor(status: number, code: string | null) {
    super(`Document request failed with status ${status}`);
    this.name = 'DocumentRequestError';
    this.code = code;
    this.status = status;
  }
}

async function documentRequest(
  accessToken: string,
  path: string,
  init: RequestInit = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<Response> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await authenticatedFetch(
    accessToken,
    apiBaseUrl,
    `${apiBaseUrl}/v1/documents${path}`,
    {
      ...init,
      credentials: 'include',
      headers,
    },
  );

  if (!response.ok) {
    throw new DocumentRequestError(response.status, await readStableErrorCode(response));
  }

  return response;
}

export async function listDocuments(options: DocumentListOptions): Promise<DocumentListResponse> {
  const parameters = new URLSearchParams({
    page: String(options.page ?? 1),
    pageSize: String(options.pageSize ?? 20),
  });
  if (options.search) {
    parameters.set('search', options.search);
  }
  if (options.documentType) {
    parameters.set('documentType', options.documentType);
  }
  if (options.status) {
    parameters.set('status', options.status);
  }
  for (const key of [
    'source',
    'lifecycle',
    'clientId',
    'candidateId',
    'recruitmentMissionId',
  ] as const) {
    const value = options[key];
    if (value) {
      parameters.set(key, value);
    }
  }

  const response = await documentRequest(
    options.accessToken,
    `?${parameters.toString()}`,
    {},
    options.apiBaseUrl,
  );
  return DocumentListResponseSchema.parse(await response.json());
}

export async function listDocumentContextOptions(
  options: DocumentContextOptionsOptions,
): Promise<DocumentContextOptionsResponse> {
  const parameters = new URLSearchParams({ kind: options.kind, purpose: options.purpose });
  if (options.search) {
    parameters.set('search', options.search);
  }
  if (options.missionCandidateId) {
    parameters.set('missionCandidateId', options.missionCandidateId);
  }
  const response = await documentRequest(
    options.accessToken,
    `/context-options?${parameters.toString()}`,
    {},
    options.apiBaseUrl,
  );
  return DocumentContextOptionsResponseSchema.parse(await response.json());
}

export async function getDocument(
  accessToken: string,
  documentId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<DocumentDetailResponse> {
  const response = await documentRequest(accessToken, `/${documentId}`, {}, apiBaseUrl);
  return DocumentDetailResponseSchema.parse(await response.json());
}

export async function createDocument(
  accessToken: string,
  input: DocumentCreateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<DocumentDetailResponse> {
  const response = await documentRequest(
    accessToken,
    '',
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return DocumentDetailResponseSchema.parse(await response.json());
}

export async function updateDocument(
  accessToken: string,
  documentId: string,
  input: DocumentUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<DocumentDetailResponse> {
  const response = await documentRequest(
    accessToken,
    `/${documentId}`,
    { method: 'PATCH', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return DocumentDetailResponseSchema.parse(await response.json());
}

export async function archiveDocument(
  accessToken: string,
  documentId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<DocumentDetailResponse> {
  const response = await documentRequest(
    accessToken,
    `/${documentId}/archive`,
    { method: 'POST' },
    apiBaseUrl,
  );
  return DocumentDetailResponseSchema.parse(await response.json());
}

export async function addDocumentVersion(
  accessToken: string,
  documentId: string,
  input: DocumentVersionCreateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<DocumentDetailResponse> {
  const response = await documentRequest(
    accessToken,
    `/${documentId}/versions`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return DocumentDetailResponseSchema.parse(await response.json());
}

export async function listDocumentVersions(
  accessToken: string,
  documentId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<DocumentVersionListResponse> {
  const response = await documentRequest(accessToken, `/${documentId}/versions`, {}, apiBaseUrl);
  return DocumentVersionListResponseSchema.parse(await response.json());
}

export async function downloadDocumentVersion(
  accessToken: string,
  documentId: string,
  versionId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<Blob> {
  const response = await documentRequest(
    accessToken,
    `/${documentId}/versions/${versionId}/download`,
    {},
    apiBaseUrl,
  );
  return response.blob();
}

/**
 * A failed candidate request.
 *
 * It carries the HTTP status and, when the API supplied one, its stable error
 * code, so the Candidate workspace can tell a duplicate email from an archived
 * candidate. The server's free-text message is deliberately not kept: the
 * interface shows its own localized copy and never raw backend text.
 */
export class CandidateRequestError extends Error {
  readonly code: string | null;
  readonly status: number;

  constructor(status: number, code: string | null) {
    super(`Candidate request failed with status ${status}`);
    this.name = 'CandidateRequestError';
    this.code = code;
    this.status = status;
  }
}

const STABLE_ERROR_CODE = /^[A-Z][A-Z0-9_]{0,79}$/;

export async function readStableErrorCode(response: Response): Promise<string | null> {
  try {
    const body: unknown = await response.json();
    if (typeof body !== 'object' || body === null || !('error' in body)) {
      return null;
    }
    const error: unknown = body.error;
    if (typeof error !== 'object' || error === null || !('code' in error)) {
      return null;
    }
    return typeof error.code === 'string' && STABLE_ERROR_CODE.test(error.code) ? error.code : null;
  } catch {
    return null;
  }
}

async function candidateRequest(
  accessToken: string,
  path: string,
  init: RequestInit = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<Response> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await authenticatedFetch(
    accessToken,
    apiBaseUrl,
    `${apiBaseUrl}/v1/candidates${path}`,
    {
      ...init,
      credentials: 'include',
      headers,
    },
  );

  if (!response.ok) {
    throw new CandidateRequestError(response.status, await readStableErrorCode(response));
  }

  return response;
}

export async function listCandidates(
  options: CandidateListOptions,
): Promise<CandidateListResponse> {
  const parameters = new URLSearchParams({
    page: String(options.page ?? 1),
    pageSize: String(options.pageSize ?? 20),
  });
  if (options.search) {
    parameters.set('search', options.search);
  }
  if (options.status) {
    parameters.set('status', options.status);
  }
  if (options.source) {
    parameters.set('source', options.source);
  }

  const response = await candidateRequest(
    options.accessToken,
    `?${parameters.toString()}`,
    {},
    options.apiBaseUrl,
  );
  return CandidateListResponseSchema.parse(await response.json());
}

export async function getCandidate(
  accessToken: string,
  candidateId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<CandidateDetailResponse> {
  const response = await candidateRequest(accessToken, `/${candidateId}`, {}, apiBaseUrl);
  return CandidateDetailResponseSchema.parse(await response.json());
}

export async function createCandidate(
  accessToken: string,
  input: CandidateCreateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<CandidateDetailResponse> {
  const response = await candidateRequest(
    accessToken,
    '',
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return CandidateDetailResponseSchema.parse(await response.json());
}

export async function updateCandidate(
  accessToken: string,
  candidateId: string,
  input: CandidateUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<CandidateDetailResponse> {
  const response = await candidateRequest(
    accessToken,
    `/${candidateId}`,
    { method: 'PATCH', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return CandidateDetailResponseSchema.parse(await response.json());
}

export async function updateCandidateStatus(
  accessToken: string,
  candidateId: string,
  input: CandidateStatusUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<CandidateDetailResponse> {
  const response = await candidateRequest(
    accessToken,
    `/${candidateId}/status`,
    { method: 'PATCH', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return CandidateDetailResponseSchema.parse(await response.json());
}

export async function archiveCandidate(
  accessToken: string,
  candidateId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<CandidateDetailResponse> {
  const response = await candidateRequest(
    accessToken,
    `/${candidateId}/archive`,
    { method: 'POST' },
    apiBaseUrl,
  );
  return CandidateDetailResponseSchema.parse(await response.json());
}

export async function createCandidateSkill(
  accessToken: string,
  candidateId: string,
  input: CandidateSkillCreateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<CandidateSkillDetailResponse> {
  const response = await candidateRequest(
    accessToken,
    `/${candidateId}/skills`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return CandidateSkillDetailResponseSchema.parse(await response.json());
}

export async function createCandidateLanguage(
  accessToken: string,
  candidateId: string,
  input: CandidateLanguageCreateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<CandidateLanguageDetailResponse> {
  const response = await candidateRequest(
    accessToken,
    `/${candidateId}/languages`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return CandidateLanguageDetailResponseSchema.parse(await response.json());
}

export async function createCandidateWorkExperience(
  accessToken: string,
  candidateId: string,
  input: CandidateWorkExperienceCreateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<CandidateWorkExperienceDetailResponse> {
  const response = await candidateRequest(
    accessToken,
    `/${candidateId}/work-experiences`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return CandidateWorkExperienceDetailResponseSchema.parse(await response.json());
}

export async function createCandidateEducation(
  accessToken: string,
  candidateId: string,
  input: CandidateEducationCreateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<CandidateEducationDetailResponse> {
  const response = await candidateRequest(
    accessToken,
    `/${candidateId}/education`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return CandidateEducationDetailResponseSchema.parse(await response.json());
}

/*
 * Structured profile records are maintained in place: a partial update, or an
 * archival that keeps the row as history. There is no deletion endpoint.
 */

export async function updateCandidateSkill(
  accessToken: string,
  candidateId: string,
  skillId: string,
  input: CandidateSkillUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<CandidateSkillDetailResponse> {
  const response = await candidateRequest(
    accessToken,
    `/${candidateId}/skills/${skillId}`,
    { method: 'PATCH', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return CandidateSkillDetailResponseSchema.parse(await response.json());
}

export async function archiveCandidateSkill(
  accessToken: string,
  candidateId: string,
  skillId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<CandidateSkillDetailResponse> {
  const response = await candidateRequest(
    accessToken,
    `/${candidateId}/skills/${skillId}/archive`,
    { method: 'POST' },
    apiBaseUrl,
  );
  return CandidateSkillDetailResponseSchema.parse(await response.json());
}

export async function updateCandidateLanguage(
  accessToken: string,
  candidateId: string,
  languageId: string,
  input: CandidateLanguageUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<CandidateLanguageDetailResponse> {
  const response = await candidateRequest(
    accessToken,
    `/${candidateId}/languages/${languageId}`,
    { method: 'PATCH', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return CandidateLanguageDetailResponseSchema.parse(await response.json());
}

export async function archiveCandidateLanguage(
  accessToken: string,
  candidateId: string,
  languageId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<CandidateLanguageDetailResponse> {
  const response = await candidateRequest(
    accessToken,
    `/${candidateId}/languages/${languageId}/archive`,
    { method: 'POST' },
    apiBaseUrl,
  );
  return CandidateLanguageDetailResponseSchema.parse(await response.json());
}

export async function updateCandidateWorkExperience(
  accessToken: string,
  candidateId: string,
  workExperienceId: string,
  input: CandidateWorkExperienceUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<CandidateWorkExperienceDetailResponse> {
  const response = await candidateRequest(
    accessToken,
    `/${candidateId}/work-experiences/${workExperienceId}`,
    { method: 'PATCH', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return CandidateWorkExperienceDetailResponseSchema.parse(await response.json());
}

export async function archiveCandidateWorkExperience(
  accessToken: string,
  candidateId: string,
  workExperienceId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<CandidateWorkExperienceDetailResponse> {
  const response = await candidateRequest(
    accessToken,
    `/${candidateId}/work-experiences/${workExperienceId}/archive`,
    { method: 'POST' },
    apiBaseUrl,
  );
  return CandidateWorkExperienceDetailResponseSchema.parse(await response.json());
}

export async function updateCandidateEducation(
  accessToken: string,
  candidateId: string,
  educationId: string,
  input: CandidateEducationUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<CandidateEducationDetailResponse> {
  const response = await candidateRequest(
    accessToken,
    `/${candidateId}/education/${educationId}`,
    { method: 'PATCH', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return CandidateEducationDetailResponseSchema.parse(await response.json());
}

export async function archiveCandidateEducation(
  accessToken: string,
  candidateId: string,
  educationId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<CandidateEducationDetailResponse> {
  const response = await candidateRequest(
    accessToken,
    `/${candidateId}/education/${educationId}/archive`,
    { method: 'POST' },
    apiBaseUrl,
  );
  return CandidateEducationDetailResponseSchema.parse(await response.json());
}

type MissionListOptions = {
  accessToken: string;
  page?: number;
  pageSize?: number;
  search?: string;
  clientId?: string;
  state?: string;
  priority?: string;
  assigneeUserId?: string;
  deadlineFrom?: string;
  deadlineTo?: string;
  apiBaseUrl?: string;
};

/**
 * A failed mission-scoped request (missions, assignments, candidate processes,
 * interviews, evaluations, offers, and placements).
 *
 * Like `CandidateRequestError`, it keeps only the HTTP status and the stable
 * API error code, never the server's free-text message, so the Missions
 * workspace can show its own localized copy for a conflict or a denial.
 */
export class MissionRequestError extends Error {
  readonly code: string | null;
  readonly status: number;

  constructor(status: number, code: string | null) {
    super(`Mission request failed with status ${status}`);
    this.name = 'MissionRequestError';
    this.code = code;
    this.status = status;
  }
}

async function missionRequest(
  accessToken: string,
  path: string,
  init: RequestInit = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<Response> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await authenticatedFetch(
    accessToken,
    apiBaseUrl,
    `${apiBaseUrl}/v1/missions${path}`,
    {
      ...init,
      credentials: 'include',
      headers,
    },
  );

  if (!response.ok) {
    throw new MissionRequestError(response.status, await readStableErrorCode(response));
  }

  return response;
}

export async function listMissions(options: MissionListOptions): Promise<MissionListResponse> {
  const parameters = new URLSearchParams({
    page: String(options.page ?? 1),
    pageSize: String(options.pageSize ?? 20),
  });
  if (options.search) {
    parameters.set('search', options.search);
  }
  if (options.clientId) {
    parameters.set('clientId', options.clientId);
  }
  if (options.state) {
    parameters.set('state', options.state);
  }
  if (options.priority) {
    parameters.set('priority', options.priority);
  }
  if (options.assigneeUserId) {
    parameters.set('assigneeUserId', options.assigneeUserId);
  }
  if (options.deadlineFrom) {
    parameters.set('deadlineFrom', options.deadlineFrom);
  }
  if (options.deadlineTo) {
    parameters.set('deadlineTo', options.deadlineTo);
  }

  const response = await missionRequest(
    options.accessToken,
    `?${parameters.toString()}`,
    {},
    options.apiBaseUrl,
  );
  return MissionListResponseSchema.parse(await response.json());
}

export async function getMission(
  accessToken: string,
  missionId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<MissionDetailResponse> {
  const response = await missionRequest(accessToken, `/${missionId}`, {}, apiBaseUrl);
  return MissionDetailResponseSchema.parse(await response.json());
}

export async function createMission(
  accessToken: string,
  input: MissionCreateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<MissionDetailResponse> {
  const response = await missionRequest(
    accessToken,
    '',
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return MissionDetailResponseSchema.parse(await response.json());
}

export async function updateMission(
  accessToken: string,
  missionId: string,
  input: MissionUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<MissionDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}`,
    { method: 'PATCH', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return MissionDetailResponseSchema.parse(await response.json());
}

export async function updateMissionStatus(
  accessToken: string,
  missionId: string,
  input: MissionStatusUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<MissionDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/status`,
    { method: 'PATCH', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return MissionDetailResponseSchema.parse(await response.json());
}

export async function closeMission(
  accessToken: string,
  missionId: string,
  input: MissionClosureRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<MissionDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/close`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return MissionDetailResponseSchema.parse(await response.json());
}

export async function archiveMission(
  accessToken: string,
  missionId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<MissionDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/archive`,
    { method: 'POST' },
    apiBaseUrl,
  );
  return MissionDetailResponseSchema.parse(await response.json());
}

export async function listMissionAssignments(
  accessToken: string,
  missionId: string,
  query: Partial<MissionAssignmentListQuery> = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<MissionAssignmentListResponse> {
  const parsed = MissionAssignmentListQuerySchema.parse(query);
  const parameters = new URLSearchParams({
    page: String(parsed.page),
    pageSize: String(parsed.pageSize),
  });
  if (parsed.status) parameters.set('status', parsed.status);
  if (parsed.role) parameters.set('role', parsed.role);
  const response = await missionRequest(
    accessToken,
    `/${missionId}/assignments?${parameters.toString()}`,
    {},
    apiBaseUrl,
  );
  return MissionAssignmentListResponseSchema.parse(await response.json());
}

/**
 * People the Mission assignment write would accept, for a picker that never
 * asks for a user ID. Needs `mission_assignments:manage`; with `role`, users
 * already actively assigned in that role are omitted. The chosen `id` becomes
 * the assignment `userId`, which the write still validates.
 */
export async function listMissionAssignmentUserOptions(
  accessToken: string,
  missionId: string,
  query: MissionAssignmentUserOptionsQuery = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<MissionAssignmentUserOptionsResponse> {
  const parsed = MissionAssignmentUserOptionsQuerySchema.parse(query);
  const parameters = new URLSearchParams();
  if (parsed.search) parameters.set('search', parsed.search);
  if (parsed.role) parameters.set('role', parsed.role);
  const queryString = parameters.toString();
  const suffix = queryString ? `?${queryString}` : '';
  const response = await missionRequest(
    accessToken,
    `/${missionId}/assignment-user-options${suffix}`,
    {},
    apiBaseUrl,
  );
  return MissionAssignmentUserOptionsResponseSchema.parse(await response.json());
}

export async function createMissionAssignment(
  accessToken: string,
  missionId: string,
  input: MissionAssignmentCreateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<MissionAssignmentDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/assignments`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return MissionAssignmentDetailResponseSchema.parse(await response.json());
}

export async function updateMissionAssignment(
  accessToken: string,
  missionId: string,
  assignmentId: string,
  input: MissionAssignmentUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<MissionAssignmentDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/assignments/${assignmentId}`,
    { method: 'PATCH', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return MissionAssignmentDetailResponseSchema.parse(await response.json());
}

export async function setMissionLeadRecruiter(
  accessToken: string,
  missionId: string,
  input: MissionLeadRecruiterRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<MissionAssignmentDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/assignments/lead`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return MissionAssignmentDetailResponseSchema.parse(await response.json());
}

export async function archiveMissionAssignment(
  accessToken: string,
  missionId: string,
  assignmentId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<MissionAssignmentDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/assignments/${assignmentId}/archive`,
    { method: 'POST' },
    apiBaseUrl,
  );
  return MissionAssignmentDetailResponseSchema.parse(await response.json());
}

export async function listMissionCandidates(
  accessToken: string,
  missionId: string,
  query: { page?: number; pageSize?: number } = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<MissionCandidateListResponse> {
  const params = new URLSearchParams();
  if (query.page !== undefined) params.set('page', String(query.page));
  if (query.pageSize !== undefined) params.set('pageSize', String(query.pageSize));
  const search = params.toString() ? `?${params.toString()}` : '';
  const response = await missionRequest(
    accessToken,
    `/${missionId}/candidates${search}`,
    {},
    apiBaseUrl,
  );
  return MissionCandidateListResponseSchema.parse(await response.json());
}

export async function createMissionCandidate(
  accessToken: string,
  missionId: string,
  input: MissionCandidateCreateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<MissionCandidateDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/candidates`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return MissionCandidateDetailResponseSchema.parse(await response.json());
}

export async function transitionMissionCandidate(
  accessToken: string,
  missionId: string,
  processId: string,
  input: MissionCandidateTransitionRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<MissionCandidateDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/candidates/${processId}/transition`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return MissionCandidateDetailResponseSchema.parse(await response.json());
}

export async function transferMissionCandidate(
  accessToken: string,
  missionId: string,
  processId: string,
  input: MissionCandidateTransferRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<MissionCandidateDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/candidates/${processId}/transfer`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return MissionCandidateDetailResponseSchema.parse(await response.json());
}

export async function presentMissionCandidate(
  accessToken: string,
  missionId: string,
  processId: string,
  input: MissionCandidatePresentationRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<MissionCandidateDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/candidates/${processId}/present`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return MissionCandidateDetailResponseSchema.parse(await response.json());
}

export async function getMissionCandidateOffers(
  accessToken: string,
  missionId: string,
  processId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<OfferListResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/candidates/${processId}/offers`,
    {},
    apiBaseUrl,
  );
  return OfferListResponseSchema.parse(await response.json());
}

export async function createMissionCandidateOffer(
  accessToken: string,
  missionId: string,
  processId: string,
  input: OfferCreateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<OfferDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/candidates/${processId}/offers`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return OfferDetailResponseSchema.parse(await response.json());
}

export async function reviseMissionCandidateOffer(
  accessToken: string,
  missionId: string,
  processId: string,
  offerVersionId: string,
  input: OfferReviseRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<OfferDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/candidates/${processId}/offers/${offerVersionId}/revise`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return OfferDetailResponseSchema.parse(await response.json());
}

export async function markMissionCandidateOfferSent(
  accessToken: string,
  missionId: string,
  processId: string,
  offerVersionId: string,
  input: OfferMarkSentRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<OfferDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/candidates/${processId}/offers/${offerVersionId}/mark-sent`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return OfferDetailResponseSchema.parse(await response.json());
}

export async function recordMissionCandidateOfferResponse(
  accessToken: string,
  missionId: string,
  processId: string,
  offerVersionId: string,
  input: OfferResponseRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<OfferDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/candidates/${processId}/offers/${offerVersionId}/response`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return OfferDetailResponseSchema.parse(await response.json());
}

export async function withdrawMissionCandidateOffer(
  accessToken: string,
  missionId: string,
  processId: string,
  offerVersionId: string,
  input: OfferWithdrawRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<OfferDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/candidates/${processId}/offers/${offerVersionId}/withdraw`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return OfferDetailResponseSchema.parse(await response.json());
}

export async function getMissionCandidatePlacement(
  accessToken: string,
  missionId: string,
  processId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<PlacementDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/candidates/${processId}/placement`,
    {},
    apiBaseUrl,
  );
  return PlacementDetailResponseSchema.parse(await response.json());
}

export async function confirmMissionCandidatePlacement(
  accessToken: string,
  missionId: string,
  processId: string,
  offerVersionId: string,
  input: PlacementConfirmRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<PlacementDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/candidates/${processId}/offers/${offerVersionId}/confirm-placement`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return PlacementDetailResponseSchema.parse(await response.json());
}

export async function correctMissionCandidatePlacement(
  accessToken: string,
  missionId: string,
  processId: string,
  input: PlacementCorrectRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<PlacementDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/candidates/${processId}/placement/correct`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return PlacementDetailResponseSchema.parse(await response.json());
}

export async function listInterviews(
  accessToken: string,
  missionId: string,
  processId: string,
  query: Partial<InterviewListQuery> = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<InterviewListResponse> {
  const parsed = InterviewListQuerySchema.parse(query);
  const parameters = new URLSearchParams({
    page: String(parsed.page),
    pageSize: String(parsed.pageSize),
  });
  if (parsed.type) parameters.set('type', parsed.type);
  if (parsed.status) parameters.set('status', parsed.status);
  const response = await missionRequest(
    accessToken,
    `/${missionId}/candidates/${processId}/interviews?${parameters.toString()}`,
    {},
    apiBaseUrl,
  );
  return InterviewListResponseSchema.parse(await response.json());
}

export async function scheduleInterview(
  accessToken: string,
  missionId: string,
  processId: string,
  input: InterviewScheduleRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<InterviewDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/candidates/${processId}/interviews`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return InterviewDetailResponseSchema.parse(await response.json());
}

export async function rescheduleInterview(
  accessToken: string,
  missionId: string,
  processId: string,
  interviewId: string,
  input: InterviewRescheduleRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<InterviewDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/candidates/${processId}/interviews/${interviewId}/reschedule`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return InterviewDetailResponseSchema.parse(await response.json());
}

export async function postponeInterview(
  accessToken: string,
  missionId: string,
  processId: string,
  interviewId: string,
  input: InterviewPostponeRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<InterviewDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/candidates/${processId}/interviews/${interviewId}/postpone`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return InterviewDetailResponseSchema.parse(await response.json());
}

export async function completeInterview(
  accessToken: string,
  missionId: string,
  processId: string,
  interviewId: string,
  input: InterviewCompletionRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<InterviewDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/candidates/${processId}/interviews/${interviewId}/complete`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return InterviewDetailResponseSchema.parse(await response.json());
}

export async function cancelInterview(
  accessToken: string,
  missionId: string,
  processId: string,
  interviewId: string,
  input: InterviewCancellationRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<InterviewDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/candidates/${processId}/interviews/${interviewId}/cancel`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return InterviewDetailResponseSchema.parse(await response.json());
}

export async function archiveInterview(
  accessToken: string,
  missionId: string,
  processId: string,
  interviewId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<InterviewDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/candidates/${processId}/interviews/${interviewId}/archive`,
    { method: 'POST' },
    apiBaseUrl,
  );
  return InterviewDetailResponseSchema.parse(await response.json());
}

export async function addInterviewParticipant(
  accessToken: string,
  missionId: string,
  processId: string,
  interviewId: string,
  input: InterviewParticipantCreateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<InterviewDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/candidates/${processId}/interviews/${interviewId}/participants`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return InterviewDetailResponseSchema.parse(await response.json());
}

export async function listEvaluations(
  accessToken: string,
  missionId: string,
  processId: string,
  interviewId: string,
  query: Partial<EvaluationListQuery> = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<EvaluationListResponse> {
  const parsed = EvaluationListQuerySchema.parse(query);
  const parameters = new URLSearchParams({
    page: String(parsed.page),
    pageSize: String(parsed.pageSize),
  });
  if (parsed.evaluationType) parameters.set('evaluationType', parsed.evaluationType);
  if (parsed.status) parameters.set('status', parsed.status);
  const response = await missionRequest(
    accessToken,
    `/${missionId}/candidates/${processId}/interviews/${interviewId}/evaluations?${parameters.toString()}`,
    {},
    apiBaseUrl,
  );
  return EvaluationListResponseSchema.parse(await response.json());
}

export async function createEvaluation(
  accessToken: string,
  missionId: string,
  processId: string,
  interviewId: string,
  input: EvaluationCreateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<EvaluationDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/candidates/${processId}/interviews/${interviewId}/evaluations`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return EvaluationDetailResponseSchema.parse(await response.json());
}

export async function updateEvaluation(
  accessToken: string,
  missionId: string,
  processId: string,
  interviewId: string,
  evaluationId: string,
  input: EvaluationUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<EvaluationDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/candidates/${processId}/interviews/${interviewId}/evaluations/${evaluationId}`,
    { method: 'PATCH', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return EvaluationDetailResponseSchema.parse(await response.json());
}

export async function finalizeEvaluation(
  accessToken: string,
  missionId: string,
  processId: string,
  interviewId: string,
  evaluationId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<EvaluationDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/candidates/${processId}/interviews/${interviewId}/evaluations/${evaluationId}/finalize`,
    { method: 'POST' },
    apiBaseUrl,
  );
  return EvaluationDetailResponseSchema.parse(await response.json());
}

/**
 * A failed public opportunity request.
 *
 * It keeps only the HTTP status, so the public pages can choose one of their
 * own localized messages. The response body, including the server's message
 * text, is never read.
 */
export class PublicRequestError extends Error {
  readonly status: number;

  constructor(
    message: string,
    status: number,
    readonly code?: string,
  ) {
    super(message);
    this.name = 'PublicRequestError';
    this.status = status;
  }
}

export async function listPublicOpportunities(
  apiBaseUrl = getApiBaseUrl(),
): Promise<PublicOpportunityListResponse> {
  const response = await fetch(`${apiBaseUrl}/v1/public/opportunities`);
  if (!response.ok) {
    throw new PublicRequestError(
      `Public opportunities request failed with status ${response.status}`,
      response.status,
    );
  }
  return PublicOpportunityListResponseSchema.parse(await response.json());
}

export async function getPublicOpportunity(
  publicSlug: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<PublicOpportunityDetailResponse> {
  const response = await fetch(`${apiBaseUrl}/v1/public/opportunities/${publicSlug}`);
  if (!response.ok) {
    throw new PublicRequestError(
      `Public opportunity request failed with status ${response.status}`,
      response.status,
    );
  }
  return PublicOpportunityDetailResponseSchema.parse(await response.json());
}

export async function submitPublicApplication(
  publicSlug: string,
  input: PublicApplicationSubmitRequest,
  apiBaseUrl = getApiBaseUrl(),
  authenticatedCandidate = false,
): Promise<PublicApplicationSubmitResponse> {
  const response = await fetch(`${apiBaseUrl}/v1/public/opportunities/${publicSlug}/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    ...(authenticatedCandidate ? { credentials: 'include' } : {}),
    body: JSON.stringify(input),
  });
  if (!response.ok) {
    const data: unknown = authenticatedCandidate ? await response.json().catch(() => null) : null;
    const error = data && typeof data === 'object' && 'error' in data ? data.error : null;
    const code =
      error && typeof error === 'object' && 'code' in error && typeof error.code === 'string'
        ? error.code
        : undefined;
    throw new PublicRequestError(
      `Public application request failed with status ${response.status}`,
      response.status,
      code,
    );
  }
  return PublicApplicationSubmitResponseSchema.parse(await response.json());
}

export async function getInternalPublicOpportunity(
  accessToken: string,
  missionId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<InternalPublicOpportunityDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/public-opportunity`,
    {},
    apiBaseUrl,
  );
  return InternalPublicOpportunityDetailResponseSchema.parse(await response.json());
}

export async function updateInternalPublicOpportunity(
  accessToken: string,
  missionId: string,
  input: InternalPublicOpportunityUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<InternalPublicOpportunityDetailResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/public-opportunity`,
    { method: 'PATCH', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return InternalPublicOpportunityDetailResponseSchema.parse(await response.json());
}

export async function listInternalPublicApplications(
  accessToken: string,
  missionId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<InternalPublicApplicationListResponse> {
  const response = await missionRequest(
    accessToken,
    `/${missionId}/public-opportunity/applications`,
    {},
    apiBaseUrl,
  );
  return InternalPublicApplicationListResponseSchema.parse(await response.json());
}

export async function downloadSubmittedCv(
  accessToken: string,
  missionId: string,
  applicationId: string,
) {
  const response = await missionRequest(
    accessToken,
    '/' + missionId + '/public-opportunity/applications/' + applicationId + '/cv',
    { cache: 'no-store' },
  );
  return {
    blob: await response.blob(),
    mimeType: response.headers.get('content-type')?.split(';')[0],
  };
}

async function taskRequest(
  accessToken: string,
  path: string,
  init: RequestInit = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<Response> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await authenticatedFetch(
    accessToken,
    apiBaseUrl,
    `${apiBaseUrl}/v1/tasks${path}`,
    {
      ...init,
      credentials: 'include',
      headers,
    },
  );

  if (!response.ok) {
    throw new Error(`Task request failed with status ${response.status}`);
  }

  return response;
}

async function notificationRequest(
  accessToken: string,
  path: string,
  init: RequestInit = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<Response> {
  const headers = new Headers(init.headers);

  const response = await authenticatedFetch(
    accessToken,
    apiBaseUrl,
    `${apiBaseUrl}/v1/notifications${path}`,
    {
      ...init,
      credentials: 'include',
      headers,
    },
  );

  if (!response.ok) {
    throw new Error(`Notification request failed with status ${response.status}`);
  }

  return response;
}

export async function listTasks(
  accessToken: string,
  query: Partial<TaskListQuery> = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<TaskListResponse> {
  const parsed = TaskListQuerySchema.partial().parse(query);
  const path = queryPath('', parsed);
  const response = await taskRequest(accessToken, path, {}, apiBaseUrl);
  return TaskListResponseSchema.parse(await response.json());
}

export async function createTask(
  accessToken: string,
  input: TaskCreateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TaskDetailResponse> {
  const parsed = TaskCreateRequestSchema.parse(input);
  const response = await taskRequest(
    accessToken,
    '',
    { method: 'POST', body: JSON.stringify(parsed) },
    apiBaseUrl,
  );
  return TaskDetailResponseSchema.parse(await response.json());
}

/**
 * People the actor may choose for one Task write (owner, assignee, mention, or
 * reminder recipient). The chosen option's `id` is what the write sends; the
 * interface shows the name and email.
 */
export async function listTaskUserOptions(
  accessToken: string,
  query: TaskUserOptionsQuery,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TaskUserOptionsResponse> {
  const parsed = TaskUserOptionsQuerySchema.parse(query);
  const parameters = new URLSearchParams({ purpose: parsed.purpose });
  if (parsed.taskId) parameters.set('taskId', parsed.taskId);
  if (parsed.search) parameters.set('search', parsed.search);
  const response = await taskRequest(
    accessToken,
    `/user-options?${parameters.toString()}`,
    {},
    apiBaseUrl,
  );
  return TaskUserOptionsResponseSchema.parse(await response.json());
}

/**
 * People a Task viewer may filter by: owners (`role=owner`) or active assignees
 * (`role=assignee`) of tasks the actor can already see. Needs only Task view
 * permission and grants nothing; the chosen `id` becomes the list filter.
 */
export async function listTaskFilterUserOptions(
  accessToken: string,
  query: TaskFilterUserOptionsQuery,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TaskUserOptionsResponse> {
  const parsed = TaskFilterUserOptionsQuerySchema.parse(query);
  const parameters = new URLSearchParams({ role: parsed.role });
  if (parsed.search) parameters.set('search', parsed.search);
  const response = await taskRequest(
    accessToken,
    `/filter-user-options?${parameters.toString()}`,
    {},
    apiBaseUrl,
  );
  return TaskUserOptionsResponseSchema.parse(await response.json());
}

export async function getTask(
  accessToken: string,
  taskId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TaskDetailResponse> {
  const response = await taskRequest(accessToken, `/${taskId}`, {}, apiBaseUrl);
  return TaskDetailResponseSchema.parse(await response.json());
}

export async function updateTask(
  accessToken: string,
  taskId: string,
  input: TaskUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TaskDetailResponse> {
  const parsed = TaskUpdateRequestSchema.parse(input);
  const response = await taskRequest(
    accessToken,
    `/${taskId}`,
    { method: 'PATCH', body: JSON.stringify(parsed) },
    apiBaseUrl,
  );
  return TaskDetailResponseSchema.parse(await response.json());
}

export async function updateTaskStatus(
  accessToken: string,
  taskId: string,
  input: TaskStatusChangeRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TaskDetailResponse> {
  const parsed = TaskStatusChangeRequestSchema.parse(input);
  const response = await taskRequest(
    accessToken,
    `/${taskId}/status`,
    { method: 'POST', body: JSON.stringify(parsed) },
    apiBaseUrl,
  );
  return TaskDetailResponseSchema.parse(await response.json());
}

export async function changeTaskOwner(
  accessToken: string,
  taskId: string,
  input: TaskOwnerChangeRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TaskDetailResponse> {
  const parsed = TaskOwnerChangeRequestSchema.parse(input);
  const response = await taskRequest(
    accessToken,
    `/${taskId}/owner`,
    { method: 'POST', body: JSON.stringify(parsed) },
    apiBaseUrl,
  );
  return TaskDetailResponseSchema.parse(await response.json());
}

export async function addTaskAssignment(
  accessToken: string,
  taskId: string,
  input: TaskAssignmentCreateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TaskDetailResponse> {
  const parsed = TaskAssignmentCreateRequestSchema.parse(input);
  const response = await taskRequest(
    accessToken,
    `/${taskId}/assignments`,
    { method: 'POST', body: JSON.stringify(parsed) },
    apiBaseUrl,
  );
  return TaskDetailResponseSchema.parse(await response.json());
}

export async function removeTaskAssignment(
  accessToken: string,
  taskId: string,
  assignmentId: string,
  input: TaskAssignmentRemoveRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TaskDetailResponse> {
  const parsed = TaskAssignmentRemoveRequestSchema.parse(input);
  const response = await taskRequest(
    accessToken,
    `/${taskId}/assignments/${assignmentId}/remove`,
    { method: 'POST', body: JSON.stringify(parsed) },
    apiBaseUrl,
  );
  return TaskDetailResponseSchema.parse(await response.json());
}

export async function createTaskComment(
  accessToken: string,
  taskId: string,
  input: TaskCommentCreateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TaskCommentDetailResponse> {
  const parsed = TaskCommentCreateRequestSchema.parse(input);
  const response = await taskRequest(
    accessToken,
    `/${taskId}/comments`,
    { method: 'POST', body: JSON.stringify(parsed) },
    apiBaseUrl,
  );
  return TaskCommentDetailResponseSchema.parse(await response.json());
}

/** Edits a comment's text. Mentions are not part of the edit and stay as they were. */
export async function updateTaskComment(
  accessToken: string,
  taskId: string,
  commentId: string,
  input: TaskCommentUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TaskCommentDetailResponse> {
  const parsed = TaskCommentUpdateRequestSchema.parse(input);
  const response = await taskRequest(
    accessToken,
    `/${taskId}/comments/${commentId}`,
    { method: 'PATCH', body: JSON.stringify(parsed) },
    apiBaseUrl,
  );
  return TaskCommentDetailResponseSchema.parse(await response.json());
}

/** Archives a comment: it is hidden from the task, never deleted. */
export async function archiveTaskComment(
  accessToken: string,
  taskId: string,
  commentId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TaskCommentDetailResponse> {
  const response = await taskRequest(
    accessToken,
    `/${taskId}/comments/${commentId}/archive`,
    { method: 'POST' },
    apiBaseUrl,
  );
  return TaskCommentDetailResponseSchema.parse(await response.json());
}

export async function createTaskReminder(
  accessToken: string,
  taskId: string,
  input: TaskReminderCreateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TaskReminderDetailResponse> {
  const parsed = TaskReminderCreateRequestSchema.parse(input);
  const response = await taskRequest(
    accessToken,
    `/${taskId}/reminders`,
    { method: 'POST', body: JSON.stringify(parsed) },
    apiBaseUrl,
  );
  return TaskReminderDetailResponseSchema.parse(await response.json());
}

export async function updateTaskReminder(
  accessToken: string,
  taskId: string,
  reminderId: string,
  input: TaskReminderUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TaskReminderDetailResponse> {
  const parsed = TaskReminderUpdateRequestSchema.parse(input);
  const response = await taskRequest(
    accessToken,
    `/${taskId}/reminders/${reminderId}`,
    { method: 'PATCH', body: JSON.stringify(parsed) },
    apiBaseUrl,
  );
  return TaskReminderDetailResponseSchema.parse(await response.json());
}

/** Cancels a reminder so it is never delivered; the record is kept. */
export async function cancelTaskReminder(
  accessToken: string,
  taskId: string,
  reminderId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TaskReminderDetailResponse> {
  const response = await taskRequest(
    accessToken,
    `/${taskId}/reminders/${reminderId}/cancel`,
    { method: 'POST' },
    apiBaseUrl,
  );
  return TaskReminderDetailResponseSchema.parse(await response.json());
}

export async function archiveTask(
  accessToken: string,
  taskId: string,
  reason: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TaskDetailResponse> {
  const parsed = TaskStatusChangeRequestSchema.partial({ status: true }).parse({ reason });
  const response = await taskRequest(
    accessToken,
    `/${taskId}/archive`,
    { method: 'POST', body: JSON.stringify(parsed) },
    apiBaseUrl,
  );
  return TaskDetailResponseSchema.parse(await response.json());
}

export async function processDueTaskReminders(
  accessToken: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TaskReminderProcessResponse> {
  const response = await taskRequest(
    accessToken,
    '/reminders/process-due',
    { method: 'POST', body: JSON.stringify({ limit: 25 }) },
    apiBaseUrl,
  );
  return TaskReminderProcessResponseSchema.parse(await response.json());
}

export async function listNotifications(
  accessToken: string,
  query: Partial<NotificationListQuery> = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<NotificationListResponse> {
  const parsed = NotificationListQuerySchema.partial().parse(query);
  const response = await notificationRequest(accessToken, queryPath('', parsed), {}, apiBaseUrl);
  return NotificationListResponseSchema.parse(await response.json());
}

export async function markNotificationRead(
  accessToken: string,
  notificationId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<NotificationDetailResponse> {
  const response = await notificationRequest(
    accessToken,
    `/${notificationId}/read`,
    { method: 'POST' },
    apiBaseUrl,
  );
  return NotificationDetailResponseSchema.parse(await response.json());
}

export async function markAllNotificationsRead(
  accessToken: string,
  input: NotificationReadAllRequest = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<NotificationReadAllResponse> {
  const parsed = NotificationReadAllRequestSchema.parse(input);
  const response = await notificationRequest(
    accessToken,
    '/read-all',
    { method: 'POST', body: JSON.stringify(parsed) },
    apiBaseUrl,
  );
  return NotificationReadAllResponseSchema.parse(await response.json());
}

export async function archiveNotification(
  accessToken: string,
  notificationId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<NotificationDetailResponse> {
  const response = await notificationRequest(
    accessToken,
    `/${notificationId}/archive`,
    { method: 'POST' },
    apiBaseUrl,
  );
  return NotificationDetailResponseSchema.parse(await response.json());
}

function queryPath(
  path: string,
  query: Partial<Record<string, string | number | boolean | null | undefined>>,
): string {
  const parameters = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') {
      parameters.set(key, String(value));
    }
  }
  const serialized = parameters.toString();
  return serialized ? `${path}?${serialized}` : path;
}

async function trainingRequest(
  accessToken: string,
  path: string,
  init: RequestInit = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<Response> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await authenticatedFetch(
    accessToken,
    apiBaseUrl,
    `${apiBaseUrl}/v1/training${path}`,
    {
      ...init,
      credentials: 'include',
      headers,
    },
  );

  if (!response.ok) {
    throw new TrainingRequestError(response.status, await readStableErrorCode(response));
  }

  return response;
}

/**
 * A failed Training request, carrying the HTTP status and the API's stable
 * error code when one was supplied. The server's free-text message is not kept:
 * the Training workspace shows its own localized copy.
 */
export class TrainingRequestError extends Error {
  readonly code: string | null;
  readonly status: number;

  constructor(status: number, code: string | null) {
    super(`Training request failed with status ${status}`);
    this.name = 'TrainingRequestError';
    this.code = code;
    this.status = status;
  }
}

export type TrainingProgramListOptions = {
  accessToken: string;
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  clientId?: string;
  ownerUserId?: string;
  includeArchived?: boolean;
  sortBy?: string;
  sortDirection?: string;
  apiBaseUrl?: string;
};

function trainingOptionQueryPath(path: string, search?: string): string {
  return queryPath(path, { search });
}

export async function listTrainingProgramOwnerUserOptions(
  accessToken: string,
  query: TrainingInternalUserOptionQuery = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<TrainingInternalUserOptionsResponse> {
  const parsed = TrainingInternalUserOptionQuerySchema.parse(query);
  const response = await trainingRequest(
    accessToken,
    trainingOptionQueryPath('/program-owner-user-options', parsed.search),
    {},
    apiBaseUrl,
  );
  return TrainingInternalUserOptionsResponseSchema.parse(await response.json());
}

export async function listTrainingSessionTrainerUserOptions(
  accessToken: string,
  programId: string,
  query: TrainingInternalUserOptionQuery = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<TrainingInternalUserOptionsResponse> {
  const parsed = TrainingInternalUserOptionQuerySchema.parse(query);
  const response = await trainingRequest(
    accessToken,
    trainingOptionQueryPath(`/programs/${programId}/session-trainer-user-options`, parsed.search),
    {},
    apiBaseUrl,
  );
  return TrainingInternalUserOptionsResponseSchema.parse(await response.json());
}

export async function listTrainingEnrollmentUserOptions(
  accessToken: string,
  programId: string,
  query: TrainingInternalUserOptionQuery = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<TrainingInternalUserOptionsResponse> {
  const parsed = TrainingInternalUserOptionQuerySchema.parse(query);
  const response = await trainingRequest(
    accessToken,
    trainingOptionQueryPath(`/programs/${programId}/enrollment-user-options`, parsed.search),
    {},
    apiBaseUrl,
  );
  return TrainingInternalUserOptionsResponseSchema.parse(await response.json());
}

export async function listTrainingExternalParticipantOptions(
  accessToken: string,
  programId: string,
  query: TrainingExternalParticipantOptionQuery = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<TrainingExternalParticipantOptionsResponse> {
  const parsed = TrainingExternalParticipantOptionQuerySchema.parse(query);
  const response = await trainingRequest(
    accessToken,
    trainingOptionQueryPath(`/programs/${programId}/external-participant-options`, parsed.search),
    {},
    apiBaseUrl,
  );
  return TrainingExternalParticipantOptionsResponseSchema.parse(await response.json());
}

export async function createTrainingExternalParticipant(
  accessToken: string,
  input: TrainingExternalParticipantCreateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TrainingExternalParticipantDetailResponse> {
  const body = TrainingExternalParticipantCreateRequestSchema.parse(input);
  const response = await trainingRequest(
    accessToken,
    '/external-participants',
    { method: 'POST', body: JSON.stringify(body) },
    apiBaseUrl,
  );
  return TrainingExternalParticipantDetailResponseSchema.parse(await response.json());
}

export async function updateTrainingExternalParticipant(
  accessToken: string,
  participantId: string,
  input: TrainingExternalParticipantUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TrainingExternalParticipantDetailResponse> {
  const body = TrainingExternalParticipantUpdateRequestSchema.parse(input);
  const response = await trainingRequest(
    accessToken,
    `/external-participants/${participantId}`,
    { method: 'PATCH', body: JSON.stringify(body) },
    apiBaseUrl,
  );
  return TrainingExternalParticipantDetailResponseSchema.parse(await response.json());
}

export async function updateTrainingExternalParticipantStatus(
  accessToken: string,
  participantId: string,
  input: TrainingExternalParticipantStatusUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TrainingExternalParticipantDetailResponse> {
  const body = TrainingExternalParticipantStatusUpdateRequestSchema.parse(input);
  const response = await trainingRequest(
    accessToken,
    `/external-participants/${participantId}/status`,
    { method: 'POST', body: JSON.stringify(body) },
    apiBaseUrl,
  );
  return TrainingExternalParticipantDetailResponseSchema.parse(await response.json());
}

export async function archiveTrainingExternalParticipant(
  accessToken: string,
  participantId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TrainingExternalParticipantDetailResponse> {
  const response = await trainingRequest(
    accessToken,
    `/external-participants/${participantId}/archive`,
    { method: 'POST' },
    apiBaseUrl,
  );
  return TrainingExternalParticipantDetailResponseSchema.parse(await response.json());
}

export async function listTrainingPrograms(
  options: TrainingProgramListOptions,
): Promise<TrainingProgramListResponse> {
  const response = await trainingRequest(
    options.accessToken,
    queryPath('/programs', {
      page: options.page ?? 1,
      pageSize: options.pageSize ?? 20,
      search: options.search,
      status: options.status,
      clientId: options.clientId,
      ownerUserId: options.ownerUserId,
      includeArchived: options.includeArchived,
      sortBy: options.sortBy,
      sortDirection: options.sortDirection,
    }),
    {},
    options.apiBaseUrl,
  );
  return TrainingProgramListResponseSchema.parse(await response.json());
}

export async function getTrainingProgram(
  accessToken: string,
  programId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TrainingProgramDetailResponse> {
  const response = await trainingRequest(accessToken, `/programs/${programId}`, {}, apiBaseUrl);
  return TrainingProgramDetailResponseSchema.parse(await response.json());
}

export async function createTrainingProgram(
  accessToken: string,
  input: TrainingProgramCreateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TrainingProgramDetailResponse> {
  const response = await trainingRequest(
    accessToken,
    '/programs',
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return TrainingProgramDetailResponseSchema.parse(await response.json());
}

export async function updateTrainingProgram(
  accessToken: string,
  programId: string,
  input: TrainingProgramUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TrainingProgramDetailResponse> {
  const response = await trainingRequest(
    accessToken,
    `/programs/${programId}`,
    { method: 'PATCH', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return TrainingProgramDetailResponseSchema.parse(await response.json());
}

export async function updateTrainingProgramStatus(
  accessToken: string,
  programId: string,
  input: TrainingProgramStatusUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TrainingProgramDetailResponse> {
  const response = await trainingRequest(
    accessToken,
    `/programs/${programId}/status`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return TrainingProgramDetailResponseSchema.parse(await response.json());
}

export async function archiveTrainingProgram(
  accessToken: string,
  programId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TrainingProgramDetailResponse> {
  const response = await trainingRequest(
    accessToken,
    `/programs/${programId}/archive`,
    { method: 'POST' },
    apiBaseUrl,
  );
  return TrainingProgramDetailResponseSchema.parse(await response.json());
}

export type TrainingSessionListOptions = {
  accessToken: string;
  programId: string;
  page?: number;
  pageSize?: number;
  status?: string;
  search?: string;
  trainerUserId?: string;
  deliveryMode?: string;
  scheduledFrom?: string;
  scheduledTo?: string;
  includeArchived?: boolean;
  sortBy?: string;
  sortDirection?: string;
  apiBaseUrl?: string;
};

export async function listTrainingSessions(
  options: TrainingSessionListOptions,
): Promise<TrainingSessionListResponse> {
  const response = await trainingRequest(
    options.accessToken,
    queryPath(`/programs/${options.programId}/sessions`, {
      page: options.page ?? 1,
      pageSize: options.pageSize ?? 20,
      status: options.status,
      search: options.search,
      trainerUserId: options.trainerUserId,
      deliveryMode: options.deliveryMode,
      scheduledFrom: options.scheduledFrom,
      scheduledTo: options.scheduledTo,
      includeArchived: options.includeArchived,
      sortBy: options.sortBy,
      sortDirection: options.sortDirection,
    }),
    {},
    options.apiBaseUrl,
  );
  return TrainingSessionListResponseSchema.parse(await response.json());
}

export async function getTrainingSession(
  accessToken: string,
  programId: string,
  sessionId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TrainingSessionDetailResponse> {
  const response = await trainingRequest(
    accessToken,
    `/programs/${programId}/sessions/${sessionId}`,
    {},
    apiBaseUrl,
  );
  return TrainingSessionDetailResponseSchema.parse(await response.json());
}

export async function updateTrainingSession(
  accessToken: string,
  programId: string,
  sessionId: string,
  input: TrainingSessionUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TrainingSessionDetailResponse> {
  const response = await trainingRequest(
    accessToken,
    `/programs/${programId}/sessions/${sessionId}`,
    { method: 'PATCH', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return TrainingSessionDetailResponseSchema.parse(await response.json());
}

export async function createTrainingSession(
  accessToken: string,
  programId: string,
  input: TrainingSessionCreateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TrainingSessionDetailResponse> {
  const response = await trainingRequest(
    accessToken,
    `/programs/${programId}/sessions`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return TrainingSessionDetailResponseSchema.parse(await response.json());
}

export async function rescheduleTrainingSession(
  accessToken: string,
  programId: string,
  sessionId: string,
  input: TrainingSessionRescheduleRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TrainingSessionDetailResponse> {
  const response = await trainingRequest(
    accessToken,
    `/programs/${programId}/sessions/${sessionId}/reschedule`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return TrainingSessionDetailResponseSchema.parse(await response.json());
}

export async function updateTrainingSessionStatus(
  accessToken: string,
  programId: string,
  sessionId: string,
  input: TrainingSessionStatusUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TrainingSessionDetailResponse> {
  const response = await trainingRequest(
    accessToken,
    `/programs/${programId}/sessions/${sessionId}/status`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return TrainingSessionDetailResponseSchema.parse(await response.json());
}

export async function cancelTrainingSession(
  accessToken: string,
  programId: string,
  sessionId: string,
  input: TrainingSessionCancelRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TrainingSessionDetailResponse> {
  const response = await trainingRequest(
    accessToken,
    `/programs/${programId}/sessions/${sessionId}/cancel`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return TrainingSessionDetailResponseSchema.parse(await response.json());
}

export async function archiveTrainingSession(
  accessToken: string,
  programId: string,
  sessionId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TrainingSessionDetailResponse> {
  const response = await trainingRequest(
    accessToken,
    `/programs/${programId}/sessions/${sessionId}/archive`,
    { method: 'POST' },
    apiBaseUrl,
  );
  return TrainingSessionDetailResponseSchema.parse(await response.json());
}

export type TrainingEnrollmentListOptions = {
  accessToken: string;
  programId: string;
  page?: number;
  pageSize?: number;
  status?: string;
  participantType?: string;
  certificateReadyOnly?: boolean;
  includeArchived?: boolean;
  apiBaseUrl?: string;
};

export async function listTrainingEnrollments(
  options: TrainingEnrollmentListOptions,
): Promise<TrainingEnrollmentListResponse> {
  const response = await trainingRequest(
    options.accessToken,
    queryPath(`/programs/${options.programId}/enrollments`, {
      page: options.page ?? 1,
      pageSize: options.pageSize ?? 20,
      status: options.status,
      participantType: options.participantType,
      certificateReadyOnly: options.certificateReadyOnly,
      includeArchived: options.includeArchived,
    }),
    {},
    options.apiBaseUrl,
  );
  return TrainingEnrollmentListResponseSchema.parse(await response.json());
}

export async function createTrainingEnrollment(
  accessToken: string,
  programId: string,
  input: TrainingEnrollmentCreateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TrainingEnrollmentDetailResponse> {
  const response = await trainingRequest(
    accessToken,
    `/programs/${programId}/enrollments`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return TrainingEnrollmentDetailResponseSchema.parse(await response.json());
}

export async function updateTrainingEnrollmentStatus(
  accessToken: string,
  programId: string,
  enrollmentId: string,
  input: TrainingEnrollmentStatusUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TrainingEnrollmentDetailResponse> {
  const response = await trainingRequest(
    accessToken,
    `/programs/${programId}/enrollments/${enrollmentId}/status`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return TrainingEnrollmentDetailResponseSchema.parse(await response.json());
}

export async function withdrawTrainingEnrollment(
  accessToken: string,
  programId: string,
  enrollmentId: string,
  input: TrainingEnrollmentWithdrawRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TrainingEnrollmentDetailResponse> {
  const response = await trainingRequest(
    accessToken,
    `/programs/${programId}/enrollments/${enrollmentId}/withdraw`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return TrainingEnrollmentDetailResponseSchema.parse(await response.json());
}

export async function archiveTrainingEnrollment(
  accessToken: string,
  programId: string,
  enrollmentId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TrainingEnrollmentDetailResponse> {
  const response = await trainingRequest(
    accessToken,
    `/programs/${programId}/enrollments/${enrollmentId}/archive`,
    { method: 'POST' },
    apiBaseUrl,
  );
  return TrainingEnrollmentDetailResponseSchema.parse(await response.json());
}

export type TrainingParticipationListOptions = {
  accessToken: string;
  programId: string;
  sessionId: string;
  page?: number;
  pageSize?: number;
  status?: string;
  includeArchived?: boolean;
  apiBaseUrl?: string;
};

export async function listTrainingEnrollmentOptions(
  accessToken: string,
  programId: string,
  sessionId: string,
  query: TrainingEnrollmentOptionQuery = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<TrainingEnrollmentOptionsResponse> {
  const parsed = TrainingEnrollmentOptionQuerySchema.parse(query);
  const response = await trainingRequest(
    accessToken,
    queryPath(`/programs/${programId}/sessions/${sessionId}/enrollment-options`, parsed),
    {},
    apiBaseUrl,
  );
  return TrainingEnrollmentOptionsResponseSchema.parse(await response.json());
}

export async function listTrainingParticipations(
  options: TrainingParticipationListOptions,
): Promise<TrainingParticipationListResponse> {
  const response = await trainingRequest(
    options.accessToken,
    queryPath(`/programs/${options.programId}/sessions/${options.sessionId}/participations`, {
      page: options.page ?? 1,
      pageSize: options.pageSize ?? 20,
      status: options.status,
      includeArchived: options.includeArchived,
    }),
    {},
    options.apiBaseUrl,
  );
  return TrainingParticipationListResponseSchema.parse(await response.json());
}

export async function createTrainingParticipation(
  accessToken: string,
  programId: string,
  sessionId: string,
  input: TrainingParticipationCreateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TrainingParticipationDetailResponse> {
  const response = await trainingRequest(
    accessToken,
    `/programs/${programId}/sessions/${sessionId}/participations`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return TrainingParticipationDetailResponseSchema.parse(await response.json());
}

export async function updateTrainingAttendance(
  accessToken: string,
  programId: string,
  sessionId: string,
  participationId: string,
  input: TrainingAttendanceUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TrainingParticipationDetailResponse> {
  const response = await trainingRequest(
    accessToken,
    `/programs/${programId}/sessions/${sessionId}/participations/${participationId}/attendance`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return TrainingParticipationDetailResponseSchema.parse(await response.json());
}

export async function updateTrainingEnrollmentCertificateStatus(
  accessToken: string,
  programId: string,
  enrollmentId: string,
  input: TrainingEnrollmentCertificateStatusUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TrainingEnrollmentDetailResponse> {
  const response = await trainingRequest(
    accessToken,
    `/programs/${programId}/enrollments/${enrollmentId}/certificate-status`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return TrainingEnrollmentDetailResponseSchema.parse(await response.json());
}

export async function archiveTrainingParticipation(
  accessToken: string,
  programId: string,
  sessionId: string,
  participationId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TrainingParticipationDetailResponse> {
  const response = await trainingRequest(
    accessToken,
    `/programs/${programId}/sessions/${sessionId}/participations/${participationId}/archive`,
    { method: 'POST' },
    apiBaseUrl,
  );
  return TrainingParticipationDetailResponseSchema.parse(await response.json());
}

export async function correctTrainingAttendance(
  accessToken: string,
  programId: string,
  sessionId: string,
  participationId: string,
  input: TrainingAttendanceCorrectionRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<TrainingParticipationDetailResponse> {
  const response = await trainingRequest(
    accessToken,
    `/programs/${programId}/sessions/${sessionId}/participations/${participationId}/correction`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return TrainingParticipationDetailResponseSchema.parse(await response.json());
}

type ReportingQuery = ReportingFilterQuery & {
  interval?: 'day' | 'week';
  page?: number;
  pageSize?: number;
};

async function reportingRequest(
  accessToken: string,
  path: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<Response> {
  const response = await authenticatedFetch(
    accessToken,
    apiBaseUrl,
    `${apiBaseUrl}/v1/reporting/recruitment${path}`,
    {
      credentials: 'include',
    },
  );
  if (!response.ok) {
    throw new Error(`Reporting request failed with status ${response.status}`);
  }
  return response;
}

function reportingQueryPath(path: string, query: ReportingQuery): string {
  return queryPath(path, {
    start: query.start,
    end: query.end,
    clientId: query.clientId,
    missionId: query.missionId,
    recruiterUserId: query.recruiterUserId,
    pipelineState: query.pipelineState,
    offerStatus: query.offerStatus,
    placementStatus: query.placementStatus,
    source: query.source,
    interval: query.interval,
    page: query.page,
    pageSize: query.pageSize,
  });
}

export async function getReportingSummary(
  accessToken: string,
  query: ReportingQuery = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<ReportingSummaryResponse> {
  const response = await reportingRequest(
    accessToken,
    reportingQueryPath('/summary', query),
    apiBaseUrl,
  );
  return ReportingSummaryResponseSchema.parse(await response.json());
}

export async function getReportingPipeline(
  accessToken: string,
  query: ReportingQuery = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<ReportingPipelineResponse> {
  const response = await reportingRequest(
    accessToken,
    reportingQueryPath('/pipeline', query),
    apiBaseUrl,
  );
  return ReportingPipelineResponseSchema.parse(await response.json());
}

export async function getReportingTrends(
  accessToken: string,
  query: ReportingQuery = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<ReportingTrendsResponse> {
  const response = await reportingRequest(
    accessToken,
    reportingQueryPath('/trends', query),
    apiBaseUrl,
  );
  return ReportingTrendsResponseSchema.parse(await response.json());
}

export async function getReportingBreakdowns(
  accessToken: string,
  query: ReportingQuery = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<ReportingBreakdownsResponse> {
  const response = await reportingRequest(
    accessToken,
    reportingQueryPath('/breakdowns', query),
    apiBaseUrl,
  );
  return ReportingBreakdownsResponseSchema.parse(await response.json());
}

export async function getReportingDrilldown(
  accessToken: string,
  query: ReportingQuery = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<ReportingDrilldownResponse> {
  const response = await reportingRequest(
    accessToken,
    reportingQueryPath('/drilldown', query),
    apiBaseUrl,
  );
  return ReportingDrilldownResponseSchema.parse(await response.json());
}

export async function exportReportingCsv(
  accessToken: string,
  query: ReportingQuery = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<{ filename: string; content: string }> {
  const response = await reportingRequest(
    accessToken,
    reportingQueryPath('/export.csv', query),
    apiBaseUrl,
  );
  const disposition = response.headers.get('content-disposition') ?? '';
  const match = disposition.match(/filename="([^"]+)"/);
  return {
    filename: match?.[1] ?? 'recruitment-report.csv',
    content: await response.text(),
  };
}

async function accountingRequest(
  accessToken: string,
  path: string,
  init: RequestInit = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<Response> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await authenticatedFetch(
    accessToken,
    apiBaseUrl,
    `${apiBaseUrl}/v1/accounting${path}`,
    {
      ...init,
      credentials: 'include',
      headers,
    },
  );

  if (!response.ok) {
    throw new AccountingRequestError(response.status, await readStableErrorCode(response));
  }

  return response;
}

/**
 * A failed Accounting request, carrying the HTTP status and the API's stable
 * error code when one was supplied. The server's free-text message is not kept:
 * the Accounting workspace shows its own localized copy.
 */
export class AccountingRequestError extends Error {
  readonly code: string | null;
  readonly status: number;

  constructor(status: number, code: string | null) {
    super(`Accounting request failed with status ${status}`);
    this.name = 'AccountingRequestError';
    this.code = code;
    this.status = status;
  }
}

export type AccountingListOptions = {
  page?: number;
  pageSize?: number;
  clientId?: string;
  includeArchived?: boolean;
};

export async function listPayments(
  accessToken: string,
  options: AccountingListOptions & { status?: PaymentRecordStatus } = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<PaymentListResponse> {
  const response = await accountingRequest(
    accessToken,
    queryPath('/payments', {
      page: options.page,
      pageSize: options.pageSize ?? 20,
      clientId: options.clientId,
      status: options.status,
      includeArchived: options.includeArchived ? 'true' : undefined,
    }),
    {},
    apiBaseUrl,
  );
  return PaymentListResponseSchema.parse(await response.json());
}

export async function updatePayment(
  accessToken: string,
  paymentId: string,
  input: PaymentUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<PaymentDetailResponse> {
  const response = await accountingRequest(
    accessToken,
    `/payments/${paymentId}`,
    { method: 'PATCH', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return PaymentDetailResponseSchema.parse(await response.json());
}

export async function correctPayment(
  accessToken: string,
  paymentId: string,
  input: PaymentCorrectRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<PaymentDetailResponse> {
  const response = await accountingRequest(
    accessToken,
    `/payments/${paymentId}/correct`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return PaymentDetailResponseSchema.parse(await response.json());
}

export async function archivePayment(
  accessToken: string,
  paymentId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<PaymentDetailResponse> {
  const response = await accountingRequest(
    accessToken,
    `/payments/${paymentId}/archive`,
    { method: 'POST' },
    apiBaseUrl,
  );
  return PaymentDetailResponseSchema.parse(await response.json());
}

export async function createPayment(
  accessToken: string,
  input: PaymentCreateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<PaymentDetailResponse> {
  const response = await accountingRequest(
    accessToken,
    '/payments',
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return PaymentDetailResponseSchema.parse(await response.json());
}

export async function getPayment(
  accessToken: string,
  paymentId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<PaymentDetailResponse> {
  const response = await accountingRequest(accessToken, `/payments/${paymentId}`, {}, apiBaseUrl);
  return PaymentDetailResponseSchema.parse(await response.json());
}

export async function allocatePayment(
  accessToken: string,
  paymentId: string,
  input: PaymentAllocationCreateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<PaymentAllocationDetailResponse> {
  const response = await accountingRequest(
    accessToken,
    `/payments/${paymentId}/allocations`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return PaymentAllocationDetailResponseSchema.parse(await response.json());
}

export async function reversePaymentAllocation(
  accessToken: string,
  paymentId: string,
  allocationId: string,
  input: PaymentAllocationReverseRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<PaymentAllocationDetailResponse> {
  const response = await accountingRequest(
    accessToken,
    `/payments/${paymentId}/allocations/${allocationId}/reverse`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return PaymentAllocationDetailResponseSchema.parse(await response.json());
}

export async function getInvoiceSettlement(
  accessToken: string,
  invoiceId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<InvoiceSettlementResponse> {
  const response = await accountingRequest(
    accessToken,
    `/invoices/${invoiceId}/settlement`,
    {},
    apiBaseUrl,
  );
  return InvoiceSettlementResponseSchema.parse(await response.json());
}

export async function listExpenses(
  accessToken: string,
  options: AccountingListOptions & { category?: ExpenseCategory } = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<ExpenseListResponse> {
  const response = await accountingRequest(
    accessToken,
    queryPath('/expenses', {
      page: options.page,
      pageSize: options.pageSize ?? 20,
      clientId: options.clientId,
      category: options.category,
      includeArchived: options.includeArchived ? 'true' : undefined,
    }),
    {},
    apiBaseUrl,
  );
  return ExpenseListResponseSchema.parse(await response.json());
}

export async function getExpense(
  accessToken: string,
  expenseId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<ExpenseDetailResponse> {
  const response = await accountingRequest(accessToken, `/expenses/${expenseId}`, {}, apiBaseUrl);
  return ExpenseDetailResponseSchema.parse(await response.json());
}

export async function updateExpense(
  accessToken: string,
  expenseId: string,
  input: ExpenseUpdateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<ExpenseDetailResponse> {
  const response = await accountingRequest(
    accessToken,
    `/expenses/${expenseId}`,
    { method: 'PATCH', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return ExpenseDetailResponseSchema.parse(await response.json());
}

export async function correctExpense(
  accessToken: string,
  expenseId: string,
  input: ExpenseCorrectRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<ExpenseDetailResponse> {
  const response = await accountingRequest(
    accessToken,
    `/expenses/${expenseId}/correct`,
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return ExpenseDetailResponseSchema.parse(await response.json());
}

export async function createExpense(
  accessToken: string,
  input: ExpenseCreateRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<ExpenseDetailResponse> {
  const response = await accountingRequest(
    accessToken,
    '/expenses',
    { method: 'POST', body: JSON.stringify(input) },
    apiBaseUrl,
  );
  return ExpenseDetailResponseSchema.parse(await response.json());
}

export async function archiveExpense(
  accessToken: string,
  expenseId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<ExpenseDetailResponse> {
  const response = await accountingRequest(
    accessToken,
    `/expenses/${expenseId}/archive`,
    { method: 'POST' },
    apiBaseUrl,
  );
  return ExpenseDetailResponseSchema.parse(await response.json());
}

export async function getClientReceivables(
  accessToken: string,
  clientId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<ClientReceivableSummaryResponse> {
  const response = await accountingRequest(
    accessToken,
    queryPath('/receivables/client', { clientId }),
    {},
    apiBaseUrl,
  );
  return ClientReceivableSummaryResponseSchema.parse(await response.json());
}

export async function listOverdueReceivables(
  accessToken: string,
  options: { clientId?: string; page?: number; pageSize?: number } = {},
  apiBaseUrl = getApiBaseUrl(),
): Promise<OverdueReceivableListResponse> {
  const response = await accountingRequest(
    accessToken,
    queryPath('/receivables/overdue', {
      page: options.page,
      pageSize: options.pageSize ?? 20,
      clientId: options.clientId,
    }),
    {},
    apiBaseUrl,
  );
  return OverdueReceivableListResponseSchema.parse(await response.json());
}

export async function getProfitability(
  accessToken: string,
  context: ProfitabilityContext,
  contextId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<ProfitabilitySummaryResponse> {
  const response = await accountingRequest(
    accessToken,
    queryPath('/profitability', { context, contextId }),
    {},
    apiBaseUrl,
  );
  return ProfitabilitySummaryResponseSchema.parse(await response.json());
}

export async function listAccountingPlacementOptions(
  accessToken: string,
  query: AccountingPlacementOptionsQuery,
  apiBaseUrl = getApiBaseUrl(),
): Promise<AccountingPlacementOptionsResponse> {
  const parsed = AccountingPlacementOptionsQuerySchema.parse(query);
  const response = await accountingRequest(
    accessToken,
    queryPath('/placement-options', parsed),
    {},
    apiBaseUrl,
  );
  return AccountingPlacementOptionsResponseSchema.parse(await response.json());
}

/** D-086 finance-bounded mission context for Accounting (never `/v1/missions`). */
export async function listAccountingFinancialMissionOptions(
  accessToken: string,
  query: FinancialMissionContextOptionsQuery,
  apiBaseUrl = getApiBaseUrl(),
): Promise<FinancialMissionContextOptionsResponse> {
  const parsed = FinancialMissionContextOptionsQuerySchema.parse(query);
  const response = await accountingRequest(
    accessToken,
    queryPath('/financial-context/missions', parsed),
    {},
    apiBaseUrl,
  );
  return FinancialMissionContextOptionsResponseSchema.parse(await response.json());
}

/** D-086 finance-bounded placement context for Accounting. */
export async function listAccountingFinancialPlacementOptions(
  accessToken: string,
  query: AccountingPlacementOptionsQuery,
  apiBaseUrl = getApiBaseUrl(),
): Promise<AccountingPlacementOptionsResponse> {
  const parsed = AccountingPlacementOptionsQuerySchema.parse(query);
  const response = await accountingRequest(
    accessToken,
    queryPath('/financial-context/placements', parsed),
    {},
    apiBaseUrl,
  );
  return AccountingPlacementOptionsResponseSchema.parse(await response.json());
}

// ---------------------------------------------------------------------------
// Issue #49 template-driven business-output generation
// ---------------------------------------------------------------------------

async function generationRequest(
  accessToken: string,
  path: string,
  body: DocumentGenerationRequest | InvoiceDocumentGenerationRequest,
  apiBaseUrl = getApiBaseUrl(),
  parseBody: (value: unknown) => DocumentGenerationRequest | InvoiceDocumentGenerationRequest = (
    value,
  ) => DocumentGenerationRequestSchema.parse(value),
): Promise<DocumentGenerationResponse> {
  const headers = new Headers();
  headers.set('Content-Type', 'application/json');

  const response = await authenticatedFetch(accessToken, apiBaseUrl, `${apiBaseUrl}/v1${path}`, {
    method: 'POST',
    credentials: 'include',
    headers,
    body: JSON.stringify(parseBody(body)),
  });
  if (!response.ok) {
    throw new Error(`Generation request failed with status ${response.status}`);
  }
  return DocumentGenerationResponseSchema.parse(await response.json());
}

export async function generateQuotationDocument(
  accessToken: string,
  quotationId: string,
  body: DocumentGenerationRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<DocumentGenerationResponse> {
  return generationRequest(
    accessToken,
    `/commercial/quotations/${quotationId}/generate`,
    body,
    apiBaseUrl,
  );
}

export async function generatePurchaseOrderDocument(
  accessToken: string,
  purchaseOrderId: string,
  body: DocumentGenerationRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<DocumentGenerationResponse> {
  return generationRequest(
    accessToken,
    `/commercial/purchase-orders/${purchaseOrderId}/generate`,
    body,
    apiBaseUrl,
  );
}

export async function generateContractDocument(
  accessToken: string,
  contractId: string,
  body: DocumentGenerationRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<DocumentGenerationResponse> {
  return generationRequest(
    accessToken,
    `/commercial/contracts/${contractId}/generate`,
    body,
    apiBaseUrl,
  );
}

export async function generateInvoiceDocument(
  accessToken: string,
  invoiceId: string,
  body: InvoiceDocumentGenerationRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<DocumentGenerationResponse> {
  return generationRequest(
    accessToken,
    `/commercial/invoices/${invoiceId}/generate`,
    body,
    apiBaseUrl,
    (value) => InvoiceDocumentGenerationRequestSchema.parse(value),
  );
}

export async function generateTrainingCertificateDocument(
  accessToken: string,
  programId: string,
  enrollmentId: string,
  body: DocumentGenerationRequest,
  apiBaseUrl = getApiBaseUrl(),
): Promise<DocumentGenerationResponse> {
  return generationRequest(
    accessToken,
    `/training/programs/${programId}/enrollments/${enrollmentId}/generate-certificate`,
    body,
    apiBaseUrl,
  );
}

export async function listAgenda(
  accessToken: string,
  query: Record<string, string | undefined>,
  apiBaseUrl = getApiBaseUrl(),
): Promise<AgendaListResponse> {
  const parsed = AgendaListQuerySchema.parse(query);
  const parameters = new URLSearchParams();
  if (parsed.from) parameters.set('from', parsed.from);
  if (parsed.to) parameters.set('to', parsed.to);
  if (parsed.view) parameters.set('view', parsed.view);
  if (parsed.sources?.length) parameters.set('sources', parsed.sources.join(','));
  const suffix = parameters.toString();
  const response = await authenticatedFetch(
    accessToken,
    apiBaseUrl,
    `${apiBaseUrl}/v1/agenda${suffix ? `?${suffix}` : ''}`,
  );
  if (!response.ok) {
    throw new Error(`Agenda request failed (${response.status}).`);
  }
  return AgendaListResponseSchema.parse(await response.json());
}

export async function getMeeting(
  accessToken: string,
  meetingId: string,
  apiBaseUrl = getApiBaseUrl(),
): Promise<MeetingDetailResponse> {
  const response = await authenticatedFetch(
    accessToken,
    apiBaseUrl,
    `${apiBaseUrl}/v1/meetings/${meetingId}`,
  );
  if (!response.ok) {
    throw new Error(`Meeting request failed (${response.status}).`);
  }
  return MeetingDetailResponseSchema.parse(await response.json());
}
