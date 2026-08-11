import type { MilestoneId } from './types'
import type { AccessAction, Permission } from './logic/access'
import type { RoleDef } from './logic/rbac'
import type { MfaMode, MfaVector, RiskBand } from './logic/mfa'
import type { BlLevel, BibaLevel } from './logic/models'

export interface C4LabDef {
  key: string
  milestone: MilestoneId | null
}

export const C4_LABS: C4LabDef[] = [
  { key: 'mission', milestone: null },
  { key: 'strength', milestone: 'strength-understood' },
  { key: 'attack', milestone: 'attack-understood' },
  { key: 'storage', milestone: 'storage-understood' },
  { key: 'salt', milestone: 'salt-understood' },
  { key: 'mfa', milestone: 'mfa-understood' },
  { key: 'authz', milestone: 'authz-understood' },
  { key: 'access', milestone: 'access-understood' },
  { key: 'blast', milestone: 'blast-limited' },
]

/* ---- Lab 1: ranking examples (easiest → hardest) ---- */

export const RANK_EXAMPLES: Record<string, string> = {
  easy: '123456789',
  transformed: 'P@ssw0rd!',
  phrase: 'correct horse battery staple',
  random: 'g7#QcV!2zN9@',
}

/* ---- Lab 2: attack strategies + reuse dataset ---- */

export interface StrategyDef {
  id: 'dictionary' | 'bruteforce' | 'stuffing' | 'spraying'
}

export const STRATEGIES: StrategyDef[] = [
  { id: 'dictionary' },
  { id: 'bruteforce' },
  { id: 'stuffing' },
  { id: 'spraying' },
]

export const REUSE_SERVICES = [
  {
    id: 'breached-forum',
    accounts: [
      { user: 'j.doe', password: 'Summer2023' },
      { user: 'm.lee', password: 'Guitar99' },
      { user: 'r.patel', password: 'Bluesky8' },
    ],
  },
  {
    id: 'university',
    accounts: [
      { user: 'j.doe', password: 'Summer2023' },
      { user: 's.okafor', password: 'Starlight' },
      { user: 'a.garcia', password: 'Jasmine12' },
    ],
  },
  {
    id: 'email',
    accounts: [
      { user: 'j.doe', password: 'Summer2023' },
      { user: 'b.schulz', password: 'Raspberry1' },
      { user: 't.novak', password: 'Bluesky8' },
    ],
  },
  {
    id: 'shopping',
    accounts: [
      { user: 'j.doe', password: 'Guitar99' },
      { user: 'c.diaz', password: 'Mountain!3' },
      { user: 'k.wong', password: 'Starlight' },
    ],
  },
  {
    id: 'gaming',
    accounts: [
      { user: 'j.doe', password: 'Summer2023' },
      { user: 'l.ivanov', password: 'Holiday7' },
      { user: 'm.lee', password: 'Guitar99' },
    ],
  },
  {
    id: 'cloud',
    accounts: [
      { user: 'j.doe', password: 'Summer2023' },
      { user: 's.okafor', password: 'Starlight' },
      { user: 'r.patel', password: 'Bluesky8' },
    ],
  },
  {
    id: 'banking',
    accounts: [
      { user: 'j.doe', password: 'P@ssw0rd!' },
      { user: 'a.garcia', password: 'Jasmine12' },
      { user: 'p.mueller', password: 'Nova2025!' },
    ],
  },
]

export const REUSE_BREACHED = 'breached-forum'

/* ---- Lab 3: storage accounts ---- */

export const STORAGE_ACCOUNTS = [
  { user: 'd.schmidt', password: 'NovaSummer#89' },
  { user: 'k.hoffmann', password: 'Tr0ub4dor&3' },
]

export interface StorageOptionDef {
  id: 'plaintext' | 'encrypted' | 'hashed' | 'password-hash'
}

export const STORAGE_OPTIONS: StorageOptionDef[] = [
  { id: 'plaintext' },
  { id: 'encrypted' },
  { id: 'hashed' },
  { id: 'password-hash' },
]

/* ---- Lab 5: salt demo rows ---- */

export const SALT_USERS = [
  { user: 'alice', password: 'secret123', salt: 'a7d4' },
  { user: 'bob', password: 'secret123', salt: '9f2c' },
]

/* ---- Lab 6: MFA ---- */

export const MFA_MODES: MfaMode[] = ['none', 'sms', 'totp', 'push', 'key']

export const MFA_VECTORS: MfaVector[] = ['reuse', 'phishing', 'simswap', 'relay', 'theft']

export interface MfaScenario {
  id: string
  risk: RiskBand
  minIndex: number
  recommendedIndex: number
}

export const MFA_SCENARIOS: MfaScenario[] = [
  { id: 'forum', risk: 'low', minIndex: 1, recommendedIndex: 2 },
  { id: 'email', risk: 'medium', minIndex: 2, recommendedIndex: 2 },
  { id: 'admin', risk: 'high', minIndex: 3, recommendedIndex: 4 },
  { id: 'infra', risk: 'high', minIndex: 3, recommendedIndex: 4 },
]

/* ---- Lab 7: AuthZ matrix ---- */

export const MATRIX_ROLES = ['guest', 'student', 'lecturer', 'admin'] as const
export type MatrixRole = (typeof MATRIX_ROLES)[number]

export const MATRIX_RESOURCES = ['course-material', 'grades', 'user-records', 'system-settings'] as const
export type MatrixResource = (typeof MATRIX_RESOURCES)[number]

export const MATRIX_ACTIONS: AccessAction[] = ['read', 'create', 'modify', 'delete', 'administer']

/** Least-privilege baseline across the university matrix. */
export const MATRIX_BASELINE: Permission[] = [
  ...(['guest'] as const).flatMap((role) => [
    { role, action: 'read' as const, resource: 'course-material' as const },
  ]),
  ...(['student'] as const).flatMap((role) => [
    { role, action: 'read' as const, resource: 'course-material' as const },
    { role, action: 'read' as const, resource: 'grades' as const },
  ]),
  ...(['lecturer'] as const).flatMap((role) => [
    { role, action: 'read' as const, resource: 'course-material' as const },
    { role, action: 'create' as const, resource: 'course-material' as const },
    { role, action: 'modify' as const, resource: 'course-material' as const },
    { role, action: 'read' as const, resource: 'grades' as const },
  ]),
  ...(['admin'] as const).flatMap((role) =>
    (['course-material', 'grades', 'user-records', 'system-settings'] as const).flatMap((resource) =>
      (['read', 'create', 'modify', 'delete', 'administer'] as const).map((action) => ({
        role,
        action,
        resource,
      })),
    ),
  ),
]

/** Starter overprivileged matrix the student must fix. */
export function starterCells(): { role: string; action: AccessAction; resource: string; allowed: boolean }[] {
  const cells: { role: string; action: AccessAction; resource: string; allowed: boolean }[] = []
  const allow = (role: string, resource: string, action: AccessAction) =>
    cells.push({ role, resource, action, allowed: true })
  // Baseline grants.
  allow('guest', 'course-material', 'read')
  allow('student', 'course-material', 'read')
  allow('student', 'grades', 'read')
  allow('lecturer', 'course-material', 'read')
  allow('lecturer', 'course-material', 'create')
  allow('lecturer', 'course-material', 'modify')
  allow('lecturer', 'grades', 'read')
  for (const r of ['course-material', 'grades', 'user-records', 'system-settings']) {
    for (const a of MATRIX_ACTIONS) allow('admin', r, a)
  }
  // Overprivilege leaks (the careless defaults).
  allow('student', 'grades', 'modify')
  allow('lecturer', 'system-settings', 'administer')
  allow('guest', 'grades', 'read')
  allow('lecturer', 'user-records', 'read')
  return cells
}

/* ---- Lab 7: least privilege (lecturer uploads course material) ---- */

export interface LeastPrivOption {
  id: string
  resource: string
  action: AccessAction
  required: boolean
}

export const LEAST_PRIV_OPTIONS: LeastPrivOption[] = [
  { id: 'lp1', resource: 'course-material', action: 'read', required: true },
  { id: 'lp2', resource: 'course-material', action: 'create', required: true },
  { id: 'lp3', resource: 'course-material', action: 'modify', required: true },
  { id: 'lp4', resource: 'course-material', action: 'delete', required: false },
  { id: 'lp5', resource: 'grades', action: 'read', required: false },
  { id: 'lp6', resource: 'user-records', action: 'read', required: false },
]

export const LEAST_PRIV_REQUIRED = LEAST_PRIV_OPTIONS.filter((o) => o.required).map((o) => o.id)

/* ---- Lab 8: RBAC playground ---- */

export const RBAC_USERS = ['alice', 'bob', 'charlie', 'diana'] as const
export const RBAC_ROLE_NAMES = ['intern', 'developer', 'support', 'manager', 'administrator'] as const
export const RBAC_RESOURCES = ['source-code', 'customer-data', 'production', 'billing', 'security-logs'] as const

export const RBAC_ROLES: RoleDef[] = [
  { name: 'intern', perms: [{ role: 'intern', action: 'read', resource: 'source-code' }] },
  {
    name: 'developer',
    perms: [
      { role: 'developer', action: 'read', resource: 'source-code' },
      { role: 'developer', action: 'modify', resource: 'source-code' },
      { role: 'developer', action: 'read', resource: 'billing' },
    ],
  },
  {
    name: 'support',
    perms: [
      { role: 'support', action: 'read', resource: 'customer-data' },
      { role: 'support', action: 'modify', resource: 'customer-data' },
      { role: 'support', action: 'create', resource: 'customer-data' },
    ],
  },
  {
    name: 'manager',
    perms: [
      { role: 'manager', action: 'read', resource: 'customer-data' },
      { role: 'manager', action: 'read', resource: 'billing' },
      { role: 'manager', action: 'read', resource: 'security-logs' },
    ],
  },
  {
    name: 'administrator',
    perms: [
      { role: 'administrator', action: 'read', resource: 'production' },
      { role: 'administrator', action: 'modify', resource: 'production' },
      { role: 'administrator', action: 'administer', resource: 'security-logs' },
      { role: 'administrator', action: 'read', resource: 'security-logs' },
      { role: 'administrator', action: 'delete', resource: 'billing' },
    ],
  },
]

/* ---- Lab 8: role creep (Alice) ---- */

interface CreepPerm {
  id: string
  resource: string
  action: string
  required: boolean
}

const CREEP_RESOURCES = [
  'tickets',
  'onboarding',
  'source-code',
  'customer-data',
  'financial-data',
  'production',
  'backups',
  'accounts',
  'billing',
  'security-logs',
]

const CREEP_ACTIONS = ['read', 'create', 'modify', 'delete', 'administer']

function creepCombos(): [string, string][] {
  const out: [string, string][] = []
  for (const r of CREEP_RESOURCES) {
    for (const a of CREEP_ACTIONS) out.push([r, a])
  }
  return out
}

const REQUIRED_COMBOS: [string, string][] = [
  ['tickets', 'read'],
  ['tickets', 'create'],
  ['tickets', 'modify'],
  ['onboarding', 'read'],
  ['onboarding', 'create'],
  ['onboarding', 'modify'],
  ['source-code', 'read'],
  ['customer-data', 'read'],
  ['financial-data', 'read'],
  ['production', 'read'],
  ['security-logs', 'read'],
  ['backups', 'read'],
  ['accounts', 'read'],
  ['billing', 'read'],
]

export const ALICE_PERMS: CreepPerm[] = creepCombos()
  .map(([resource, action]) => ({
    id: `${resource}|${action}`,
    resource,
    action,
    required: REQUIRED_COMBOS.some(([r, a]) => r === resource && a === action),
  }))
  .slice(0, 37)

export const ALICE_REQUIRED = ALICE_PERMS.filter((p) => p.required).map((p) => p.id)

/* ---- Lab 8: DAC/MAC/RBAC one-scenario comparison ---- */

export const MODELS = ['dac', 'mac', 'rbac'] as const
export const MODEL_FLAGS = { ownerGrants: true, policyAllows: false, roleAllows: true }

export const MODEL_ROWS = [
  { id: 'dac', allowed: true, basis: 'owner' },
  { id: 'mac', allowed: false, basis: 'policy' },
  { id: 'rbac', allowed: true, basis: 'role' },
] as const

/* ---- Lab 8: Bell-LaPadula & Biba levels ---- */

export const BL_SET = ['public', 'confidential', 'secret', 'top-secret'] as const
export const BIBA_SET = ['untrusted', 'normal', 'trusted'] as const

export const BLP_PROBE: { subject: BlLevel; object: BlLevel; action: 'read' | 'write' } = {
  subject: 'confidential',
  object: 'secret',
  action: 'read',
}

export const BIBA_PROBE: { subject: BibaLevel; object: BibaLevel; action: 'read' | 'write' } = {
  subject: 'untrusted',
  object: 'trusted',
  action: 'write',
}

/* ---- Final mission option sets ---- */

export const PASS_POLICIES = ['weak', 'good', 'strong'] as const
export const STORAGE_KINDS = ['plaintext', 'encrypted', 'hashed', 'password-hash'] as const
export const ROLE_DESIGNS = ['shared-admin', 'role-based'] as const

export const BLAST_MFA_MODES: MfaMode[] = ['none', 'sms', 'totp', 'push', 'key']