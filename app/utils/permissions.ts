import type { BaseRole } from '#shared/types/api'

export const ACCOUNT_PERMISSIONS = [
  'account:update',
  'account:delete',
  'billing:view',
  'billing:manage',
  'member:add',
  'member:update',
  'member:remove',
  'invitation:create',
  'invitation:cancel',
  'roles:manage',
  'product:use',
  'export:run',
  'member:view'
] as const

export type AccountPermission = typeof ACCOUNT_PERMISSIONS[number]

/**
 * Mirror of `App\Enums\AccountRole::permissions()`. These gates only decide what
 * the interface offers; Laravel remains the sole authority on every request.
 */
export const ROLE_PERMISSIONS: Record<BaseRole, AccountPermission[]> = {
  owner: [...ACCOUNT_PERMISSIONS],
  admin: [
    'account:update',
    'member:add',
    'member:update',
    'member:remove',
    'invitation:create',
    'invitation:cancel',
    'roles:manage',
    'product:use',
    'export:run',
    'member:view'
  ],
  member: ['product:use', 'export:run', 'member:view'],
  viewer: ['member:view']
}

export const ROLE_LEVELS: Record<BaseRole, number> = {
  owner: 4,
  admin: 3,
  member: 2,
  viewer: 1
}

export const ASSIGNABLE_BASE_ROLES: BaseRole[] = ['admin', 'member', 'viewer']

export function isBaseRole(role: string | null | undefined): role is BaseRole {
  return role === 'owner' || role === 'admin' || role === 'member' || role === 'viewer'
}

/**
 * Resolve the permissions of a role name, falling back to the permission list of
 * a custom role when the name is not one of the four base roles.
 */
export function permissionsForRole(role: string | null | undefined, customPermissions?: string[] | null): string[] {
  if (isBaseRole(role)) {
    return ROLE_PERMISSIONS[role]
  }

  return customPermissions ?? []
}
