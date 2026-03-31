import PageTitle from "@/components/atom/page-title";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import ExchangesRates from "@/components/organism/exrates";
import PaymentRequest from "@/components/page/paymentRequest/payment-request";
import { useTranslations } from "next-intl";

export default function Page() {
  const t = useTranslations("global");
  const TranslatedPaymentRequest = WithTranslationsProvider(PaymentRequest, [
    "global",
    "transfer",
    "paymentRequest",
  ]);
  return (
    <>
      <PageTitle>{t("invoice")}</PageTitle>
      <TranslatedPaymentRequest />
    </>
  );
}