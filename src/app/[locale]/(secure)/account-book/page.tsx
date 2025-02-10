"use server"

import PageTitle from "@/components/atom/page-title";
import { Tabs } from "@/components/ui/tabs";
import { Tab } from "@heroui/react";
import { getTranslations } from "next-intl/server";
import AccountBookTabs from "./tabs";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";

export default async function AccountBook() {
   const t = await getTranslations("transfer");
   const TranslatedAccountBookTabs = WithTranslationsProvider(AccountBookTabs, ["transfer"]);

   return <>
      <PageTitle>{t("account-book")}</PageTitle>
      <TranslatedAccountBookTabs />
   </>
}