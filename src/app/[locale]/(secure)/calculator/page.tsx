"use client";
import PageTitle from "@/components/atom/page-title";
import LoanCalc from "@/components/organism/loan-calc";
import SavingCalc from "@/components/organism/saving-calc";
import { Tab, Tabs } from "@heroui/react";
import { useTranslations } from "next-intl";
import { Key, useState } from "react";

export default function Page() {
  const t = useTranslations("global");
  return (
    <div className="max-w-2xl">
      <PageTitle>{t("calculator")}</PageTitle>
      <Calc />
    </div>
  );
}
export function Calc({ sidebar = false }: { sidebar?: boolean }) {
  const t = useTranslations("global");
  const [tab, setTab] = useState("loan");
  return (
    <Tabs
      className="mb-md"
      onSelectionChange={(key: Key) => {
        setTab(key as string);
      }}
    >
      <Tab key="loan" title={t("calc.loan")}>
        <LoanCalc sidebar={sidebar} />
      </Tab>
      <Tab key="saving" title={t("calc.saving")}>
        <SavingCalc sidebar={sidebar} />
      </Tab>
    </Tabs>
  );
}
