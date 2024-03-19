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
import { cookies } from "next/headers";
import { errorResponse, dataResponse } from "@/lib/utils";
import { revalidatePath } from "next/cache";
import { AccountListResponse, ApiResponse } from "@/lib/data/types";
import { BogdResponse } from "@/type";

export const fetchAccounts = async () => {
  console.log("fetchAccounts");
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
