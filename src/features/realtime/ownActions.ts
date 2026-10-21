/**
 * Hub events echo the user's own actions back. A mutation marks what it is about to cause, so the realtime
 * handler can skip announcing it (the mutation already showed its own success toast).
 */
const TTL_MS = 30_000;
const marks = new Map<string, number>();

export const markOwnAction = (key: string) => marks.set(key, Date.now() + TTL_MS);

/** True (once) when the event was caused by this user's own recent action. */
export const consumeOwnAction = (key: string) => {
  const expiresAt = marks.get(key);
  marks.delete(key);
  return expiresAt != null && expiresAt > Date.now();
};
