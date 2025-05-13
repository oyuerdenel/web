"use client"
import { ReactNode } from "react";
import Section from "@/components/page/transfer-section";
import SectionHeader from "@/components/page/transfer/transfer-section-header";
import Separator from "@/components/atom/separator";
import { Image } from "@heroui/react";
import { useTranslations } from "next-intl";
import { TicketRequestBody } from "@/lib/data/types";
import Title from "@/components/atom/title";
import Subtitle from "@/components/atom/subtitle";
import Panel from "@/components/atom/panel";
export default function ConfirmDetail({
  ticketFormData,
  toAccountName
}:{
  ticketFormData: TicketRequestBody,
  toAccountName: string
}){
    const t = useTranslations("transfer");
    return(
        <div className="flex flex-col gap-md rounded border-1 p-lg border-content4 bg-content1">
            <Section>
            <SectionHeader>{t("sender")}</SectionHeader>
            <Panel>
                <Subtitle>{t("outgoing-account")}</Subtitle>
                <Title>{ticketFormData.from_acc}</Title>
            </Panel>
            <div className="gap-sm flex flex-row">
                <Panel className="flex-1">
                <Subtitle>{t("ticket.transfer-amount")}</Subtitle>
                <Title>{ticketFormData.from_amount} {ticketFormData.from_curr_code}</Title>
                </Panel>
                <Panel>
                <Subtitle>{t("ticket.outgoing-rate")}</Subtitle>
                <Title>{ticketFormData.from_rate}</Title>
                </Panel>
            </div>
            </Section>
            <Separator />
            <Section>
            <SectionHeader>{t("receiver")}</SectionHeader>
            <Panel>
                <Subtitle>{t("receivers-account")}</Subtitle>
                <Title>{ticketFormData.to_acc}</Title>
                <Title>{toAccountName}</Title>
            </Panel>
            <div className="gap-sm flex flex-row">
                <Panel className="flex-1">
                <Subtitle>{t("ticket.receivers-amount")}</Subtitle>
                <Title>{ticketFormData.to_amount} {ticketFormData.to_curr_code}</Title>
                </Panel>
                <Panel>
                <Subtitle>{t("ticket.receiving-rate")}</Subtitle>
                <Title>{ticketFormData.to_rate}</Title>
                </Panel>
            </div>
            </Section>
            <Separator />
            <Section>
            <SectionHeader>{t("transfer-info")}</SectionHeader>
            <Panel>
                <Subtitle>{t("transaction-description")}</Subtitle>
                <Title>
                {ticketFormData.description}
                </Title>
            </Panel>
            <Panel>
                <Subtitle>{t("ticket.contact-number")}</Subtitle>
                <Title>
                {ticketFormData.cust_phone}
                </Title>
            </Panel>
            </Section>
        </div>
    )
}