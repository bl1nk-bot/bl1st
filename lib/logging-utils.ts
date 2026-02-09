import { NextRequest } from 'next/server';

interface LogEntry {
  timestamp: string;
  level: 'info' | 'warn' | 'error';
  message: string;
  meta?: Record<string, any>;
}

export function log(entry: LogEntry) {
  console.log(JSON.stringify(entry));
}

// Error tracing utility
export async function withErrorTracing(fn: () => Promise<Response>, request?: NextRequest) {
  try {
    return await fn();
  } catch (error) {
    log({
      timestamp: new Date().toISOString(),
      level: 'error',
      message: 'unhandled_error',
      meta: {
        ...(request && {
          method: request.method,
          url: request.url,
          userAgent: request.headers.get('user-agent'),
          ip: request.headers.get('x-forwarded-for'),
        }),
        error: error instanceof Error ? {
          name: error.name,
          message: error.message,
          stack: error.stack,
        } : String(error),
      },
    });
    
    throw error;
  }
}