"use server";
import Api, { APIS, callApi, options } from "@/lib/data/api.server";
import { errorResponse, dataResponse, BogdError, ErrorCode, AuthError } from "@/lib/utils";
import { ApiResponse, CountryItem, CountryResponse, InvoiceHistoryResponse, InvoiceReceivedResponse, InvoiceSentResponse, RTPRequestBody, SendMoneySwiftRequestBody, SwiftFeeResponse, SwiftPurposeCodeResponse, SwiftPurposeResponse } from "@/lib/data/types";
import { BogdResponse } from "@/types";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/auth.config";
import { InvoiceSchema, SwiftFormSchema } from "@/types/transfer";
import { z } from "zod";
import { revalidatePath, unstable_noStore as noStore } from "next/cache";


export const fetchInvoiceReceived = async () => {
    noStore();
    try {
        const resp = (await callApi(
            APIS.RTP_RECEIVED
        )) as ApiResponse<InvoiceReceivedResponse>;
        if (resp.success) {
            return dataResponse(resp.data) as BogdResponse<InvoiceReceivedResponse>;
        } else {
            return errorResponse(
                new BogdError(ErrorCode.ApiSpecificError, null, resp.message)
            );
        }

    } catch (e) {
        return errorResponse(e);
    }
};

export const fetchInvoiceSent = async () => {
    try {
        const resp = (await callApi(
            APIS.RTP_SENT
        )) as ApiResponse<InvoiceSentResponse>;
        if (resp.success) {
            return dataResponse(resp.data) as BogdResponse<InvoiceSentResponse>;
        } else {
            return errorResponse(
                new BogdError(ErrorCode.ApiSpecificError, null, resp.message)
            );
        }

    } catch (e) {
        return errorResponse(e);
    }
};
export const fetchInvoiceHistory = async () => {
    try {
        const resp = (await callApi(
            APIS.RTP_HISTORY
        )) as ApiResponse<InvoiceHistoryResponse>;
        if (resp.success) {
            return dataResponse(resp.data) as BogdResponse<InvoiceHistoryResponse>;
        } else {
            return errorResponse(
                new BogdError(ErrorCode.ApiSpecificError, null, resp.message)
            );
        }

    } catch (e) {
        return errorResponse(e);
    }
};

export type RTPResponse = {};
export async function requestRTP(body: RTPRequestBody) {
    const session = await getServerSession(authOptions);
    if (!session) {
        return errorResponse(
            new AuthError(ErrorCode.Unauthorized, null, "please-relogin")
        );
    }
    try {
        const resp = (await Api.requestRTP(body) as ApiResponse<RTPResponse>);
        return dataResponse(resp) as BogdResponse<RTPResponse>
    } catch (e) {
        return errorResponse(e);
    }
}

export const rtpApprove = async (
    password: string,
    txn_no: number,
) => {
    try {
        const response = (await callApi(APIS.RTP_APPROVE, {
            password,
            txn_no
        })) as ApiResponse<any>;
        if (response.success) {
            return dataResponse(response) as BogdResponse<any>;
        } else {
            return errorResponse(
                new BogdError(ErrorCode.ApiSpecificError, null, response.message)
            );
        }
    } catch (e) {
        return errorResponse(e);
    }
};

export const rtpReject = async (
    password: string,
    txn_no: number,
) => {
    try {
        const response = (await callApi(APIS.RTP_REJECT, {
            password,
            txn_no
        })) as ApiResponse<any>;
        if (response.success) {
            revalidatePath("/moneyInvoice");
            return dataResponse(response) as BogdResponse<any>;
        } else {
            return errorResponse(
                new BogdError(ErrorCode.ApiSpecificError, null, response.message)
            );
        }
    } catch (e) {
        return errorResponse(e);
    }
};


