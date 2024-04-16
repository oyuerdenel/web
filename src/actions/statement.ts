"use server";

import { APIS, callApi } from "@/lib/data/api.server";
import { errorResponse, dataResponse, BogdError, ErrorCode } from "@/lib/utils";
import { AccountListResponse, ApiResponse,StatementRequestBody,StatementResponse } from "@/lib/data/types";
import { Transaction } from "@/lib/data/types";
import { BogdResponse } from "@/types";
import { ApiObject } from "@/types";

export const fetchStatements = async (body: StatementRequestBody) => {
  try {
    const resp = (await callApi(
      APIS.STATEMENT, body )) as ApiResponse<StatementResponse>;
    return dataResponse(resp.data) as BogdResponse<StatementResponse>;
  } catch (e) {
    return errorResponse(e);
  }
};

export const fetchRecentStatements = async () => {
  try {
    const resp = (await callApi(
      APIS.STATEMENT_LIST    )) as ApiResponse<Transaction>;
    console.log("resp", resp);
    return dataResponse(resp.data) as BogdResponse<Transaction>;
  } catch (e) {
    return errorResponse(e);
  }
};
