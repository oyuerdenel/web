"use server";

import {
  APIS,
  callApi,
} from "@/lib/data/api.server";
import { errorResponse, dataResponse, BogdError, ErrorCode } from "@/lib/utils";
import { revalidatePath } from "next/cache";
import { AccountListResponse, ApiResponse } from "@/lib/data/types";
import { BogdResponse } from "@/type";
import { ApiObject } from "@/type";

export const fetchAccounts = async () => {
  try {
    const resp = (await callApi(
      APIS.ACCOUNT_LIST
    )) as ApiResponse<AccountListResponse>;
    //console.log("resp", resp);
    return dataResponse(resp.data) as BogdResponse<AccountListResponse>;
  } catch (e) {
    return errorResponse(e);
  }
};

export const fetchAccountName = async (bank: string, accountNo: string) => {
  try {
    const resp = (await callApi(
      APIS.CAM_SEARCH_BY_ACCOUNT, {
        acnt_code: accountNo,
        bank_code: bank
      }
    )) as ApiResponse<AccountListResponse>;
    //console.log("fetchAccountName resp", resp);
    return dataResponse(resp.data) as BogdResponse<AccountListResponse>;
  } catch (e) {
    return errorResponse(e);
  }
};

export async function changeDisplayName(
  prevState: BogdResponse<any>,
  formData: FormData
) {
  const rawFormData = {
    account_no: formData.get("account_no"),
    display_name: formData.get("display_name"),
  };
  var rsp =  request(
    (rsp) => ({ message: rsp.message}),
    APIS.CHANGE_DISPLAYNAME,
    rawFormData
  );
  revalidatePath('/accounts');
  return rsp;
}

async function request(
  mutate: (response: ApiResponse<any>) => any,
  api: ApiObject,
  data: object,
) {

  let rsp: ApiResponse<any> = { success: false, data: null, message: "" };
  try {
    rsp = await callApi(api, data);
  } catch (e) {
    return errorResponse(e);
  }
  console.log("kkkkkkkkkk", rsp);
  if (rsp?.success) {
    console.log("error messageeee",rsp.success)
    return dataResponse({
      message: rsp.message,
      success: rsp.success,
    }) as BogdResponse<changeDisplaynameResponse>;
  }
  return errorResponse(new BogdError(ErrorCode.RemoteError, null, rsp.message));
}


export type changeDisplaynameResponse = {
  message?: string;
  success?: boolean;
};
