"use server";

import {
  APIS,
  callApi,
  SESSION_COOKIE_NAME,
  SESSION_COOKIE_OPTIONS,
  url,
  options,
  response,
  error,
} from "@/lib/data/api.server";
import { errorResponse, dataResponse } from "@/lib/utils";
import { AccountListResponse, ApiResponse } from "@/lib/data/types";
import { BogdResponse } from "@/types";

export const fetchAccounts = async () => {
  try {
    const resp = (await callApi(
      APIS.ACCOUNT_LIST
    )) as ApiResponse<AccountListResponse>;
    console.log("resp", resp);
    return dataResponse(resp.data) as BogdResponse<AccountListResponse>;
  } catch (e) {
    return errorResponse(e);
  }
};

export const fetchAccountName = async (bank: string, accountNo: string) => {
  try {
    const resp = (await callApi(APIS.CAM_SEARCH_BY_ACCOUNT, {
      acnt_code: accountNo,
      bank_code: bank,
    })) as ApiResponse<AccountListResponse>;
    console.log("fetchAccountName resp", resp);
    return dataResponse(resp.data) as BogdResponse<AccountListResponse>;
  } catch (e) {
    return errorResponse(e);
  }
};
