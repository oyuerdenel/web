"use server";
import { APIS, callApi } from "@/lib/data/api.server";

import {
  errorResponse,
  dataResponse,
  titleCase,
  BogdError,
  ErrorCode,
} from "@/lib/utils";
import {
  BankListResponse,
  Bank,
  ApiResponse,
  CurrencyResponse,
} from "@/lib/data/types";
import { ApiObject, BogdResponse } from "@/types";
import { useAnimationFrame } from "framer-motion";
import { Reggae_One } from "next/font/google";
import { ApiError } from "next/dist/server/api-utils";
import Api from "@/lib/bpay";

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

export const register = async (
  username: string,
  regNo: string,
  email: string
) => {
  try {
    const resp = (await callApi(APIS.REGISTER, {
      username,
      regno: regNo,
      email,
    })) as ApiResponse<any>;
    if (resp.success) {
      return dataResponse(resp.data) as BogdResponse<object>;
    } else {
      return errorResponse(
        new BogdError(ErrorCode.ApiSpecificError, null, resp.message)
      );
    }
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
