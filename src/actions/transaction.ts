"use server";

import { AuthError, dataResponse, errorResponse, ErrorCode } from "@/lib/utils";
import { isCorporate as isCorporateSession } from "@/lib/utils/server";
import { BogdResponse } from "@/type";
import { authOptions } from "@/app/auth.config";
import { getTranslations } from "next-intl/server";
import { getServerSession } from "next-auth";
import { APIS, callApi } from "@/lib/data/api.server";
import {
  ApiResponse,
  InfoCategoryResponse,
  TransactionDifferentBankRequestBody,
  TransactionRequestBody,
  TransactionResponse,
} from "@/lib/data/types";

export async function doTransaction(
  prevState: BogdResponse<any>,
  formData: FormData
) {
  const session = await getServerSession(authOptions);
  const t = await getTranslations("security");

  if (!session)
    return errorResponse(
      new AuthError(ErrorCode.Unauthorized, null, t("please-relogin"))
    );

  console.log("transaction.formData: ", formData);
  var rsp;
  const isCorporate = isCorporateSession(session);

  if (!formData.has("password")) {
    try {
      if (isCorporate) {
        rsp = await callApi(APIS.GET_OTP_CORPORATE);
      } else {
        rsp = await callApi(APIS.GET_OTP_PERSON, {
          amount: formData.get("amount"),
        });
      }
      return dataResponse({ verify: true, isCorporate, message: rsp.message });
    } catch (e) {
      console.log("transaction.rsp: ", rsp);
      return errorResponse(e);
    }
  }

  var transactionResp: ApiResponse<TransactionResponse>;

  // const infoResp = (await callApi(
  //   APIS.INFO_CATEGORY
  // )) as ApiResponse<InfoCategoryResponse>;
  // console.log("infoResp", infoResp?.data?.const_list);

  var body: TransactionRequestBody;
  body = {
    from_acc: formData.get("account") as string,
    to_acc: formData.get("accountNo") as string,
    description: formData.get("description") as string,
    amount: +(formData.get("amount") || 0) as number,
    password: formData.get("password") as string,
    curr_code: formData.get("currency") as string,
    save_payee: 0,
  };
  if (formData.get("bank") === "BOGDMNUB") {
    transactionResp = await callApi(APIS.TRANSFER_INTERNAL, body);
  } else {
    var interbankBody: TransactionDifferentBankRequestBody = {
      ...body,
      to_bank: formData.get("bankId") as string,
      to_cust_name: formData.get("acctUnmaskedName") as string,
    };

    transactionResp = await callApi(APIS.TRANSFER_EXTERNAL, interbankBody);
  }
  console.log("transaction.rsp with password: ", transactionResp);
  return dataResponse({
    verify: true,
    isCorporate,
    message: transactionResp.message,
    success: transactionResp.success,
    transactionId: transactionResp.data?.trans_id
  });
}
