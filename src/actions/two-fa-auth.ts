"use server";
import Api from "@/lib/data/api.server";
import {
  ApiResponse,
  AuthOnRequestBody,
  IsEnabled,
  QRCodeResponse,
} from "@/lib/data/types";
import { dataResponse, errorResponse } from "@/lib/utils";
export const fetchTwoFaStatus = async () => {
  try {
    const resp = (await Api.twoFaAuthStatus()) as ApiResponse<{ "2fa_type": IsEnabled }>;
    return dataResponse(resp.data["2fa_type"]);
  } catch (e) {
    return errorResponse(e);
  }
};
export const fetchQRCode = async () => {
  try {
    const resp = (await Api.getQRCode()) as ApiResponse<QRCodeResponse>;
    return dataResponse(resp.data);
  } catch (e) {
    return errorResponse(e);
  }
};

export const enableAuth = async (body: AuthOnRequestBody) => {
  try {
    const resp = (await Api.activateAuth(body))
    return dataResponse({ message: resp.message, verified: resp.data.verified });
  } catch (e) {
    return errorResponse(e);
  }
};

export const disableAuth = async () => {
  try {
    const resp = (await Api.deActivateAuth());
    return dataResponse({ message: resp.message, success: resp.success })
  } catch (e) {
    return errorResponse(e);
  }
};

