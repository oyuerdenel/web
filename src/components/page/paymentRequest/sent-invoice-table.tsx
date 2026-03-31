import React, { useCallback, useMemo } from "react";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";

import { useTranslations } from "next-intl";
import InvoiceRow from "./invoice-row";
import InvoiceTable from "./invoice-table";
import AcceptInvoiceDetails from "./accept-invoice-details";
import { Chip } from "@heroui/react";


type Invoice = {
    recipient: string;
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


export default function SentInvoice({ sidebar = false }: { sidebar?: boolean }) {
    const t = useTranslations("dinza");

    const [selectedInvoice, setSelectedInvoice] = React.useState<Invoice | null>(null);

    const [openRow, setOpenRow] = React.useState<number | null>(null);

    const handleToggle = (index: number) => {
        setOpenRow(prev => (prev === index ? null : index));
    };
    const activeInvoices = useMemo<Invoice[]>(
        () => [
            {
                recipient: "Б.Бат-Эрдэнэ",
                amount: 800000,
                purpose: "Нийлүүлэлтийн төлбөр",
                date: "2023-10-01",
                timeLeft: "2 өдөр",
                status: "Хүлээгдэж байна",
                bank: "Татварын банк",
                account: "MN1234567890",
                recieverAccount: "MN0987654321",

            },
        ],
        []
    );
    const renderStatus = (status: string) => {
        if (status === "PENDING") {
            return (
                <Chip
                    variant="flat"
                    color="warning"
                    className="font-bold border-1 border-warning-200 text-[10px]"
                >
                    Хүлээгдэж байна
                </Chip>
            );
        }
        return (
            <Chip
                variant="flat"
                color="success"
                className="font-bold border-1 border-success-200 text-[10px]"
            >
                Зөвшөөрсөн
            </Chip>
        );
    };


    return (
        <>

            <InvoiceTable>
                <TableBody>
                    {activeInvoices.map((invoice, index) => (
                        <React.Fragment key={index}>
                            <InvoiceRow
                                demandant={invoice.recipient}
                                amount={invoice.amount}
                                purpose={invoice.purpose}
                                date={invoice.date}
                                timeLeft={invoice.timeLeft}
                                status={renderStatus(invoice.status)} 
                                account={invoice.account}
                                bank={invoice.bank}
                                onClick={() => handleToggle(index)}
                            />

                            {openRow === index && (
                                <TableRow>
                                    <TableCell colSpan={9}>
                                        <div className="p-4 bg-gray-100 rounded-md">
                                            <AcceptInvoiceDetails
                                                demandant={invoice.recipient}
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
