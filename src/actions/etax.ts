"use server";
import Api from "@/lib/data/api.server";
import { ApiResponse, EtaxAssetResponse } from "@/lib/data/types";
import { BogdError, dataResponse, ErrorCode, errorResponse } from "@/lib/utils";

export const byAsset = async (value: string) => {
  let rsp: ApiResponse<EtaxAssetResponse>;
  try {
    rsp = await Api.etax.searchByAsset(value);
    if (!rsp.success) {
      return errorResponse(
        new BogdError(ErrorCode.ApiSpecificError, null, rsp.message)
      );
    }
  } catch (e) {
    return errorResponse(e);
  }

  return dataResponse(rsp.data);
};

export const byInvoice = async (value: string) => {
  let rsp: ApiResponse<EtaxAssetResponse>;
  try {
    rsp = await Api.etax.searchByInvoice(value);
    if (!rsp.success) {
      return errorResponse(
        new BogdError(ErrorCode.ApiSpecificError, null, rsp.message)
      );
    }
  } catch (e) {
    return errorResponse(e);
  }

  return dataResponse(rsp.data);
};
