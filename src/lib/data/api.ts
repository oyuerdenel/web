/**
 * node js буюу server талдаа ашиглагдах api дууддаг function-ууд
 */

import "server-only";
import { encode } from 'next-auth/jwt';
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

export const SESSION_COOKIE_NAME = process.env.NEXTAUTH_URL?.startsWith('https://')
  ? '__Secure-next-auth.session-token'
  : 'next-auth.session-token';
export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  maxAge: 10 * 60,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
};
export type VerificationMethod = 'mobile' | 'email';
export type VerificationType = 'NEW_DEVICE';


function getCurrentToken() {
  return getServerSession(authOptions);
}

const refreshToken = async (remoteRefreshToken: string): Promise<string | null> => {
  const header = internalBuildHeaders();

  header.refresh_token = remoteRefreshToken;

  const resp = await internalPostApi(APIS.REFRESH_TOKEN, header, {}, encryptData, decryptData);

  const token = await getCurrentToken();
  // console.log('current token', token);

  if (!token) return null;
  const newToken = { remoteAccessToken: resp.data.access_token, remoteRefreshToken: resp.data.refresh_token };
  // console.log('new token: ', {
  //   secret: process.env.NEXTAUTH_SECRET as string,
  //   token: {
  //     ...token,
  //     ...newToken,
  //   },
  //   maxAge: 10 * 60, // 10 minutes
  // });
  // console.log('encoded: ', await encode({
  //   secret: process.env.NEXTAUTH_SECRET as string,
  //   token: {
  //     ...token,
  //     ...newToken,
  //   },
  //   maxAge: 10 * 60, // 10 minutes
  // }));
  return await encode({
    secret: process.env.NEXTAUTH_SECRET as string,
    token: {
      ...token,
      ...newToken,
    },
    maxAge: 10 * 60, // 10 minutes
  });
}

/**
 * isSecure хэрнээ refresh хийх шаардлагагүй path-үүд
 */
const skipRefreshTokenPaths = [APIS.REQUEST_2FA.path, APIS.VERIFY_CODE.path, APIS.LOGIN_NEW_DEVICE.path];

/**
 * nodejs талдаа ашиглагдах api дууддаг functions
 *
 * @param api ApiObject{ path, isSecure }
 * @param data object data for current api
 * @param uuid optional uuid of client, if not provided will be calculated within, backward compatibility
 * @param device optional device id of client, if not provided will be calculated within, backward compatibility
 * @returns object decrypted response
 */
export const postApi = async (api: ApiObject, data: object, options: { uuid?: string | null, device?: string | null } = {}) => {
  const { uuid, device } = options;
  const header = internalBuildHeaders(uuid, device);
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

  const rsp = await internalPostApi(api, header, data, encryptData, decryptData);

  if (session && skipRefreshTokenPaths.indexOf(api.path) == -1) {
    rsp._set_cookie = await refreshToken(session?.remoteRefreshToken);
  }

  return rsp;
}


const internalBuildHeaders = (uuid?: string | null, device?: string | null): { uuid?: string, lang_code: string, device?: string | null, access_token?: string } => {

  /** set default values
   */
  if (!uuid) {
    uuid = cookies().get('uuid')?.value;
  }
  if (!device) {
    const ua = UAParser(headers().get('User-Agent') ?? undefined);
    device = `${ua.browser.name}`
  }

  /**
   * build header
   */
  return {
    uuid,
    lang_code: 'MN',
    device
  }
}

