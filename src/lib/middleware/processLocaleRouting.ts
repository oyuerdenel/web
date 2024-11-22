import { NextRequest } from "next/server";

import createIntlMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";

export default async function processLocaleRouting(
  req: NextRequest,
  executionChain: Array<Function>
) {
  const handleI18nRouting = createIntlMiddleware(routing);

  var rsp = handleI18nRouting(req);

  return rsp;
}
