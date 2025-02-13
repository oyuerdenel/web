"use server";
import { APIS, callApi } from "@/lib/data/api.server";
import { ApiResponse, EditPayeeRequestBody, Payee } from "@/lib/data/types";
import { BogdError, dataResponse, ErrorCode, errorResponse } from "@/lib/utils";

export async function addPayee(data: EditPayeeRequestBody) {}

export async function removePayee(id: number) {
  const editPayeeBody: EditPayeeRequestBody = {
    is_del: 1,
    payee_id: id,
  };
  let payeersp: ApiResponse<any>;
  try {
    payeersp = await callApi(APIS.EDIT_PAYEE, editPayeeBody);
    if (!payeersp.success) {
      return errorResponse(
        new BogdError(ErrorCode.ApiSpecificError, null, payeersp.message)
      );
    }
  } catch (e) {
    return errorResponse(e);
  }

  return dataResponse(payeersp.data.payee_list as Payee[]);
}
