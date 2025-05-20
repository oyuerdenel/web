"use server";
import Api, { APIS, callApi, options } from "@/lib/data/api.server";
import { errorResponse, dataResponse, BogdError, ErrorCode, AuthError } from "@/lib/utils";
import { ApiResponse, CountryItem, CountryResponse, SendMoneySwiftRequestBody, SwiftFeeResponse, SwiftPurposeCodeResponse, SwiftPurposeResponse } from "@/lib/data/types";
import { BogdResponse } from "@/types";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/auth.config";
import { SwiftFormSchema } from "@/types/transfer";
import { z } from "zod";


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
export async function requestSwiftInternational(body: SendMoneySwiftRequestBody) {
  console.log("bodyyy:", body)
  const parse = SwiftFormSchema.safeParse({
    formData: {
      senderAccount: body.sender_account,
      sendersName: body.sender_name,
      sendersAddress: body.sender_address,
      bankName: body.rbank_name,
      bankAddress: body.rbank_address,
      swiftCode: Number(body.rbank_swift),
      accountNo: Number(body.ruser_account),
      receiversName: body.ruser_name,
      receiversAddress: body.ruser_address,
      country: body.country_code,
      feeMethod: body.charges,
      transferAmount: body.amount,
      fromCurrCode: body.curr_code,
      transactionDate: body.transfer_date,
      transactionNote: body.description,
      generalPurpose: body.purpose,
      subPurpose: body.sub_purpose,
    }
  });

  if (!parse.success) {
    console.log("Validation amjiltgui!");
    console.log("aldaanuud:", parse.error.errors);
    return errorResponse(new BogdError(ErrorCode.ValidationError, parse.error.errors));
  }
  const session = await getServerSession(authOptions);
  if (!session) {
    return errorResponse(
      new AuthError(ErrorCode.Unauthorized, null, "please-relogin")
    );
  }
  try {
    const resp = (await Api.requestSwift(body) as ApiResponse<SendMoneySwiftResponse>);
    if (!resp.success) {
      return errorResponse(new Error(resp.message))
    }
    return dataResponse(resp) as BogdResponse<SendMoneySwiftResponse>
  } catch (e) {
    return errorResponse(e);
  }
}



