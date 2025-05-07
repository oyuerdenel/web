"use server";
import Api, { APIS, callApi, options } from "@/lib/data/api.server";
import { errorResponse, dataResponse, BogdError, ErrorCode } from "@/lib/utils";
import { ApiResponse, CountryItem, CountryResponse, SwiftFeeResponse, SwiftPurposeCodeResponse, SwiftPurposeResponse } from "@/lib/data/types";
import { BogdResponse } from "@/types";


export const fetchCountry = async () => {
    try {
        const resp = (await callApi(
            APIS.COUNTRY
        )) as ApiResponse<CountryResponse>;
        return dataResponse(resp.data) as BogdResponse<CountryResponse>;
    } catch (e) {
        return errorResponse(e);
    }
};

export const fetchPurpose = async () => {
    try {
        const resp = (await callApi(
            APIS.SWIFT_PURPOSE
        )) as ApiResponse<SwiftPurposeResponse>;
        return dataResponse(resp.data) as BogdResponse<SwiftPurposeResponse>;
    } catch (e) {
        return errorResponse(e);
    }
};

export const fetchPurposeCode = async (code: number) => {
    try {
      const resp = (await Api.getPurposeCode(
        code
      )) as ApiResponse<SwiftPurposeCodeResponse>;
      return dataResponse(resp.data);
    } catch (e) {
      return errorResponse(e);
    }
  };

  export const fetchFees = async () => {
    try {
        const resp = (await callApi(
            APIS.SWIFT_FEE
        )) as ApiResponse<SwiftFeeResponse>;
        return dataResponse(resp.data) as BogdResponse<SwiftFeeResponse>;
    } catch (e) {
        return errorResponse(e);
    }
};
export type SendMoneySwiftResponse = {
};

