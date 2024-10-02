"use server";
import { APIS, callApi } from "@/lib/data/api.server";

import { errorResponse, dataResponse, titleCase } from "@/lib/utils";
import {
  BankListResponse,
  Bank,
  ApiResponse,
  CurrencyResponse,
} from "@/lib/data/types";
import { ApiObject, BogdResponse } from "@/types";

export async function fetchExchangeRates() {
  try {
    const resp = await callApi(APIS.EXCHANGE_RATES);
    return dataResponse(resp.data.rate_list);
  } catch (e) {
    return errorResponse(e);
  }
}

export async function fetchCurrencies() {
  try {
    const resp = (await callApi(
      APIS.CURRENCY_LIST,
      {},
      { cache: "force-cache" }
    )) as ApiResponse<CurrencyResponse>;
    return dataResponse(resp.data?.curr_list);
  } catch (e) {
    return errorResponse(e);
  }
}

export const fetchBanks = async () => {
  try {
    const resp = (await callApi(
      APIS.BANK_LIST,
      {},
      { cache: "force-cache" }
    )) as ApiResponse<BankListResponse>;

    resp.data?.bank_list.forEach((bank) => {
      bank.bank_name = titleCase(bank.bank_name);
    });
    return dataResponse(resp.data?.bank_list) as BogdResponse<Bank[]>;
  } catch (e) {
    return errorResponse(e);
  }
};

/**
 * @experimental
 */
export const fetchAny = async (api: ApiObject) => {
  try {
    const resp = (await callApi(api)) as ApiResponse<any>;
    return dataResponse(resp.data) as BogdResponse<object>;
  } catch (e) {
    return errorResponse(e);
  }
};
