"use server"

import { authOptions } from "@/app/auth.config"
import Api, { APIS, callApi } from "@/lib/data/api.server"
import { ApiResponse, TicketHistoryResponse, TicketRequestBody } from "@/lib/data/types"
import { AuthError, dataResponse, ErrorCode, errorResponse } from "@/lib/utils"
import { BogdResponse } from "@/types"
import { getServerSession } from "next-auth"

export async function requestTicket(body:TicketRequestBody) {
    const session = await getServerSession(authOptions);
    if (!session)
        return errorResponse(
            new AuthError(ErrorCode.Unauthorized, null, "please-relogin")
    );
    try{
        const resp = (await Api.requestTicket(body)) as ApiResponse<TicketFormResponse>;
        if(!resp.success)
            return errorResponse(new Error(resp.message));
        return dataResponse(resp.data) as BogdResponse<TicketFormResponse>
    } catch (e) {
        return errorResponse(e);
    }
}
export type TicketFormResponse = {
    deal_code : string
};
export const fetchTicketHistory = async() =>{
    try{
        const resp = (await callApi(APIS.TICKET_HISTORY) as ApiResponse<TicketHistoryResponse>)
        return dataResponse(resp.data) as BogdResponse<TicketHistoryResponse>;
    } catch (e){
        return errorResponse(e)
    }
}

