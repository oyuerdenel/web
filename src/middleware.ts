import { withAuth } from "next-auth/middleware"
import { UAParser } from "ua-parser-js";
import { NextRequest, NextResponse } from 'next/server';
import { encode, getToken, JWT } from 'next-auth/jwt';
import internalPostApi, { REFRESH_TOKEN_API_PATH } from '@/data/internalPostApi';
import { encryptData, decryptData } from "./data/crypto.edge";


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
    if(req.nextUrl.pathname.startsWith(skipUpdateTokenPaths[i]))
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
  console.log('refresh token response: ', resp);
  return { remoteAccessToken: resp.data.access_token, remoteRefreshToken: resp.data.refresh_token };
}

export default withAuth(
  async function middleware(req: NextRequest) {

    const token = await getToken({ req });

    // if (!token) return signOut(req);

    var response = NextResponse.next();
    /**
     * Тухайн browser-ыг таних uuid
     */
    var uuid = '';
    if (!req.cookies.has('uuid')) {
      uuid = await crypto.randomUUID();
      response.cookies.set('uuid', uuid);
    } else {
      uuid = req.cookies.get('uuid')?.value as string;
    }


    if (shouldUpdateToken(token, req)) {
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

        response = updateCookie(newSessionToken, req, response)
      } catch (e) {
        console.debug('update token error: ', e);
        response = updateCookie(null, req, response)
      }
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

function updateCookie(
  sessionToken: string | null,
  request: NextRequest,
  response: NextResponse
) {
  if (sessionToken) {
    // set request cookies for the incoming getServerSession to read new session
    request.cookies.set(sessionCookie, sessionToken);

    // updated request cookies can only be passed to server if its passdown here after setting its updates
    response = NextResponse.next({
      request: {
        headers: request.headers,
      },
    });

    // set response cookies to send back to browser
    response.cookies.set(sessionCookie, sessionToken, {
      httpOnly: true,
      maxAge: 10 * 60,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });
  } else {
    request.cookies.delete(sessionCookie);
    response = NextResponse.next({
      request: {
        headers: request.headers,
      },
    });
    response.cookies.delete(sessionCookie)
  }

  return response;
}