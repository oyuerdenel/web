/**
 * дараах link-ыг хэрэгжүүлэх хэрэгтэй
 * https://reacthustle.com/blog/how-to-chain-multiple-middleware-functions-in-nextjs
 */

import { withAuth } from "next-auth/middleware";
import type { NextRequestWithAuth } from "next-auth/middleware";
import { NextRequest, NextResponse } from "next/server";

import { prepareUuid, processLocaleRouting } from "./lib/middleware";
import {
  PipelineMiddlewareFunc,
  PipelineMutationFunc,
} from "./lib/middleware/pipeline-func";
import { getToken } from "next-auth/jwt";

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
    const token = await getToken({
      req,
      secret: process.env.NEXTAUTH_SECRET,
    });

    if (
      !token &&
      !PUBLIC_ROUTES.some((p) => req.nextUrl.pathname.startsWith(p))
    ) {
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
  };

export const config = {
  matcher: ["/((?!api|static|.*\\..*|_next).*)"],
};
