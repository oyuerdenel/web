import { getServerSession } from "next-auth/next"
import { authOptions } from "@/app/auth.config"
import { getTranslations } from 'next-intl/server';
import Rates from './rates';
import { getRatesCallApi, getRatesFetch } from "@/actions/test";
import { processResponse } from '@/lib/utils';

/**
 * is import api.server correct here? hybrid import?
 */
import { APIS, callApi, url, options, response, error } from "@/lib/data/api.server";

export default async function Page() {
  const session = await getServerSession(authOptions);
  const t = await getTranslations('accounts');
  const rates = processResponse(await getRatesFetch());
  // const ratesFetch2 = await getRatesFetch();
  // const ratesCallApi = await getRatesCallApi();
  // const ratesCallApi2 = await getRatesCallApi();

  // const resp = await response(fetchResponse, APIS.EXCHANGE_RATES)

  // const rsp = await callApi(APIS.EXCHANGE_RATES);

  if (session) {
    return (
      <>
        <h1>{t('accounts')}</h1>
        <Rates rates={rates}/>
      </>
    )
  }
  return <p>Access Denied</p>
}