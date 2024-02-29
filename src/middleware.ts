import { withAuth } from "next-auth/middleware"
import { UAParser } from "ua-parser-js";
import { NextRequest, NextResponse } from 'next/server';
import { encode, getToken, JWT } from 'next-auth/jwt';
import internalPostApi, { REFRESH_TOKEN_API_PATH } from '@/data/internalPostApi';
import Negotiator from 'negotiator';

import { encryptData, decryptData } from "@/data/crypto.edge";

import createIntlMiddleware from 'next-intl/middleware';
import { match } from '@formatjs/intl-localematcher'
import { LOCALES, LOCALE_PREFIX, DEFAULT_LOCALE } from "@/i18n";

const LOCALE_HEADER_NAME = 'x-bogd-locale';

const sessionCookie = process.env.NEXTAUTH_URL?.startsWith('https://')
  ? '__Secure-next-auth.session-token'
  : 'next-auth.session-token';

function signOut(request: NextRequest) {
  const response = NextResponse.redirect(new URL('/login', request.url));

  request.cookies.getAll().forEach((cookie) => {
    if (cookie.name.includes('next-auth.session-token')) response.cookies.delete(cookie.name);
  });

  return response;
}

/**
 * одоогийн байдлаар ямар үед middleware ажиллаж байгаа болохоор тодорхой path-ууд дээр token
 * refresh хийхгүй бөгөөд path-уудыг нь array дотор хийж тэрнээс шалгаж байна
 *
 * @todo opt-in хэлбэрээр token update хийх эсэхийг шалгадаг болгомоор байгаа, зөвхөн api дуудах үед
 * л update хиймээр байна, тэгэхээр middleware-ээс гаргаж байж боломжтой болно, тэгсэн мөртлөө accessToken
 */
const skipUpdateTokenPaths = ['/login', '/credentials', '/api/security']
function shouldUpdateToken(token: JWT | null, req: NextRequest): boolean {
  /**
   * цаашдаа server талдаа RefreshToken 10min болсон үед энэ функц дээр
   * accessToken дууссан эсэхийг шалгах хэрэгтэй.
   *
   * Одоогоор refresh token 21хоног accessToken 10 min байгаа болохоор
   * дуудах болгонд accessToken-ыг шинэчилж байгаа
   */
  if (skipUpdateTokenPaths.indexOf(req.nextUrl.pathname) > -1) {
    return false;
  }

  for (var i = 0; i < skipUpdateTokenPaths.length; i++) {
    if (req.nextUrl.pathname.startsWith(skipUpdateTokenPaths[i]))
      return false;
  }

  return !!token;
}

async function refreshAccessToken(token: JWT, uuid: string, device: string) {
  const header = {
    device,
    uuid,
    lang_code: 'MN',
    refresh_token: token.remoteRefreshToken
  }

  const resp = await internalPostApi({ path: REFRESH_TOKEN_API_PATH }, header, {}, encryptData, decryptData);
  return { remoteAccessToken: resp.data.access_token, remoteRefreshToken: resp.data.refresh_token };
}

async function prepareUuid(req: NextRequest, executionChain: Array<Function>) {
  var uuid = '';
  if (!req.cookies.has('uuid')) {
    uuid = await crypto.randomUUID();
    executionChain.push((response: NextResponse) => {
      response.cookies.set('uuid', uuid);
    })
  } else {
    uuid = req.cookies.get('uuid')?.value as string;
  }

  return uuid;
}

async function refreshTokenIfNeeded(req: NextRequest, executionChain: Array<Function>) {
  const token = await getToken({ req });
  if (shouldUpdateToken(token, req)) {
    var uuid = req.cookies.get('uuid')?.value as string;
    try {
      const ua = UAParser(req.headers.get('user-agent'));

      const newToken = await refreshAccessToken(token as JWT, uuid, `${ua.browser.name}`);

      const newSessionToken = await encode({
        secret: process.env.NEXTAUTH_SECRET as string,
        token: {
          ...token,
          ...newToken,
        },
        maxAge: 10 * 60, // 10 minutes
      });

      updateReqCookie(newSessionToken, req);
    } catch (e) {
      executionChain.push((response: NextResponse) => {
        updateRspCookie(null, response)
      })
    }
  }
}

async function processLocaleRouting(req: NextRequest, executionChain: Array<Function>) {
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

function updateReqCookie(
  sessionToken: string | null,
  request: NextRequest
) {

  if (sessionToken) {
    request.cookies.set(sessionCookie, sessionToken);
  } else {
    request.cookies.delete(sessionCookie);
  }
}

function updateRspCookie(
  sessionToken: string | null,
  response: NextResponse
) {
  if (sessionToken) {
    response.cookies.set(sessionCookie, sessionToken, {
      httpOnly: true,
      maxAge: 10 * 60,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });
  } else {
    response.cookies.delete(sessionCookie)
  }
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

export const config = {
  matcher: [
    // Skip all internal paths (_next)
    '/((?!api|_next).*)',
    // Optional: only run on root (/) URL
    // '/'
  ],
}