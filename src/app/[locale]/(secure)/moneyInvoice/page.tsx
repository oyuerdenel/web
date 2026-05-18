import PageTitle from "@/components/atom/page-title";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import { InvoiceTab } from "@/components/molecules/invoice-tab";
import { useTranslations } from "next-intl";

export default function Page() {
  const t = useTranslations("transfer");
  const TranslatedInvoice = WithTranslationsProvider(InvoiceTab, [
    "global",
    "transfer",
    "paymentRequest",
  ]);
  return (
    <>
      <PageTitle>{t("invoice")}</PageTitle>
      <TranslatedInvoice />
    </>
  );
}