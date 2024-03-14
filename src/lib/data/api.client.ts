import { APIS, callApi as internalCallApi, postApi as internalPostApi, SESSION_COOKIE_NAME, SESSION_COOKIE_OPTIONS, url, response as internalResponse, error, options as internalOptions } from "@/lib/data/api";
import { encode } from 'next-auth/jwt';
import type { CustomRequestInit, BuildPostHeadersFunction } from './api';
import { encryptData as edgeEncryptData, decryptData as edgeDecryptData } from "./crypto.edge";
import { ApiObject } from "@/type";
import { UAParser } from "ua-parser-js";
import { AuthError, ErrorCode } from "@/utils";
import { authOptions } from "@/app/auth.config";
// import { cookies, headers } from 'next/headers';

export type { CustomRequestInit };
export { APIS, SESSION_COOKIE_NAME, SESSION_COOKIE_OPTIONS, url, error };

export async function options(api: ApiObject, options: CustomRequestInit = {}) {
  return internalOptions(api, options, buildHeaders, edgeEncryptData);
}

export async function response(fetchResponse: any, api: ApiObject) {
  var json = await internalResponse(fetchResponse, api);

  if (api?.method != 'GET') {
    json = await edgeDecryptData(json);
  }
  return json;
}

export async function callApi(api: ApiObject, data: object = {}, options: CustomRequestInit = {}) {
  var resp = await internalCallApi(api, data, options, buildHeaders, edgeEncryptData, edgeDecryptData);
  return resp;
}

const buildHeaders = async (api: ApiObject, uuid?: string | null, device?: string | null): Promise<{ refresh_token?: string, uuid?: string, lang_code: string, device?: string | null, access_token?: string }> => {

  /**
   * set default values
   */
  // if (!uuid) {
  //   uuid = cookies().get('uuid')?.value;
  // }
  // if (!device) {
  //   const ua = UAParser(headers().get('User-Agent') ?? undefined);
  //   device = `${ua.browser.name}`
  // }

  var header: any = {
    // uuid,
    lang_code: 'MN',
    // device
  };

  /**
   * if secure use remote access token,
   * if token does not exist throw error
   */
  // if (!Object.prototype.hasOwnProperty.call(api, 'isSecure') || api?.isSecure) {
  //   const session = await getServerSession(authOptions);
  //   if (session && !!session?.remoteAccessToken) {
  //     header.access_token = session?.remoteAccessToken;
  //   } else {
  //     throw new AuthError(ErrorCode.Unauthorized, null, "Authentication required");
  //   }
  // }
  /**
   * build header
   */
  return header;
}
