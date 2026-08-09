export interface ClassMeta {
  id: number
  title: string
  shortTitle: string
  topic: string
  hint: string
  status: 'available' | 'coming-soon'
}

export const CLASSES: ClassMeta[] = [
  {
    id: 1,
    title: 'Introduction to IT Security',
    shortTitle: 'Intro to IT Security',
    topic: 'Cyber Attack Simulator',
    hint: 'Follow an attack through NovaTech. Then stop it.',
    status: 'available',
  },
  {
    id: 2,
    title: 'Cryptography',
    shortTitle: 'Cryptography',
    topic: 'Encryption, keys, hashes',
    hint: 'Protect sensitive data in motion and at rest.',
    status: 'coming-soon',
  },
  {
    id: 3,
    title: 'PKI, Certificates & Hash Values',
    shortTitle: 'PKI & Hashes',
    topic: 'Trust, certificates, integrity',
    hint: 'How the web establishes trust.',
    status: 'coming-soon',
  },
  {
    id: 4,
    title: 'Password Security, MFA & Access Control',
    shortTitle: 'Passwords & Access',
    topic: 'Identity, accounts, authorization',
    hint: 'Secure identity and access at NovaTech.',
    status: 'coming-soon',
  },
  {
    id: 5,
    title: 'Malware & Social Engineering',
    shortTitle: 'Malware & Social Eng.',
    topic: 'Human and code threats',
    hint: 'NovaTech employees are targeted.',
    status: 'coming-soon',
  },
  {
    id: 6,
    title: 'Firewalls & Perimeter Security',
    shortTitle: 'Firewalls',
    topic: 'Network defense',
    hint: 'Build NovaTech\u2019s network defenses.',
    status: 'coming-soon',
  },
  {
    id: 7,
    title: 'Secure Communications',
    shortTitle: 'Secure Communications',
    topic: 'VPN · IPsec · TLS · SSH · OpenPGP · S/MIME',
    hint: 'NovaTech needs secure communication.',
    status: 'coming-soon',
  },
  {
    id: 8,
    title: 'Jobs in IT Security',
    shortTitle: 'Security Careers',
    topic: 'Roles and paths',
    hint: 'NovaTech needs security professionals.',
    status: 'coming-soon',
  },
]

export const TOTAL_CLASSES = CLASSES.length

export const getClass = (id: number) => CLASSES.find((c) => c.id === id)