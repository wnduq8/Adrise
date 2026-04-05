import type { UserRole } from './schemas'

const ROLE_HIERARCHY: Record<UserRole, number> = {
  superadmin: 5,
  master: 4,
  admin: 3,
  manager: 2,
  viewer: 1,
}

/** Check if user has at least the required role level */
export function hasMinRole(userRole: UserRole, requiredRole: UserRole): boolean {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole]
}

/** Check if role is superadmin */
export function isSuperAdmin(role: UserRole): boolean {
  return role === 'superadmin'
}

/** Check if role is master or above */
export function isMasterOrAbove(role: UserRole): boolean {
  return hasMinRole(role, 'master')
}

/** Check if role is admin or above */
export function isAdmin(role: UserRole): boolean {
  return hasMinRole(role, 'admin')
}
