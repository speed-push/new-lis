const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 20;

type RateLimitRecord = {
  count: number;
  windowStart: number;
};

const globalForRateLimit = globalThis as unknown as {
  chatRateLimitStore?: Map<string, RateLimitRecord>;
};

const rateLimitStore =
  globalForRateLimit.chatRateLimitStore ?? new Map<string, RateLimitRecord>();

if (!globalForRateLimit.chatRateLimitStore) {
  globalForRateLimit.chatRateLimitStore = rateLimitStore;
}

export function checkChatRateLimit(key: string) {
  const now = Date.now();
  const current = rateLimitStore.get(key);

  if (!current || now - current.windowStart >= WINDOW_MS) {
    rateLimitStore.set(key, { count: 1, windowStart: now });
    return {
      allowed: true,
      remaining: MAX_REQUESTS_PER_WINDOW - 1,
      retryAfterSeconds: 0,
    };
  }

  if (current.count >= MAX_REQUESTS_PER_WINDOW) {
    const retryAfterSeconds = Math.ceil(
      (WINDOW_MS - (now - current.windowStart)) / 1000
    );
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  current.count += 1;
  rateLimitStore.set(key, current);
  return {
    allowed: true,
    remaining: MAX_REQUESTS_PER_WINDOW - current.count,
    retryAfterSeconds: 0,
  };
}
