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

export type ApiObject = {
  path: string;
  isSecure?: boolean | null;
};

const HOST = <string>process.env.API_HOST;
export const REFRESH_TOKEN_API_PATH = '/authentication/token';

export default async (api: ApiObject, header: object, data: object, encryptData: Function, decryptData: Function) => {
  const unencryptedData = {
    header,
    body: data
  }

  console.debug('postApi.unencryptedData(', api.path, '): ', unencryptedData);
  var response;
  /**
   * encrypt data for server External
   */
  const postdata = await encryptData(unencryptedData);


  try {
    var formdata = encodeFormBody(postdata)
    response = await fetch(HOST + api.path, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formdata,
    })

    // console.log('fetch response', response);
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

  if (!response.ok) {
    console.debug('response NOT ok');
    console.debug('url:', HOST + api.path);
    const error_rsp_txt = await response.text();
    console.debug('response.text: ', error_rsp_txt);
    console.debug('response decrypted: ', await decryptData(JSON.parse(error_rsp_txt)));
    if (response.status === 401) {
      throw new AuthError(ErrorCode.TokenExpired, null, 'token expired relogin');
    }
    throw new BogdError(ErrorCode.FetchError, response, 'fetch response NOT ok');
  }

  let resp = null;
  resp = await response.json();
  // console.log('resp', resp);
  const rsp = await decryptData(resp);
  return rsp;
}

