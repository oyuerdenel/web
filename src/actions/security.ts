"use server";

import { getServerSession } from "next-auth/next";

import { authOptions } from "@/app/auth.config";
import {
  callApi,
  APIS,
  apiRefreshToken,
  SESSION_COOKIE_NAME,
  SESSION_COOKIE_OPTIONS,
} from "@/lib/data/api.server";
import { VerificationMethod, VerificationType } from "@/lib/data/api";
import {
  BogdError,
  AuthError,
  ErrorCode,
  errorResponse,
  dataResponse,
  getJwtPayload,
} from "@/lib/utils";
import { BogdResponse } from "@/type";
import { ApiObject } from "@/type";
import { getTranslations } from "next-intl/server";
import { cookies } from "next/headers";
import { encode } from "next-auth/jwt";
import { ApiResponse } from "@/lib/data/types";

export async function requestResetPassword(
  prevState: BogdResponse<any>,
  formData: FormData
) {
  const rawFormData = {
    email: formData.get("email"),
    username: formData.get("username"),
  };

  return request(
    (rsp) => ({ message: rsp.message }),
    APIS.FORGOT_PASSWORD,
    rawFormData
  );
}

export async function resetPassword(
  prevState: BogdResponse<any>,
  formData: FormData
) {
  const session = await getServerSession(authOptions);

  const t = await getTranslations("security");
  /**
   * @todo validation!
   */

  if (formData.get("newpassword") != formData.get("repeatedpassword")) {
    return errorResponse(
      new BogdError(
        ErrorCode.NewPasswordMismatch,
        null,
        t("passwords-do-not-match")
      )
    );
  }

  const rawFormData = {
    oldpassword: session?.otp,
    newpassword: formData.get("newpassword"),
  };

  return request(
    (rsp) => ({ message: rsp.message }),
    APIS.RESET_PASSWORD,
    rawFormData
  );
}

export async function refreshToken(): Promise<number> {
  const session = await getServerSession(authOptions);
  const t = await getTranslations("security");
  if (!session)
    return errorResponse(
      new AuthError(ErrorCode.Unauthorized, null, t("please-relogin"))
    );
  const resp = await apiRefreshToken(session?.remoteRefreshToken);

  const newToken = {
    remoteAccessToken: resp.data.access_token,
    remoteRefreshToken: resp.data.refresh_token,
  };
  const encodedToken = await encode({
    secret: process.env.NEXTAUTH_SECRET as string,
    token: {
      ...session,
      ...newToken,
    },
    maxAge: 10 * 60, // 10 minutes
  });

  /**
   * causes full refresh.. token cannot be refreshed at the moment due to this error
   */
  // cookies().set(SESSION_COOKIE_NAME, encodedToken, SESSION_COOKIE_OPTIONS);

  const newAccessTokenPayload = getJwtPayload(newToken.remoteAccessToken);
  return newAccessTokenPayload.exp;
}

async function request(
  mutate: (response: ApiResponse<any>) => any,
  api: ApiObject,
  data: object
) {
  let rsp: ApiResponse<any> = { success: false, data: null, message: "" };
  try {
    rsp = await callApi(api, data);
  } catch (e) {
    return errorResponse(e);
  }
  console.log("rsp: ", rsp);
  if (rsp?.success) {
    return dataResponse(mutate(rsp));
  }
  return errorResponse(new BogdError(ErrorCode.RemoteError, null, rsp.message));
}

export async function sendConfirmation(formData: FormData) {
  const session = await getServerSession(authOptions);

  if (session) {
    const method = formData.get("method") as VerificationMethod;
    const resp = await callApi(APIS.REQUEST_2FA, {
      v_type: "NEW_DEVICE" as VerificationType,
      v_method: getMethod(method),
      v_value: session?.user[method],
    });

    return dataResponse({ message: resp.message, v_id: resp.data.v_id });
  }

  return errorResponse(
    new AuthError(ErrorCode.Unauthorized, null, "No session user found")
  );
}

export async function confirmCode(formData: FormData) {
  const resp = await callApi(APIS.VERIFY_CODE, {
    v_id: formData.get("v_id"),
    v_code: formData.get("code"),
  });
  // console.debug('resp', resp);
  if (resp?.data?.verified) {
    return dataResponse({ message: resp.message });
  }

  return errorResponse(
    new BogdError(ErrorCode.ApiSpecificError, null, resp.message)
  );
}

export async function getUser() {
  const session = await getServerSession(authOptions);

  return session?.user;
}

export async function getRoles() {
  const session = await getServerSession(authOptions);

  return session?.roles;
}

export async function getSessionExpiresAt() {
  const session = await getServerSession(authOptions);
  var token = null;
  if (session && (token = getJwtPayload(session?.remoteAccessToken))) {
    return token.exp;
  }
  return null;
}

export async function getClientSession() {
  const session = await getServerSession(authOptions);
  var token = null;
  if (session) {
    token = getJwtPayload(session?.remoteAccessToken);
    return {
      user: session?.user,
      roles: session?.roles,
      exp: token?.exp,
    };
  }
  return { user: null, session: null, exp: null };
}

function getMethod(m: VerificationMethod) {
  switch (m) {
    default:
    case "mobile":
      return "PHONE";
    case "email":
      return "EMAIL";
  }
}
