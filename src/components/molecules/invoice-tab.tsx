import LoanCalc from "@/components/organism/loan-calc";
import SavingCalc from "@/components/organism/saving-calc";
import { Button, Tab, Tabs } from "@heroui/react";
import { useTranslations } from "next-intl";
import { Key, useState } from "react";
import AcceptInvoice from "../page/paymentRequest/accept-invoice";
import SentInvoice from "../page/paymentRequest/sent-invoice";
import { HiPlusSmall } from "react-icons/hi2";
import NewInvoice from "../page/paymentRequest/new-invoice";
export function InvoiceTab({ sidebar = false }: { sidebar?: boolean }) {
    const t = useTranslations("paymentRequest");
    const [tab, setTab] = useState("acceptInvoice");
    const [newInvoiceOpen, setNewInvoiceOpen] = useState(false);
    const handleOpenNewInvoice = () => {
        setNewInvoiceOpen(true)
    }

    if (newInvoiceOpen) return <NewInvoice/>
    return (
        <div>
            <Tabs
                className="mb-md"
                onSelectionChange={(key: Key) => {
                    setTab(key as string);
                }}
            >
                <Tab key="acceptInvoice" title="Хүлээн авсан">
                    <AcceptInvoice sidebar={sidebar} />
                </Tab>
                <Tab key="send" title="Илгээсэн">
                    <SentInvoice sidebar={sidebar} />
                </Tab>
            </Tabs>
            <Button onPress={handleOpenNewInvoice} className=" bg-content2  font-semibold">
                <HiPlusSmall className="text-base" />
                {t("new-invoice")}
            </Button>
        </div>



    );
}