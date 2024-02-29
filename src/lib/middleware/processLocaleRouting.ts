
import { NextRequest, NextResponse } from 'next/server';
import Negotiator from 'negotiator';

import createIntlMiddleware from 'next-intl/middleware';
import { match } from '@formatjs/intl-localematcher'
import { LOCALES, LOCALE_PREFIX, DEFAULT_LOCALE } from "@/i18n";

const LOCALE_HEADER_NAME = 'x-bogd-locale';

export default async function processLocaleRouting(req: NextRequest, executionChain: Array<Function>) {
  const locale = req.headers.get(LOCALE_HEADER_NAME) || DEFAULT_LOCALE;
  const handleI18nRouting = createIntlMiddleware({
    locales: LOCALES,
    defaultLocale: locale,
    localePrefix: LOCALE_PREFIX
  });

  var rsp = handleI18nRouting(req);

  executionChain.push((response: NextResponse) => {
    response.headers.set(LOCALE_HEADER_NAME, locale);
  })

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
  if (languages.length === 1 && languages[0] === '*') {
    languages = ['mn']
  }
  // console.log(languages, locales, defaultLocale);
  return match(languages, LOCALES, DEFAULT_LOCALE);
}