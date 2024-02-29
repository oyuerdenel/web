
import { encode, getToken, JWT } from 'next-auth/jwt';
import { UAParser } from "ua-parser-js";
import { NextRequest, NextResponse } from 'next/server';

import { encryptData, decryptData } from "@/data/crypto.edge";
import internalPostApi, { REFRESH_TOKEN_API_PATH } from '@/data/internalPostApi';

const sessionCookie = process.env.NEXTAUTH_URL?.startsWith('https://')
  ? '__Secure-next-auth.session-token'
  : 'next-auth.session-token';

export default async function refreshTokenIfNeeded(req: NextRequest, responsePipeline: Array<Function>) {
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
      responsePipeline.push((response: NextResponse) => {
        updateRspCookie(newSessionToken, response)
      })
    } catch (e) {
      responsePipeline.push((response: NextResponse) => {
        updateRspCookie(null, response)
      })
    }
  }
}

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
