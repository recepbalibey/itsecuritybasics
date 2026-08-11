/* Class 5 , Attack chain reconstruction engine */

export interface ChainEvent {
  id: string
  label: string
  order: number
  stage: string
  evidence: string
  objective: string
  defense: string
}

export const CHAIN_ORDER = [
  'recon',
  'social',
  'delivery',
  'execution',
  'persistence',
  'c2',
  'collection',
  'exfiltration',
] as const

export type ChainStage = (typeof CHAIN_ORDER)[number]

export function stageLabel(s: ChainStage): string {
  switch (s) {
    case 'recon': return 'Targeting'
    case 'social': return 'Social engineering'
    case 'delivery': return 'Delivery'
    case 'execution': return 'Execution'
    case 'persistence': return 'Persistence'
    case 'c2': return 'Command & Control'
    case 'collection': return 'Collection'
    case 'exfiltration': return 'Exfiltration'
  }
}

export function correctOrder(): string[] {
  return [...CHAIN_ORDER]
}

export function checkChainOrder(studentOrder: string[]): { correct: boolean; positions: boolean[]; correctCount: number } {
  const positions = studentOrder.map((id, i) => id === CHAIN_ORDER[i])
  const correctCount = positions.filter(Boolean).length
  return { correct: correctCount === CHAIN_ORDER.length, positions, correctCount }
}

export function shuffledEvents(events: ChainEvent[]): ChainEvent[] {
  const order = [...events]
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]]
  }
  return order
}