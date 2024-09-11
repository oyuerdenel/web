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

export const fetchStatements = async (body: StatementRequestBody) => {
  try {
    const resp = await Api.getStatementByRange(
      body.account_no,
      body.start_date as string,
      body.end_date as string
    );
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
