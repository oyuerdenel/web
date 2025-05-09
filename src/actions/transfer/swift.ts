"use server";
import Api, { APIS, callApi, options } from "@/lib/data/api.server";
import { errorResponse, dataResponse, BogdError, ErrorCode, AuthError } from "@/lib/utils";
import { ApiResponse, CountryItem, CountryResponse, SendMoneySwiftRequestBody, SwiftFeeResponse, SwiftPurposeCodeResponse, SwiftPurposeResponse } from "@/lib/data/types";
import { BogdResponse } from "@/types";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/auth.config";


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
export type SendMoneySwiftResponse = {};

export async function requestSwiftInternational(body:SendMoneySwiftRequestBody) {
    console.log("orjiiiinuuuuuuuuuu", body)
      // const parse = SwiftFormSchema.safeParse({
      //   // formData.sendersPhone: body.from_acc,
      //   //   fromCurrCode: body.from_curr_code,
      //   //   fromAmount: body.from_amount,
      //   //   fromRate: body.from_rate,
      //   //   toAccount: body.to_acc,
      //   //   toCurrCode: body.to_curr_code,
      //   //   toAmount: body.to_amount,
      //   //   toRate: body.to_rate,
      // });
      // if (!parse.success) {
      //   console.log("iishee orchvuuuu")
      //     return errorResponse(new BogdError(ErrorCode.ValidationError, parse.error.errors));
      // }
      const session = await getServerSession(authOptions);
      console.log("sessionnnnnnn", session);
      if (!session){
        return errorResponse(
          new AuthError(ErrorCode.Unauthorized, null, "please-relogin")
        );
      }
          
      try{
          const resp = (await Api.requestSwift(body) as ApiResponse<SendMoneySwiftResponse>);
          console.log("resp.success", resp.success)
          console.log("resp.message", resp.message)
          console.log("resp1:;;;;;", resp.data)
          if(!resp.success){
            return errorResponse(new Error(resp.message))
            }
          return dataResponse(resp.data) as BogdResponse<SendMoneySwiftResponse>
      } catch (e) {
          return errorResponse(e);
      }
  }

