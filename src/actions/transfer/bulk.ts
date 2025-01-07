"use server";

import { AuthError, BogdError } from "@/lib/utils";
import Api from "@/lib/data/api.server";

import XLSX from "xlsx-js-style";
import { Row, RowSchema } from "@/types/excel";
import { ZodIssue } from "zod";

const SAMPLE_DESCRIPTION_SEARCH_STRING = "Тайлбар";

export const transferBulk = async (
  prevState: TransferBulkUploadFormState,
  formData: FormData
) => {
  var params: any;
  try {
    params = validateTransferBulkData(formData);
  } catch (e) {
    return {
      message: null,
      error: (e as Error).message,
    } as TransferBulkUploadFormState;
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
    } as TransferBulkUploadFormState;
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
      } as TransferBulkUploadFormState;
    }

    return { message: rsp.message as string };
  } catch (e) {
    if (e instanceof AuthError) {
      return { message: null, error: (e as AuthError).message };
    } else if (e instanceof BogdError) {
      return {
        message: null,
        error: (e as BogdError).message,
      } as TransferBulkUploadFormState;
    } else {
      return {
        message: null,
        error: e as string,
      } as TransferBulkUploadFormState;
    }
  }
};

const validateTransferBulkData = (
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

export const uploadBulkXlsx = async (
  prevState: TransferBulkUploadFormState,
  formData: FormData
) => {
  const file = formData.get("bulk-file") as File;
  if (!file) {
    return { message: null, error: "no-file-uploaded" };
  }
  try {
    const book = XLSX.read(await file.arrayBuffer());
    const rawData = XLSX.utils.sheet_to_json(book.Sheets[book.SheetNames[0]], {
      header: headerArray,
    }) as Row[];

    rawData.splice(0, 1);
    rawData.splice(
      rawData.findIndex(
        (row) =>
          (row.recieverBank as string) === SAMPLE_DESCRIPTION_SEARCH_STRING
      )
    );
    var issueCount = 0;
    rawData.forEach((row) => {
      const zodparse = RowSchema.safeParse(row);
      var issues: ZodIssue[] | undefined = undefined;
      if (!zodparse.success) {
        issueCount++;
      }

      row.amount = +row.amount;
      row.type = +row.type as 1 | 2;
      row.importantAmount = +row.importantAmount as 1 | 2;
    });

    if (issueCount > 0) {
      return {
        message: "error",
        error: "Алдаатай дата",
        data: JSON.stringify(rawData),
      };
    }

    const rsp = await Api.getCorporateOtp();
    if (!rsp.success) {
      return {
        message: "error",
        error: rsp.message,
      };
    }
    return {
      message: rsp.message,
      data: JSON.stringify(rawData),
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

export type TransferBulkUploadFormState = {
  error?: string | undefined;
  message?: string | null;
  data?: any;
};
