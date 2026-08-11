/* Class 8 , Role profiles, career data */

import type { MilestoneId } from './types'

export type RoleId = 'soc-analyst' | 'vulnerability-analyst' | 'penetration-tester' | 'incident-responder' | 'digital-forensics' | 'grc-specialist' | 'security-architect' | 'ciso'

export interface C8LabDef { key: string; milestone: MilestoneId | null }

export const C8_LABS: C8LabDef[] = [
  { key: 'radar', milestone: 'radar-explored' },
  { key: 'explore', milestone: 'roles-explored' },
  { key: 'workday', milestone: 'workday-understood' },
  { key: 'skills', milestone: 'skills-mapped' },
  { key: 'challenges', milestone: 'challenges-solved' },
  { key: 'paths', milestone: 'paths-understood' },
  { key: 'certs', milestone: 'certs-reviewed' },
  { key: 'fit', milestone: 'fit-assessed' },
  { key: 'result', milestone: 'career-complete' },
]
export type CareerCategory = 'defend' | 'offensive' | 'investigate' | 'govern' | 'design' | 'lead'
export type RoleSeniority = 'entry' | 'mid' | 'senior'
export type SkillLevel = 'foundation' | 'working' | 'strong' | 'advanced'

export interface RoleProfile {
  id: RoleId; name: string; category: CareerCategory; seniority: RoleSeniority
  primaryQuestion: string; shortDesc: string
  responsibilities: string[]; typicalTasks: string[]; tools: string[]
  hardSkills: string[]; softSkills: string[]; knowledgeAreas: string[]
  universitySubjects: string[]; careerProgression: string[]
  misconceptions: { think: string; reality: string }
  workday: { time: string; event: string }[]
}

export interface SkillMatrixEntry { skill: string; roleLevels: Partial<Record<RoleId, SkillLevel>>; explanation: Partial<Record<RoleId, string>> }
export interface CareerPath { from: RoleId; to: string; label: string; skills: string[] }
export interface CertInfo { id: string; name: string; audience: string; focus: string; relevance: RoleId[]; experience: string; note: string }
export interface CertificationMyth { statement: string; reality: boolean; explanation: string }
export interface AssessmentQuestion { id: string; text: string; options: { id: string; text: string; scores: Partial<Record<RoleId, number>> }[] }
export interface RoleChallenge { roleId: RoleId; scenario: string; question: string; options: string[]; correctIndex: number; explanation: string; teach: string }

export const ROLES: RoleProfile[] = [
  {
    id: 'soc-analyst', name: 'SOC Analyst', category: 'defend', seniority: 'entry',
    primaryQuestion: 'Is something suspicious happening?',
    shortDesc: 'Monitors security events, analyzes logs, and detects potential threats in real time.',
    responsibilities: ['Monitor security events', 'Analyze logs and alerts', 'Detect and escalate incidents', 'Document findings'],
    typicalTasks: ['Review SIEM alerts', 'Investigate suspicious logins', 'Correlate events across systems', 'Escalate confirmed incidents'],
    tools: ['SIEM', 'IDS/IPS', 'EDR'],
    hardSkills: ['Log analysis', 'Pattern recognition', 'Network security', 'Incident handling'],
    softSkills: ['Attention to detail', 'Communication', 'Calm under pressure'],
    knowledgeAreas: ['Networking', 'Authentication', 'Common attack patterns'],
    universitySubjects: ['Network Security', 'Vulnerability Analysis'],
    careerProgression: ['Incident Responder', 'Threat Hunter', 'SOC Manager'],
    misconceptions: { think: 'Watching hackers attack computers', reality: 'Large volumes of alerts must be triaged to find what deserves investigation.' },
    workday: [
      { time: '08:45', event: 'Review handover notes from previous shift.' },
      { time: '09:10', event: 'SIEM shows 42 failed logins for a finance account.' },
      { time: '09:25', event: 'Investigate source IP, timing, and related events.' },
      { time: '10:15', event: 'Determine: brute-force attempt from external IP.' },
      { time: '11:40', event: 'Create incident ticket with evidence and recommendation.' },
      { time: '15:00', event: 'New alert: unusual outbound traffic pattern.' },
      { time: '16:20', event: 'Document the shift findings and prepare handover.' },
    ],
  },
  {
    id: 'vulnerability-analyst', name: 'Vulnerability Analyst', category: 'offensive', seniority: 'entry',
    primaryQuestion: 'What weaknesses exist in our systems?',
    shortDesc: 'Identifies, assesses, and helps remediate security weaknesses across the organization.',
    responsibilities: ['Identify vulnerabilities', 'Assess severity and impact', 'Work with developers on fixes', 'Support remediation planning'],
    typicalTasks: ['Run vulnerability scanners', 'Validate scan findings', 'Research CVEs', 'Report to engineering teams'],
    tools: ['Vulnerability scanners', 'CVE/NVD', 'CWE', 'CVSS'],
    hardSkills: ['OWASP', 'CVSS', 'Network analysis', 'Pentesting basics', 'Patch management'],
    softSkills: ['Developer communication', 'Prioritization', 'Technical writing'],
    knowledgeAreas: ['Web security', 'System hardening', 'Exploit fundamentals'],
    universitySubjects: ['Web Security', 'Vulnerability Analysis', 'DevSecOps'],
    careerProgression: ['Penetration Tester', 'Application Security', 'Security Engineer'],
    misconceptions: { think: 'Running scanners and reading reports', reality: 'Validating findings, understanding business impact, and communicating with developers.' },
    workday: [
      { time: '09:00', event: 'Review overnight scan results.' },
      { time: '09:30', event: 'Validate a critical RCE finding (CVSS 9.8).' },
      { time: '10:00', event: 'Confirm the vulnerability is exploitable in the test environment.' },
      { time: '11:00', event: 'Write a remediation ticket for the development team.' },
      { time: '13:00', event: 'Research a newly published CVE relevant to internal software.' },
      { time: '15:00', event: 'Meet with developers to explain the finding.' },
      { time: '16:00', event: 'Update the vulnerability tracking dashboard.' },
    ],
  },
  {
    id: 'penetration-tester', name: 'Penetration Tester', category: 'offensive', seniority: 'mid',
    primaryQuestion: 'How hard is it to break in?',
    shortDesc: 'Simulates authorized attacks to find vulnerabilities before real attackers do.',
    responsibilities: ['Conduct authorized penetration tests', 'Identify vulnerabilities manually and with tools', 'Produce reports with evidence', 'Recommend remediation'],
    typicalTasks: ['Review scope and authorization', 'Perform reconnaissance', 'Exploit vulnerabilities within scope', 'Document findings and write reports'],
    tools: ['Kali Linux', 'Metasploit', 'Burp Suite', 'Wireshark', 'Nmap', 'Hydra'],
    hardSkills: ['Python', 'Bash', 'Web security', 'XSS/SQLi/CSRF', 'Social engineering', 'OSINT'],
    softSkills: ['Creative thinking', 'Report writing', 'Client communication'],
    knowledgeAreas: ['Web security', 'Network protocols', 'Exploit development', 'Privilege escalation'],
    universitySubjects: ['Web Security', 'Exploit Development', 'Vulnerability Analysis', 'Mobile Security'],
    careerProgression: ['Senior Pentester', 'Red Team Lead', 'Security Consultant', 'Security Architect'],
    misconceptions: { think: 'Running hacking tools', reality: 'Authorized testing within scope, validating findings, collecting evidence, and communicating risk.' },
    workday: [
      { time: '09:00', event: 'Review scope and rules of engagement.' },
      { time: '09:30', event: 'Reconnaissance: enumerate subdomains and services.' },
      { time: '10:30', event: 'Discover an exposed admin interface.' },
      { time: '11:00', event: 'Verify the finding is within scope before exploitation.' },
      { time: '13:00', event: 'Exploit SQL injection, extract sample data as proof.' },
      { time: '15:00', event: 'Document the finding with screenshots and remediation steps.' },
      { time: '16:30', event: 'Prepare the final report for the client.' },
    ],
  },
  {
    id: 'incident-responder', name: 'Incident Responder', category: 'defend', seniority: 'mid',
    primaryQuestion: 'How do we stop and recover from this attack?',
    shortDesc: 'Reacts to security incidents, contains threats, and coordinates recovery.',
    responsibilities: ['Respond to security incidents', 'Triage and contain attacks', 'Coordinate forensics', 'Develop playbooks'],
    typicalTasks: ['Investigate escalated alerts', 'Contain affected systems', 'Collect forensic evidence', 'Lead incident calls'],
    tools: ['SIEM', 'EDR', 'IDS/IPS', 'Volatility', 'Autopsy'],
    hardSkills: ['Ransomware response', 'APT response', 'Live forensics', 'Malware analysis'],
    softSkills: ['Fast decision-making', 'Team coordination', 'Clear communication under stress'],
    knowledgeAreas: ['Network forensics', 'Malware behavior', 'Adversary tactics'],
    universitySubjects: ['Web Security', 'Vulnerability Analysis', 'Exploit Development'],
    careerProgression: ['DFIR Specialist', 'Incident Response Lead', 'Security Operations Manager'],
    misconceptions: { think: 'Panicking and unplugging servers', reality: 'Containment, coordination, investigation and documentation under time pressure.' },
    workday: [
      { time: '09:00', event: 'EDR reports ransomware behavior on one workstation.' },
      { time: '09:05', event: 'Isolate the affected endpoint from the network.' },
      { time: '09:15', event: 'Begin live forensics: process list, network connections, file changes.' },
      { time: '10:00', event: 'Identify initial infection vector: phishing attachment.' },
      { time: '11:30', event: 'Brief the security manager on containment status.' },
      { time: '14:00', event: 'Coordinate with IT to restore from clean backups.' },
      { time: '16:00', event: 'Write the incident report and update the response playbook.' },
    ],
  },
  {
    id: 'digital-forensics', name: 'Digital Forensics Analyst', category: 'investigate', seniority: 'mid',
    primaryQuestion: 'What exactly happened, and what is the evidence?',
    shortDesc: 'Collects and analyzes digital evidence to reconstruct security incidents.',
    responsibilities: ['Collect digital evidence', 'Analyze disks and memory', 'Recover deleted data', 'Prepare forensic reports'],
    typicalTasks: ['Create forensic images', 'Analyze file system artifacts', 'Recover deleted files', 'Build event timelines'],
    tools: ['Autopsy', 'FTK', 'EnCase', 'Volatility', 'Wireshark', 'Ghidra'],
    hardSkills: ['Windows forensics', 'Linux forensics', 'Timeline analysis', 'Evidence preservation'],
    softSkills: ['Precision', 'Documentation', 'Expert testimony preparation'],
    knowledgeAreas: ['File systems', 'Operating system internals', 'Chain of custody'],
    universitySubjects: ['Digital Forensics', 'Network Security', 'Operating Systems'],
    careerProgression: ['DFIR Specialist', 'Forensics Lead', 'Incident Response Manager'],
    misconceptions: { think: 'Magic tools that find everything', reality: 'Methodical evidence collection, careful analysis, and precise documentation under legal standards.' },
    workday: [
      { time: '09:00', event: 'Receive a workstation for forensic analysis.' },
      { time: '09:30', event: 'Create a forensically sound disk image.' },
      { time: '10:00', event: 'Analyze browser history and recent file access.' },
      { time: '11:30', event: 'Recover deleted email attachments.' },
      { time: '14:00', event: 'Build a timeline: download, execution, outbound connection.' },
      { time: '16:00', event: 'Document findings with evidence references.' },
    ],
  },
  {
    id: 'grc-specialist', name: 'GRC Specialist', category: 'govern', seniority: 'mid',
    primaryQuestion: 'Are we managing security risk appropriately?',
    shortDesc: 'Implements security standards, assesses risk and compliance, and conducts audits.',
    responsibilities: ['Implement security standards', 'Perform risk assessments', 'Assess compliance', 'Conduct audits'],
    typicalTasks: ['Gather evidence for audits', 'Review security controls', 'Write risk assessments', 'Train staff'],
    tools: ['GRC platforms', 'Risk assessment frameworks', 'ISO 27001', 'NIST', 'GDPR'],
    hardSkills: ['IT laws', 'Data protection', 'Auditing', 'Documentation'],
    softSkills: ['Communication', 'Stakeholder management', 'Policy writing'],
    knowledgeAreas: ['Risk management', 'Compliance frameworks', 'Security governance'],
    universitySubjects: ['IT Law', 'Security Management', 'Risk Analysis'],
    careerProgression: ['Risk Analyst', 'GRC Manager', 'Security Director', 'CISO'],
    misconceptions: { think: 'Filling compliance spreadsheets', reality: 'Understanding organizational risk and ensuring controls meet business and regulatory requirements.' },
    workday: [
      { time: '09:00', event: 'Review control evidence for ISO 27001 audit.' },
      { time: '10:00', event: 'Interview system owners about access control implementation.' },
      { time: '11:30', event: 'Document a gap: privileged accounts without MFA.' },
      { time: '13:00', event: 'Prepare risk assessment for a new cloud service.' },
      { time: '15:00', event: 'Meet with legal about GDPR data processing requirements.' },
      { time: '16:00', event: 'Update the risk register.' },
    ],
  },
  {
    id: 'security-architect', name: 'Security Architect', category: 'design', seniority: 'senior',
    primaryQuestion: 'How should we design this system to be secure?',
    shortDesc: 'Designs security architectures, evaluates technologies, and guides engineering teams.',
    responsibilities: ['Design security architectures', 'Review existing architectures', 'Evaluate security technologies', 'Guide security engineering'],
    typicalTasks: ['Conduct threat modeling', 'Design network security controls', 'Review cloud architectures', 'Advise on security technology selection'],
    tools: ['Threat modeling tools', 'Architecture frameworks', 'Cloud security tools'],
    hardSkills: ['TLS', 'IPsec', 'VPN', 'Zero Trust', 'Cloud security', 'Threat modeling'],
    softSkills: ['Systems thinking', 'Technical leadership', 'Trade-off analysis'],
    knowledgeAreas: ['Network architecture', 'Identity and access', 'Cryptography', 'Cloud platforms'],
    universitySubjects: ['Network Security', 'Cryptography', 'Secure Software Design'],
    careerProgression: ['Security Engineering Lead', 'Principal Architect', 'CISO'],
    misconceptions: { think: 'Drawing security diagrams', reality: 'Making trade-off decisions that balance security, cost, usability and business requirements.' },
    workday: [
      { time: '09:00', event: 'Review a proposed cloud migration architecture.' },
      { time: '10:00', event: 'Identify: public subnet exposure without WAF.' },
      { time: '11:00', event: 'Design: add WAF, segment DMZ, enforce mTLS.' },
      { time: '13:00', event: 'Evaluate two authentication products against requirements.' },
      { time: '15:00', event: 'Present architecture recommendations to engineering lead.' },
      { time: '16:00', event: 'Document the architecture decision record.' },
    ],
  },
  {
    id: 'ciso', name: 'CISO', category: 'lead', seniority: 'senior',
    primaryQuestion: 'How do we manage security as a business function?',
    shortDesc: 'Leads the security strategy, risk management, and security program for the organization.',
    responsibilities: ['Security strategy', 'Risk management', 'Security program leadership', 'Executive communication'],
    typicalTasks: ['Present security metrics to the board', 'Manage the security budget', 'Coordinate incident response at leadership level', 'Build the security team'],
    tools: ['Risk dashboards', 'Governance platforms', 'Executive reporting tools'],
    hardSkills: ['Security technologies', 'Standards (ISO, NIST)', 'Laws and regulations', 'Risk frameworks'],
    softSkills: ['Leadership', 'Business communication', 'Strategic thinking', 'Budget management'],
    knowledgeAreas: ['Security governance', 'Business risk', 'Compliance', 'Security architecture'],
    universitySubjects: ['Security Management', 'IT Law', 'Business Administration'],
    careerProgression: ['VP of Security', 'Chief Trust Officer'],
    misconceptions: { think: 'The company\'s top hacker', reality: 'Leading security strategy and making risk decisions with business leadership.' },
    workday: [
      { time: '08:30', event: 'Review overnight security metrics dashboard.' },
      { time: '09:00', event: 'Briefing: major incident contained, root cause analysis ongoing.' },
      { time: '10:00', event: 'Present security program status to the executive committee.' },
      { time: '11:30', event: 'Discuss budget for next year\'s security investments.' },
      { time: '14:00', event: 'Meet with legal about new regulatory requirements.' },
      { time: '16:00', event: 'Review hiring plan for the security team.' },
    ],
  },
]

export const SKILL_MATRIX: SkillMatrixEntry[] = [
  { skill: 'Networking', roleLevels: { 'soc-analyst': 'strong', 'penetration-tester': 'strong', 'incident-responder': 'strong', 'security-architect': 'strong', 'vulnerability-analyst': 'working', 'digital-forensics': 'working', 'grc-specialist': 'foundation', 'ciso': 'foundation' }, explanation: { 'soc-analyst': 'Understand traffic patterns to spot anomalies.', 'penetration-tester': 'Understand protocols and services to find attack paths.', 'ciso': 'Enough to assess architectural risk and communicate with technical teams.' } },
  { skill: 'Linux', roleLevels: { 'soc-analyst': 'working', 'penetration-tester': 'strong', 'digital-forensics': 'working', 'vulnerability-analyst': 'working', 'incident-responder': 'working' }, explanation: {} },
  { skill: 'Windows', roleLevels: { 'soc-analyst': 'working', 'incident-responder': 'working', 'digital-forensics': 'strong' }, explanation: {} },
  { skill: 'Programming/Scripting', roleLevels: { 'penetration-tester': 'strong', 'vulnerability-analyst': 'working', 'soc-analyst': 'working', 'incident-responder': 'working' }, explanation: {} },
  { skill: 'Web Security', roleLevels: { 'penetration-tester': 'strong', 'vulnerability-analyst': 'strong', 'soc-analyst': 'working' }, explanation: {} },
  { skill: 'Cryptography', roleLevels: { 'security-architect': 'strong', 'penetration-tester': 'working', 'ciso': 'foundation' }, explanation: {} },
  { skill: 'Cloud', roleLevels: { 'security-architect': 'strong', 'vulnerability-analyst': 'working', 'grc-specialist': 'working' }, explanation: {} },
  { skill: 'Threat Detection', roleLevels: { 'soc-analyst': 'strong', 'incident-responder': 'strong' }, explanation: {} },
  { skill: 'Incident Response', roleLevels: { 'incident-responder': 'strong', 'soc-analyst': 'working', 'digital-forensics': 'working' }, explanation: {} },
  { skill: 'Digital Forensics', roleLevels: { 'digital-forensics': 'strong', 'incident-responder': 'working' }, explanation: {} },
  { skill: 'Risk Management', roleLevels: { 'grc-specialist': 'strong', 'ciso': 'strong', 'security-architect': 'working' }, explanation: {} },
  { skill: 'Communication', roleLevels: { 'grc-specialist': 'strong', 'ciso': 'strong', 'incident-responder': 'working', 'security-architect': 'working', 'penetration-tester': 'working' }, explanation: {} },
  { skill: 'Documentation', roleLevels: { 'digital-forensics': 'strong', 'grc-specialist': 'strong', 'soc-analyst': 'working', 'incident-responder': 'working' }, explanation: {} },
  { skill: 'Leadership', roleLevels: { 'ciso': 'strong', 'security-architect': 'working', 'incident-responder': 'working' }, explanation: {} },
  { skill: 'Threat Modeling', roleLevels: { 'security-architect': 'strong', 'penetration-tester': 'working' }, explanation: {} },
]

export const CAREER_PATHS: CareerPath[] = [
  { from: 'soc-analyst', to: 'incident-responder', label: 'Incident Responder', skills: ['Incident triage', 'Endpoint investigation', 'Network analysis', 'Malware fundamentals'] },
  { from: 'vulnerability-analyst', to: 'penetration-tester', label: 'Penetration Tester', skills: ['Exploitation techniques', 'Manual testing', 'Report writing', 'Tool proficiency'] },
  { from: 'penetration-tester', to: 'security-architect', label: 'Security Architect', skills: ['Architecture design', 'Threat modeling', 'Cloud security', 'Risk assessment'] },
  { from: 'incident-responder', to: 'digital-forensics', label: 'Digital Forensics', skills: ['Evidence collection', 'Artifact analysis', 'Timeline reconstruction', 'Chain of custody'] },
  { from: 'digital-forensics', to: 'incident-responder', label: 'Incident Response Lead', skills: ['Response coordination', 'Malware analysis', 'Report writing', 'Playbook development'] },
  { from: 'grc-specialist', to: 'ciso', label: 'CISO path', skills: ['Risk management', 'Compliance', 'Leadership', 'Budget management', 'Business communication'] },
  { from: 'security-architect', to: 'ciso', label: 'CISO path', skills: ['Strategy', 'Budget', 'Executive communication', 'Program management'] },
]

export const CERTS: CertInfo[] = [
  { id: 'sec+', name: 'Security+', audience: 'Beginner', focus: 'Broad security fundamentals', relevance: [], experience: 'None required', note: 'Useful foundation for students entering cybersecurity.' },
  { id: 'ceh', name: 'CEH', audience: 'Early career', focus: 'Offensive security concepts', relevance: ['penetration-tester'], experience: 'Some hands-on recommended', note: 'Introduces penetration testing methodology and tools.' },
  { id: 'cissp', name: 'CISSP', audience: 'Experienced professionals', focus: 'Security leadership', relevance: ['security-architect', 'ciso', 'grc-specialist'], experience: 'Several years required', note: 'Typically intended for experienced professionals.' },
  { id: 'oscp', name: 'OSCP', audience: 'Hands-on offensive', focus: 'Practical penetration testing', relevance: ['penetration-tester'], experience: 'Solid networking/Linux knowledge', note: 'Hands-on offensive security certification.' },
  { id: 'cism', name: 'CISM', audience: 'Management', focus: 'Security management', relevance: ['ciso', 'grc-specialist'], experience: 'Management experience', note: 'Focuses on managing security programs.' },
  { id: 'gsec', name: 'GSEC', audience: 'Early/mid career', focus: 'Security essentials', relevance: [], experience: 'Some experience helpful', note: 'Practical security knowledge across multiple domains.' },
  { id: 'chfi', name: 'CHFI', audience: 'Specialist', focus: 'Digital forensics', relevance: ['digital-forensics'], experience: 'Forensics fundamentals', note: 'Focused on digital forensic investigation.' },
  { id: 'ccsp', name: 'CCSP', audience: 'Cloud specialists', focus: 'Cloud security', relevance: ['security-architect'], experience: 'Cloud experience recommended', note: 'Cloud security architecture and operations.' },
]

export const CERT_MYTHS: CertificationMyth[] = [
  { statement: 'A certification guarantees a cybersecurity job.', reality: false, explanation: 'Certifications support a career. Employers also value hands-on skills, projects, and experience.' },
  { statement: 'A degree is useless if you have certifications.', reality: false, explanation: 'Degrees and certifications serve different purposes. Both can strengthen your profile.' },
  { statement: 'You need to know every security tool before applying for a SOC role.', reality: false, explanation: 'Entry-level roles expect foundational knowledge. Tools are learned on the job.' },
  { statement: 'Hands-on projects can demonstrate skills.', reality: true, explanation: 'Personal labs, CTF participation and open-source contributions are evidence of practical ability.' },
  { statement: 'You can move between cybersecurity specialties.', reality: true, explanation: 'The skills overlap. Many professionals transition between defensive, offensive and governance roles.' },
  { statement: 'Every cybersecurity job requires advanced programming.', reality: false, explanation: 'Programming helps in many roles but is not required for every cybersecurity career.' },
]

export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  {
    id: 'q1', text: 'You find a suspicious login. What sounds most interesting?',
    options: [
      { id: 'A', text: 'Investigating logs and finding the attacker', scores: { 'soc-analyst': 3, 'incident-responder': 2 } },
      { id: 'B', text: 'Testing how the system could be compromised', scores: { 'penetration-tester': 3, 'vulnerability-analyst': 2 } },
      { id: 'C', text: 'Preserving evidence and reconstructing events', scores: { 'digital-forensics': 3, 'incident-responder': 2 } },
      { id: 'D', text: 'Understanding the risk and improving controls', scores: { 'grc-specialist': 3, 'ciso': 2 } },
      { id: 'E', text: 'Designing a more secure architecture', scores: { 'security-architect': 3 } },
      { id: 'F', text: 'Making the security decision for the organization', scores: { 'ciso': 3, 'grc-specialist': 2 } },
    ],
  },
  {
    id: 'q2', text: 'What kind of result feels most satisfying?',
    options: [
      { id: 'A', text: 'Finding a hidden attack', scores: { 'soc-analyst': 3, 'incident-responder': 2 } },
      { id: 'B', text: 'Breaking a system legally', scores: { 'penetration-tester': 3, 'vulnerability-analyst': 2 } },
      { id: 'C', text: 'Reconstructing what happened', scores: { 'digital-forensics': 3, 'incident-responder': 2 } },
      { id: 'D', text: 'Closing a compliance gap', scores: { 'grc-specialist': 3, 'ciso': 2 } },
      { id: 'E', text: 'Designing a secure system', scores: { 'security-architect': 3 } },
      { id: 'F', text: 'Reducing organizational risk', scores: { 'ciso': 3, 'grc-specialist': 2 } },
    ],
  },
  {
    id: 'q3', text: 'What would you rather spend an afternoon doing?',
    options: [
      { id: 'A', text: 'Analyzing alerts', scores: { 'soc-analyst': 3 } },
      { id: 'B', text: 'Testing a web application', scores: { 'penetration-tester': 3, 'vulnerability-analyst': 2 } },
      { id: 'C', text: 'Analyzing a disk image', scores: { 'digital-forensics': 3 } },
      { id: 'D', text: 'Reviewing security controls', scores: { 'grc-specialist': 3 } },
      { id: 'E', text: 'Drawing a network architecture', scores: { 'security-architect': 3 } },
      { id: 'F', text: 'Discussing risk with leadership', scores: { 'ciso': 3, 'grc-specialist': 2 } },
    ],
  },
  {
    id: 'q4', text: 'How do you prefer to work?',
    options: [
      { id: 'A', text: 'Monitoring and responding to events', scores: { 'soc-analyst': 3, 'incident-responder': 2 } },
      { id: 'B', text: 'Deep focus on one technical problem', scores: { 'penetration-tester': 3, 'digital-forensics': 2 } },
      { id: 'C', text: 'Coordinating a team during an incident', scores: { 'incident-responder': 3, 'ciso': 1 } },
      { id: 'D', text: 'Writing policies and reviewing evidence', scores: { 'grc-specialist': 3 } },
      { id: 'E', text: 'Making long-term design decisions', scores: { 'security-architect': 3 } },
      { id: 'F', text: 'Managing people, budget and strategy', scores: { 'ciso': 3 } },
    ],
  },
  {
    id: 'q5', text: 'Which statement do you most agree with?',
    options: [
      { id: 'A', text: 'I want to protect systems from attackers.', scores: { 'soc-analyst': 3, 'incident-responder': 2 } },
      { id: 'B', text: 'I want to find weaknesses before attackers do.', scores: { 'penetration-tester': 3, 'vulnerability-analyst': 2 } },
      { id: 'C', text: 'I want to reconstruct exactly what happened.', scores: { 'digital-forensics': 3 } },
      { id: 'D', text: 'I want to ensure the organization does the right thing.', scores: { 'grc-specialist': 3, 'ciso': 2 } },
      { id: 'E', text: 'I want to design systems that are hard to break.', scores: { 'security-architect': 3 } },
      { id: 'F', text: 'I want to lead security for an organization.', scores: { 'ciso': 3 } },
    ],
  },
  {
    id: 'q6', text: 'What environment do you prefer?',
    options: [
      { id: 'A', text: 'Fast-paced operations center with real-time alerts', scores: { 'soc-analyst': 3, 'incident-responder': 2 } },
      { id: 'B', text: 'Independent technical exploration', scores: { 'penetration-tester': 3 } },
      { id: 'C', text: 'Methodical, detail-focused laboratory work', scores: { 'digital-forensics': 3 } },
      { id: 'D', text: 'Structured governance and stakeholder interactions', scores: { 'grc-specialist': 3 } },
      { id: 'E', text: 'Cross-team architecture and design discussions', scores: { 'security-architect': 3 } },
      { id: 'F', text: 'Executive meetings and strategic decisions', scores: { 'ciso': 3 } },
    ],
  },
]

export const ROLE_CHALLENGES: RoleChallenge[] = [
  {
    roleId: 'soc-analyst', scenario: '42 failed login attempts followed by one successful login from an unfamiliar IP. The account belongs to a finance employee.',
    question: 'What should you do first?',
    options: ['Disable every account in the company', 'Ignore it because the login succeeded', 'Investigate the account, source, timing, and related activity', 'Immediately delete the user account'],
    correctIndex: 2,
    explanation: 'Good triage gathers enough context to determine whether the event is malicious before taking disruptive action.',
    teach: 'SOC work is about investigation before action. Gather context: timing, source, destination, frequency, and related events.',
  },
  {
    roleId: 'vulnerability-analyst', scenario: 'Scanner reports CRITICAL: Remote Code Execution, CVSS 9.8 on your production web server.',
    question: 'What should you do next?',
    options: ['Patch immediately without testing', 'Ignore the finding', 'Validate the finding, identify affected assets, assess business impact, prioritize remediation', 'Close the ticket'],
    correctIndex: 2,
    explanation: 'Validating the finding prevents chasing false positives. Understanding business impact helps prioritize remediation.',
    teach: 'Vulnerability management means prioritizing. Not every finding requires immediate action.',
  },
  {
    roleId: 'penetration-tester', scenario: 'During an authorized test, you discover an exposed administrative interface.',
    question: 'What matters before attempting exploitation?',
    options: ['Exploit immediately if you can', 'Report it and stop testing', 'Confirm it is within scope and that you have authorization', 'Ask the client after exploiting'],
    correctIndex: 2,
    explanation: 'Technical ability is not enough. A penetration test operates within an agreed scope and authorization.',
    teach: 'Professional pentesting requires scope, authorization, methodology, and evidence collection.',
  },
  {
    roleId: 'incident-responder', scenario: 'EDR reports ransomware behavior on one workstation.',
    question: 'What is the best immediate action?',
    options: ['Immediately shut down every server', 'Ignore until more alerts appear', 'Contain the affected system and begin investigation', 'Delete the EDR logs'],
    correctIndex: 2,
    explanation: 'Containment reduces potential damage while preserving evidence for investigation.',
    teach: 'Incident response is about containment, preservation, investigation, and recovery.',
  },
  {
    roleId: 'digital-forensics', scenario: 'A workstation may contain evidence of unauthorized access.',
    question: 'What is important before analyzing it?',
    options: ['Start investigating the live system immediately', 'Delete temporary files', 'Preserve the original evidence and maintain chain of custody', 'Ask the user to describe what happened'],
    correctIndex: 2,
    explanation: 'Preserving the original evidence and documenting chain of custody is essential for forensic validity.',
    teach: 'Forensics requires evidence preservation before analysis. The chain of custody must be documented.',
  },
  {
    roleId: 'grc-specialist', scenario: 'An audit finds several privileged accounts without MFA, violating the security policy.',
    question: 'What should a GRC professional do?',
    options: ['Ignore the finding because MFA is inconvenient', 'Identify the gap, assess risk, document findings, track remediation', 'Disable all privileged accounts immediately', 'Blame the IT department'],
    correctIndex: 1,
    explanation: 'GRC identifies gaps, assesses risk, and drives remediation through structured processes.',
    teach: 'GRC work is about structured risk management: identify, assess, document, remediate, and monitor.',
  },
  {
    roleId: 'security-architect', scenario: 'The organization wants to expose an internal application directly to the Internet.',
    question: 'Which architecture is most appropriate?',
    options: ['Expose the internal server directly on a public IP', 'Place a reverse proxy/WAF in front, enforce TLS, and use network segmentation', 'Give every employee direct VPN access', 'Move the server to the cloud without any changes'],
    correctIndex: 1,
    explanation: 'A reverse proxy with WAF, TLS enforcement, and network segmentation reduces attack surface while providing access.',
    teach: 'Security architecture balances security requirements with usability. Design decisions affect the attack surface.',
  },
  {
    roleId: 'ciso', scenario: 'The company can afford only one major security investment this year.',
    question: 'Which investment should a CISO prioritize?',
    options: ['Buy every available security tool', 'Replace every firewall', 'Assess risk, identify the control that reduces the most critical risk, and fund that', 'Ignore security this year'],
    correctIndex: 2,
    explanation: 'CISO decisions are risk decisions. Spend goes where it reduces the most organizational risk, not where the vendor pitch is loudest.',
    teach: 'CISO decisions are risk-based resource allocation. The right investment depends on threat landscape, business priorities and current maturity.',
  },
]

export const REFLECTION_OPTIONS = [
  { id: 'build', label: 'BUILD', desc: 'I want to build secure systems.', recommendation: 'Class 2, 3, 7' },
  { id: 'break', label: 'BREAK', desc: 'I want to test systems.', recommendation: 'Class 4, 6, 7' },
  { id: 'investigate', label: 'INVESTIGATE', desc: 'I want to investigate attacks.', recommendation: 'Class 5, 6, 7' },
  { id: 'defend', label: 'DEFEND', desc: 'I want to detect and stop attacks.', recommendation: 'Class 4, 5, 6' },
  { id: 'govern', label: 'GOVERN', desc: 'I want to manage security and risk.', recommendation: 'Class 1, 4, 6, 7' },
  { id: 'design', label: 'DESIGN', desc: 'I want to design secure architectures.', recommendation: 'Class 2, 3, 6, 7' },
  { id: 'lead', label: 'LEAD', desc: 'I want to lead security programs.', recommendation: 'Class 1, 4, 6, 7' },
]