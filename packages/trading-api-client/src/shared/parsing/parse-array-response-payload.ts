/** Reads an existing API payload containing either an array or a JSON-encoded array; invalid/non-array values become an empty list. */
export const parseArrayResponsePayload = <T>(value: unknown): T[] => {
  if (Array.isArray(value)) return value as T[];

  if (typeof value === 'string' && value.trim() !== '') {
    try {
      const parsed: unknown = JSON.parse(value);
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch {
      return [];
    }
  }

  return [];
};
