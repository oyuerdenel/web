"use server"
import { authOptions } from "@/app/auth.config"
import { APIS, callApi } from "@/lib/data/api.server"
import { ApiResponse, DbsAllRatesResponse, DbsCountryRequest, DbsCountryResponse, DbsCurrListResponse, DbsPurposeCodeResponse, DbsQuoteRequest, DbsQuoteResponse, DbsRequest, DbsResponse, SendCodeResponse } from "@/lib/data/types"
import { BogdError, dataResponse, ErrorCode, errorResponse } from "@/lib/utils"
import { BogdResponse } from "@/types"
import { getServerSession } from "next-auth"
import { VALID_LOADERS } from "next/dist/shared/lib/image-config"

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
    try {
        const resp = await callApi(
            APIS.DBS_PURPOSE, {lang : "MGL"}
        ) as ApiResponse<DbsPurposeCodeResponse>
        return dataResponse(resp.data)
    } catch (e) {
        return errorResponse(e);
    }
}

export const requestDbs = async ( body: DbsRequest ) => {
    console.log("body:",body)
    try {
        const resp = await callApi(APIS.DBS, body) as ApiResponse<DbsResponse>
        console.log("resp:",resp)
        return dataResponse(resp)
    } catch (e) {
        return errorResponse(e)
    }
}

export const requestConfirmation = async () => {
    const session = await getServerSession(authOptions);
    try {
        const resp = await callApi(APIS.REQUEST_2FA, {
            v_type : "BSEND",
            v_method : "PHONE",
            v_value : session?.user.mobile
        }) as ApiResponse<SendCodeResponse>
        return dataResponse({message:resp.message,vId:resp.data.v_id})
    }
    catch(e){
        return errorResponse(e)
    }
}

export const verifyConfirmation = async ( v_code : string, v_id : string) => {
    console.log("v",v_code,v_id)
    try {
        const resp = await callApi(APIS.VERIFY_CODE, {
            v_id : v_id,
            v_code : v_code
        })
        console.log('resp.message',resp.message)
        console.log("resp.data.verified",resp.data.verified)
        return dataResponse({message:resp.message, verify: resp.data.verified as boolean})
    }
    catch(e){
        return errorResponse(e)
    }
}