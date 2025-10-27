import LoanCalc from "@/components/organism/loan-calc";
import SavingCalc from "@/components/organism/saving-calc";
import { Tab, Tabs } from "@heroui/react";
import { useTranslations } from "next-intl";
import { Key, useState } from "react";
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