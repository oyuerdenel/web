import "server-only";
import { encode, getToken, GetTokenParams, JWT } from 'next-auth/jwt';
import { ErrorCode, AuthError } from "@/utils";
import { getServerSession } from "next-auth/next"
import { UAParser } from "ua-parser-js";

import { authOptions } from "@/app/auth.config";
import { cookies, headers } from 'next/headers';

import internalPostApi, { ApiObject, REFRESH_TOKEN_API_PATH } from './internalPostApi';
import { encryptData, decryptData } from "./crypto.node";

export const APIS = {
  LOGIN: { path: '/authentication/iblogin', isSecure: false },
  REQUEST_2FA: { path: '/verification/sendcode' },
  VERIFY_CODE: { path: '/verification/verify' },
  LOGIN_NEW_DEVICE: { path: '/authentication/new_device' },
  DEVICE_LIST: { path: '/userinfo/devices' },
  DEVICE_REMOVE: { path: '/userinfo/devices/remove' },
  REFRESH_TOKEN: { path: REFRESH_TOKEN_API_PATH }
};

const SESSION_COOKIE_NAME = process.env.NEXTAUTH_URL?.startsWith('https://')
  ? '__Secure-next-auth.session-token'
  : 'next-auth.session-token';

export type VerificationMethod = 'mobile' | 'email';
export type VerificationType = 'NEW_DEVICE';


/**
 * hack function to emulate req object that is used by getToken
 * of next-auth
 *
 * @returns GetTokenParams
 */
function buildTokenParams(): GetTokenParams {
  return { req: { headers: headers() } };
}

const refreshToken = async (remoteRefreshToken: string): Promise<void> => {
  'use server';
  const header = internalBuildHeaders();

  header.refresh_token = remoteRefreshToken;

  const resp = await internalPostApi(APIS.REFRESH_TOKEN, header, {}, encryptData, decryptData);

  const getTokenParams = buildTokenParams();
  const token = await getToken(getTokenParams);
  const newToken = { remoteAccessToken: resp.data.access_token, remoteRefreshToken: resp.data.refresh_token }
  const newSessionToken = await encode({
    secret: process.env.NEXTAUTH_SECRET as string,
    token: {
      ...token,
      ...newToken,
    },
    maxAge: 10 * 60, // 10 minutes
  });

  // cookies().set(SESSION_COOKIE_NAME, newSessionToken, {
  //   httpOnly: true,
  //   maxAge: 10 * 60,
  //   secure: process.env.NODE_ENV === "production",
  //   sameSite: "lax",
  // });
}

/**
 * @param api ApiObject{ path, isSecure }
 * @param data object for current api
 * @param uuid uuid of client
 * @param userAgent
 * @returns object decrypted response
 */
export const postApi = async (api: ApiObject, data: object, options: {  uuid?: string | null, userAgent?: string | null } = {}) => {
  const { uuid, userAgent } = options;
  const header = internalBuildHeaders(uuid, userAgent);
  var session = null;
  /**
   * if secure use remote access token,
   * if token does not exist throw error
   */
  if (!Object.prototype.hasOwnProperty.call(api, 'isSecure') || api?.isSecure) {
    session = await getServerSession(authOptions);
    if (session && !!session?.remoteAccessToken) {
      header.access_token = session?.remoteAccessToken;
    } else {
      throw new AuthError(ErrorCode.Unauthorized, null, "Authentication required");
    }
  }

  const rsp = internalPostApi(api, header, data, encryptData, decryptData);

  if (session) {
    refreshToken(session?.remoteRefreshToken);
  }

  return rsp;
}


const internalBuildHeaders = (uuid?: string | null, userAgent?: string | null): { uuid?: string, lang_code: string, device?: string | null, access_token?: string } => {
  const ua = UAParser(headers().get('User-Agent') ?? undefined);
  /** set default values
   */
  if (!uuid) {
    uuid = cookies().get('uuid')?.value;
  }
  if (!userAgent) {
    userAgent = `${ua.browser.name}`
  }

  /**
   * build header
   */
  return {
    uuid,
    lang_code: 'MN',
    device: userAgent
  }
}

