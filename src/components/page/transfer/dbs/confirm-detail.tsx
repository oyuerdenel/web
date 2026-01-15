"use client"
import { ReactNode } from "react";
import Section from "@/components/page/transfer-section";
import SectionHeader from "@/components/page/transfer/transfer-section-header";
import Separator from "@/components/atom/separator";
import { useTranslations } from "next-intl";
import { DbsCountry } from "@/lib/data/types";
import Title from "@/components/atom/title";
import Subtitle from "@/components/atom/subtitle";
import Panel from "@/components/atom/panel";
import CurrencyFlag from "@/components/atom/curr-flag";
type SectionItem = {
  label: ReactNode;
  value?: ReactNode;
  col?: 1 | 2 | 3 | 4;
};

type SectionConfig = {
  header: ReactNode;
  items: SectionItem[];
};
export default function ConfirmDetail({
    toRate,
    fromRate,
    custPhone,
    fromAcc,
    availBalance,
    fromCurr,
    fromAmount,
    toAmount,
    toCurr,
    country,
    swift,
    toAcc,
    toAccName,
    address,
    toType,
    description,
    toBankCode,
    toNationality,
    toPurpose,
}:{
    toRate?:number;
    fromRate?:number;
    custPhone?: string;
    fromAcc: string;
    availBalance: number;
    fromCurr: string;
    fromAmount: number;
    toAmount: number;
    toCurr: string;
    country?: DbsCountry;
    swift?: string;
    toAcc: string;
    toAccName: string;
    address?: string;
    toType?: string;
    description: string;
    toBankCode?: {
        label:string;
        value:string
    };
    toNationality?: string;
    toPurpose?: string;
}){
    const t = useTranslations("transfer");
    const t_dbs = useTranslations("transfer.dbs");
    const sections: SectionConfig[] = [
        {
            header: t("receiver"),
            items: [
            {
                label: t("country-code"),
                value: country?.COUNTRY_NAME1,
                col: 2,
            },
            {
                label: t("swift-code"),
                value: swift,
                col: 2,
            },
            {
                label: t("receivers-account"),
                value: toAcc,
                col: 2,
            },
            {
                label: t("receivers-name"),
                value: toAccName,
                col: 2,
            },
            {
                label: t_dbs("recipient-type"),
                value: toType,
                col: 2,
            },
            {
                label: t_dbs("recipient-nationality"),
                value: toNationality,
                col: 2,
            },
            ],
        },
        {
            header: t("transfer-info"),
            items: [
            {
                label: t("transfer-type"),
                value: toPurpose,
                col: 2,
            },
            {
                label: t("description"),
                value: description,
                col: 4,
            },
            {
                label: t("ticket.contact-number"),
                value: custPhone,
                col: 2,
            },
            ],
        },
        ];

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
                {
                    fromRate &&
                    <CompactPanel>
                        <Subtitle>{t("ticket.sender-rate")}</Subtitle>
                        <Title>{fromRate}</Title>
                    </CompactPanel>
                }
                <CompactPanel>
                    <Subtitle>{t("ticket.outgoing-rate")}</Subtitle>
                    <Title className="w-full flex flex-row justify-between items-center">
                        <span>
                            {toAmount} <span className="text-content6">{toCurr}</span>
                        </span>
                        <CurrencyFlag currCode={toCurr} />
                    </Title>
                </CompactPanel>
                {
                    toRate &&
                    <CompactPanel>
                        <Subtitle>{t("ticket.receiving-rate")}</Subtitle>
                        <Title>{toRate}</Title>
                    </CompactPanel>
                }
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
                    {
                        country?.COUNTRY_NAME1 &&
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
                    }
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
                    {address&&<CompactPanel>
                        <Subtitle>{t("receivers-address")}</Subtitle>
                        <Title>{address}</Title>
                    </CompactPanel>}
                    {
                        !!toBankCode?.value &&
                        <CompactPanel>
                            <Subtitle>{toBankCode.label}</Subtitle>
                            <Title>{toBankCode.value}</Title>
                        </CompactPanel>
                    }
                    {toType&&<div className="gap-sm flex flex-row">
                        <CompactPanel>
                            <Subtitle>{t_dbs("recipient-type")}</Subtitle>
                            <Title>{toType}</Title>
                        </CompactPanel>

                    </div>}
                    {toNationality&&<div className="gap-sm flex flex-row">
                        <CompactPanel>
                            <Subtitle>{t_dbs("recipient-nationality")}</Subtitle>
                            <Title>{toNationality}</Title>
                        </CompactPanel>

                    </div>}
                </Section>
                <Separator />
                <Section>
                    <SectionHeader>{t("transfer-info")}</SectionHeader>
                    {!!toPurpose&&
                        <CompactPanel>
                            <Subtitle>{t("transfer-type")}</Subtitle>
                            <Title>
                                {toPurpose}
                            </Title>
                        </CompactPanel>
                    }
                    <CompactPanel>
                        <Subtitle>{t("description")}</Subtitle>
                        <Title>{description}</Title>
                    </CompactPanel>
                    {custPhone&&
                        <CompactPanel>
                            <Subtitle>{t("ticket.contact-number")}</Subtitle>
                            <Title>
                                {custPhone}
                            </Title>
                        </CompactPanel>
                    }
                </Section>
        </div>
    )
}
export const CompactPanel = ({ children }: { children: ReactNode }) => (
  <Panel className="flex-1 !py-xs" contentClassName="w-full">{children}</Panel>
);