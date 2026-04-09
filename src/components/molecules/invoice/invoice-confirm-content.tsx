"use client";

import { useTranslations } from "next-intl";
import Panel from "@/components/atom/panel";
import Subtitle from "@/components/atom/subtitle";
import Title from "@/components/atom/title";
import Separator from "@/components/atom/separator";
import Section from "@/components/page/transfer-section";
import SectionHeader from "@/components/page/transfer/transfer-section-header";
import MoneySpan from "@/components/atom/money-span";

interface InvoiceConfirmContentProps {
  fromAccount: string;
  selectedBank?: string;
  accountNo: string;
  accountName: string;
  amount?: number;
  purpose?: string;
  timeLimit?: React.ReactNode;
}

export default function InvoiceConfirmContent({
  fromAccount,
  selectedBank,
  accountNo,
  accountName,
  amount,
  purpose,
timeLimit,
}: InvoiceConfirmContentProps) {
  const t = useTranslations("transfer");
  const t_invoice = useTranslations("paymentRequest");
  return (
    <div className="flex flex-col gap-md rounded border-1 p-lg border-content4 bg-content1">
      <Section>
        <SectionHeader>{t("outgoing-account")}</SectionHeader>
        <Panel>
          <Subtitle>{t("outgoing-account")}</Subtitle>
          <Title>{fromAccount}</Title>
        </Panel>
      </Section>
      <Separator />
      <Section>
        <SectionHeader>{t("receiver-bank-information")}</SectionHeader>
        <Panel>
          <Subtitle>{t("bank-name")}</Subtitle>
          <Title>{selectedBank}</Title>
        </Panel>
        <Panel>
          <Subtitle>{t("account-no")}</Subtitle>
          <Title>{accountNo}</Title>
        </Panel>
        <Panel>
          <Subtitle>{t("account-name")}</Subtitle>
          <Title>{accountName}</Title>
        </Panel>
      </Section>
      <Separator />
      <Section>
        <SectionHeader>{t_invoice("invoice-details")}</SectionHeader>
        <Panel>
          <Subtitle>{t_invoice("amount")}</Subtitle>
          <Title><MoneySpan>{amount}</MoneySpan></Title>
        </Panel>
        <Panel>
          <Subtitle>{t_invoice("time")}</Subtitle>
          <Title>{timeLimit}</Title>
        </Panel>
      </Section>
    </div>
  );
}