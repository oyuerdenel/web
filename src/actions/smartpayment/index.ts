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
import { Account } from "@/lib/data/types";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/auth.config";
import { isCorporateSession } from "@/lib/utils/server";

const HOST = process.env.PAYMENT_API_HOST as string;

export async function fetchInvoices() {
  const session = await getServerSession();

  if (!session)
    throw new AuthError(ErrorCode.Unauthorized, null, "please-relogin");

  const registrationId = session.user.regNo; //"6356745";

  const body = `{
    "header": {
        "from_": {
            "system_owner": "BogdMobile",
            "institution_id": "5903858",
            "institution_name": "Богдбанк"
        },
        "to_": {
            "system_owner": "MOF",
            "institution_id": "9131787",
            "institution_name": "Төрийн сан"
        },
        "version": "1.0",
        "bussines_service": "Invoice",
        "bussines_message_type": "Bank",
        "creation_date": "2023-09-13T16:51:48.606Z",
        "expire_date": "2024-11-13T16:51:48.606Z",
        "timestamp": "2023-09-13T16:51:48.606Z"
    },
    "detail": {
        "payer_reg": "${registrationId}"
    }
  }`;

  var response = null;

  try {
    response = await fetch(HOST + "/invoice", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body,
    });
  } catch (e) {
    // console.debug("fetch error");
    // console.debug("url:", HOST + api.path);
    if (response) {
      // console.debug("response.text: ", await response.text());
    }
    if (!(typeof e === "string")) {
      e = new Error(e as string);
    }
    throw new BogdError(ErrorCode.FetchError, null, (e as Error).message);
  }
  if (!response?.ok) {
    // console.debug("response NOT ok");
    // console.debug("url:", HOST + api.path);
    const error_rsp_txt = await response.text();
    // console.debug("response.text: ", error_rsp_txt);

    if (response.status === 401) {
      throw new AuthError(
        ErrorCode.TokenExpired,
        null,
        "token expired relogin"
      );
    }
    throw new BogdError(
      ErrorCode.FetchError,
      response,
      "fetch response NOT ok"
    );
  }

  return (await response.json())?.detail as Invoice[];
}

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
