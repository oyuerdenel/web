import { NextRequest } from "next/server";

import createIntlMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";

export default async function processLocaleRouting(
  req: NextRequest,
  executionChain: Array<Function>
) {
  const handleI18nRouting = createIntlMiddleware({
    ...routing,
    localeDetection: req.cookies.has('NEXT_LOCALE')
  }, {
    localeCookie: {
      name: "NEXT_LOCALE",
      maxAge: 31536000,
      sameSite: "lax",
      secure: process.env.NEXTAUTH_URL?.startsWith("https://") ?? false,
      path: "/",
    },
  });

  var rsp = handleI18nRouting(req);

  return rsp;
}
