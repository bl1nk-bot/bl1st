import { Ratelimit } from "@upstash/ratelimit";
import { kv } from "@vercel/kv";

// Rate limit for views: 100 per hour per IP
export const viewRateLimit = new Ratelimit({
  redis: kv,
  limiter: Ratelimit.slidingWindow(100, "1 h"),
});

// Rate limit for comments: 10 per hour per user/IP
export const commentRateLimit = new Ratelimit({
  redis: kv,
  limiter: Ratelimit.slidingWindow(10, "1 h"),
});

// Rate limit for favorites: 20 per hour per user/IP
export const favoriteRateLimit = new Ratelimit({
  redis: kv,
  limiter: Ratelimit.slidingWindow(20, "1 h"),
});

// Rate limit for gist creation: 5 per hour per user
export const gistCreationRateLimit = new Ratelimit({
  redis: kv,
  limiter: Ratelimit.slidingWindow(5, "1 h"),
});