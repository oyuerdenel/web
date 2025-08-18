import { fetchExchangeRates } from "@/actions/public";
import PageTitle from "@/components/atom/page-title";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import ExchangesRates from "@/components/organism/exrates";
import { processResponse } from "@/lib/utils";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import Exchange from "./exchange";

export default async function Page() {
  return (
    <Suspense fallback="Loading">
      <Exchange/>
    </Suspense>
  );
}
