/**
 * дараах link-ыг хэрэгжүүлэх хэрэгтэй
 * https://reacthustle.com/blog/how-to-chain-multiple-middleware-functions-in-nextjs
 */

import { NextRequest, NextResponse } from "next/server";

import { prepareUuid, processLocaleRouting } from "./lib/middleware";
import { PipelineMutationFunc } from "./lib/middleware/pipeline-func";
import { getToken } from "next-auth/jwt";

import { getJwtPayload, getUnixTimestamp } from "@/lib/utils";

const PUBLIC_ROUTES = [
  "/error",
  "/forgot-password",
  "/help",
  "/location",
  "/login",
  "/not-found.tsx",
  "/register",
  "/reset-password",
  "/theme",
];

export default async function middleware(req: NextRequest) {
  let token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
  });

  try {
    if (!!token && remoteTokenExpired(token)) {
      console.log("Remote token expired, clearing session");
      token = null;
    }
  } catch (e) {
    // console.error("Error checking token expiration:", e);
    token = null;
  }

  const pathname = req.nextUrl.pathname;
  const segments = pathname.split("/").filter(Boolean);
  let pathToCheck = pathname;
  if (segments.length > 0) {
    const first = segments[0];
    if (/^[a-zA-Z]{2}(-[a-zA-Z]{2})?$/.test(first)) {
      pathToCheck = pathname.replace(`/${first}`, "") || "/";
    }
  }

  if (!token && !PUBLIC_ROUTES.some((p) => pathToCheck.startsWith(p))) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", req.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  /**
   * token байгаа эсвэл public route бол дараах middleware-үүдийг
   * гүйцэтгэх тус бүр нь response-ыг өөрийнхөөрөө орчилж явуулна
   */
  const processResponsePipeline: Array<PipelineMutationFunc> = [];

  await prepareUuid(req, processResponsePipeline);
  var response = await processLocaleRouting(req, processResponsePipeline);

  for (var i = processResponsePipeline.length; i > 0; ) {
    processResponsePipeline[--i](response);
  }

  return response;
}

export const config = {
  matcher: ["/((?!api|static|.*\\..*|_next).*)"],
};

/**
 * Дараах function-уудыг дараах байдлаар хэрэгжүүлэх хэрэгтэй.
 * Import хийж оруулахаар битүү алдаа
 */
function remoteTokenExpired(session: any) {
  var token = null;

  if (
    session?.remoteAccessToken &&
    (token = getJwtPayload(session?.remoteAccessToken))
  ) {
    const currentTime = getUnixTimestamp();
    return token.exp < currentTime;
  }
  return true;
}
