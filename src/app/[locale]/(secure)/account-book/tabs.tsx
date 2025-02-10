"use client"

import { Tabs } from "@/components/ui/tabs";
import { Tab } from "@heroui/react";
import { useTranslations } from "next-intl"

export default function AccountBookTabs({ }) {
  const t = useTranslations("transfer");
  return <Tabs>
    <Tab title={t("account-book")}></Tab>
    <Tab title={t("transaction-template")}></Tab>
  </Tabs>
}