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
    return {
      message: "success",
      data: XLSX.utils.sheet_to_html(book.Sheets[book.SheetNames[0]]),
    };
  } catch (e) {
    return { message: null, error: (e as Error).message };
  }

  return { message: null, error: undefined };
};

export type TransferBatchUploadFormState = {
  error?: string | undefined;
  message?: string | null;
  data?: any;
};
