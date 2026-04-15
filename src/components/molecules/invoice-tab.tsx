"use client";
import { Button, Tab, Tabs } from "@heroui/react";
import { useTranslations } from "next-intl";
import { Key, useState } from "react";
import SentInvoice from "../page/moneyInvoice/sent-invoice-table";
import { useRouter } from "next/navigation";
import { HiPlusSmall } from "react-icons/hi2";
import ReceivedInvoice from "../page/moneyInvoice/accept-invoice-table";
import InvoiceHistory from "../page/moneyInvoice/invoice-history";
import { InvoiceType } from "@/lib/data/types";

type InvoiceTabKey = (typeof InvoiceType)[keyof typeof InvoiceType];
export function InvoiceTab() {
    const t_invoice = useTranslations("paymentRequest");
    const router = useRouter();
    const [tab, setTab] = useState<InvoiceTabKey>(InvoiceType.RECEIVED);

    const handleOpenNewInvoice = () => {
        router.push('/moneyInvoice/newInvoice');
    };
    return (
        <div className="flex flex-col w-full">
            <div className="flex items-center justify-between mb-4">
                <Tabs
                    selectedKey={tab}
                    onSelectionChange={(key: Key) => {
                        setTab(key as InvoiceTabKey);
                    }}
                >
                    <Tab key={InvoiceType.RECEIVED} title={t_invoice("received")} />
                    <Tab key={InvoiceType.SENT} title={t_invoice("sent")} />
                    <Tab key={InvoiceType.HISTORY} title={t_invoice("history")} />

                </Tabs>
                <div className=" flex gap-4">
                    <Button onPress={handleOpenNewInvoice} color="primary" className="font-semibold">
                        <HiPlusSmall color="background" className="text-base" />
                        {t_invoice("new-invoice")}
                    </Button>
                </div>

            </div>
            <div className="w-full">
                {tab === InvoiceType.RECEIVED && <ReceivedInvoice />}
                {tab === InvoiceType.SENT && <SentInvoice />}
                {tab === InvoiceType.HISTORY && <InvoiceHistory />}
            </div>
        </div>



    );
}

