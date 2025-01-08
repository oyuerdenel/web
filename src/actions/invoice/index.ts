"use server";

import { Invoice } from "@/lib/smartpayment/types";
import Api, { APIS, callApi } from "@/lib/data/api.server";
import { BogdResponse } from "@/types";
import {
  AuthError,
  BogdError,
  dataResponse,
  ErrorCode,
  errorResponse,
} from "@/lib/utils";
import { Row } from "@/types/excel";
import { fetchInvoices } from "../smartpayment";
import { Account } from "@/lib/data/types";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/auth.config";
import { isCorporateSession } from "@/lib/utils/server";

export async function requestTransferOtp(amount?: number) {
  const session = await getServerSession(authOptions);

  if (!session)
    return errorResponse(
      new AuthError(ErrorCode.Unauthorized, null, "please-relogin")
    );

  var rsp;
  const isCorporate = isCorporateSession(session);

  try {
    var rsp;
    if (isCorporate) {
      rsp = await Api.getCorporateOtp();
    } else {
      rsp = await callApi(APIS.GET_OTP_PERSON, {
        amount,
      });
    }
    if (isCorporate && !rsp.success) {
      return errorResponse(new Error(rsp.message));
    }
    return dataResponse(rsp.message) as BogdResponse<string>;
  } catch (e) {
    return errorResponse(e);
  }
}

export async function requestPaymentTransfers(
  password: string,
  senderAcct: Account,
  refNums: string[]
) {
  let rows: Row[] = [];

  try {
    const invoices = await fetchInvoices();

    rows = invoices
      .filter((i) => refNums.includes(i.ref_num))
      .map(
        (i) =>
          ({
            type: 2,
            senderAccount: senderAcct.account_no,
            senderCurrency: senderAcct.currency,
            recieverBank: "900000",
            recieverAccount: i.craccount,
            recieverName: i.craccountname,
            recieverCurrency: senderAcct.currency,
            description: i.payment_desc,
            importantAmount: 1, // 1 - шилжүүлэгчийн валют, 2 - хүлээн авагчийн валют
            amount: i.tamount,
          } as Row)
      );

    const rsp = await Api.insertBulkTransfer(
      JSON.stringify(rows),
      "smartpayment.mn",
      password
    );

    if (!rsp.success) {
      return errorResponse(new Error(rsp.message));
    }

    return dataResponse({ message: rsp.message as string });
  } catch (e) {
    return errorResponse(e);
  }
}
