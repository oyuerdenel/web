/**
  * @TODO
  * PurposCode-ийг сонгуулахын тулд Purpose Front-д заавал сонгох шаардлагатай. Back-д Purpose шаардлагагүй учир түр validation-ийг өнгөрөөсөн.
  *
  * Засах:
  * -Validation-ийг салгах шаардлагтай.
*/
"use server";
import { authOptions } from "@/app/auth.config";
import { DbsTransferForm } from "@/components/page/transfer/dbs/form";
import { APIS, callApi } from "@/lib/data/api.server";
import { DbsOtpMethod } from "@/lib/data/consts";
import {
  ApiResponse,
  DbsAllRatesResponse,
  DbsCountryRequest,
  DbsCountryResponse,
  DbsCurrListResponse,
  DbsPurposeCodeResponse,
  DbsQuoteRequest,
  DbsQuoteResponse,
  DbsRequest,
  DbsResponse,
  DbsStatement,
  DbsStatementResponse,
  SendCodeResponse,
} from "@/lib/data/types";
import { BogdError, dataResponse, ErrorCode, errorResponse } from "@/lib/utils";
import { BogdResponse } from "@/types";
import { DbsFormSchema } from "@/types/transfer";
import { getServerSession } from "next-auth";
import { cookies } from "next/headers";

export const fetchDbsCurrList = async () => {
  try {
    const resp = (await callApi(
      APIS.DBS_CURRENCYS
    )) as ApiResponse<DbsCurrListResponse>;
    return dataResponse(resp.data) as BogdResponse<DbsCurrListResponse>;
  } catch (e) {
    return errorResponse(e);
  }
};

export const requestDbsQuote = async (body: DbsQuoteRequest) => {
  try {
    const resp = (await callApi(
      APIS.DBS_QUOTE,
      body
    )) as ApiResponse<DbsQuoteResponse>;
    return dataResponse(resp.data);
  } catch (e) {
    return errorResponse(e);
  }
};

export const requestDbsCountry = async (body: DbsCountryRequest) => {
  try {
    const resp = (await callApi(
      APIS.DBS_COUNTRY,
      body
    )) as ApiResponse<DbsCountryResponse>;
    return dataResponse(resp.data);
  } catch (e) {
    return errorResponse(e);
  }
};

export const requestDbsPurpose = async () => {
  let locale = cookies().get("NEXT_LOCALE")?.value;
  if (locale == "en") {
    locale = "ENG";
  } else {
    locale = "MGL";
  }
  try {
    const resp = (await callApi(APIS.DBS_PURPOSE, {
      lang: locale,
    })) as ApiResponse<DbsPurposeCodeResponse>;
    return dataResponse(resp.data);
  } catch (e) {
    return errorResponse(e);
  }
};

export const requestDbs = async (body: DbsTransferForm) => {
  const parse = DbsFormSchema().safeParse({
    fromAccount: body.fromAccount,
    fromAmount: body.fromAmount,
    toAmount: body.toAmount,
    toCurrCode: body.toCurrCode,
    country: body.country,
    swift: body.swift,
    toAccountNumber: body.toAccountNumber,
    toAccountName: body.toAccountName,
    address: body.address,
    toType: body.toType,
    recipientBankCode: body.recipientBankCode,
    nationality: body.nationality,
    purposeCode: body.purposeCode,
    purpose: "pass",
    description: body.description,
  });
  if (!parse.success) {
    return errorResponse(
      new BogdError(ErrorCode.ValidationError, parse.error.errors)
    );
  }
  const req_body: DbsRequest = {
    acntCode: body.fromAccount,
    remitAmt: body.toAmount.toString(),
    remitCcy: body.toCurrCode,
    beneBankCd: body.swift,
    beneBankCtry: body.country,
    beneAcctNo: body.toAccountNumber,
    beneAcctName: body.toAccountName,
    beneAdr: body.address,
    beneTp: body.toType,
    beneNationality: body.nationality,
    beneBankRoutingCd: body.recipientBankCode,
    paymentDetails: body.description,
    pymtPurposeCode: body.purposeCode,
    beneResSts: "",
    beneDOB: "",
    beneRel: "",
    beneGender: "",
    beneMsisdn: "",
    beneAcctTp: "",
    benePrxyVal: "",
    beneDistISO: "",
    txnType: "",
  };
  try {
    const resp = (await callApi(
      APIS.DBS,
      req_body
    )) as ApiResponse<DbsResponse>;
    return dataResponse(resp);
  } catch (e) {
    return errorResponse(e);
  }
};

export const requestConfirmation = async () => {
  const session = await getServerSession(authOptions);
  try {
    const resp = (await callApi(APIS.REQUEST_2FA, {
      v_type: DbsOtpMethod.BSEND,
      v_method: DbsOtpMethod.PHONE,
      v_value: session?.user.mobile,
    })) as ApiResponse<SendCodeResponse>;
    return dataResponse({ message: resp.message, vId: resp.data.v_id });
  } catch (e) {
    return errorResponse(e);
  }
};

export const verifyConfirmation = async (v_code: string, v_id: string) => {
  try {
    const resp = await callApi(APIS.VERIFY_CODE, {
      v_id: v_id,
      v_code: v_code,
    });
    return dataResponse({
      message: resp.message,
      verify: resp.data.verified as boolean,
    });
  } catch (e) {
    return errorResponse(e);
  }
};

export const fetchStatement = async () => {
  try {
    const resp = (await callApi(APIS.DBS_STATEMENT)) as ApiResponse<DbsStatementResponse>;
    return dataResponse(resp.data);
  } catch (e) {
    return errorResponse(e)
  }
}
