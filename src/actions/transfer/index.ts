"use server";

import {
  AuthError,
  dataResponse,
  errorResponse,
  ErrorCode,
  processResponse,
  BogdError,
  addMNreplaceSpace,
  confirmIban,
} from "@/lib/utils";
import { isCorporateSession } from "@/lib/utils/server";
import { BogdResponse } from "@/types";
import { authOptions } from "@/app/auth.config";
import { getServerSession } from "next-auth";
import Api, { APIS, callApi } from "@/lib/data/api.server";
import {
  ApiResponse,
  Currency,
  TransactionDifferentBankRequestBody,
  TransactionRequestBody,
  TransactionResponse,
  TemplateList,
  PayeeList,
  EditPayeeRequestBody,
  EditTemplateBody,
  PendingTransactionUpdateRequest,
  CamIbanResponse,
  CustomerNameResponse,
  IsEnabled,
} from "@/lib/data/types";
import { fetchCurrencies } from "../public";
import {
  TransactionFormSchema,
  type TransactionFormData,
  TransactionConfirmSchema,
  SwiftFormData,
  SwiftFormSchema,
} from "@/types/transfer";
import { BOGD_BANK_BIC, BOGD_BANK_ID } from "@/global";
import { revalidatePath } from "next/cache";
import { TwoFaVerification } from "@/lib/data/consts";

export async function signTransaction(transId: string) {
  return updateTransaction(transId, "verify");
}

export async function processTransaction(transId: string) {
  return updateTransaction(transId, "transfer");
}

export async function cancelTransaction(transId: string) {
  return updateTransaction(transId, "cancel");
}

export async function getCorpTransactionsList(
  list_type: string | "read" | "verify" | "transfer" | "pending",
) {
  try {
    const resp = await Api.getCorpTransactionsList(list_type);
    return dataResponse(resp.data);
  } catch (e) {
    return errorResponse(e);
  }
}

async function updateTransaction(
  transId: string,
  status: "verify" | "cancel" | "transfer",
) {
  var response: ApiResponse<any> | undefined = undefined;

  try {
    response = await callApi(APIS.UPDATE_PENDING_TRANSACTION, {
      trans_id: transId,
      status: status,
    } as PendingTransactionUpdateRequest);
    if (response.success) {
      revalidatePath("/verify-transfer");
      return dataResponse(true);
    } else {
      return errorResponse(
        new BogdError(ErrorCode.ApiSpecificError, null, response.message),
      );
    }
  } catch (e) {
    //console.log("transaction.rsp: ", response);
    return errorResponse(e);
  }
}

export async function fetchTransactionTemplates() {
  var response: ApiResponse<TemplateList> | undefined = undefined;

  try {
    response = (await callApi(APIS.TEMPLATE_LIST)) as ApiResponse<TemplateList>;
    if (response.success) {
      return dataResponse(response.data?.template_list);
    } else {
      return errorResponse(
        new BogdError(ErrorCode.ApiSpecificError, null, response.message),
      );
    }
  } catch (e) {
    // console.log("transaction.rsp: ", response);
    return errorResponse(e);
  }
}

export async function fetchTransactionPayees() {
  var response: ApiResponse<PayeeList> | undefined = undefined;

  try {
    response = (await callApi(APIS.PAYEE_LIST, {
      foo: "bar",
    })) as ApiResponse<PayeeList>;
    if (response.success) {
      // console.log(response.data?.payee_list);
      return dataResponse(response.data?.payee_list);
    } else {
      return errorResponse(
        new BogdError(ErrorCode.ApiSpecificError, null, response.message),
      );
    }
  } catch (e) {
    // console.log("transaction.rsp: ", response);
    return errorResponse(e);
  }
}

export async function startTransaction(
  prevState: BogdResponse<any>,
  formData: FormData,
) {
  const session = await getServerSession(authOptions);

  if (!session)
    return errorResponse(
      new AuthError(ErrorCode.Unauthorized, null, "please-relogin"),
    );

  // console.log("transaction.formData: ", formData);

  const currencies = processResponse(await fetchCurrencies()) as Currency[];
  // console.log("transaction.currencies: ", currencies);
  const parse = TransactionFormSchema.safeParse({
    account: formData.get("account"),
    bankId: formData.get("bankId"),
    bank: formData.get("bank"),
    bankLogoUrl: formData.get("bankLogoUrl"),
    bankName: formData.get("bankName"),
    fee: formData.get("fee"),
    accountNo: formData.get("iban"),
    accountName: formData.get("accountName"),
    acctUnmaskedName: formData.get("acctUnmaskedName"),
    amount: +(
      formData
        .get("amount")
        ?.toString()
        .replace(/[^0-9\.\-+]/g, "") || 0
    ) as number,
    currency: formData.get("currency") as Currency,
    description: formData.get("description"),
    otp: formData.get("otp"),
    password: formData.get("password"),
    savePayee: !!formData.get("savePayee"),
    payeeName: formData.get("payee_name"),
    saveTemplate: !!formData.get("saveTemplate"),
    templateName: formData.get("template_name"),
  });

  if (!parse.success) {
    return errorResponse(
      new BogdError(ErrorCode.ValidationError, parse.error.errors),
    );
  }

  const { data } = parse;

  // console.log("form data: ", data);

  var rsp;
  const isCorporate = isCorporateSession(session);

  let isEnabled: IsEnabled;
  try {
    const resp = (await Api.twoFaAuthStatus()) as ApiResponse<{
      "2fa_type": IsEnabled;
    }>;
    isEnabled = resp.data["2fa_type"];
  } catch (e) {
    isEnabled = null;
  }
  try {
    if (isCorporate) {
      if (isEnabled !== TwoFaVerification) {
        rsp = await callApi(APIS.GET_OTP_CORPORATE);
      } else {
        rsp = { success: true, message: "" } as ApiResponse<any>;
      }
    } else {
      rsp = await callApi(APIS.GET_OTP_PERSON, {
        amount: data.amount,
      });
    }
    return dataResponse({
      verify: true,
      isCorporate,
      otpMessage: rsp?.message || "",
      sanitizedFormData: data,
      isEnabled,
    }) as BogdResponse<TransactionFormResponse>;
  } catch (e) {
    // console.log("transaction.rsp: ", rsp);
    return errorResponse(e);
  }
}

export async function approveTransaction(
  prevState: BogdResponse<any>,
  formData: FormData,
) {
  const session = await getServerSession(authOptions);
  if (!session)
    return errorResponse(
      new AuthError(ErrorCode.Unauthorized, null, "please-relogin"),
    );
  // const infoResp = (await callApi(
  //   APIS.INFO_CATEGORY
  // )) as ApiResponse<InfoCategoryResponse>;
  // console.log("infoResp", infoResp?.data?.const_list);
  const parse = TransactionConfirmSchema.safeParse({
    otp: formData.get("otp"),
    password: formData.get("password"),
    transactionFormData: JSON.parse(
      (formData.get("transactionFormData") as string) || "{}",
    ),
  });

  if (!parse.success) {
    return errorResponse(
      new BogdError(ErrorCode.ValidationError, parse.error.errors),
    );
  }
  const { data: confirmFormData } = parse;
  const { transactionFormData } = confirmFormData;

  // console.log("confirmFormData", confirmFormData);

  if (transactionFormData.savePayee) {
    const editPayeeBody = {
      is_del: 0,
      payee_name: transactionFormData.payeeName,

      to_cust_name: transactionFormData.acctUnmaskedName,
      to_acc: transactionFormData.accountNo,
      to_bank: transactionFormData.bankId,
      is_bankin: transactionFormData.bank === BOGD_BANK_BIC ? 1 : 0,
    } as EditPayeeRequestBody;

    try {
      const payeersp = await callApi(APIS.EDIT_PAYEE, editPayeeBody);
    } catch (e) {
      /**
       * do nothing if error occurs
       * алдаа гарсан ч гүйлгээ явж л байвал хамаагүй
       *
       * гэхдээ энэ алдааг мэдэгдэх хэрэгтэй болно
       */
    }
  }

  if (transactionFormData.saveTemplate) {
    const editTemplateBody = {
      is_del: 0,
      template_name: transactionFormData.templateName,

      to_cust_name: transactionFormData.acctUnmaskedName,
      to_acc: transactionFormData.accountNo,
      to_bank: transactionFormData.bankId,
      from_acc: transactionFormData.account,
      curr_code: transactionFormData.currency,
      amount: transactionFormData.amount,
      description: transactionFormData.description,
    } as EditTemplateBody;

    try {
      const payeersp = await callApi(APIS.EDIT_TEMPLATE, editTemplateBody);
    } catch (e) {
      /**
       * do nothing if error occurs
       * алдаа гарсан ч гүйлгээ явж л байвал хамаагүй
       *
       * гэхдээ энэ алдааг мэдэгдэх хэрэгтэй болно
       */
    }
  }

  var body: TransactionRequestBody | TransactionDifferentBankRequestBody;

  body = {
    from_acc: transactionFormData.account,
    to_acc: transactionFormData.accountNo,
    description: transactionFormData.description || "",
    amount: transactionFormData.amount,
    password: confirmFormData.password || "",
    curr_code: transactionFormData.currency,
    save_payee: 0,
    otp: confirmFormData.otp || undefined,
  };
  if (transactionFormData.bankId !== BOGD_BANK_ID) {
    (body as TransactionDifferentBankRequestBody).to_bank =
      transactionFormData.bankId;
    (body as TransactionDifferentBankRequestBody).to_cust_name =
      transactionFormData.acctUnmaskedName;
    (body as TransactionRequestBody).is_bankin = 0;
  } else {
    (body as TransactionRequestBody).to_acc = addMNreplaceSpace(body.to_acc);
    (body as TransactionRequestBody).is_bankin = 1;
  }
  return transfer(body, transactionFormData.bankId == BOGD_BANK_ID);
}

export async function camIban(iban: string) {
  try {
    const resp = await Api.getCamIban(iban);
    if (!resp.success) {
      return errorResponse(
        new BogdError(ErrorCode.ApiSpecificError, null, resp.message),
      );
    }
    return dataResponse(resp.data) as BogdResponse<CamIbanResponse>;
  } catch (e) {
    return errorResponse(e);
  }
}

export async function customerName(iban: string) {
  try {
    const customerNameResponse = await Api.getCustomerName(iban);
    if (customerNameResponse.success) {
      return dataResponse(
        customerNameResponse.data,
      ) as BogdResponse<CustomerNameResponse>;
    }
    return dataResponse(
      customerNameResponse.data,
    ) as BogdResponse<CustomerNameResponse>;
  } catch (e) {
    return errorResponse(e);
  }
}

export async function transfer(
  body: TransactionRequestBody | TransactionDifferentBankRequestBody,
  internal = false,
) {
  var transactionResp: ApiResponse<TransactionResponse>;

  const session = await getServerSession(authOptions);

  if (!session)
    return errorResponse(
      new AuthError(ErrorCode.Unauthorized, null, "please-relogin"),
    );

  const isCorporate = isCorporateSession(session);
  try {
    if (!isCorporate) {
      if (internal) {
        transactionResp = await callApi(APIS.TRANSFER_INTERNAL, body);
      } else {
        transactionResp = await callApi(APIS.TRANSFER_EXTERNAL, body);
      }
    } else {
      if (internal) {
        transactionResp = await callApi(APIS.TRANSFER_INTERNAL_CORPORATE, body);
      } else {
        (body as TransactionDifferentBankRequestBody).purpose = "OTHR";
        (body as TransactionDifferentBankRequestBody).type = "OTHR";
        transactionResp = await callApi(APIS.TRANSFER_EXTERNAL_CORPORATE, body);
      }
    }
  } catch (e) {
    return errorResponse(e);
  }

  return dataResponse({
    message: transactionResp.message,
    success: transactionResp.success,
    transactionId: transactionResp.data?.trans_id,
  }) as BogdResponse<ApproveTransactionResponse>;
}

export type TransactionFormResponse = {
  verify: boolean;
  isCorporate?: boolean;
  otpMessage?: string;
  message?: string;
  success?: boolean;
  transactionId?: number;
  sanitizedFormData?: TransactionFormData;
  isEnabled?: IsEnabled;
};

export type ApproveTransactionResponse = {
  message: string;
  success: boolean;
  transactionId?: number;
} | null;
