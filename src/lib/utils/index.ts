import { BogdResponse } from "@/types";

export const encodeFormBody = (body: object) => {
  var formdata = Object.entries(body)
    .map(
      ([key, value]) =>
        encodeURIComponent(key) + "=" + encodeURIComponent(value)
    )
    .join("&");
  //console.log('formdata: ', formdata);
  return formdata;

  // var uri = new URLSearchParams(body);
  // return uri.toString();
};

export const postData = async (url: string, data: object) => {
  const response = await fetch(url, {
    method: "POST",
    body: JSON.stringify(data),
  });
  return response.json();
};

export const getData = async (url: string) => {
  const response = await fetch(url, {
    method: "GET",
  });
  return response.json();
};

export class BogdError extends Error {
  code: string;
  data: any;

  constructor(code: string, data: any, ...args: any[]) {
    super(...args);
    this.code = code;
    this.data = data;
    this.name = "BogdError";

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, BogdError);
    }
  }

  static ErrorJson(code: string, message: string, additional?: {}) {
    return new Error(JSON.stringify({ code, message, ...additional }));
  }
}

export class TranslatableError extends BogdError {}

export var isNumber = function isNumber(value: any) {
  return typeof value === "number" && isFinite(value);
};

export var isNumberObject = function isNumberObject(n: any) {
  return Object.prototype.toString.apply(n) === "[object Number]";
};

export var isCustomNumber = function isCustomNumber(n: any) {
  return isNumber(n) || isNumberObject(n);
};

export class AuthError extends BogdError {}

export enum ErrorCode {
  IncorrectUsernamePassword = "incorrect-username-password",
  UserNotFound = "user-not-found",
  IncorrectPassword = "incorrect-password",
  UserMissingPassword = "missing-password",
  TwoFactorDisabled = "two-factor-disabled",
  TwoFactorAlreadyEnabled = "two-factor-already-enabled",
  TwoFactorSetupRequired = "two-factor-setup-required",
  SecondFactorRequired = "second-factor-required",
  IncorrectTwoFactorCode = "incorrect-two-factor-code",
  InternalServerError = "internal-server-error",
  NewPasswordMatchesOld = "new-password-matches-old",
  NewPasswordMismatch = "new-password-mismatch",
  ThirdPartyIdentityProviderEnabled = "third-party-identity-provider-enabled",
  UnknownDevice = "unknown-device",
  RemoteError = "remote-error",
  FetchError = "fetch-error",
  UnknownError = "unknown-error",
  TokenExpired = "token-expired",
  Unauthorized = "unauthorized",
  ApiSpecificError = "api-specific-error",
  ValidationError = "validation-error",
  GenericError = "generic-error",
}

export function getJwtPayload(jwt: string) {
  if (!jwt) return null;
  const parts = jwt.split(".");

  var payload = JSON.parse(atob(parts[1]));

  return payload;
}

export function errorResponse(error: any): BogdResponse<any> {
  if (error instanceof AuthError) {
    return {
      error: "auth-error",
      code: error.code,
      message: error.message,
      data: error.data,
    };
  } else if (error instanceof BogdError) {
    return {
      error: "bogd-error",
      code: error.code,
      message: error.message,
      data: error.data,
    };
  } else {
    throw error;
  }
}

export function toNumber(num: string) {
  return +num.replaceAll(",", "");
}

export function dataResponse<Type>(
  data: Type,
  { doRefreshToken }: { doRefreshToken?: boolean } | undefined = {
    doRefreshToken: false,
  }
): BogdResponse<Type> {
  return { error: null, data, doRefreshToken };
}

export function processResponse<Type>(rsp: BogdResponse<Type>): Type {
  if (
    rsp.error &&
    typeof rsp.error == "string" &&
    errorTypes.indexOf(rsp.error) > -1
  ) {
    switch (rsp.error) {
      case "auth-error":
        throw new AuthError(rsp.code as string, rsp.data, rsp.message);

      case "bogd-error":
        throw new BogdError(rsp.code as string, rsp.data, rsp.message);

      default:
        throw new BogdError("unknown-error", {});
    }
  } else {
    return rsp.data;
  }
}

export function formatNumber(num: number, locale = "en-US") {
  return num.toLocaleString(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export const errorTypes = ["bogd-error", "auth-error"];

export const arrayBufferToBase64 = (arr: ArrayBuffer): string => {
  return btoa(
    new Uint8Array(arr).reduce(
      (data, byte) => data + String.fromCharCode(byte),
      ""
    )
  );
};
