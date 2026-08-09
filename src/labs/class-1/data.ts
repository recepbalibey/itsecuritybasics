import type {
  Asset,
  ControlId,
  KillStageMeta,
  ObjectiveMeta,
  SecurityControl,
} from './types'

export const KILL_STAGES: KillStageMeta[] = [
  { id: 'recon', label: 'Reconnaissance', blurb: 'Collecting information about the target.' },
  { id: 'weaponization', label: 'Weaponization', blurb: 'Preparing something to deliver.' },
  { id: 'delivery', label: 'Delivery', blurb: 'Getting it to the target.' },
  { id: 'exploitation', label: 'Exploitation', blurb: 'Using a vulnerability to gain access.' },
  { id: 'installation', label: 'Installation', blurb: 'Keeping access persistent.' },
  { id: 'c2', label: 'Command & Control', blurb: 'Remote control of the compromised host.' },
  { id: 'actions', label: 'Actions on Objectives', blurb: 'Achieving the attacker\u2019s goal.' },
]

export const OBJECTIVES: ObjectiveMeta[] = [
  {
    id: 'steal',
    label: 'Steal customer data',
    detail: 'Copy NovaTech\u2019s customer database.',
    primaryCia: 'confidentiality',
    impact: 'Confidentiality compromised. Data leaves the company.',
  },
  {
    id: 'modify',
    label: 'Modify customer records',
    detail: 'Change data stored by the internal application.',
    primaryCia: 'integrity',
    impact: 'Integrity compromised. Trusted records are now wrong.',
  },
  {
    id: 'ransomware',
    label: 'Deploy ransomware',
    detail: 'Encrypt NovaTech\u2019s files and demand payment.',
    primaryCia: 'availability',
    impact: 'Availability compromised. Systems become unusable.',
  },
  {
    id: 'disrupt',
    label: 'Disrupt the website',
    detail: 'Take NovaTech\u2019s public website offline.',
    primaryCia: 'availability',
    impact: 'Availability compromised. Customers cannot reach NovaTech.',
  },
]

export const ASSETS: Asset[] = [
  {
    id: 'db',
    name: 'Customer Database',
    type: 'Database',
    importance: 'HIGH',
    description: 'Stores customer profiles, orders, and payment metadata.',
    cia: { confidentiality: 'HIGH', integrity: 'HIGH', availability: 'MEDIUM' },
    details: [
      { label: 'Contains', value: 'Profiles · Orders · Payment metadata' },
      { label: 'Security importance', value: 'HIGH' },
      { label: 'Why it matters', value: 'Customers trust NovaTech with personal and payment data.' },
    ],
  },
  {
    id: 'app',
    name: 'Application Server',
    type: 'Internal application',
    importance: 'MEDIUM',
    description: 'Runs NovaTech\u2019s internal application used by staff.',
    cia: { confidentiality: 'MEDIUM', integrity: 'MEDIUM', availability: 'MEDIUM' },
    details: [
      { label: 'Handles', value: 'Orders, customer records, workflows' },
      { label: 'Access', value: 'Employees only, from the internal network' },
    ],
  },
  {
    id: 'web',
    name: 'Web Server',
    type: 'Public website',
    importance: 'MEDIUM',
    description: 'Serves novatech.example to the public internet.',
    cia: { confidentiality: 'LOW', integrity: 'MEDIUM', availability: 'HIGH' },
    details: [
      { label: 'Publicly reachable', value: 'Yes, from the internet' },
      { label: 'Contains', value: 'Marketing pages and product information' },
      { label: 'Why it matters', value: 'Looks trustworthy to customers and attackers alike.' },
    ],
  },
  {
    id: 'email',
    name: 'Email System',
    type: 'Communication',
    importance: 'MEDIUM',
    description: 'NovaTech\u2019s mail system. Handles employee inboxes.',
    cia: { confidentiality: 'MEDIUM', integrity: 'MEDIUM', availability: 'MEDIUM' },
    details: [
      { label: 'Accounts', value: 'firstname@novatech.example' },
      { label: 'Risk', value: 'Common entry point for attacks' },
    ],
  },
  {
    id: 'laptop',
    name: 'Employee Laptop',
    type: 'Endpoint',
    importance: 'MEDIUM',
    description: 'Alice\u2019s work laptop. Connects to the internal network.',
    cia: { confidentiality: 'MEDIUM', integrity: 'MEDIUM', availability: 'MEDIUM' },
    details: [
      { label: 'User', value: 'Alice Novak · Finance' },
      { label: 'Software', value: 'Outdated application (missing patch)' },
    ],
  },
  {
    id: 'admin',
    name: 'Admin Workstation',
    type: 'Endpoint',
    importance: 'HIGH',
    description: 'Used by IT operations to manage servers.',
    cia: { confidentiality: 'HIGH', integrity: 'HIGH', availability: 'MEDIUM' },
    details: [
      { label: 'User', value: 'Carol Weiss · IT Operations' },
      { label: 'Access', value: 'Server administration' },
    ],
  },
  {
    id: 'backup',
    name: 'Backup System',
    type: 'Storage',
    importance: 'MEDIUM',
    description: 'Holds copies of customer data and files for recovery.',
    cia: { confidentiality: 'MEDIUM', integrity: 'HIGH', availability: 'HIGH' },
    details: [
      { label: 'Recovery', value: 'Critical for restoring after ransomware' },
      { label: 'Currently', value: 'Present, but not tested' },
    ],
  },
]

export const EMPLOYEES: { name: string; role: string; email: string }[] = [
  { name: 'Alice Novak', role: 'Finance Department', email: 'alice@novatech.example' },
  { name: 'Bob Keller', role: 'Development', email: 'bob@novatech.example' },
  { name: 'Carol Weiss', role: 'IT Operations', email: 'carol@novatech.example' },
]

export const SECURITY_BUDGET = 100

export const CONTROLS: SecurityControl[] = [
  {
    id: 'mfa',
    name: 'MFA',
    cost: 15,
    what: 'Requires a second factor beyond the password at login.',
    stops: 'Credential-based account takeover with a stolen password.',
    limitation: 'Does not stop malware that is already running on the endpoint.',
    placement: 'employee',
  },
  {
    id: 'email',
    name: 'Email Security',
    cost: 20,
    what: 'Filters phishing and malicious attachments at the mail gateway.',
    stops: 'Phishing delivery into employee inboxes.',
    limitation: 'Realistic phishing can still slip past filters.',
    placement: 'email',
  },
  {
    id: 'awareness',
    name: 'Security Awareness',
    cost: 15,
    what: 'Trains employees to recognise and report suspicious messages.',
    stops: 'A user clicking a convincing phishing message.',
    limitation: 'Depends on human judgment; can fail under pressure.',
    placement: 'employee',
  },
  {
    id: 'patch',
    name: 'Patch Management',
    cost: 20,
    what: 'Keeps software updated and removes known vulnerabilities.',
    stops: 'Exploitation of the outdated application on the laptop.',
    limitation: 'Slow for zero-day vulnerabilities.',
    placement: 'employee',
  },
  {
    id: 'edr',
    name: 'Endpoint Detection & Response',
    cost: 25,
    what: 'Detects and isolates suspicious processes on the endpoint.',
    stops: 'Malicious execution and persistence on the laptop.',
    limitation: 'Needs a good baseline and continuous tuning.',
    placement: 'employee',
  },
  {
    id: 'firewall',
    name: 'Firewall',
    cost: 20,
    what: 'Controls traffic in and out of the network.',
    stops: 'Suspicious outbound command-and-control traffic.',
    limitation: 'Application-layer attacks can pass through.',
    placement: 'network',
  },
  {
    id: 'segmentation',
    name: 'Network Segmentation',
    cost: 25,
    what: 'Separates the employee network from server networks.',
    stops: 'Reaching the database from a compromised employee laptop.',
    limitation: 'Adding it changes networking and needs planning.',
    placement: 'network',
  },
  {
    id: 'least',
    name: 'Least Privilege',
    cost: 10,
    what: 'Employees only get the access they need for their job.',
    stops: 'A compromised finance account reaching the database.',
    limitation: 'Requires disciplined account management.',
    placement: 'database',
  },
  {
    id: 'logging',
    name: 'Logging & Monitoring',
    cost: 15,
    what: 'Collects and reviews events to find suspicious activity.',
    stops: 'Nothing directly \u2014 it detects attacks while they happen.',
    limitation: 'Detection without response is not enough.',
    placement: 'network',
  },
  {
    id: 'backups',
    name: 'Backups',
    cost: 20,
    what: 'Keeps recoverable copies of data away from the systems.',
    stops: 'Not data theft or encryption by itself \u2014 it enables recovery.',
    limitation: 'Recovery takes time; backups must be tested.',
    placement: 'database',
  },
]

export const CONTROL_MAP: Record<ControlId, SecurityControl> = Object.fromEntries(
  CONTROLS.map((c) => [c.id, c]),
) as Record<ControlId, SecurityControl>

export const PLACEMENT_LABEL: Record<string, string> = {
  internet: 'Internet',
  email: 'Email gateway',
  employee: 'Employee',
  network: 'Internal network',
  server: 'Application server',
  database: 'Database',
}

export interface QuizQuestion {
  id: number
  scenario: string
  question: string
  options: string[]
  answer: number
  why: string
}

export const QUIZ: QuizQuestion[] = [
  {
    id: 1,
    scenario:
      'NovaTech has strong passwords but no MFA. An employee password is stolen.',
    question: 'Which control reduces the risk most directly?',
    options: ['MFA', 'Faster internet', 'A second monitor', 'Recycling bins'],
    answer: 0,
    why: 'MFA means the password alone is no longer enough to log in.',
  },
  {
    id: 2,
    scenario: 'A database is encrypted, but an attacker can modify customer records.',
    question: 'Which CIA property is primarily affected?',
    options: ['Confidentiality', 'Integrity', 'Availability', 'Authenticity'],
    answer: 1,
    why: 'Encryption protects confidentiality. Being able to change data damages integrity.',
  },
  {
    id: 3,
    scenario: 'A vulnerability exists in an application, but nobody has exploited it yet.',
    question: 'What is this situation?',
    options: [
      'A vulnerability, not yet an attack',
      'A successful attack',
      'A security incident',
      'A recovery process',
    ],
    answer: 0,
    why: 'A weakness alone is a vulnerability. It only becomes an attack when it is used.',
  },
  {
    id: 4,
    scenario: 'An attacker uses a vulnerability in a laptop application to run code remotely.',
    question: 'What happened?',
    options: ['Exploitation', 'Reconnaissance', 'Backup', 'Encryption'],
    answer: 0,
    why: 'Using a vulnerability to gain access is called exploitation.',
  },
]

export const TIMELINE_BASE = '10:0'