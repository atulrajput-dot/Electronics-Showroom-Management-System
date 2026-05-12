import { RateLimiterMemory } from "rate-limiter-flexible";

const rateLimiter = new RateLimiterMemory({
  points: 5,
  duration: 60,
});

export const rateLimitMiddleware = async (
  ip: string
) => {

  try {

    await rateLimiter.consume(ip);

    return null;

  } catch {

    return Response.json(
      {
        success: false,
        message:
          "Too many requests. Please try again later.",
      },
      {
        status: 429,
      }
    );
  }
};