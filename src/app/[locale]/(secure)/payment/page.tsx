import PageTitle from "@/components/atom/page-title";
import ITax from "@/components/svg/itax";
import { Button, Link } from "@heroui/react";
import { getTranslations } from "next-intl/server";

export default async function Payment() {

  const t = await getTranslations("payment");
  return <div>
    <PageTitle>{t("payment")}</PageTitle>
    <Button as={Link} href="/payment/tax" variant="flat" startContent={<ITax className="fill-default-900" />}>{t("tax.title")}</Button>
  </div>
}