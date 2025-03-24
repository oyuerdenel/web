import PageTitle from "@/components/atom/page-title";
import Alert from "@/components/molecules/alert";
import { Link } from "@heroui/react";
import { getTranslations } from "next-intl/server";

export default async function Payment() {

  const t = await getTranslations("payment");
  return <div>
    <PageTitle>{t("payment")}</PageTitle>
    <Link href="/payment/tax">{t("tax.title")}</Link>
  </div>
}