import PageTitle from "@/components/atom/page-title";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import ExchangesRates from "@/components/organism/exrates";
import NewInvoice from "@/components/page/paymentRequest/new-invoice-form";
import PaymentRequest from "@/components/page/paymentRequest/payment-request";
import { useTranslations } from "next-intl";

export default function Page() {
  const t = useTranslations("global");
  const TranslatedNewInvoice = WithTranslationsProvider(NewInvoice, [
    "global",
    "transfer",
    "paymentRequest",
  ]);
  return (
    <>
      <PageTitle>{t("invoice")}</PageTitle>
      <TranslatedNewInvoice />
    </>
  );
}