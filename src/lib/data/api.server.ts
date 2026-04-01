import "server-only";

import {
  APIS,
  callApi as internalCallApi,
  postApi as internalPostApi,
  SESSION_COOKIE_NAME,
  SESSION_COOKIE_OPTIONS,
  url,
  response as internalResponse,
  error,
  options as internalOptions,
} from "@/lib/data/api";
import { encode } from "next-auth/jwt";
import type { CustomRequestInit, BuildHeadersFunction } from "./api";
import {
  encryptData as nodeEncryptData,
  decryptData as nodeDecryptData,
} from "./crypto.node";
import { cookies, headers } from "next/headers";
import { ApiObject } from "@/types";
import { UAParser } from "ua-parser-js";
import {
  AuthError,
  ErrorCode,
  getJwtPayload,
  getUnixTimestamp,
} from "@/lib/utils";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import {
  ApiResponse,
  AuthOnRequestBody,
  CustomerNameResponse,
  EtaxAssetResponse,
  IsEnabled,
  QRCodeResponse,
  RTPRequestBody,
  SendMoneySwiftRequestBody,
  StatementRequestBody,
  StatementResponse,
  TicketRequestBody,
  TransactionListResponse,
} from "./types";
import { redirect } from "next/navigation";
import { UUID_COOKIE_NAME } from "@/global";
import { EmongoliaRequest, InvoicePaymentBody } from "./etax.types";
import { TicketFormResponse } from "@/actions/ticket";
import { SendMoneySwiftResponse } from "@/actions/transfer/swift";
import { TwoFaVerification } from "./consts";
import { RTPResponse } from "@/actions/transfer/invoice";

export type { CustomRequestInit };
export { APIS, SESSION_COOKIE_NAME, SESSION_COOKIE_OPTIONS, url, error };

const Api = {
  getCorpTransactionsList: (
    list_type: string | "read" | "verify" | "transfer" | "pending"
  ) =>
    callApi(APIS.GET_TRANSACTIONS_LIST, { list_type }) as Promise<
      ApiResponse<TransactionListResponse>
    >,

  getStatementList: (body: StatementRequestBody) => {
    return callApi(APIS.STATEMENT, body) as Promise<
      ApiResponse<StatementResponse>
    >;
  },

  insertBulkTransfer: (list: string, name: string, password: string) => {
    return callApi(
      { path: "/corporate/insert_bulk" },
      { excel_data: list, name, password }
    ) as Promise<any>;
  },

  getCorporateOtp: () => {
    return callApi(APIS.GET_OTP_CORPORATE);
  },

  getCamIban: (iban: string) => {
    try {
      return callApi(APIS.CAM_IBAN, { iban });
    } catch (e) {
      if (e instanceof AuthError) {
        redirect("/login");
      } else {
        throw e;
      }
    }
  },

  getCustomerName: (account_no: string) => {
    return callApi(
      { path: "/account/customername" },
      { account_no }
    ) as Promise<ApiResponse<CustomerNameResponse>>;
  },

  getStatementByRange: (
    account_no: string,
    start_date: string,
    end_date: string
  ) => {
    return callApi(
      { path: "/customer/statement/range" },
      { account_no, start_date, end_date }
    ) as Promise<ApiResponse<StatementResponse>>;
  },

  getAccountDetails: (account_no: string) => {
    return callApi({ path: "/account/details" }, { account_no });
  },

  getPurposeCode: (code: number) => {
    return callApi(
      { path: `/swift/purposelist/${code}`, method: "GET" },
      { code }
    );
  },

  requestSwift: (body: SendMoneySwiftRequestBody) => {
    return callApi(APIS.TRANSACTION_iNTERNATIONAL, body) as Promise<
      ApiResponse<SendMoneySwiftResponse>
    >;
  },
   requestRTP: (body: RTPRequestBody) => {
    return callApi(APIS.RTP_REQUEST, body) as Promise<
      ApiResponse<RTPResponse>
    >;
  },

  etax: {
    searchByInvoice: (value: string) => {
      return callApi({ path: "/etax/search/invoice" }, { value }) as Promise<
        ApiResponse<EtaxAssetResponse>
      >;
    },
    searchByAsset: (value: string) => {
      return callApi({ path: "/etax/search/asset" }, { value });
    },
    pay: (body: InvoicePaymentBody) => {
      return callApi({ path: "/etax/pay2" }, body);
    },
    corpPay: (body: InvoicePaymentBody) => {
      return callApi({ path: "/etax/corppay2" }, body);
    },
    emongolia: (register_code: string) => {
      return callApi({ path: "/emongolia/invoices" }, { register_code });
    },
    payEmongolia: (body: EmongoliaRequest) => {
      return callApi({ path: "/emongolia/pay" }, body);
    },
  },
  requestTicket: (body: TicketRequestBody) => {
    return callApi(APIS.TICKET_REQUEST, body) as Promise<
      ApiResponse<TicketFormResponse>
    >;
  },

  getQRCode: () => {
    return callApi(
      { path: "/security/authenticator/qrcode" },
      { v_type: TwoFaVerification }
    ) as Promise<ApiResponse<QRCodeResponse>>;
  },

  activateAuth: (body: AuthOnRequestBody) => {
    return callApi({ path: "/security/authenticator/set" }, body) as Promise<
      ApiResponse<any>
    >;
  },

  deActivateAuth: () => {
    return callApi(
      { path: "/security/authenticator/off" },
      { v_type: TwoFaVerification }
    ) as Promise<ApiResponse<any>>;
  },

  twoFaAuthStatus: () => {
    return callApi(
      { path: "/security/authenticator/check" },
      { v_type: TwoFaVerification }
    ) as Promise<ApiResponse<{"2fa_type":IsEnabled}>>;
  },
};

export default Api;

export async function options(api: ApiObject, options: CustomRequestInit = {}) {
  return internalOptions(api, options, buildHeaders, nodeEncryptData);
}

export async function response(fetchResponse: any, api: ApiObject) {
  var json = await internalResponse(fetchResponse, api);

  if (api?.method != "GET") {
    json = await nodeDecryptData(json);
  }

  return consumeResponse(json, api);
}

export async function callApi(
  api: ApiObject,
  data: object = {},
  options: CustomRequestInit = {}
) {
  var resp = await internalCallApi(
    api,
    data,
    options,
    buildHeaders,
    nodeEncryptData,
    nodeDecryptData
  );

  if (api.method?.toLowerCase() != "get") {
    resp = await consumeResponse(resp, api);
  }
  // console.log("callApi.resp: ", resp);
  return resp;
}

const buildHeaders = async (
  api: ApiObject,
  uuid?: string | null,
  device?: string | null
): Promise<HeadersInit> => {
  /**
   * set default values
   */
  if (!uuid) {
    uuid = cookies().get(UUID_COOKIE_NAME)?.value;
  }
  if (!device) {
    const ua = UAParser(headers().get("User-Agent") ?? undefined);
    device = `${ua.browser.name}`;
  }

  const locale = cookies().get("NEXT_LOCALE")?.value || "mn";

  var header: any = {
    uuid,
    lang_code: locale.toUpperCase(),
    device,
  };

  /**
   * if secure use remote access token,
   * if token does not exist throw error
   */
  if (!Object.prototype.hasOwnProperty.call(api, "isSecure") || api?.isSecure) {
    const session = await getServerSession(authOptions);
    if (session && !!session?.remoteAccessToken) {
      header.access_token = session?.remoteAccessToken;
    } else {
      throw new AuthError(
        ErrorCode.Unauthorized,
        null,
        "Authentication required"
      );
    }
  }
  /**
   * build header
   */
  return header;
};

export const apiRefreshToken = async (
  remoteRefreshToken: string
): Promise<ApiResponse<any>> => {
  const refreshTokenHeaders: BuildHeadersFunction = async (
    api: ApiObject,
    uuid?: string,
    device?: string
  ) => {
    const header = (await buildHeaders(api, uuid, device)) as Record<
      string,
      string
    >;
    header.refresh_token = remoteRefreshToken;
    return header;
  };
  return internalPostApi(
    APIS.REFRESH_TOKEN,
    {},
    {},
    refreshTokenHeaders,
    nodeEncryptData,
    nodeDecryptData
  );
};

export type RefreshTokenResult = {
  encodedToken: string;
  token: any;
};

export const refreshToken = async (): Promise<RefreshTokenResult | undefined> => {
  // get current token properties to be overriden
  const session = await getServerSession(authOptions);

  if (!session || !session?.remoteRefreshToken) return;

  const resp = await apiRefreshToken(session?.remoteRefreshToken);
  const { user, ...newSession } = session;
  const token = {
    ...user,
    ...newSession,
    remoteAccessToken: resp.data.access_token,
    remoteRefreshToken: resp.data.refresh_token,
  };

  const accessTokenPayload = getJwtPayload(token.remoteAccessToken);

  const encodedToken = await encode({
    secret: process.env.NEXTAUTH_SECRET as string,
    token,
    maxAge: accessTokenPayload.exp - getUnixTimestamp(), // 10 minutes
  });

  return { encodedToken, token };
};

const consumeResponse = async (response: any, api: ApiObject): Promise<any> => {
  if (
    !api?.skipRefreshToken &&
    (!Object.prototype.hasOwnProperty.call(api, "isSecure") || api?.isSecure)
  ) {
    // console.log("refreshToken on ", api.path);
    // var session = await getServerSession(authOptions);
    // response._set_cookie = await refreshToken(session?.remoteRefreshToken);
    response.doRefreshToken = true;
  }
  return response;
};
