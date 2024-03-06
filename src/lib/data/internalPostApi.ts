/**
 * internalPostApi
 *
 * тус function-ыг node vs edge environment дээр ашиглагдах encryption-ыг
 * хэрэгжүүлэх үүднээс салгасан.
 *
 * encryptData, decryptData гэсэн function-оор edge эсвэл node-ын encryption
 * function-ууд тус тус орж ирнэ
 */

import { encodeFormBody, ErrorCode, BogdError, AuthError } from "@/utils";
import { RequestInit } from "next/dist/server/web/spec-extension/request";

export type ApiObject = {
  path: string;
  isSecure?: boolean | null;
  method?: string
};

const HOST = <string>process.env.API_HOST;
export const REFRESH_TOKEN_API_PATH = '/authentication/token';
export interface CustomRequestInit extends RequestInit {
  uuid?: string,
  device?: string
}

export const get = (api: ApiObject, header?: object, options?: CustomRequestInit, encryptData?: Function, decryptData?: Function) => {
  console.debug('get.unencryptedData(', api.path, ') ');
  return doFetch('GET', api, undefined, options);
}

export const post = async (api: ApiObject, header: object, data: object, options: CustomRequestInit, encryptData: Function, decryptData: Function) => {
  const unencryptedData = {
    header,
    body: data
  }

  console.debug('post.unencryptedData(', api.path, '): ', unencryptedData);
  /**
   * encrypt data for server External
   */
  const postdata = await encryptData(unencryptedData);

  let resp = await doFetch('POST', api, postdata, options);

  resp = await decryptData(resp);
  return resp;
}

const doFetch = async (method = 'POST', api: ApiObject, body: undefined | string | object = undefined, options?: object) => {
  var response = null;
  if (method.toLowerCase() != 'get' && body instanceof Object) {
    body = encodeFormBody(body)
  }
  try {
    response = await fetch(HOST + api.path, {
      method,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
      ...options
    })
  } catch (e) {
    console.debug('fetch error');
    console.debug('url:', HOST + api.path);
    if (response) {
      console.debug('response.text: ', await response.text());
    }
    if (!(e instanceof Error)) {
      e = new Error(e);
    }
    throw new BogdError(ErrorCode.FetchError, null, (<Error>e).message);
  }
  if (!response?.ok) {
    console.debug('response NOT ok');
    console.debug('url:', HOST + api.path);
    const error_rsp_txt = await response.text();
    console.debug('response.text: ', error_rsp_txt);
    if (response.status === 401) {
      throw new AuthError(ErrorCode.TokenExpired, null, 'token expired relogin');
    }
    throw new BogdError(ErrorCode.FetchError, response, 'fetch response NOT ok');
  }

  return response.json();
}



