import "server-only";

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



export type VerificationMethod = 'mobile' | 'email';
export type VerificationType = 'NEW_DEVICE';

export const refreshToken = async (remoteRefreshToken: string): Promise<{ accessToken: string, refreshToken: string }> => {
  const header = internalBuildHeaders();

  header.refresh_token = remoteRefreshToken;

  const resp = await internalPostApi(APIS.REFRESH_TOKEN, header, {}, encryptData, decryptData);

  return resp.data;
}

/**
 * @param api ApiObject{ path, isSecure }
 * @param data object for current api
 * @param uuid uuid of client
 * @param userAgent
 * @returns object decrypted response
 */
export const postApi = async (api: ApiObject, data: object, uuid?: string | null, userAgent?: string | null) => {
  const header = internalBuildHeaders(uuid, userAgent);

  /**
   * if secure use remote access token,
   * if token does not exist throw error
   */
  if (!Object.prototype.hasOwnProperty.call(api, 'isSecure') || api?.isSecure) {
    const session = await getServerSession(authOptions);
    if (session && !!session?.remoteAccessToken) {
      header.access_token = session?.remoteAccessToken;
    } else {
      throw new AuthError(ErrorCode.Unauthorized, null, "Authentication required");
    }
  }

  return internalPostApi(api, header, data, encryptData, decryptData);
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

