import { NextRequest, NextResponse } from "next/server";
var Negotiator = require("negotiator");

import createIntlMiddleware from "next-intl/middleware";
import { match } from "@formatjs/intl-localematcher";
import { LOCALES, LOCALE_PREFIX, DEFAULT_LOCALE } from "@/i18n";

export default async function processLocaleRouting(
  req: NextRequest,
  executionChain: Array<Function>
) {
  const locale = DEFAULT_LOCALE;
  const handleI18nRouting = createIntlMiddleware({
    locales: LOCALES,
    defaultLocale: locale,
    localePrefix: LOCALE_PREFIX,
  });

  var rsp = handleI18nRouting(req);

  return rsp;
}

/**
 * https://nextjs.org/docs/app/building-your-application/routing/internationalization
 *
 * getLocale based on headers from available locale, if none use default locale
 */
function getLocale(request: NextRequest) {
  let languages = new Negotiator(request).languages();
  // console.log('headers', request.headers);
  if (languages.length === 1 && languages[0] === "*") {
    languages = ["mn"];
  }
  // console.log(languages, locales, defaultLocale);
  return match(languages, LOCALES, DEFAULT_LOCALE);
}
