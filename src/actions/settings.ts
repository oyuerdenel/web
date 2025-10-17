"use server"

import Api, { APIS, callApi } from "@/lib/data/api.server";
import { ApiResponse, UserInfoCodeVerificationResponse, UserUpdateResponse } from "@/lib/data/types";
import { BogdError, dataResponse, ErrorCode, errorResponse } from "@/lib/utils";
import { BogdResponse } from "@/types";

export const resettxPassword = async (
  oldpassword: string,
  newpassword: string
) => {
  try {
    const response = (await callApi(APIS.RESET_TX_PASSWORD, {
      oldpassword,
      newpassword,
    })) as ApiResponse<any>;
    if (response.success) {
      console.log("message:::::::::::yyyy", response.message)
      return dataResponse({ message: response.message, success: response.message }) as BogdResponse<object>;
    } else {
      return errorResponse(
        new BogdError(ErrorCode.ApiSpecificError, null, response.message)
      );
    }
  } catch (e) {
    return errorResponse(e);
  }
};

export const forgottxPassword = async (
  password: string,
  email: string
) => {
  try {
    const response = (await callApi(APIS.FORGOT_TX_PASSWORD, {
      password,
      email
    })) as ApiResponse<any>;
    if (response.success) {
      console.log("message:::::::::::ccccc", response.message)
      return dataResponse({ message: response.message, success: response.success }) as BogdResponse<object>;
    } else {
      return errorResponse(
        new BogdError(ErrorCode.ApiSpecificError, null, response.message)
      );
    }
  } catch (e) {
    return errorResponse(e);
  }
}

export const resPassword = async (
  oldpassword: string,
  newpassword: string
) => {
  try {
    const response = (await callApi(APIS.RES_PASSWORD, {
      oldpassword,
      newpassword,
    })) as ApiResponse<any>;
    if (response.success) {
      console.log("message:::::::::::ddddd", response.message)
      return dataResponse({ message: response.message, success: response.success }) as BogdResponse<object>;
    } else {
      return errorResponse(
        new BogdError(ErrorCode.ApiSpecificError, null, response.message)
      );
    }
  } catch (e) {
    return errorResponse(e);
  }
};

export const userinfo = async (
  email: string,
  phone: string
) => {
  try {
    const response = (await callApi(APIS.USER_INFO_UPDATE, {
      email,
      phone,
    })) as ApiResponse<UserUpdateResponse>;
    if (response.success) {
      console.log("message:::::::::::user", response.message)
      const dataRes = dataResponse(response.data) as BogdResponse<UserUpdateResponse>;
      return { ...dataRes, message: response.message }
    } else {
      return errorResponse(
        new BogdError(ErrorCode.ApiSpecificError, null, response.message)
      );
    }
  } catch (e) {
    return errorResponse(e);
  }
};

export const userInfoSendCode = async (
  verification_type: string,
  email: string,
  password: string,
) => {
  try {
    const response = (await callApi(APIS.USER_INFO_SENDCODE, {
      verification_type,
      email,
      password,
    })) as ApiResponse<any>;
    if (response.success) {
      console.log("message:::::::::::ccccc", response.message)
      return dataResponse({ message: response.message, success: response.success }) as BogdResponse<object>;
    } else {
      return errorResponse(
        new BogdError(ErrorCode.ApiSpecificError, null, response.message)
      );
    }
  } catch (e) {
    return errorResponse(e);
  }
}


export const userinfoVerify = async (
  verification_type: string,
  code: string
) => {
  try {
    const response = (await callApi(APIS.USER_INFO_VERIFY, {
      verification_type,
      code,
    })) as ApiResponse<UserInfoCodeVerificationResponse>;
    if (response.success) {
      console.log("message:::::::::::confirm", response.message)
      const dataRes = dataResponse(response.data) as BogdResponse<UserInfoCodeVerificationResponse>;
      return { ...dataRes, message: response.message }
    } else {
      console.log("message:::::::::::confirmfalse", response.message)
      return errorResponse(
        new BogdError(ErrorCode.ApiSpecificError, null, response.message)
      );
    }
  } catch (e) {
    console.log("yu ve", )
    return errorResponse(e);
  }
};
