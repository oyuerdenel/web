import { APIS, callApi } from "@/lib/data/api";

import { errorResponse, dataResponse } from '@/utils';

export async function fetchExchangeRates() {
  console.log('fetchExchangeRates');
  try {
    const resp = await callApi(APIS.EXCHANGE_RATES);
    return dataResponse(resp.data.rate_list);
  } catch (e) {
    return errorResponse(e);
  }
}