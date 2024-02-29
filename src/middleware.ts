import { withAuth } from "next-auth/middleware"
import { NextRequest, NextResponse } from 'next/server';

import { refreshTokenIfNeeded, prepareUuid, processLocaleRouting } from "./lib/middleware";

export default withAuth(
  async function middleware(req: NextRequest) {
    // if (!token) return signOut(req);
    const executionChain: Array<Function> = [];

    await prepareUuid(req, executionChain);
    await refreshTokenIfNeeded(req, executionChain);
    var response = await processLocaleRouting(req, executionChain);

    for (var i = executionChain.length; i > 0;) {
      executionChain[--i](response);
    }

    return response;
  },
  {
    callbacks: {
      authorized: ({ req, token }) => {
        if (
          req.nextUrl.pathname.startsWith('/statement') &&
          token === null
        ) {
          return false
        }
        return true
      }
    }
  }
)

export const config = {
  matcher: [
    // Skip all internal paths (_next)
    '/((?!api|_next).*)',
    // Optional: only run on root (/) URL
    // '/'
  ],
}