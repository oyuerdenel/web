import { Button, Tab, Tabs } from "@heroui/react";
import { useTranslations } from "next-intl";
import { Key, useState } from "react";
import AcceptInvoice from "../page/paymentRequest/accept-invoice-table";
import SentInvoice from "../page/paymentRequest/sent-invoice-table";
import { useRouter } from "next/navigation";
import { HiPlusSmall } from "react-icons/hi2";
export function InvoiceTab({ sidebar = false }: { sidebar?: boolean }) {
    const t_invoice = useTranslations("paymentRequest");
    const router = useRouter();
    const [tab, setTab] = useState("acceptInvoice");

    const handleOpenNewInvoice = () => {
        router.push('/paymentRequest/newInvoice');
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
                    <AcceptInvoice sidebar={sidebar} />
                ) : (
                    <SentInvoice sidebar={sidebar} />
                )}
            </div>
        </div>



    );
}

