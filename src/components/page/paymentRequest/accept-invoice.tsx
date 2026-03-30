import React, { useCallback, useMemo } from "react";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";

import { useTranslations } from "next-intl";
import InvoiceRow from "./invoice-row";
import InvoiceTable from "./invoice-table";
import AcceptInvoiceDetails from "./accept-invoice-details";


type Invoice = {
    demandant: string;
    amount: number;
    purpose: string;
    date: string;
    timeLeft: string;
    status: string;
    bank: string;
    account: string;
    recieverAccount: string;
    onClick?: () => void;
}


export default function AcceptInvoice({ sidebar = false }: { sidebar?: boolean }) {
    const t = useTranslations("dinza");

    const [selectedInvoice, setSelectedInvoice] = React.useState<Invoice | null>(null);

    const [openRow, setOpenRow] = React.useState<number | null>(null);

    const handleToggle = (index: number) => {
        setOpenRow(prev => (prev === index ? null : index));
    };
    const activeInvoices = useMemo<Invoice[]>(
        () => [
            {
                demandant: "Б.Сүхбаатар",
                amount: 800000,
                purpose: "Нийлүүлэлтийн төлбөр",
                date: "2023-10-01",
                timeLeft: "2 өдөр",
                status: "Хүлээгдэж байна",
                bank: "Татварын банк",
                account: "MN1234567890",
                recieverAccount: "MN0987654321",

            },
            {
                demandant: "Б.Нарантуяа",
                amount: 100000,
                purpose: "Үйлчилгээний хөлс",
                date: "2023-10-02",
                timeLeft: "1 өдөр",
                status: "Хүлээгдэж байна",
                bank: "Голомт банк",
                account: "MN0987654321",
                recieverAccount: "MN1234567890",



            },
            {
                demandant: "Б.Энхбаяр",
                amount: 390000,
                purpose: "Худалдааны төлбөр",
                date: "2026.03.30",
                timeLeft: "-",
                status: "Зөвшөөрсөн",
                bank: "Хаан банк",
                account: "MN1122334455",
                recieverAccount: "MN5544332211",

            },
        ],
        []
    );

    return (
        <>

            <InvoiceTable>
                <TableBody>
                    {activeInvoices.map((invoice, index) => (
                        <React.Fragment key={index}>
                            <InvoiceRow
                                demandant={invoice.demandant}
                                amount={invoice.amount}
                                purpose={invoice.purpose}
                                date={invoice.date}
                                timeLeft={invoice.timeLeft}
                                status={invoice.status}
                                account={invoice.account}
                                bank={invoice.bank}
                                onClick={() => handleToggle(index)}
                            />

                            {openRow === index && (
                                <TableRow>
                                    <TableCell colSpan={7}>
                                        <div className="p-4 bg-gray-100 rounded-md">
                                            
                                            <AcceptInvoiceDetails
                                                demandant={invoice.demandant}
                                                amount={invoice.amount}
                                                purpose={invoice.purpose}
                                                date={invoice.date}
                                                timeLeft={invoice.timeLeft}
                                                status={invoice.status}
                                                account={invoice.account}
                                                recieverAccount={invoice.recieverAccount}
                                                bank={invoice.bank}
                                            />
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )}
                        </React.Fragment>
                    ))}
                </TableBody>
            </InvoiceTable>
        </>
    );
}
