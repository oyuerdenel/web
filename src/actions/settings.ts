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
      const dataRes = dataResponse(response.data) as BogdResponse<UserInfoCodeVerificationResponse>;
      return { ...dataRes, message: response.message, resp_success: response.success}
    } else {
      return errorResponse(
        new BogdError(ErrorCode.ApiSpecificError, null, response.message)
      );
    }
  } catch (e) {
    return errorResponse(e);
  }
};

export const verificationSendCode = async (
  v_type: string,
  v_method: string,
  v_value: string,
) => {
  try {
    const response = (await callApi(APIS.VERIFICATION_SENDCODE, {
      v_type,
      v_method,
      v_value
    })) as ApiResponse<any>;
    if (response.success) {
      const dataRes = dataResponse(response.data) as BogdResponse<any>;
      return { ...dataRes, message: response.message, resp_success: response.success }
    } else {
      return errorResponse(
        new BogdError(ErrorCode.ApiSpecificError, null, response.message)
      );
    }
  } catch (e) {
    return errorResponse(e);
  }
};
export const verificationVerify = async (
  v_id: string,
  v_code: string
) => {
  try {
    const response = (await callApi(APIS.VERIFICATION_VERIFY, {
      v_id,
      v_code
    })) as ApiResponse<any>;
    if (response.success) {
      const dataRes = dataResponse(response.data) as BogdResponse<any>;
      return { ...dataRes, message: response.message }
     
    
    } else {
      return errorResponse(
        new BogdError(ErrorCode.ApiSpecificError, null, response.message)
      );
    }
  } catch (e) {
    console.log("open3", e)
    return errorResponse(e);
  }
};


export const settingsMethod = async (
  method: string,
  old_pwd: string,
  new_pwd: string
): Promise<{
  success: boolean;
  data?: any;
  message?: string;
  error?: any;
}> => {
  try {
    const response = (await callApi(APIS.SETTINGS_METHOD, {
      method,
      old_pwd,
      new_pwd
    })) as ApiResponse<any>;
    if (response.success) {
      const dataRes = dataResponse(response.data) as BogdResponse<any>;
      
      return {
        success: true,
        data: dataRes.data,
        message: response.message
      };
    } 
    return {
      success: false,
      message: response.message
    };
  } catch (e) {
   return {
      success: false,
      error: e
    };
  }
};

