import { NextRequest } from 'next/server';

// Enhanced API middleware with logging
export async function middleware(request: NextRequest) {
  // Log request details
  console.log({
    timestamp: new Date().toISOString(),
    method: request.method,
    url: request.nextUrl.pathname,
    userAgent: request.headers.get('user-agent'),
    ip: request.headers.get('x-forwarded-for'),
    sessionId: request.cookies.get('__session')?.value,
  });

  // Continue with request
  return undefined; // NextResponse.next() is implicit
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    {
      source: '/((?!api|_next/static|_next/image|favicon.ico).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
};