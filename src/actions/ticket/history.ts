"use server"

import { authOptions } from "@/app/auth.config"
import Api, { APIS, callApi } from "@/lib/data/api.server"
import { ApiResponse, TicketHistoryResponse, TicketRequestBody } from "@/lib/data/types"
import { AuthError, dataResponse, ErrorCode, errorResponse } from "@/lib/utils"
import { BogdResponse } from "@/types"
import { getServerSession } from "next-auth"

export const fetchTicketHistory = async() =>{
    try{
        const resp = (await callApi(APIS.TICKET_HISTORY) as ApiResponse<TicketHistoryResponse>)
        return dataResponse(resp.data) as BogdResponse<TicketHistoryResponse>;
    } catch (e){
        return errorResponse(e)
    }
}

