"use server"
import { authOptions } from "@/app/auth.config"
import { APIS, callApi } from "@/lib/data/api.server"
import { DbsOtpMethod } from "@/lib/data/consts"
import { ApiResponse, DbsAllRatesResponse, DbsCountryRequest, DbsCountryResponse, DbsCurrListResponse, DbsPurposeCodeResponse, DbsQuoteRequest, DbsQuoteResponse, DbsRequest, DbsResponse, SendCodeResponse } from "@/lib/data/types"
import { BogdError, dataResponse, ErrorCode, errorResponse } from "@/lib/utils"
import { BogdResponse } from "@/types"
import { DbsFormSchema } from "@/types/transfer"
import { getServerSession } from "next-auth"
import { cookies } from "next/headers"

export const fetchDbsAllRates = async () =>{
    try {
        const resp = (await callApi(
            APIS.DBS_ALL_RATES
        )) as ApiResponse<DbsAllRatesResponse>
        return dataResponse(resp.data) as BogdResponse<DbsAllRatesResponse>;
    } catch (e) {
        return errorResponse(e);
    }
}
export const fetchDbsCurrList = async () =>{
    try{
        const resp = (await callApi(
            APIS.DBS_CURRENCYS
        )) as ApiResponse<DbsCurrListResponse>
        return dataResponse(resp.data) as BogdResponse<DbsCurrListResponse>
    } catch (e) {
        return errorResponse(e);
    }
}

export const requestDbsQuote = async ( body : DbsQuoteRequest )=>{
    try {
        const resp= (await callApi(
            APIS.DBS_QUOTE,
            body
        )) as ApiResponse<DbsQuoteResponse>
        return dataResponse(resp.data);
    } catch (e) {
        return errorResponse(e);
    }
}

export const requestDbsCountry = async ( body: DbsCountryRequest) => {
  try {
    const resp = await callApi(
      APIS.DBS_COUNTRY, body
    ) as ApiResponse<DbsCountryResponse>
    return dataResponse(resp.data)
  } catch (e) {
    return errorResponse(e);
  }
}

export const requestDbsPurpose = async () => {
    let locale = cookies().get("NEXT_LOCALE")?.value;
    if(locale == "en"){
        locale = "ENG"
    } else {
        locale = "MGL"
    }
    try {
        const resp = await callApi(
            APIS.DBS_PURPOSE, {lang : locale}
        ) as ApiResponse<DbsPurposeCodeResponse>
        return dataResponse(resp.data)
    } catch (e) {
        return errorResponse(e);
    }
}

export const requestDbs = async ( body: DbsRequest ) => {
    const parse = DbsFormSchema().safeParse({
        fromAccount: body.acntCode,
        toAmount: Number(body.remitAmt),
        toCurrCode: body.remitCcy ,
        country: body.beneBankCtry,
        swift: body.beneBankCd,
        toAccountNumber: body.beneAcctNo,
        toAccountName: body.beneAcctName,
        address: body.beneAdr,
        toType: body.beneTp,
        recipientBankCode: body.beneBankRoutingCd,
        nationality: body.beneNationality,
        purposeCode: body.pymtPurposeCode,
        description: body.paymentDetails,
    });
    if (!parse.success) {
        return errorResponse(new BogdError(ErrorCode.ValidationError, parse.error.errors));
    }
    try {
        const resp = await callApi(APIS.DBS, body) as ApiResponse<DbsResponse>
        return dataResponse(resp)
    } catch (e) {
        return errorResponse(e)
    }
}

export const requestConfirmation = async () => {
    const session = await getServerSession(authOptions);
    try {
        const resp = await callApi(APIS.REQUEST_2FA, {
            v_type : DbsOtpMethod.BSEND,
            v_method : DbsOtpMethod.PHONE,
            v_value : session?.user.mobile
        }) as ApiResponse<SendCodeResponse>
        return dataResponse({message:resp.message,vId:resp.data.v_id})
    }
    catch(e){
        return errorResponse(e)
    }
}

export const verifyConfirmation = async ( v_code : string, v_id : string) => {
    try {
        const resp = await callApi(APIS.VERIFY_CODE, {
            v_id : v_id,
            v_code : v_code
        })
        return dataResponse({message:resp.message, verify: resp.data.verified as boolean})
    }
    catch(e){
        return errorResponse(e)
    }
}