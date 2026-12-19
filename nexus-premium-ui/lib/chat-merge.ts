import type { GroupMessage } from './message-service'

export function mergeMessages(base: GroupMessage[], incoming: GroupMessage[]) {
  const byId = new Map(base.map(message => [message.id, message]))
  for (const message of incoming) {
    const previous = byId.get(message.id)
    if (!previous || previous.updated_at <= message.updated_at) byId.set(message.id, message)
  }
  return [...byId.values()].sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id))
}
