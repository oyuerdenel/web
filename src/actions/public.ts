import { APIS, callApi } from "@/lib/data/api.server";

import { errorResponse, dataResponse } from '@/lib/utils';

export async function fetchExchangeRates() {
  try {
    const resp = await callApi(APIS.EXCHANGE_RATES);
    return dataResponse(resp.data.rate_list);
  } catch (e) {
    return errorResponse(e);
  }
}