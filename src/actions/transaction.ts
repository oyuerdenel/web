"use server";

import {
  AuthError,
  dataResponse,
  errorResponse,
  ErrorCode,
  processResponse,
} from "@/lib/utils";
import { isCorporate as isCorporateSession } from "@/lib/utils/server";
import { BogdResponse } from "@/type";
import { authOptions } from "@/app/auth.config";
import { getTranslations } from "next-intl/server";
import { getServerSession } from "next-auth";
import { APIS, callApi } from "@/lib/data/api.server";
import {
  ApiResponse,
  Currency,
  CurrencyResponse,
  InfoCategoryResponse,
  TransactionDifferentBankRequestBody,
  TransactionRequestBody,
  TransactionResponse,
} from "@/lib/data/types";
import { z } from "zod";
import { fetchCurrencies } from "./public";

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

  const currencies = processResponse(await fetchCurrencies()) as Currency[];
  // console.log("transaction.currencies: ", currencies);
  const schema = z.object({
    account: z.string().min(1),
    bankId: z.string().min(5),
    accountNo: z.string().min(8),
    accountName: z.string().min(4),
    acctUnmaskedName: z.string().min(4),
    amount: z.number().gt(0),
    currency: z.enum((currencies as string[]) || []),
    description: z.optional(z.string().nullable()),
    otp: z.optional(z.string().min(4).nullable()),
    password: z.optional(z.string().min(6).nullable()),
  });
  const parse = schema.safeParse({
    account: formData.get("account"),
    bankId: formData.get("bankId"),
    accountNo: formData.get("accountNo"),
    accountName: formData.get("accountName"),
    acctUnmaskedName: formData.get("acctUnmaskedName"),
    amount: +(formData.get("amount") || 0) as number,
    currency: formData.get("currency") as Currency,
    otp: formData.get("otp"),
    password: formData.get("password"),
    description: formData.get("description"),
  });

  if (!parse.success) {
    return dataResponse({
      verify: false,
      errors: parse.error.errors,
      message: "transaction error",
    });
  }

  const { data } = parse;
  console.log("data", data);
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
    transactionId: transactionResp.data?.trans_id,
  });
}
