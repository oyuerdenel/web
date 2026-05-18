/**
 * node js буюу server талдаа ашиглагдах api дууддаг function-ууд
 */

import { ErrorCode, AuthError, BogdError, encodeFormBody } from "@/lib/utils";
import { ApiObject } from "@/types";
import { RequestInit } from "next/dist/server/web/spec-extension/request";
import { ApiResponse } from "./types";
import { ResponseCookie } from "next/dist/compiled/@edge-runtime/cookies";
import DBS from "@/components/page/transfer/dbs/form";

export const HOST = process.env.API_HOST as string;
export const REFRESH_TOKEN_API_PATH = "/authentication/token";
export interface CustomRequestInit extends RequestInit {
  uuid?: string;
  device?: string;
}

export const SESSION_COOKIE_NAME = process.env.NEXTAUTH_URL?.startsWith(
  "https://"
)
  ? "__Secure-next-auth.session-token"
  : "next-auth.session-token";
export const SESSION_COOKIE_OPTIONS: Partial<ResponseCookie> = {
  httpOnly: true,
  maxAge: 10 * 60,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
};
export type VerificationMethod = "mobile" | "email";
export type VerificationType = "NEW_DEVICE";
export type BuildHeadersFunction = (
  api: ApiObject,
  uuid?: string,
  device?: string
) => Promise<HeadersInit>;

/**
 * list of apis
 *
 * path path on server
 * isSecure: access_token шаардалагатай эсэх, default: true,
 * method: HTTP method, default: POST
 */
export const APIS = {
  LOGIN: { path: "/authentication/iblogin", isSecure: false },
  REQUEST_2FA: { path: "/verification/sendcode", skipRefreshToken: true },
  VERIFY_CODE: { path: "/verification/verify", skipRefreshToken: true },
  LOGIN_NEW_DEVICE: {
    path: "/authentication/new_device",
    skipRefreshToken: true,
  },
  LOGIN_CORP: {
    path: "/corporate/login",
    isSecure: false,
    skipRefreshToken: true,
  },
  DEVICE_LIST: { path: "/userinfo/devices" },
  DEVICE_REMOVE: { path: "/userinfo/devices/remove" },
  REFRESH_TOKEN: { path: REFRESH_TOKEN_API_PATH, skipRefreshToken: true },
  EXCHANGE_RATES: { path: "/info/rates", isSecure: false, method: "GET" },
  FORGOT_PASSWORD: {
    path: "/signup/forgotpassword",
    isSecure: false,
    skipRefreshToken: true,
  },
  RESET_PASSWORD: { path: "/signup/resetpassword", skipRefreshToken: true },
  ACCOUNT_LIST: { path: "/customer/acclist2" },
  CHANGE_DISPLAYNAME: { path: "/account/displayname" },
  LOCATIONS: { path: "/info/locations", isSecure: false, method: "GET" },
  BANK_LIST: { path: "/info/banklist", isSecure: false, method: "GET" },
  CURRENCY_LIST: { path: "/info/currencies", isSecure: false, method: "GET" },
  CAM_SEARCH_BY_ACCOUNT: { path: "/cam/search2" },

  GET_OTP_PERSON: { path: "/transaction/get_otp" },
  GET_OTP_CORPORATE: { path: "/corporate/get_otp" },

  TRANSFER_INTERNAL: { path: "/transaction/bankinweb" },
  TRANSFER_EXTERNAL: { path: "/transaction/bankoutweb" },

  TRANSFER_INTERNAL_CORPORATE: { path: "/transaction/bankinweb" },
  TRANSFER_EXTERNAL_CORPORATE: { path: "/transaction/bankoutweb" },
  TICKET_HISTORY: { path: "/ticket/history" },
  TICKET_REQUEST: { path: "/ticket/bankin" },

  INFO_CATEGORY: {
    path: "/info/rtpconstlist/category",
    isSecure: false,
    method: "GET",
  },

  STATEMENT: { path: "/customer/statement/range_v2" },
  STATEMENT_LIST: { path: "/customer/statement/recent" },

  GET_TRANSACTIONS_LIST: { path: "/corporate/get_trans_list" },
  UPDATE_PENDING_TRANSACTION: { path: "/corporate/update_trans" },

  TEMPLATE_LIST: { path: "/transaction/template" },
  EDIT_TEMPLATE: { path: "/transaction/edittemplate" },

  PAYEE_LIST: { path: "/transaction/payees" },
  EDIT_PAYEE: { path: "/transaction/editpayee" },

  CAM_IBAN: { path: "/cam/search3" },

  REGISTER: { path: "/signup/createebuser", isSecure: false },
  CUSTOMER_NAME: { path: "/account/customername" },

  COUNTRY: { path: "/info/countrylist", method: "GET", isSecure: false },
  SWIFT_PURPOSE: { path: "/swift/purposelist", method: "GET" },
  SWIFT_FEE: { path: "/transaction/swiftcharges" },

  TRANSACTION_iNTERNATIONAL: { path: "/transaction/international" },

  QR_CODE: { path: "/security/authenticator/qrcode" },
  QR_SET: { path: "/security/authenticator/set" },
  RES_PASSWORD: { path: "/signup/resetpassword" },
  RESET_TX_PASSWORD: { path: "/signup/resettxpassword" },
  FORGOT_TX_PASSWORD: { path: "/signup/forgottxpassword" },
  USER_INFO_UPDATE: { path: "/userinfo/update" },
  USER_INFO_SENDCODE: { path: "/userinfo/sendcode" },
  USER_INFO_VERIFY: { path: "/userinfo/verify" },
  DBS_ALL_RATES: { path: "/globesend/allrate", isSecure: false, method: "GET" },
  DBS_CURRENCYS: {
    path: "/globesend/currencys",
    isSecure: false,
    method: "GET",
  },
  DBS_QUOTE: { path: "/globesend/firstrate" },
  DBS_COUNTRY: { path: "/globesend/countries" },
  DBS_RECEIVER_CHECK: { path: "/globesend/checkReceiver"},
  DBS_RECEIVER_CHECK_STATUS: { path:"/globesend/checkReceiverStatus"},
  DBS_PURPOSE: { path: "/globesend/purposecode" },
  DBS: { path: "/globesend/dbs" },
  DBS_STATEMENT: { path: "/globesend/statement"},
  VERIFICATION_SENDCODE: {path: "/verification/sendcode2"},
  VERIFICATION_VERIFY: {path: "/verification/verify2"},
  SETTINGS_METHOD: {path: "/settings/txnpwd_method"},

  RTP_RECEIVED: { path: "/rtp/received" },
  RTP_SENT: { path: "/rtp/sent" },
  RTP_HISTORY: { path: "/rtp/history" },
  RTP_REQUEST: { path: "/rtp/request" },
  RTP_APPROVE: { path: "/rtp/approve" },
  RTP_REJECT: { path: "/rtp/reject" },


};
export const url = function (api: ApiObject) {
  return HOST + api.path;
};
export const blankBuildHeaders = async (
  api: ApiObject,
  uuid?: string,
  device?: string
) => {
  return {};
};
export const options = async function (
  api: ApiObject,
  options: CustomRequestInit = {},
  buildHeaders: BuildHeadersFunction = blankBuildHeaders,
  encryptData: Function
): Promise<RequestInit> {
  const { uuid, device } = options;
  let { body } = options;
  //remove custom options to pass to next's custom fetch
  delete options.uuid;
  delete options.device;
  delete options.body;

  var fetchOptions = {
    ...options,
  };

  var method = "GET";
  var unencryptedData:
    | { header: object; body?: object | BodyInit | null }
    | undefined = undefined;
  if (api?.method != "GET") {
    method = "POST";
    unencryptedData = {
      header: await buildHeaders(api, uuid, device),
    };
    unencryptedData.body = !body ? {} : body;
    fetchOptions.body = encodeFormBody(await encryptData(unencryptedData));
  }
  fetchOptions.headers = {
    "Content-Type": "application/x-www-form-urlencoded",
  };
  // console.log(`${method.toLowerCase()}.external(${api.path})`);
  if (method.toLowerCase() != "get") {
    // console.log(`  body: `, unencryptedData);
  }
  fetchOptions.method = method;
  return fetchOptions;
};

export const response = async (fetchResponse: any, api: ApiObject) => {
  if (!fetchResponse?.ok) {
    // console.debug("response NOT ok");
    // console.debug("url:", HOST + api.path);
    const error_rsp_txt = await fetchResponse.text();
    // console.debug("response.text: ", error_rsp_txt);
    if (fetchResponse.status === 401) {
      throw new AuthError(
        ErrorCode.TokenExpired,
        null,
        "token expired relogin"
      );
    }
    throw new BogdError(
      ErrorCode.FetchError,
      fetchResponse,
      "fetch response NOT ok"
    );
  }
  return fetchResponse.json();
};

export const error = async (e: unknown, response: any) => {
  // console.debug("fetch error", e);
  if (response) {
    // console.debug("response.text: ", await response.text());
  }
  if (e instanceof BogdError) {
    return e;
  }
  if (!(e instanceof Error)) {
    e = new Error(e as string);
  }
  return new BogdError(ErrorCode.FetchError, null, (e as Error).message);
};

/**
 *
 * @param api
 * @param data
 * @param options
 * @returns
 */
export const callApi = async (
  api: ApiObject,
  data: object = {},
  options: CustomRequestInit = {},
  buildHeaders: BuildHeadersFunction = blankBuildHeaders,
  encryptData: Function,
  decryptData: Function
): Promise<ApiResponse<any>> => {
  switch (api.method) {
    case "GET":
      return getApi(api, options, buildHeaders);
    case "POST":
    default:
      return postApi(
        api,
        data,
        options,
        buildHeaders,
        encryptData,
        decryptData
      );
  }
};

/**
 * nodejs талдаа ашиглагдах api дууддаг functions
 *
 * @param api ApiObject{ path, isSecure }
 * @param data object data for current api
 * @param uuid optional uuid of client, if not provided will be calculated within, backward compatibility
 * @param device optional device id of client, if not provided will be calculated within, backward compatibility
 * @returns object decrypted response
 */
export const postApi = async (
  api: ApiObject,
  data: object,
  options: CustomRequestInit = {},
  buildPostHeaders: BuildHeadersFunction = blankBuildHeaders,
  encryptData: Function,
  decryptData: Function
): Promise<ApiResponse<any>> => {
  const { uuid, device } = options;
  //remove custom options to pass to next's custom fetch
  delete options.uuid;
  delete options.device;
  const header = await buildPostHeaders(api, uuid, device);

  const unencryptedData = {
    header,
    body: data,
  };

  // console.debug("post.unencryptedData(", api.path, "): ", unencryptedData);
  /**
   * encrypt data for server External
   */
  const postdata = await encryptData(unencryptedData);

  let resp = await doFetch("POST", api, postdata, options, decryptData);

  resp = await decryptData(resp);
  // console.debug("post.response(", api.path, "): ", resp);
  return resp;
};

/**
 * nodejs талдаа ашиглагдах api дууддаг functions
 */
export const getApi = async (
  api: ApiObject,
  options: CustomRequestInit = {},
  buildHeaders: BuildHeadersFunction = blankBuildHeaders
): Promise<ApiResponse<any>> => {
  // not building headers, GET api does not take headers

  const { uuid, device } = options;
  //remove custom options to pass to next's custom fetch
  delete options.uuid;
  delete options.device;
  const header = await buildHeaders(api, uuid, device);
  options.headers = { ...header, ...options.headers };
  // console.debug("get.unencryptedData(", api.path, ") ");
  return doFetch("GET", api, undefined, options);
};

const doFetch = async (
  method = "POST",
  api: ApiObject,
  body?: undefined | string | BodyInit,
  options?: CustomRequestInit,
  decryptData?: Function
) => {
  var response = null;
  var { headers } = options || { headers: {} };
  if (options?.headers) {
    delete options.headers;
  }
  if (method.toLowerCase() != "get" && body instanceof Object) {
    body = encodeFormBody(body);
    headers = {
      "Content-Type": "application/x-www-form-urlencoded;charset=utf-8",
      //  "Content-Type": "application/x-www-form-urlencoded",
      ...headers,
    };
  }
  try {
    response = await fetch(HOST + api.path, {
      method,
      headers,
      body,
      ...options,
    });
  } catch (e) {
    // console.debug("fetch error");
    // console.debug("url:", HOST + api.path);
    if (response) {
      // console.debug("response.text: ", await response.text());
    }
    if (!(typeof e === "string")) {
      e = new Error(e as string);
    }
    throw new BogdError(ErrorCode.FetchError, null, (e as Error).message);
  }
  if (!response?.ok) {
    // console.debug("response NOT ok");
    // console.debug("url:", HOST + api.path);
    const error_rsp_txt = await response.text();
    // console.debug("response.text: ", error_rsp_txt);

    let json = null;
    if (decryptData) {
      try {
        json = await decryptData(JSON.parse(error_rsp_txt));
      } catch (e) {}
    }

    if (response.status === 401) {
      throw new AuthError(
        ErrorCode.TokenExpired,
        null,
        "token expired relogin"
      );
    }
    throw new BogdError(
      ErrorCode.FetchError,
      response.status,
      json?.message ?? "fetch response NOT ok"
    );
  }

  return response.json();
};
