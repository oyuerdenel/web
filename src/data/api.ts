import "server-only";

import crypto from "crypto"
import { encodeFormBody, ErrorCode, BogdError } from "@/utils";
import { getServerSession } from "next-auth/next"
import { UAParser } from "ua-parser-js";

import { authOptions } from "@/app/auth.config";
import { cookies, headers } from 'next/headers';

const ENCRYPTION_ALGORITHM = "aes-256-cbc";
const ENCRYPTION_KEY = <string>process.env.ENC_SECRET;
const HOST = <string>process.env.API_HOST;

export const APIS = {
  LOGIN: { path: '/authentication/iblogin', isSecure: false },
  REQUEST_2FA: { path: '/verification/sendcode' },
  VERIFY_CODE: { path: '/verification/verify' },
  LOGIN_NEW_DEVICE: { path: '/authentication/new_device' },
  DEVICE_LIST: { path: '/userinfo/devices' },
  DEVICE_REMOVE: { path: '/userinfo/devices/remove' }
};

export type ApiObject = {
  path: string;
  isSecure?: boolean | null;
};

export type VerificationMethod = 'mobile' | 'email';
export type VerificationType = 'NEW_DEVICE';

/**
 * @param api ApiObject{ path, isSecure }
 * @param data object for current api
 * @param uuid uuid of client
 * @param userAgent
 * @returns object decrypted response
 */
export const postApi = async (api: ApiObject, data: object, uuid?: string | null, userAgent?: string | null) => {
  let response = null;
  console.debug('postApi.data(', api.path, '): ', data);

  const ua = UAParser(headers().get('User-Agent'));
  /** set default values
   */
  if (!uuid) {
    uuid = cookies().get('uuid')?.value;
  }
  if (!userAgent) {
    userAgent = `${ua.browser.name} ${ua.browser.version}`
  }

  /**
   * build header
   */
  const header: { uuid?: string, lang_code: string, device?: string | null, access_token?: string } = {
    uuid,
    lang_code: 'MN',
    device: userAgent
  }

  /**
   * if secure use remote access token,
   * if token does not exist throw error
   */
  if (!Object.prototype.hasOwnProperty.call(api, 'isSecure') || api?.isSecure) {
    const session = await getServerSession(authOptions);
    if (session && !!session?.remoteAccessToken) {
      header.access_token = session?.remoteAccessToken;
    } else {
      throw new BogdError(ErrorCode.Unauthorized, null, "Authentication required");
    }
  }

  const unencryptedData = {
    header,
    body: data
  }
  console.debug('postApi.unencryptedData(', api.path, '): ', unencryptedData);

  /**
   * encrypt data for server External
   */
  const postdata = encryptData(unencryptedData);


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
    console.debug('unencryptedData:', unencryptedData);
    console.debug('response', response);
    if (!(e instanceof Error)) {
      e = new Error(e);
    }
    throw new BogdError(ErrorCode.FetchError, null, (<Error>e).message);
  }

  if (!response.ok) {
    console.debug('response NOT ok');
    console.debug('url:', HOST + api.path);
    console.debug('unencryptedData:', unencryptedData);
    console.debug('response', response);
    if (response.status === 401) {
      throw new BogdError(ErrorCode.TokenExpired, null, 'token expired relogin');
    }
    throw new BogdError(ErrorCode.FetchError, response, 'fetch response NOT ok');
  }

  let resp = null;
  resp = await response.json();
  // console.log('resp', resp);
  const rsp = decryptData(resp);
  return rsp;
}

const encryptData = (payload: object) => {
  var binaryEncryptionKey = Buffer.from(ENCRYPTION_KEY, "base64");
  var binaryIV = crypto.randomBytes(16);


  var cipher = crypto.createCipheriv(ENCRYPTION_ALGORITHM, binaryEncryptionKey, binaryIV);

  // When encrypting, we're converting the UTF-8 input to base64 output.
  var encryptedInput = (
    cipher.update(JSON.stringify(payload), "utf8", "base64") +
    cipher.final("base64")
  );


  const postdata = {
    payload: encryptedInput,
    iv: binaryIV.toString('base64')
  }

  return postdata;
}

const decryptData = (response: any) => {
  var binaryEncryptionKey = Buffer.from(<string>process.env.ENC_SECRET, "base64");
  var binaryIV = Buffer.from(response.iv, "base64");
  var decipher = crypto.createDecipheriv(ENCRYPTION_ALGORITHM, binaryEncryptionKey, binaryIV);

  var decryptedData = Buffer.concat([decipher.update(response.payload, 'base64'), decipher.final()]);
  var jsonParsed = JSON.parse(decryptedData.toString());

  return jsonParsed;
}