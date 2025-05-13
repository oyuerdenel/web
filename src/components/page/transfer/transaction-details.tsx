import { Transfer } from "@/types";
import {
  Image,
} from "@heroui/react";
import { useTranslations } from "next-intl";
import Section from "../transfer-section";
import SectionHeader from "./transfer-section-header";
import Separator from "@/components/atom/separator";
import MoneySpan from "@/components/atom/money-span";
import { ReactNode } from "react";
import Title from "@/components/atom/title";
import Subtitle from "@/components/atom/subtitle";
import Panel from "@/components/atom/panel";

export default function TransactionDetails({
  transfer,
}: {
  transfer: Transfer;
}) {
  const t = useTranslations("transfer");

  return (
    <div className="flex flex-col gap-md rounded border-1 p-lg border-content4 bg-content1">
      <Section>
        <SectionHeader>{t("outgoing-account")}</SectionHeader>
        <Panel>
          <Subtitle>{transfer.senderAccountName}</Subtitle>
          <Title>{transfer.senderAccountNumber}</Title>
        </Panel>
      </Section>
      <Separator />
      <Section>
        <SectionHeader>{t("receiver")}</SectionHeader>
        <Panel imgSrc={transfer?.recipientBankObj?.logo_url}>
          <Subtitle>{t("receiving-bank")}</Subtitle>
          <Title>{transfer.recipientBank}</Title>
        </Panel>
        <Panel>
          <Subtitle>{t("receivers-account")}</Subtitle>
          <Title>{transfer.recipientIban}</Title>
        </Panel>
        <Panel>
          <Subtitle>{t("receivers-account-name")}</Subtitle>
          <Title>{transfer.recipientAccountName}</Title>
        </Panel>
      </Section>
      <Separator />
      <Section>
        <SectionHeader>{t("transfer-info")}</SectionHeader>
        <div className="gap-sm flex flex-row">
          <Panel className="flex-1">
            <Subtitle>{t("amount")}</Subtitle>
            <Title>
              <MoneySpan>{transfer.amount || 0}</MoneySpan>
            </Title>
          </Panel>
          <Panel>
            <Subtitle>{t("currency")}</Subtitle>
            <Title>{transfer.senderCurrency}</Title>
          </Panel>
        </div>
        <Panel>
          <Subtitle>{t("transaction-description")}</Subtitle>
          <Title>
            {transfer.description !== "" ? transfer.description : ""}
          </Title>
        </Panel>
      </Section>
    </div>
  );
}



