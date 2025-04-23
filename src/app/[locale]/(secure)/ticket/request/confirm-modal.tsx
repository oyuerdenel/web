"use client"
import { ReactNode } from "react";
import Section from "@/components/page/transfer-section";
import SectionHeader from "@/components/page/transfer/transfer-section-header";
import Separator from "@/components/atom/separator";
import { Image } from "@heroui/react";
import { useTranslations } from "next-intl";
export default function TicketConfirmModal({
    fromAccount,
    fromAmount,
    fromCurrCode,
    fromRate,
    toAccount,
    toAccountName,
    toAmount,
    toCurrCode,
    toRate,
    description,
    custPhone
}:{
    fromAccount : String,
    fromAmount : number,
    fromCurrCode : String,
    fromRate : number,
    toAccount : String,
    toAccountName : String,
    toAmount : number,
    toCurrCode : String,
    toRate : number,
    description : String,
    custPhone : String
}){
    const t = useTranslations("transfer");
    return(
        <div className="flex flex-col gap-md rounded border-1 p-lg border-content4 bg-content1">
            <Section>
            <SectionHeader>{t("sender")}</SectionHeader>
            <Panel>
                <Subtitle>{t("outgoing-account")}</Subtitle>
                <Title>{fromAccount}</Title>
            </Panel>
            <div className="gap-sm flex flex-row">
                <Panel className="flex-1">
                <Subtitle>{t("ticket.transfer-amount")}</Subtitle>
                <Title>{fromAmount} {fromCurrCode}</Title>
                </Panel>
                <Panel>
                <Subtitle>{t("ticket.outgoing-rate")}</Subtitle>
                <Title>{fromRate}</Title>
                </Panel>
            </div>
            </Section>
            <Separator />
            <Section>
            <SectionHeader>{t("receiver")}</SectionHeader>
            <Panel>
                <Subtitle>{t("receivers-account")}</Subtitle>
                <Title>{toAccount}</Title>
                <Title>{toAccountName}</Title>
            </Panel>
            <div className="gap-sm flex flex-row">
                <Panel className="flex-1">
                <Subtitle>{t("ticket.receivers-amount")}</Subtitle>
                <Title>{toAmount} {toCurrCode}</Title>
                </Panel>
                <Panel>
                <Subtitle>{t("ticket.receiving-rate")}</Subtitle>
                <Title>{toRate}</Title>
                </Panel>
            </div>
            </Section>
            <Separator />
            <Section>
            <SectionHeader>{t("transfer-info")}</SectionHeader>
            <Panel>
                <Subtitle>{t("transaction-description")}</Subtitle>
                <Title>
                {description !== "" ? description : ""}
                </Title>
            </Panel>
            <Panel>
                <Subtitle>{t("ticket.contact-number")}</Subtitle>
                <Title>
                {custPhone}
                </Title>
            </Panel>
            </Section>
        </div>
    )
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
