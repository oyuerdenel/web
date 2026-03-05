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
  header?: ReactNode;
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
    toPurposeCode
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
    toPurposeCode?:string;
}){
    const t = useTranslations("transfer");
    const t_dbs = useTranslations("transfer.dbs");
    const sections: SectionConfig[] = [
        {
            header: t("sender"),
            items: [
                {
                    label: t("sender"),
                    value: fromAcc,
                    col:2
                },
                {
                    label: t("available-balance"),
                    value: `${availBalance} ${fromCurr}`,
                    col:2
                },
            ]
        },
        {
            items: [
                {
                    label: t("ticket.transfer-amount"),
                    value: <div className="w-full flex flex-row justify-between items-center">
                        <span>
                            {fromAmount} <span className="text-content6">{fromCurr}</span>
                        </span>
                        <CurrencyFlag currCode={fromCurr} />
                            </div>,
                    col:2
                },
                {
                    label: t("ticket.outgoing-rate"),
                    value: fromRate,
                    col:2
                },
                {
                    label: t("ticket.receivers-amount"),
                    value: <div className="w-full flex flex-row justify-between items-center">
                        <span>
                            {toAmount} <span className="text-content6">{toCurr}</span>
                        </span>
                        <CurrencyFlag currCode={toCurr} />
                            </div>,
                    col:2
                },
                {
                    label: t("ticket.receiving-rate"),
                    value: toRate,
                    col:2
                },
            ]
        },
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
                label: t("receivers-address"),
                value: address,
                col: 4,
            },
            {
                label: toBankCode?.label,
                value: toBankCode?.value,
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
                label: t("general-purpose"),
                value: toPurpose,
                col: 2,
            },
            {
                label: t("sub-purpose"),
                value: toPurposeCode,
                col: 2,
            },
            {
                label: t("description"),
                value: description,
                col: 2,
            },
            {
                label: t("ticket.contact-number"),
                value: custPhone,
                col: description ? 2 : 4,
            },
            ],
        },
        ];

    return(
        <div className="flex flex-col gap-md rounded border-1 p-lg border-content4 bg-content1 w-full max-w-[700px]">
            {sections.map((section, sIdx) => (
            <Section key={sIdx}>
                <SectionHeader>{section.header}</SectionHeader>
                <div className="grid grid-cols-4 gap-sm">
                {section.items.map(
                    (item, iIdx) =>
                    item.value && (
                        <div key={iIdx} className={`col-span-${item.col} ${iIdx}`}>
                            <Panel className="flex-1 h-full !py-xs !items-start" contentClassName="w-full">
                                <Subtitle>{item.label}</Subtitle>
                                <Title>{item.value}</Title>
                            </Panel>
                        </div>
                    )
                )}
                </div>
            </Section>
            ))}
        </div>
    )
}
