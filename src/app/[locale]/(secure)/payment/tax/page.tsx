import PageTitle from "@/components/atom/page-title";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import Alert from "@/components/molecules/alert";
import TaxBody from "@/components/page/payment/tax/body";
import { getTranslations } from "next-intl/server";

export default async function Payment() {

  const t = await getTranslations("payment");
  const TranslatedTaxBody = WithTranslationsProvider(TaxBody, ["payment", "transfer", "global"]);

  return <div>
    <PageTitle>{t("tax.title")}</PageTitle>
    <Alert>
      {t("tax-details-message")}
    </Alert>
    <TranslatedTaxBody />
  </div>
}