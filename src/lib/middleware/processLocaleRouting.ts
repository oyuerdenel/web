import { NextRequest, NextResponse } from "next/server";

import createIntlMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";

const cookieOptions = {
  maxAge: 31536000,
  sameSite: "lax" as "lax" | "strict" | "none",
  secure: process.env.NEXTAUTH_URL?.startsWith("https://") ?? false,
  path: "/",
};

export default async function processLocaleRouting(
  req: NextRequest,
  executionChain: Array<Function>
) {
  const localeCookieName = "NEXT_LOCALE";
  const hasLocaleCookie = Boolean(req.cookies.get(localeCookieName)?.value);

  const handleI18nRouting = createIntlMiddleware(routing, {
    localeCookie: {
      name: localeCookieName,
      ...cookieOptions,
    }
  });

  let requestForRouting = req;

  if (!hasLocaleCookie) {
    const headers = new Headers(req.headers);
    const existingCookies = headers.get("cookie");
    const localeCookieValue = `${localeCookieName}=mn`;
    headers.set(
      "cookie",
      existingCookies ? `${existingCookies}; ${localeCookieValue}` : localeCookieValue
    );

    requestForRouting = new NextRequest(req.url, {
      headers,
      method: req.method,
      body: req.body,
    });
  }

  const rsp = await handleI18nRouting(requestForRouting);

  if (!hasLocaleCookie) {
    rsp.cookies.set(localeCookieName, "mn", cookieOptions);
  }

  return rsp as NextResponse;
}
