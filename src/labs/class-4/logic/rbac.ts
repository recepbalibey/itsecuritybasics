/* Class 4 , RBAC (role-based access control) modelling.
 *
 * Roles grant permission sets; users accumulate effective permissions from
 * every role they hold. The role-creep exercise exposes that accumulation
 * and gives the student a deterministic cleanup target.
 */

import type { AccessAction, Permission, Principal } from './access'
import { can, cellPolicy } from './access'

export interface RoleDef {
  name: string
  perms: Permission[]
}

export function effectivePerms(roles: RoleDef[], roleNames: string[]): Permission[] {
  const seen = new Set<string>()
  const out: Permission[] = []
  for (const name of roleNames) {
    const role = roles.find((r) => r.name === name)
    if (!role) continue
    for (const p of role.perms) {
      const key = `${p.action}|${p.resource}`
      if (!seen.has(key)) {
        seen.add(key)
        out.push(p)
      }
    }
  }
  return out
}

/** Decide with a role-based policy assembled from role definitions. */
export function rbacDecision(roles: RoleDef[], principal: Principal, action: AccessAction, resource: string) {
  const perms = effectivePerms(roles, principal.roles)
  return can(perms, principal, action, resource)
}

export interface CreepStats {
  accumulated: number
  requiredCount: number
  removable: number
  kept: number
}

/**
 * Role-creep exercise: given every historically-granted permission and the
 * count that the task actually requires, report the numbers the student must
 * reproduce (e.g. 37 accumulated → 14 required).
 */
export function creepStats(permissionIds: string[], requiredIds: string[]): CreepStats {
  const accumulated = permissionIds.length
  const requiredCount = requiredIds.length
  const removable = accumulated - requiredCount
  return { accumulated, requiredCount, removable, kept: requiredCount }
}

/**
 * Validate a cleanup: the student keeps `kept` permissions; the answer is
 * correct when they exactly match the required set.
 */
export function cleanupMatches(kept: string[], required: string[]): boolean {
  if (kept.length !== required.length) return false
  const a = new Set(kept)
  return required.every((r) => a.has(r))
}

export function assignmentsToPolicy(userRoles: { user: string; roles: string[] }[], roles: RoleDef[]): { user: string; perms: Permission[] }[] {
  return userRoles.map((u) => ({ user: u.user, perms: effectivePerms(roles, u.roles) }))
}

export function summarize(user: string, userRoles: { user: string; roles: string[] }[], roles: RoleDef[]) {
  const entry = userRoles.find((u) => u.user === user)
  const names = entry ? entry.roles : []
  const perms = effectivePerms(roles, names)
  const actions = new Set<AccessAction>()
  const resources = new Set<string>()
  for (const p of perms) {
    actions.add(p.action)
    resources.add(p.resource)
  }
  return { roles: names, perms, actions: [...actions], resources: [...resources] }
}

export { cellPolicy }