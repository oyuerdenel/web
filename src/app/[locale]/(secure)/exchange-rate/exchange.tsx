import { fetchExchangeRates } from "@/actions/public";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import ExchangesRates from "@/components/organism/exrates";
import { ExchangeRate } from "@/lib/data/types";
import { processResponse } from "@/lib/utils";
import { getTranslations } from "next-intl/server";


export default async function Exchange() {
  const t = getTranslations("global");
  const TranslatedExchangeRates = WithTranslationsProvider(ExchangesRates, [
    "global",
  ]);
  const data = processResponse(await fetchExchangeRates()) as ExchangeRate;
  return <TranslatedExchangeRates exrates={data} />;
}
