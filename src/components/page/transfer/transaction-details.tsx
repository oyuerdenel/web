import { Transfer } from "@/types";
import { TransactionFormData } from "@/types/transfer";
import {
  Image,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from "@nextui-org/react";
import { useTranslations } from "next-intl";
import Section from "../transfer-section";
import SectionHeader from "./transfer-section-header";
import Separator from "@/components/atom/separator";
import MoneySpan from "@/components/atom/money-span";
import { ReactNode } from "react";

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
          <Title>{transfer.recipientAccountNumber}</Title>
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

function Panel({
  children,
  className = "",
  imgSrc,
}: {
  children: ReactNode;
  className?: string;
  imgSrc?: string;
}) {
  return (
    <div
      className={`flex flex-row px-md py-sm border rounded-lg border-content4 gap-sm items-center ${className}`}
    >
      {imgSrc && (
        <Image alt={imgSrc} className="w-6 h-6 object-contain" src={imgSrc} />
      )}
      <div className="flex-col flex">{children}</div>
    </div>
  );
}

function Subtitle({ children }: { children: ReactNode }) {
  return (
    <span className="text-content6 text-sm font-medium">
      {children || "\u00A0"}
    </span>
  );
}

function Title({ children }: { children: ReactNode }) {
  return <span className="font-semibold">{children || "\u00A0"}</span>;
}
