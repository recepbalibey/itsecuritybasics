import type { SeScenario } from './logic/social'
import type { MalwareCase } from './logic/malware'
import type { ChainEvent } from './logic/chain'
import type { PersistenceQuestion } from './logic/behavior'
import type { IrQuestion } from './logic/defense'
import type { MilestoneId } from './types'

export interface C5LabDef {
  key: string
  milestone: MilestoneId | null
}

export const C5_LABS: C5LabDef[] = [
  { key: 'mission', milestone: null },
  { key: 'phish', milestone: 'se-found' },
  { key: 'social', milestone: 'se-classified' },
  { key: 'malware', milestone: 'malware-classified' },
  { key: 'behavior', milestone: 'behavior-analyzed' },
  { key: 'chain', milestone: 'chain-reconstructed' },
  { key: 'defend', milestone: 'defenses-placed' },
  { key: 'respond', milestone: 'response-correct' },
  { key: 'debrief', milestone: 'investigation-complete' },
]

/* ---- Incident timeline ---- */

export const TIMELINE = [
  { time: '09:07', event: 'Employee receives email from it-support@example-university.invalid', suspicious: false },
  { time: '09:12', event: 'Employee clicks a link in the email', suspicious: false },
  { time: '09:13', event: 'Browser downloads invoice_2026.exe from update.example.invalid', suspicious: true },
  { time: '09:14', event: 'Endpoint executes suspicious process invoice_viewer.exe', suspicious: true },
  { time: '09:14', event: 'New scheduled task created: SystemHealthCheck', suspicious: true },
  { time: '09:15', event: 'Outbound connection to 203.0.113.50 on port 443', suspicious: true },
  { time: '09:18', event: 'Process reads browser credential store', suspicious: true },
  { time: '09:19', event: 'Multiple document files accessed', suspicious: true },
  { time: '09:31', event: 'Large outbound data transfer detected (15.4 MB)', suspicious: true },
]

/* ---- Phishing email (the incident trigger) ---- */

export const PHISHING_EMAIL = {
  from: 'it-support@example-university.invalid',
  subject: 'Urgent: Your account requires verification',
  body: `Dear account holder,

Our security system detected unusual activity on your university account.
To prevent suspension, you must complete the security verification
within the next 4 hours.

Failure to verify will result in account deactivation.

Verify your account here:
https://example-university.invalid/verify

Thank you for your cooperation.
University IT Support`,
}

export const EMAIL_INDICATORS = [
  { id: 'sender', label: 'Suspicious domain (.invalid)', highlight: 'it-support@example-university.invalid', explanation: 'The sender uses .invalid, not the university domain. Real university emails come from the actual institutional domain.' },
  { id: 'urgency', label: 'Time pressure', highlight: 'within the next 4 hours', explanation: 'The message creates an artificial deadline to push the victim to act without verification.' },
  { id: 'fear', label: 'Threat of suspension', highlight: 'will result in account deactivation', explanation: 'Threatening account suspension creates fear and overrides critical thinking.' },
  { id: 'link', label: 'Suspicious link', highlight: 'https://example-university.invalid/verify', explanation: 'The link does not point to the university site. Hovering would reveal the mismatch.' },
  { id: 'urgency-language', label: 'Urgency language', highlight: 'Urgent', explanation: 'Legitimate IT departments rarely send urgent emails demanding immediate action through a link.' },
  { id: 'generic', label: 'Generic greeting', highlight: 'Dear account holder', explanation: 'Real university emails often address you by name, not a generic placeholder.' },
]

/* ---- SE classification scenarios (10) ---- */

export const SE_SCENARIOS: SeScenario[] = [
  {
    id: 's1',
    technique: 'smishing',
    channel: 'sms',
    sender: 'Bank-Alert',
    message: 'Your bank account will be locked today unless you verify your identity. Click: https://bank-verify.example/code',
    indicators: ['SMS from unknown source', 'Urgency', 'Generic greeting', 'Link to suspicious domain'],
    correctAction: 'Do not click. Contact the bank through the official phone number.',
    explanation: 'Smishing uses SMS messages to impersonate a trusted institution and pressure the victim into clicking a link.',
  },
  {
    id: 's2',
    technique: 'vishing',
    channel: 'call',
    sender: 'Unknown caller claiming to be IT',
    message: '"This is the IT department. We detected a security issue on your workstation and need your MFA code to close the incident."',
    indicators: ['Unsolicited call', 'Claiming authority', 'Request for credentials/codes', 'Creating urgency'],
    correctAction: 'Refuse. Hang up. Contact IT through the official internal channel.',
    explanation: 'Vishing uses a phone call to impersonate authority and extract credentials or codes.',
  },
  {
    id: 's3',
    technique: 'spear-phishing',
    channel: 'email',
    sender: 'Prof. Dr. Mueller <prof.mueller@university-mail.co>',
    message: 'Hi Anna, I am reviewing your seminar paper on cryptography. Please open the attached revision notes before our meeting tomorrow. Best, Prof. Mueller',
    indicators: ['Personalized with name/project', 'Slightly wrong domain', 'Attachment request', 'Creates expectation'],
    correctAction: 'Verify with the professor through a different channel before opening the attachment.',
    explanation: 'Spear-phishing targets a specific person with information the attacker researched, making the message appear authentic.',
  },
  {
    id: 's4',
    technique: 'tailgating',
    channel: 'physical',
    sender: 'Unknown person at office door',
    message: 'A person with a coffee cup and lanyard stands at the secure office door. "My badge is in my bag , could you hold the door open?"',
    indicators: ['Physical access attempt', 'Appearing busy/legitimate', 'Social politeness pressure', 'No visible access badge'],
    correctAction: 'Do not let them in. Direct them to the reception or security desk.',
    explanation: 'Tailgating exploits social norms of politeness to gain unauthorized physical access.',
  },
  {
    id: 's5',
    technique: 'baiting',
    channel: 'usb',
    sender: 'Unknown source',
    message: 'A USB drive labeled "Salary Data 2026" is found in the office parking area.',
    indicators: ['Physical curiosity trigger', 'Unknown origin', 'Sensitive label', 'Left in a visible public area'],
    correctAction: 'Do not insert it. Hand it to IT security for safe inspection.',
    explanation: 'Baiting leaves a physical item where someone will find it, hoping curiosity leads them to use it.',
  },
  {
    id: 's6',
    technique: 'pretexting',
    channel: 'call',
    sender: 'Caller claiming to be from HR',
    message: '"This is HR. We are updating the emergency contact system for the building. I need to confirm your employee ID and your department schedule for the next two weeks."',
    indicators: ['Invented scenario', 'Request for seemingly harmless personal data', 'Claiming organizational authority', 'Building rapport'],
    correctAction: 'Do not share information. Ask for a reference number and verify through the HR department.',
    explanation: 'Pretexting uses a fabricated scenario to convince someone to share information they would not normally provide.',
  },
  {
    id: 's7',
    technique: 'quid-pro-quo',
    channel: 'email',
    sender: 'support@tech-help.example',
    message: 'We noticed your laptop is running slowly. Call us for a free performance check. We just need remote access for 5 minutes to optimize your system.',
    indicators: ['Offered free service', 'Request for remote access', 'Unsolicited contact', 'Unclear organization'],
    correctAction: 'Ignore. Never grant remote access based on an unsolicited offer.',
    explanation: 'Quid pro quo offers a benefit in exchange for access or information.',
  },
  {
    id: 's8',
    technique: 'scareware',
    channel: 'web',
    sender: 'Pop-up alert',
    message: 'WARNING: 12 viruses detected on your computer! Your personal data is at risk. Click SCAN NOW to protect your files.',
    indicators: ['Fear-based pop-up', 'False virus count', 'Pressure to act', 'Unfamiliar software name'],
    correctAction: 'Close the browser window. Do not click anything inside the pop-up. Run a scan with your actual endpoint protection.',
    explanation: 'Scareware creates false security alerts to trick users into downloading malicious software.',
  },
  {
    id: 's9',
    technique: 'shoulder-surfing',
    channel: 'physical',
    sender: 'Person nearby in public space',
    message: 'Someone sits close behind you in the library, occasionally glancing at your screen while you type your password.',
    indicators: ['Close physical proximity', 'Repeated glancing', 'No legitimate reason to be that close', 'Targeting login moment'],
    correctAction: 'Use a privacy screen. Angle your screen away from view. Be aware of your surroundings.',
    explanation: 'Shoulder surfing observes credentials or sensitive data by watching someone type or read their screen.',
  },
  {
    id: 's10',
    technique: 'phishing',
    channel: 'email',
    sender: 'amazon-rewards@offers.example',
    message: 'Congratulations! You have won a 500 EUR Amazon gift card. Claim your reward before it expires: https://amazon-offers.example/redeem',
    indicators: ['Too good to be true', 'Suspicious domain', 'Generic appeal', 'Urgency to act'],
    correctAction: 'Delete the email. Legitimate companies do not send unsolicited prize notifications.',
    explanation: 'Phishing sends mass messages that appear to come from a trusted source to harvest credentials or install malware.',
  },
]

/* ---- Malware cases (8) ---- */

export const MALWARE_CASES: MalwareCase[] = [
  {
    id: 'm1',
    family: 'virus',
    behavior: 'Attaches itself to legitimate executable files. When the infected file runs, the virus code also executes and spreads to other files.',
    objective: 'Replication and payload delivery.',
    spreadMethod: 'Infected files shared via email, USB, or network shares.',
    clues: 'Files change size unexpectedly. Unexpected process appears when opening documents.',
    defense: 'Endpoint protection with real-time scanning. Do not execute files from untrusted sources.',
  },
  {
    id: 'm2',
    family: 'worm',
    behavior: 'Spreads automatically across network connections without requiring the user to execute a file. Exploits known vulnerabilities.',
    objective: 'Rapid infection of an entire network segment.',
    spreadMethod: 'Network scanning for vulnerable services, then self-replicates.',
    clues: 'Network congestion. Same process appears on many machines without user interaction.',
    defense: 'Patch management. Network segmentation. Host-based firewall.',
  },
  {
    id: 'm3',
    family: 'trojan',
    behavior: 'Appears to be a useful application (e.g., a PDF reader or game) but secretly provides unauthorized access to the attacker.',
    objective: 'Establish a backdoor for remote access or deliver additional malware.',
    spreadMethod: 'User downloads and runs the program believing it is legitimate.',
    clues: 'Unexpected network connections from a trusted application. The program requests unusual permissions.',
    defense: 'Application allowlisting. Do not download software from unofficial sources.',
  },
  {
    id: 'm4',
    family: 'ransomware',
    behavior: 'Encrypts user files and demands a payment (usually cryptocurrency) for the decryption key.',
    objective: 'Financial extortion.',
    spreadMethod: 'Phishing attachments, infected downloads, or exploitation of remote access services.',
    clues: 'Files become inaccessible with changed extensions. A ransom note appears on the screen.',
    defense: 'Offline backups. Email filtering. Least privilege file access. EDR.',
  },
  {
    id: 'm5',
    family: 'rootkit',
    behavior: 'Modifies the operating system to hide its presence. Processes, files, and network connections become invisible to standard monitoring tools.',
    objective: 'Persistent, stealthy control of a compromised system.',
    spreadMethod: 'Often installed after initial compromise through a Trojan or exploit.',
    clues: 'System behaves oddly but security tools show nothing. Boot-time detection may reveal hidden components.',
    defense: 'Secure boot. Integrity checking. EDR with kernel-level visibility. Least privilege.',
  },
  {
    id: 'm6',
    family: 'botnet',
    behavior: 'Compromised systems (bots) receive commands from a remote controller. The attacker controls many machines as a coordinated network.',
    objective: 'Mass spam, DDoS attacks, credential harvesting, or cryptomining at scale.',
    spreadMethod: 'Phishing, exploit kits, or infected downloads.',
    clues: 'Periodic outbound connections to the same destination. Coordinated traffic patterns across multiple hosts.',
    defense: 'Network monitoring for beaconing. Egress filtering. EDR.',
  },
  {
    id: 'm7',
    family: 'adware',
    behavior: 'Displays unwanted advertisements, often in pop-ups or injected into web pages. May also track browsing behavior.',
    objective: 'Generate advertising revenue or sell browsing data.',
    spreadMethod: 'Bundled with free software installers.',
    clues: 'Excessive pop-up ads. Browser redirects to advertising pages. Slower system performance.',
    defense: 'Download software only from official sources. Endpoint protection. Browser ad-blockers.',
  },
  {
    id: 'm8',
    family: 'cryptojacker',
    behavior: 'Secretly uses CPU or GPU resources to mine cryptocurrency. The user notices the system becoming unusually slow or the fan running constantly.',
    objective: 'Generate cryptocurrency revenue using stolen computing power.',
    spreadMethod: 'Infected websites running mining scripts, or malware installed via phishing.',
    clues: 'High CPU/GPU usage with no visible application. System overheating. Electric bill increase.',
    defense: 'Browser mining blockers. Endpoint protection. Monitor for unexpected resource usage.',
  },
]

/* ---- Attack chain events ---- */

export const CHAIN_EVENTS: ChainEvent[] = [
  { id: 'recon', label: 'Targeting', order: 0, stage: 'recon', evidence: 'Attacker researches university email domain and employee directory.', objective: 'Identify potential victims and entry points.', defense: 'Limit public employee information.' },
  { id: 'social', label: 'Social engineering', order: 1, stage: 'social', evidence: 'Phishing email sent: "Urgent account verification" with a link to a fake portal.', objective: 'Convince the victim to take an action.', defense: 'Security awareness training. Email filtering.' },
  { id: 'delivery', label: 'Delivery', order: 2, stage: 'delivery', evidence: 'Victim clicks the link. Browser downloads invoice_2026.exe.', objective: 'Deliver the malicious payload onto the target system.', defense: 'Web filtering. Browser isolation. MFA on portal.' },
  { id: 'execution', label: 'Execution', order: 3, stage: 'execution', evidence: 'The downloaded executable runs. Process invoice_viewer.exe launches.', objective: 'Execute malicious code on the endpoint.', defense: 'Application allowlisting. Endpoint protection.' },
  { id: 'persistence', label: 'Persistence', order: 4, stage: 'persistence', evidence: 'Scheduled task SystemHealthCheck created to survive reboots.', objective: 'Ensure continued access after restarts or logouts.', defense: 'Monitor scheduled tasks. EDR with startup detection.' },
  { id: 'c2', label: 'Command & Control', order: 5, stage: 'c2', evidence: 'Outbound connection to 203.0.113.50. Periodic beaconing every 3 minutes.', objective: 'Receive instructions and communicate results to the attacker.', defense: 'Network monitoring. Egress filtering. DNS filtering.' },
  { id: 'collection', label: 'Collection', order: 6, stage: 'collection', evidence: 'Process accesses browser credential store and local documents.', objective: 'Gather valuable data from the compromised system.', defense: 'Least privilege access. DLP monitoring. Credential protection.' },
  { id: 'exfiltration', label: 'Exfiltration', order: 7, stage: 'exfiltration', evidence: 'Large outbound data transfer (15.4 MB) detected at 09:31.', objective: 'Send collected data to the attacker.', defense: 'DLP rules. Outbound traffic monitoring. Network segmentation.' },
]

/* ---- Behavior analysis log ---- */

export const BEHAVIOR_LOG = [
  { time: '09:14:03', message: 'Document viewer launched.', suspicious: false },
  { time: '09:14:04', message: 'Unknown process invoice_viewer.exe started.', suspicious: true, behavior: 'execution' as const },
  { time: '09:14:05', message: 'New executable created in AppData.', suspicious: true, behavior: 'execution' as const },
  { time: '09:14:06', message: 'Process attempted to access browser credential database.', suspicious: true, behavior: 'credential-theft' as const },
  { time: '09:14:09', message: 'Outbound connection to 203.0.113.50 initiated.', suspicious: true, behavior: 'c2-communication' as const },
  { time: '09:15:01', message: 'New scheduled task "SystemHealthCheck" created.', suspicious: true, behavior: 'persistence' as const },
  { time: '09:18:42', message: 'Multiple files accessed in Documents folder.', suspicious: true, behavior: 'data-collection' as const },
  { time: '09:19:10', message: 'Large outbound data transfer detected: 15.4 MB.', suspicious: true, behavior: 'exfiltration' as const },
  { time: '09:30:01', message: 'System update check completed.', suspicious: false },
  { time: '09:31:22', message: 'Endpoint protection alerts on unusual behavior.', suspicious: true },
]

/* ---- Persistence question ---- */

export const PERSISTENCE_QUESTIONS: PersistenceQuestion[] = [
  {
    id: 'p1',
    prompt: 'Malware executed once. What should you investigate next?',
    options: [
      'Only the original downloaded file',
      'Persistence mechanisms (scheduled tasks, startup entries, services)',
      'Printer queue',
      'Screen brightness settings',
    ],
    correctIndex: 1,
    explanation: 'If the attacker wants continued access, they need a way to survive beyond the initial execution. Investigating persistence mechanisms is essential.',
  },
]

/* ---- C2 network timeline ---- */

export const C2_CONNECTIONS = [
  { time: '09:15:02', source: 'Workstation-14', dest: '203.0.113.50', suspicious: true },
  { time: '09:18:05', source: 'Workstation-14', dest: '203.0.113.50', suspicious: true },
  { time: '09:21:08', source: 'Workstation-14', dest: '203.0.113.50', suspicious: true },
  { time: '09:24:11', source: 'Workstation-14', dest: '203.0.113.50', suspicious: true },
  { time: '09:27:14', source: 'Workstation-14', dest: '203.0.113.50', suspicious: true },
  { time: '09:19:10', source: 'Workstation-14', dest: '203.0.113.50', suspicious: true },
]

/* ---- Defense controls list ---- */

export const DEFENSE_OPTIONS = [
  { id: 'email-filtering', label: 'Email filtering', category: 'early' as const },
  { id: 'awareness', label: 'Security awareness', category: 'early' as const },
  { id: 'mfa', label: 'MFA', category: 'early' as const },
  { id: 'web-filtering', label: 'Web filtering', category: 'early' as const },
  { id: 'endpoint-protection', label: 'Endpoint protection', category: 'mid' as const },
  { id: 'app-allowlist', label: 'Application allowlisting', category: 'mid' as const },
  { id: 'least-privilege', label: 'Least privilege', category: 'mid' as const },
  { id: 'edr', label: 'EDR', category: 'mid' as const },
  { id: 'network-segmentation', label: 'Network segmentation', category: 'late' as const },
  { id: 'backup', label: 'Offline backups', category: 'late' as const },
  { id: 'dlp', label: 'DLP', category: 'late' as const },
  { id: 'incident-response', label: 'Incident response', category: 'late' as const },
]

/* ---- IR questions ---- */

export const IR_QUESTIONS: IrQuestion[] = [
  {
    id: 'ir1',
    prompt: 'EDR reports a suspicious executable. The endpoint is still online. What is the best immediate response?',
    options: [
      'Delete the computer immediately.',
      'Ignore it until more evidence appears.',
      'Isolate the endpoint and begin investigation.',
      'Ask the employee to continue working normally.',
    ],
    correctIndex: 2,
    explanation: 'Isolation reduces potential damage while preserving the ability to investigate. Deleting or ignoring loses critical evidence or leaves the attacker active.',
  },
  {
    id: 'ir2',
    prompt: 'The employee reports: "I clicked an email link." The network monitor shows repeated outbound connections. What should you ask the employee?',
    options: [
      '"Why did you click that link?"',
      '"What did you see, when exactly did it happen, and do you still have the email?"',
      '"Go back to work, we will handle it."',
      '"Turn your computer off and go home."',
    ],
    correctIndex: 1,
    explanation: 'Collecting factual timeline information from the user is critical. The goal is evidence, not blame. The employee is a witness, not a suspect.',
  },
]

/* ---- Defense organization ---- */

export interface DefenseOrgScenario {
  employees: number
  email: string
  endpoints: string
  work: string
  data: string
  soc: string
}

export const DEFENSE_ORG: DefenseOrgScenario = {
  employees: 100,
  email: 'Cloud email',
  endpoints: 'Windows endpoints',
  work: 'Remote work',
  data: 'Sensitive customer data',
  soc: 'No dedicated SOC',
}

/* ---- Reflection questions ---- */

export const REFLECTION_QUESTIONS = [
  { id: 'r1', prompt: 'What was the first point where the attack could have been stopped?' },
  { id: 'r2', prompt: 'Which piece of evidence was most important?' },
  { id: 'r3', prompt: 'Which defense would you prioritize, and why?' },
]