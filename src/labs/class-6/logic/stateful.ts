/* Class 6 , Stateful firewall simulation */

export type ConnState = 'NEW' | 'ESTABLISHED' | 'RELATED' | 'CLOSED'

export interface ConnectionEntry {
  sourceIP: string
  sourcePort: number
  destIP: string
  destPort: number
  protocol: string
  state: ConnState
}

export interface StatefulResult {
  allowed: boolean
  reason: string
  state: ConnState
}

export interface StateTable {
  connections: ConnectionEntry[]
}

export function createStateTable(): StateTable {
  return { connections: [] }
}

export function addConnection(table: StateTable, entry: ConnectionEntry): StateTable {
  const exists = table.connections.find(
    (c) =>
      c.sourceIP === entry.sourceIP &&
      c.sourcePort === entry.sourcePort &&
      c.destIP === entry.destIP &&
      c.destPort === entry.destPort,
  )
  if (exists) {
    return {
      connections: table.connections.map((c) =>
        c === exists ? { ...c, state: entry.state } : c,
      ),
    }
  }
  return { connections: [...table.connections, entry] }
}

export function checkStateful(
  table: StateTable,
  srcIP: string,
  srcPort: number,
  dstIP: string,
  dstPort: number,
  protocol: string,
  inbound: boolean,
): StatefulResult {
  for (const conn of table.connections) {
    if (inbound) {
      if (
        conn.destIP === srcIP &&
        conn.destPort === srcPort &&
        conn.sourceIP === dstIP &&
        conn.sourcePort === dstPort &&
        conn.protocol === protocol &&
        conn.state === 'ESTABLISHED'
      ) {
        return { allowed: true, reason: 'Return traffic for established connection', state: 'ESTABLISHED' }
      }
    } else {
      if (
        conn.sourceIP === srcIP &&
        conn.sourcePort === srcPort &&
        conn.destIP === dstIP &&
        conn.destPort === dstPort &&
        conn.protocol === protocol
      ) {
        return { allowed: true, reason: 'Existing connection', state: conn.state }
      }
    }
  }
  if (!inbound) {
    return { allowed: true, reason: 'New outbound connection', state: 'NEW' }
  }
  return { allowed: false, reason: 'Unsolicited inbound traffic, no matching state', state: 'CLOSED' }
}