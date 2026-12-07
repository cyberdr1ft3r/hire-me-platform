export type AdminSection = 'billing' | 'users' | 'access' | 'audit' | 'sign-ins';

export function isSecuritySection(section?: AdminSection | null): section is 'audit' | 'sign-ins' {
  return section === 'audit' || section === 'sign-ins';
}

export const ADMIN_SECTION_PERMISSIONS: Readonly<Record<AdminSection, readonly string[]>> = {
  users: ['users:view'],
  access: ['roles:view', 'permissions:view'],
  billing: ['billing_settings:view'],
  audit: ['users:view'],
  'sign-ins': ['users:view'],
};

const ADMIN_SECTIONS = Object.keys(ADMIN_SECTION_PERMISSIONS) as AdminSection[];

export function adminSectionFromSearch(search: string): AdminSection | null {
  const section = new URLSearchParams(search).get('section');
  return ADMIN_SECTIONS.includes(section as AdminSection) ? (section as AdminSection) : null;
}

export function adminSectionPath(section: AdminSection): string {
  return `/admin?section=${section}`;
}

export function canAccessAdminSection(
  section: AdminSection,
  permissions: readonly string[],
  canViewSecurity = false,
): boolean {
  return (
    (!isSecuritySection(section) || canViewSecurity) &&
    ADMIN_SECTION_PERMISSIONS[section].some((permission) => permissions.includes(permission))
  );
}

export function visibleAdminSections(
  permissions: readonly string[],
  canViewSecurity = false,
): AdminSection[] {
  return ADMIN_SECTIONS.filter((section) =>
    canAccessAdminSection(section, permissions, canViewSecurity),
  );
}
