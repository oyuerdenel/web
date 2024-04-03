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

export async function change_displayname(
  prevState: BogdResponse<any>,
  formData: FormData
) {
  const rawFormData = {
    account_no: formData.get("account_no"),
    display_name: formData.get("display_name"),
    
  };
  console.log("sorryyyy")
  return request(
    (rsp) => ({ message: rsp.message }),
    APIS.CHANGE_DISPLAYNAME,
    rawFormData
  );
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