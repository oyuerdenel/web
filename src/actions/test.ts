"use server";

import {
  APIS,
  callApi,
  SESSION_COOKIE_NAME,
  SESSION_COOKIE_OPTIONS,
  url,
  options,
  response,
  error,
} from "@/lib/data/api.server";
import { cookies } from "next/headers";
import { errorResponse, dataResponse } from "@/lib/utils";
import { revalidatePath } from "next/cache";

export const clearRatesCache = async () => {
  revalidatePath("/accounts");
  revalidatePath("/verify-transfer");
};

export const getRatesCallApi = async () => {
  // console.log('getRatesCallApi');
  try {
    const resp = await callApi(
      APIS.EXCHANGE_RATES,
      {},
      { cache: "force-cache" }
    );
    return dataResponse(resp.data.rate_list);
  } catch (e) {
    return errorResponse(e);
  }
};

export const getRatesFetch = async () => {
  // console.log('getRatesFetch');
  var resp = null;
  var fetchResponse = null;
  try {
    fetchResponse = await fetch(url(APIS.EXCHANGE_RATES), {
      ...(await options(APIS.EXCHANGE_RATES)),
      cache: "force-cache",
    });
    resp = await response(fetchResponse, APIS.EXCHANGE_RATES);
  } catch (e) {
    return errorResponse(error(e, fetchResponse));
  }

  if (resp._set_cookie) {
    try {
      cookies().set(
        SESSION_COOKIE_NAME,
        resp._set_cookie,
        SESSION_COOKIE_OPTIONS
      );
    } catch (e) {}
  }
  return dataResponse(resp.data.rate_list);
};
