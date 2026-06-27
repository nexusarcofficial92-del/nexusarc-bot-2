const warnings = new Map<string, { reason: string; timestamp: number }[]>();

export function addWarning(userId: string, reason: string) {
  const existing = warnings.get(userId) ?? [];
  existing.push({ reason, timestamp: Date.now() });
  warnings.set(userId, existing);
}

export function getWarnings(userId: string) {
  return warnings.get(userId) ?? [];
}

export function clearWarnings(userId: string) {
  warnings.delete(userId);
}
