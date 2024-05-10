"use server";

import {
  AuthError,
  dataResponse,
  errorResponse,
  ErrorCode,
  processResponse,
  BogdError,
} from "@/lib/utils";
import { isCorporate as isCorporateSession } from "@/lib/utils/server";
import { BogdResponse } from "@/types";
import { authOptions } from "@/app/auth.config";
import { getTranslations } from "next-intl/server";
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
} from "@/lib/data/types";
import { ZodIssue, z } from "zod";
import { fetchCurrencies } from "./public";
import {
  TransactionFormSchema,
  type TransactionFormData,
  TransactionConfirm,
  TransactionConfirmSchema,
} from "@/types/transfer";
import { BOGD_BANK_BIC } from "@/global";
import { revalidatePath } from "next/cache";

import XLSX from "xlsx";
import { Row, RowSchema } from "@/types/excel";

export async function signTransaction(transId: string) {
  return updateTransaction(transId, "verify");
}

export async function cancelTransaction(transId: string) {
  return updateTransaction(transId, "cancel");
}

async function updateTransaction(transId: string, status: "verify" | "cancel") {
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
        new BogdError(ErrorCode.ApiSpecificError, null, response.message)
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
        new BogdError(ErrorCode.ApiSpecificError, null, response.message)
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
        new BogdError(ErrorCode.ApiSpecificError, null, response.message)
      );
    }
  } catch (e) {
    // console.log("transaction.rsp: ", response);
    return errorResponse(e);
  }
}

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
    accountNo: formData.get("accountNo"),
    accountName: formData.get("accountName"),
    acctUnmaskedName: formData.get("acctUnmaskedName"),
    amount: +(formData.get("amount") || 0) as number,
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
      new BogdError(ErrorCode.ValidationError, parse.error.errors)
    );
  }

  const { data } = parse;
  var rsp;
  const isCorporate = isCorporateSession(session);

  try {
    if (isCorporate) {
      rsp = await callApi(APIS.GET_OTP_CORPORATE);
    } else {
      rsp = await callApi(APIS.GET_OTP_PERSON, {
        amount: data.amount,
      });
    }

    return dataResponse({
      verify: true,
      isCorporate,
      otpMessage: rsp.message,
      sanitizedFormData: data,
    }) as BogdResponse<TransactionFormResponse>;
  } catch (e) {
    // console.log("transaction.rsp: ", rsp);
    return errorResponse(e);
  }
}

export async function approveTransaction(
  prevState: BogdResponse<any>,
  formData: FormData
) {
  var transactionResp: ApiResponse<TransactionResponse>;
  const session = await getServerSession(authOptions);
  const t = await getTranslations("security");
  if (!session)
    return errorResponse(
      new AuthError(ErrorCode.Unauthorized, null, t("please-relogin"))
    );
  // const infoResp = (await callApi(
  //   APIS.INFO_CATEGORY
  // )) as ApiResponse<InfoCategoryResponse>;
  // console.log("infoResp", infoResp?.data?.const_list);
  const parse = TransactionConfirmSchema.safeParse({
    otp: formData.get("otp"),
    password: formData.get("password"),
    transactionFormData: JSON.parse(
      (formData.get("transactionFormData") as string) || "{}"
    ),
  });

  if (!parse.success) {
    return errorResponse(
      new BogdError(ErrorCode.ValidationError, parse.error.errors)
    );
  }
  const { data: confirmFormData } = parse;
  const { transactionFormData } = confirmFormData;

  // console.log("confirmFormData", confirmFormData);

  var body: TransactionRequestBody;
  body = {
    from_acc: transactionFormData.account,
    to_acc: transactionFormData.accountNo,
    description: transactionFormData.description || "",
    amount: transactionFormData.amount,
    password: confirmFormData.password,
    curr_code: transactionFormData.currency,
    save_payee: 0,
    otp: confirmFormData.otp || undefined,
  };
  if (transactionFormData.bank === BOGD_BANK_BIC) {
    transactionResp = await callApi(APIS.TRANSFER_INTERNAL, body);
  } else {
    var interbankBody: TransactionDifferentBankRequestBody = {
      ...body,
      to_bank: transactionFormData.bankId,
      to_cust_name: transactionFormData.acctUnmaskedName,
    };

    transactionResp = await callApi(APIS.TRANSFER_EXTERNAL, interbankBody);
  }

  if (transactionFormData.savePayee) {
    const editPayeeBody = {
      is_del: 0,
      payee_name: transactionFormData.payeeName,

      to_cust_name: transactionFormData.acctUnmaskedName,
      to_acc: transactionFormData.accountNo,
      to_bank: transactionFormData.bankId,
      is_bankin: transactionFormData.bank === BOGD_BANK_BIC ? 1 : 0,
    } as EditPayeeRequestBody;

    const payeersp = await callApi(APIS.EDIT_PAYEE, editPayeeBody);
    // console.log("payeersp", payeersp);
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

    const payeersp = await callApi(APIS.EDIT_TEMPLATE, editTemplateBody);
    // console.log("tempalte rsp: ", payeersp);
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
};

export type ApproveTransactionResponse = {
  message: string;
  success: boolean;
  transactionId?: number;
} | null;

const sanitizeData = (
  formData: FormData
): { jsonData: Row[]; title: string; password: string } => {
  const title = formData.get("title") as string;
  if (!title) {
    throw new Error("title-required");
  }

  const password = formData.get("password") as string;
  if (!password) {
    throw new Error("password-required");
  }
  const data = formData.get("data") as string;
  if (!data) {
    throw new Error("empty-data");
  }

  var jsonData: Row[];
  try {
    jsonData = JSON.parse(data);
  } catch (e) {
    throw new Error("invalid-json");
  }

  if (!jsonData) {
    throw new Error("empty-data");
  }

  if (!Array.isArray(jsonData)) {
    throw new Error("expected-array");
  }

  return { jsonData, title, password };
};

export const validateBatchTransfer = async (
  prevState: TransferBatchUploadFormState,
  formData: FormData
) => {
  var params: any;
  try {
    params = sanitizeData(formData);
  } catch (e) {
    return {
      message: null,
      error: (e as Error).message,
    } as TransferBatchUploadFormState;
  }
  var { jsonData, title, password } = params;
  var index = jsonData.length as number;
  while (index >= 0) {
    const row = jsonData[index];
    const parsed = RowSchema.safeParse(row);
    if (!parsed.success) {
      jsonData.splice(index, 1);
    } else {
      jsonData.splice(index, 1, parsed.data);
    }

    index -= 1;
  }

  if (jsonData.length == 0) {
    return {
      message: null,
      error: "no-valid-row",
    } as TransferBatchUploadFormState;
  }

  try {
    const rsp = await Api.insertBulkTransfer(
      JSON.stringify(jsonData),
      title,
      password
    );

    if (!rsp.success) {
      return {
        message: null,
        error: rsp.message as string,
      } as TransferBatchUploadFormState;
    }

    return { message: rsp.message as string };
  } catch (e) {
    if (e instanceof AuthError) {
      return { message: null, error: (e as AuthError).message };
    } else if (e instanceof BogdError) {
      return {
        message: null,
        error: (e as BogdError).message,
      } as TransferBatchUploadFormState;
    } else {
      return {
        message: null,
        error: e as string,
      } as TransferBatchUploadFormState;
    }
  }
};

const headerArray = [
  "type",
  "senderAccount",
  "senderCurrency",
  "recieverBank",
  "recieverAccount",
  "recieverName",
  "recieverCurrency",
  "description",
  "importantAmount",
  "amount",
];

export const uploadBatchXlsx = async (
  prevState: TransferBatchUploadFormState,
  formData: FormData
) => {
  const file = formData.get("batch-file") as File;
  if (!file) {
    return { message: null, error: "файл байхгүй" };
  }
  try {
    const book = XLSX.read(await file.arrayBuffer());
    const rawData = XLSX.utils.sheet_to_json(book.Sheets[book.SheetNames[0]], {
      header: headerArray,
    }) as Row[];

    rawData.splice(0, 1);
    rawData.splice(
      rawData.findIndex((row) => (row.recieverBank as string) === "Тайлбар")
    );
    rawData.forEach((row) => {
      row.amount = +row.amount;
      row.type = +row.type as 1 | 2;
      row.importantAmount = +row.importantAmount as 1 | 2;
    });

    const rsp = await Api.getCorporateOtp();
    if (!rsp.success) {
      return {
        message: "error",
        error: rsp.message,
      };
    }
    return {
      message: rsp.message,
      data: rawData,
    };
  } catch (e) {
    if (e instanceof BogdError) {
      return {
        message: "error",
        error: (e as BogdError).message,
      };
    }
    return { message: null, error: (e as Error).message };
  }
};

export type TransferBatchUploadFormState = {
  error?: string | undefined;
  message?: string | null;
  data?: any;
};
