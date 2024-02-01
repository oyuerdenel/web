import { withAuth } from "next-auth/middleware"
import { NextRequest, NextResponse } from "next/server"

export default withAuth(
  async function middleware(req: NextRequest) {
    const res = NextResponse.next();
    if(!req.cookies.has('uuid')) {
      const rndHex = await crypto.randomUUID();
      res.cookies.set('uuid', rndHex);
    }
    return res;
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