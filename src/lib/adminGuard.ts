/**
 * Guards local-only admin routes and mutating API endpoints so they cannot be
 * accessed or abused when deployed publicly (e.g. on Vercel).
 */
export function isLocalAdminAllowed(reqHeaders?: Headers): boolean {
  // Never expose unauthenticated admin/write APIs on hosted platforms
  if (
    process.env.VERCEL === '1' ||
    Boolean(process.env.VERCEL_ENV) ||
    Boolean(process.env.RAILWAY_ENVIRONMENT) ||
    Boolean(process.env.RENDER)
  ) {
    return false;
  }

  if (process.env.NODE_ENV === 'development') {
    return true;
  }

  // Local production build (START_HOOBE.bat -> npm run start):
  // Require explicit localhost Host and no proxy forwarding headers.
  if (!reqHeaders) {
    return false;
  }

  if (reqHeaders.get('x-vercel-id') || reqHeaders.get('x-forwarded-host')) {
    return false;
  }

  const host = (reqHeaders.get('host') || '').toLowerCase().trim();
  return (
    host === 'localhost' ||
    host.startsWith('localhost:') ||
    host === '127.0.0.1' ||
    host.startsWith('127.0.0.1:') ||
    host === '[::1]' ||
    host.startsWith('[::1]:')
  );
}
