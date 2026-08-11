/* Class 4 , Authorization / access-control engine.
 *
 * A small, deterministic policy engine. The core principle is DEFAULT DENY:
 * a request is allowed only when an explicit permission matches; everything
 * else is denied with a reason like "Default deny: no matching permission".
 */

export type AccessAction = 'read' | 'create' | 'modify' | 'delete' | 'administer'

export interface Permission {
  role: string
  action: AccessAction
  resource: string
}

export interface Principal {
  user: string
  roles: string[]
}

export interface Decision {
  allowed: boolean
  reason: 'authenticated' | 'permission' | 'no-permission' | 'default-deny' | 'not-authenticated'
  byRole?: string
}

export function can(policy: Permission[], principal: Principal, action: AccessAction, resource: string): Decision {
  if (principal.roles.length === 0) {
    return { allowed: false, reason: 'not-authenticated' }
  }
  for (const p of policy) {
    if (p.action === action && p.resource === resource && principal.roles.includes(p.role)) {
      return { allowed: true, reason: 'permission', byRole: p.role }
    }
  }
  // Default deny , the engine never guesses.
  return {
    allowed: false,
    reason: principal.roles.length > 0 ? 'default-deny' : 'not-authenticated',
  }
}

/** Build a policy from a role → allowed cells map (used by the matrix lab). */
export function cellPolicy(cells: { role: string; action: AccessAction; resource: string; allowed: boolean }[]): Permission[] {
  return cells.filter((c) => c.allowed).map((c) => ({ role: c.role, action: c.action, resource: c.resource }))
}

export interface OverprivCell {
  role: string
  action: AccessAction
  resource: string
}

/** Permissions granted but NOT part of the role's least-privilege baseline. */
export function overprivilegedCells(
  cells: { role: string; action: AccessAction; resource: string; allowed: boolean }[],
  baseline: Permission[],
): OverprivCell[] {
  return cells
    .filter((c) => {
      if (!c.allowed) return false
      return !baseline.some((b) => b.role === c.role && b.action === c.action && b.resource === c.resource)
    })
    .map((c) => ({ role: c.role, action: c.action, resource: c.resource }))
}

/** Permissions still missing from the role's baseline. */
export function missingCells(
  cells: { role: string; action: AccessAction; resource: string; allowed: boolean }[],
  baseline: Permission[],
): OverprivCell[] {
  return baseline.filter((b) => {
    return !cells.some((c) => c.allowed && c.role === b.role && c.action === b.action && c.resource === b.resource)
  })
}

export function actionRank(a: AccessAction): number {
  switch (a) {
    case 'read':
      return 1
    case 'create':
      return 2
    case 'modify':
      return 3
    case 'delete':
      return 4
    case 'administer':
      return 5
  }
}