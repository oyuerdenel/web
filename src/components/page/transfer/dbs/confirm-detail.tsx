"use client"
import { ReactNode } from "react";
import Section from "@/components/page/transfer-section";
import SectionHeader from "@/components/page/transfer/transfer-section-header";
import Separator from "@/components/atom/separator";
import { Image } from "@heroui/react";
import { useTranslations } from "next-intl";
import { DbsCountry, TicketRequestBody } from "@/lib/data/types";
import Title from "@/components/atom/title";
import Subtitle from "@/components/atom/subtitle";
import Panel from "@/components/atom/panel";
export default function ConfirmDetail({
    fromAcc,
    fromAmount,
    fromCurr,
    toAmount,
    toCurr,
    country,
    swift,
    toAcc,
    toAccName,
    address,
    toType,
    description,
    //optional
    toBankCode,
    toNationality,
    toPurpose,
}:{
    fromAcc: string;
    fromAmount: string;
    fromCurr: string;
    toAmount: string;
    toCurr: string;
    country?: DbsCountry;
    swift: string;
    toAcc: string;
    toAccName: string;
    address: string;
    toType: string;
    description: string;
    //optional
    toBankCode?: string;
    toNationality?: string;
    toPurpose?: string;
}){
    const t = useTranslations("transfer");
    const t_dbs = useTranslations("transfer.dbs");
    return(
        <div className="flex flex-col gap-md rounded border-1 p-lg border-content4 bg-content1 w-full max-w-[700px]">
            <Section>
            <SectionHeader>{t("sender")}</SectionHeader>
            <div className="gap-sm flex flex-row">
                <CompactPanel>
                    <Subtitle>{t("outgoing-account")}</Subtitle>
                    <Title>{fromAcc}</Title>
                </CompactPanel>
                <CompactPanel>
                    <Subtitle>{t("ticket.transfer-amount")}</Subtitle>
                    <Title>{fromAmount} {fromCurr}</Title>
                </CompactPanel>
            </div>
            </Section>
            <Separator />
                <Section>
                    <SectionHeader>{t("receiver")}</SectionHeader>
                    <div className="gap-sm flex flex-row">
                        <CompactPanel>
                            <Subtitle>{t("country-code")}</Subtitle>
                            <Title>{country?.COUNTRY_NAME1}</Title>
                        </CompactPanel>
                        <CompactPanel>
                            <Subtitle>{t("swift-code")}</Subtitle>
                            <Title>{swift}</Title>
                        </CompactPanel>
                    </div>
                    <div className="gap-sm flex flex-row">
                        <CompactPanel>
                            <Subtitle>{t("receivers-account")}</Subtitle>
                            <Title>{toAcc}</Title>
                        </CompactPanel>
                        <CompactPanel>
                            <Subtitle>{t("receivers-name")}</Subtitle>
                            <Title>{toAccName}</Title>
                        </CompactPanel>
                    </div>
                    <CompactPanel>
                        <Subtitle>{t("receivers-address")}</Subtitle>
                        <Title>{address}</Title>
                    </CompactPanel>
                    <div className="gap-sm flex flex-row">
                        <CompactPanel>
                            <Subtitle>{t_dbs("recipient-type")}</Subtitle>
                            <Title>{toType}</Title>
                        </CompactPanel>
                        <CompactPanel>
                            <Subtitle>{t("description")}</Subtitle>
                            <Title>{description}</Title>
                        </CompactPanel>
                    </div>
                    {
                        ((country?.COUNTRY_ISO2 as string) === "GB" ||
                        (country?.COUNTRY_ISO2 as string) === "US") &&
                        <CompactPanel>
                            <Subtitle>{toCurr === "USD" ? t("routing-number") : t("sort-code")}</Subtitle>
                            <Title>{toBankCode}</Title>
                        </CompactPanel>
                    }
                </Section>
                {!!toPurpose&&
                    <>
                        <Separator />
                        <Section>
                            <SectionHeader>{t("transfer-info")}</SectionHeader>
                            <CompactPanel>
                                <Subtitle>{t("transfer-type")}</Subtitle>
                                <Title>
                                    {toPurpose}
                                </Title>
                            </CompactPanel>
                        </Section>
                    </>
                }

        </div>
    )
}
export const CompactPanel = ({ children }: { children: ReactNode }) => (
  <Panel className="flex-1 !py-xs">{children}</Panel>
);