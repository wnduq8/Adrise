import type { UserRole } from './schemas'

const ROLE_HIERARCHY: Record<UserRole, number> = {
  admin: 3,
  manager: 2,
  viewer: 1,
}

/** Check if user has at least the required role level */
export function hasMinRole(userRole: UserRole, requiredRole: UserRole): boolean {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole]
}

/** Check if role is admin */
export function isAdmin(role: UserRole): boolean {
  return role === 'admin'
}
