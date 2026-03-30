import LoanCalc from "@/components/organism/loan-calc";
import SavingCalc from "@/components/organism/saving-calc";
import { Tab, Tabs } from "@heroui/react";
import { useTranslations } from "next-intl";
import { Key, useState } from "react";
import AcceptInvoice from "../page/paymentRequest/accept-invoice";
import SentInvoice from "../page/paymentRequest/sent-invoice";
export function InvoiceTab({ sidebar = false }: { sidebar?: boolean }) {
  const t = useTranslations("global");
  const [tab, setTab] = useState("loan");
  return (
    <Tabs
      className="mb-md"
      onSelectionChange={(key: Key) => {
        setTab(key as string);
      }}
    >
      <Tab key="acceptInvoice" title="Хүлээн авсан">
        <AcceptInvoice sidebar={sidebar} />
      </Tab>
      <Tab key="send" title="Илгээсэн">
        <SentInvoice sidebar={sidebar} />
      </Tab>
    </Tabs>
  );
}