"use server";

import Api, { APIS, callApi } from "@/lib/data/api.server";
import { errorResponse, dataResponse, AuthError, BogdError } from "@/lib/utils";
import {
  ApiResponse,
  StatementRequestBody,
  StatementResponse,
} from "@/lib/data/types";
import { Transaction } from "@/lib/data/types";
import { BogdResponse } from "@/types";
import XLSX from "xlsx";
import { Row } from "@/types/excel";
import { redirect } from "next/navigation";

export const fetchStatements = async (body: StatementRequestBody) => {
  try {
    const resp = await Api.getStatementList(body);
    return dataResponse(resp.data);
  } catch (e) {
    return errorResponse(e);
  }
};

export const fetchRecentStatements = async () => {
  try {
    const resp = (await callApi(
      APIS.STATEMENT_LIST
    )) as ApiResponse<Transaction>;
    // console.log("resp", resp);
    return dataResponse(resp.data) as BogdResponse<Transaction>;
  } catch (e) {
    return errorResponse(e);
  }
};

export const validateBatchTransfer = async (
  prevState: TransferBatchUploadFormState,
  formData: FormData
) => {
  const title = formData.get("title") as string;
  if (!title) {
    return {
      message: null,
      error: "title required",
    } as TransferBatchUploadFormState;
  }
  const password = formData.get("password") as string;
  if (!password) {
    return {
      message: null,
      error: "password required",
    } as TransferBatchUploadFormState;
  }
  const data = formData.get("data") as string;
  if (!data) {
    return {
      message: null,
      error: "data is empty",
    } as TransferBatchUploadFormState;
  }

  try {
    const rsp = await Api.insertBulkTransfer(data, title, password);

    if (!rsp.success) {
      return {
        message: null,
        error: rsp.message as string,
      } as TransferBatchUploadFormState;
    }

    return { message: rsp.message as string };
  } catch (e) {
    if (e instanceof AuthError) {
      redirect("/?callbackUrl=/transfer/batch");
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
