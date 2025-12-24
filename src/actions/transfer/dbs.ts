"use server"
import { APIS, callApi } from "@/lib/data/api.server"
import { ApiResponse, DbsAllRatesResponse, DbsQuoteRequest, DbsQuoteResponse } from "@/lib/data/types"
import { dataResponse, errorResponse } from "@/lib/utils"
import { BogdResponse } from "@/types"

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

export const requestDbsQuote = async ( body : DbsQuoteRequest)=>{
    console.log("dbs quote body", body);
    try {
        const resp= (await callApi(
            APIS.DBS_QUOTE,
            body
        )) as ApiResponse<DbsQuoteResponse>
        console.log("dbs quote resp", resp);
        return dataResponse(resp.data);
    } catch (e) {
        return errorResponse(e);
    }
}
