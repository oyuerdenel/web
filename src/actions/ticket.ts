"use server"

import { authOptions } from "@/app/auth.config"
import Api, { APIS, callApi } from "@/lib/data/api.server"
import { ApiResponse, TicketHistoryResponse, TicketRequestBody } from "@/lib/data/types"
import { AuthError, BogdError, dataResponse, ErrorCode, errorResponse } from "@/lib/utils"
import { BogdResponse } from "@/types"
import { TicketFormSchema } from "@/types/transfer"
import { getServerSession } from "next-auth"

export async function requestTicket(body: TicketRequestBody) {
    /**
     * balance шалгах бол api дуудаж одоо байгаа balance-ыг татаж шалгана
     */

    const parse = TicketFormSchema().safeParse({
        fromAccount: body.from_acc,
        fromCurrCode: body.from_curr_code,
        fromAmount: body.from_amount,
        balance:body.from_amount,
        fromRate: body.from_rate,
        toAccount: body.to_acc,
        toCurrCode: body.to_curr_code,
        toAmount: body.to_amount,
        toRate: body.to_rate,
        custPhone: body.cust_phone,
        bank: body.to_acc
    });
    if (!parse.success) {
        return errorResponse(new BogdError(ErrorCode.ValidationError, parse.error.errors));
    }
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

