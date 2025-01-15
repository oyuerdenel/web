import PageTitle from "@/components/atom/page-title";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import ExchangesRates from "@/components/organism/exrates";
import { useTranslations } from "next-intl";

export default function Page() {
  const t = useTranslations("global");
  const TranslatedExchangeRates = WithTranslationsProvider(ExchangesRates, [
    "global",
  ]);
  return (
    <>
      <PageTitle>{t("exchange-rate")}</PageTitle>
      <TranslatedExchangeRates />
    </>
  );
}
