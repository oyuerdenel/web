"use client"
import { ReactNode } from "react";
import Section from "@/components/page/transfer-section";
import SectionHeader from "@/components/page/transfer/transfer-section-header";
import Separator from "@/components/atom/separator";
import { Image } from "@heroui/react";
import { useTranslations } from "next-intl";
import Title from "@/components/atom/title";
import Subtitle from "@/components/atom/subtitle";
import Panel from "@/components/atom/panel";
import { SendMoneySwiftRequestBody } from "@/lib/data/types";

export default function SwiftConfirm({
    swiftFormData
}: {
    swiftFormData: SendMoneySwiftRequestBody,
}) {
    const t = useTranslations("transfer");
    return (
        <div className="flex flex-col gap-md rounded border-1 p-lg border-content4 bg-content1">
            <Section>
                <SectionHeader>{t("outgoing-account")}</SectionHeader>
                <Panel>
                    <Subtitle>{t("outgoing-account")}</Subtitle>
                    <Title>{swiftFormData.sender_account}</Title>
                </Panel>
            </Section>
            <Separator />
            <Section>
                <SectionHeader>{t("receiver-bank-information")}</SectionHeader>
                <Panel>
                    <Subtitle>{t("bank-name")}</Subtitle>
                    <Title>{swiftFormData.rbank_name}</Title>
                </Panel>
                <Panel>
                    <Subtitle>{t("account-no")}</Subtitle>
                    <Title>{swiftFormData.ruser_account}</Title>
                </Panel>
                <Panel>
                    <Subtitle>{t("swift-code")}</Subtitle>
                    <Title>{swiftFormData.rbank_swift}</Title>
                </Panel>
            </Section>
            <Separator />
            <Section>
                <SectionHeader>{t("receiver")}</SectionHeader>
                <Panel>
                    <Subtitle>{t("receivers-name")}</Subtitle>
                    <Title>v{swiftFormData.ruser_name}</Title>
                </Panel>
                <Panel>
                    <Subtitle>{t("ticket.transfer-amount")}</Subtitle>
                    <Title>{swiftFormData.amount}</Title>
                </Panel>
                <Panel>
                    <Subtitle>{t("amount-note")}</Subtitle>
                    <Title>{swiftFormData.description}</Title>
                </Panel>
            </Section>

        </div>
    )
}


