"use server";

import { APIS, callApi } from "@/lib/data/api.server";
import { errorResponse, dataResponse, BogdError, ErrorCode } from "@/lib/utils";
import { AccountListResponse, ApiResponse,StatementTypeResponse } from "@/lib/data/types";
import { BogdResponse } from "@/types";
import { ApiObject } from "@/types";

export async function statement(
  prevState: BogdResponse<any>,
  formData: FormData
) {
  const rawFormData = {
    account_no: formData.get("account_no"),
    start_date: formData.get("start_date"),
    end_date: formData.get("end_date"),
  };
  var rsp =  request(
    (rsp) => ({ message: rsp.message}),
    APIS.STATEMENT,
    rawFormData
  );
  console.log(rawFormData);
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
  if (rsp?.success) {
    console.log("statement consoleee:",rsp);
    return dataResponse(rsp.data) as BogdResponse<StatementTypeResponse>;
  }
  return errorResponse(new BogdError(ErrorCode.RemoteError, null, rsp.message));
}

