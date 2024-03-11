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

import { post as internalPostApi, get as internalGetApi, ApiObject, REFRESH_TOKEN_API_PATH, CustomRequestInit } from './internalPostApi';
import { encryptData, decryptData } from "./crypto.node";

/**
 * list of apis
 *
 * path path on server
 * isSecure: access_token шаардалагатай эсэх, default: true,
 * method: HTTP method, default: POST
 */
export const APIS = {
  LOGIN: { path: '/authentication/iblogin', isSecure: false },
  REQUEST_2FA: { path: '/verification/sendcode' },
  VERIFY_CODE: { path: '/verification/verify' },
  LOGIN_NEW_DEVICE: { path: '/authentication/new_device' },
  DEVICE_LIST: { path: '/userinfo/devices' },
  DEVICE_REMOVE: { path: '/userinfo/devices/remove' },
  REFRESH_TOKEN: { path: REFRESH_TOKEN_API_PATH },
  EXCHANGE_RATES: { path: '/info/rates', isSecure: false, method: 'GET' },
  FORGOT_PASSWORD: { path: '/signup/forgotpassword', isSecure: false },
  RESET_PASSWORD: { path: '/signup/resetpassword' }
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
  const header = await internalBuildHeaders(APIS.REFRESH_TOKEN);

  header.refresh_token = remoteRefreshToken;

  const resp = await internalPostApi(APIS.REFRESH_TOKEN, header, {}, {}, encryptData, decryptData);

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
const skipRefreshTokenPaths = [APIS.REQUEST_2FA.path, APIS.VERIFY_CODE.path, APIS.LOGIN_NEW_DEVICE.path, APIS.FORGOT_PASSWORD.path, APIS.RESET_PASSWORD.path];

export const callApi = async (api: ApiObject, data: object = {}, options: CustomRequestInit = {}) => {
  switch (api.method) {
    case 'GET':
      return getApi(api, options);
    case 'POST':
    default:
      return postApi(api, data, options);
  }
}

/**
 * nodejs талдаа ашиглагдах api дууддаг functions
 *
 * @param api ApiObject{ path, isSecure }
 * @param data object data for current api
 * @param uuid optional uuid of client, if not provided will be calculated within, backward compatibility
 * @param device optional device id of client, if not provided will be calculated within, backward compatibility
 * @returns object decrypted response
 */
export const postApi = async (api: ApiObject, data: object, options: CustomRequestInit = {}) => {
  const { uuid, device } = options;
  //remove custom options to pass to next's custom fetch
  delete options.uuid;
  delete options.device;
  const header = await internalBuildHeaders(api, uuid, device);

  const rsp = await internalPostApi(api, header, data, options, encryptData, decryptData);
  return consumeResponse(rsp, api);
}

export const getApi = async (api: ApiObject, options: CustomRequestInit = {}) => {
  // not building headers, GET api does not take headers

  delete options.uuid;
  delete options.device;
  const rsp = await internalGetApi(api, {}, options);

  // no need to consumeResponse already public on GET api
  return rsp;
}

const consumeResponse = async (response: any, api: ApiObject): Promise<any> => {
  if ((!Object.prototype.hasOwnProperty.call(api, 'isSecure') || api?.isSecure) && skipRefreshTokenPaths.indexOf(api.path) == -1) {
    var session = await getServerSession(authOptions);
    response._set_cookie = await refreshToken(session?.remoteRefreshToken);
  }
  return response;
}


const internalBuildHeaders = async (api: ApiObject, uuid?: string | null, device?: string | null): Promise<{ refresh_token?: string, uuid?: string, lang_code: string, device?: string | null, access_token?: string }> => {

  /** set default values
   */
  if (!uuid) {
    uuid = cookies().get('uuid')?.value;
  }
  if (!device) {
    const ua = UAParser(headers().get('User-Agent') ?? undefined);
    device = `${ua.browser.name}`
  }

  var header: any = {
    uuid,
    lang_code: 'MN',
    device
  };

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
  /**
   * build header
   */
  return header;
}

