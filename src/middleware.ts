/**
 * дараах link-ыг хэрэгжүүлэх хэрэгтэй
 * https://reacthustle.com/blog/how-to-chain-multiple-middleware-functions-in-nextjs
 */

import { withAuth } from "next-auth/middleware"
import { NextRequest, NextResponse } from 'next/server';

import { prepareUuid, processLocaleRouting } from "./lib/middleware";

export default withAuth(
  async function middleware(req: NextRequest) {
    const processResponsePipeline: Array<Function> = [];

    await prepareUuid(req, processResponsePipeline);
    var response = await processLocaleRouting(req, processResponsePipeline);

    for (var i = processResponsePipeline.length; i > 0;) {
      processResponsePipeline[--i](response);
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