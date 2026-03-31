import PageTitle from "@/components/atom/page-title";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import NewInvoice from "@/components/page/paymentRequest/new-invoice-form";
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