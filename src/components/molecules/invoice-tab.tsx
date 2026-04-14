"use client";
import { Button, Tab, Tabs } from "@heroui/react";
import { useTranslations } from "next-intl";
import { Key, useState } from "react";
import SentInvoice from "../page/moneyInvoice/sent-invoice-table";
import { useRouter } from "next/navigation";
import { HiPlusSmall } from "react-icons/hi2";
import ReceivedInvoice from "../page/moneyInvoice/accept-invoice-table";
export function InvoiceTab() {
    const t_invoice = useTranslations("paymentRequest");
    const router = useRouter();
    const [tab, setTab] = useState("acceptInvoice");

    const handleOpenNewInvoice = () => {
        router.push('/moneyInvoice/newInvoice');
    };


    return (
        <div className="flex flex-col w-full">
            <div className="flex items-center justify-between mb-4">
                <Tabs
                    selectedKey={tab}
                    onSelectionChange={(key: Key) => {
                        setTab(key as string);
                    }}
                >
                    <Tab key="acceptInvoice" title="Хүлээн авсан" />
                    <Tab key="send" title="Илгээсэн" />

                </Tabs>
                <Button onPress={handleOpenNewInvoice} color="primary" className="font-semibold">
                    <HiPlusSmall color="background" className="text-base" />
                    {t_invoice("new-invoice")}
                </Button>
            </div>
            <div className="w-full">
                {tab === "acceptInvoice" ? (
                    <ReceivedInvoice />
                ) : (
                    <SentInvoice />
                )}
            </div>
        </div>



    );
}

