"use server";

import Api, { APIS, callApi } from "@/lib/data/api.server";
import { errorResponse, dataResponse } from "@/lib/utils";
import {
  ApiResponse,
  StatementRequestBody,
  StatementResponse,
} from "@/lib/data/types";
import { Transaction } from "@/lib/data/types";
import { BogdResponse } from "@/types";
import XLSX from "xlsx";
import { Row } from "@/types/excel";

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

const headerArray = [
  "transferType",
  "fromAcct",
  "currency",
  "toBank",
  "toAcctNo",
  "toAcctName",
  "toCurrency",
  "description",
  "currencyChoice",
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
      rawData.findIndex((row) => (row.toBank as string) === "Тайлбар")
    );
    rawData.forEach((row) => {
      row.amount = +row.amount;
      row.transferType = +row.transferType as 1 | 2;
      row.currencyChoice = +row.currencyChoice as 1 | 2;
    });

    return {
      message: "success",
      data: rawData,
    };
  } catch (e) {
    return { message: null, error: (e as Error).message };
  }
};

export type TransferBatchUploadFormState = {
  error?: string | undefined;
  message?: string | null;
  data?: any;
};
