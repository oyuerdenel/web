"use client"
import { ReactNode } from "react";
import Section from "@/components/page/transfer-section";
import SectionHeader from "@/components/page/transfer/transfer-section-header";
import Separator from "@/components/atom/separator";
import { Alert, Image } from "@heroui/react";
import { useTranslations } from "next-intl";
import { DbsCountry, TicketRequestBody } from "@/lib/data/types";
import Title from "@/components/atom/title";
import Subtitle from "@/components/atom/subtitle";
import Panel from "@/components/atom/panel";
import CurrencyFlag from "@/components/atom/curr-flag";
import { CurrencyDisplay } from "./form";
export default function ConfirmDetail({
    fromAcc,
    fromAmount,
    fromCurr,
    availBalance,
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
    availBalance: string;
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
    toBankCode?: {
        label:string;
        value:string
    };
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
                    <Subtitle>{t("available-balance")}</Subtitle>
                    <Title>{availBalance} {fromCurr}</Title>
                </CompactPanel>
            </div>
            </Section>
            <Separator />
            <div className="gap-sm flex flex-row">
                <CompactPanel>
                    <Subtitle>{t("ticket.transfer-amount")}</Subtitle>
                    <Title className="w-full flex flex-row justify-between items-center">
                        <span>
                            {fromAmount} <span className="text-content6">{fromCurr}</span>
                        </span>
                        <CurrencyFlag currCode={fromCurr} />
                    </Title>
                </CompactPanel>
                <CompactPanel>
                    <Subtitle>{t("ticket.receivers-amount")}</Subtitle>
                    <Title className="w-full flex flex-row justify-between items-center">
                        <span>
                            {toAmount} <span className="text-content6">{toCurr}</span>
                        </span>
                        <CurrencyFlag currCode={toCurr} />
                    </Title>
                </CompactPanel>
            </div>
            {/* <Alert
                hideIconWrapper
                color="warning"
                description="Хүлээн авах дүнд шимтгэл багтсан ба илгээгдэх үед ханшаас хамаарч өөрчлөгдөж болно."
                variant="bordered"
                className="p-xs"
            /> */}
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
                        !!toBankCode?.value &&
                        <CompactPanel>
                            <Subtitle>{toBankCode.label}</Subtitle>
                            <Title>{toBankCode.value}</Title>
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
  <Panel className="flex-1 !py-xs" contentClassName="w-full">{children}</Panel>
);