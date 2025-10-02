"use server";
import Api from "@/lib/data/api.server";
import {
  ApiResponse,
  AuthOnRequestBody,
  QRCodeResponse,
} from "@/lib/data/types";
import { dataResponse, errorResponse } from "@/lib/utils";
import { revalidatePath } from "next/cache";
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
    // if(resp.success){
    //   revalidatePath("/google-auth")
    // }
    return dataResponse({ message: resp.message, success: resp.success })
  } catch (e) {
    return errorResponse(e);
  }

};

