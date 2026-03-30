import React, { useCallback, useMemo } from "react";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";

import { useTranslations } from "next-intl";
import InvoiceRow from "./invoice-row";
import InvoiceTable from "./invoice-table";


type Invoice = {
    demandant: string;
    amount: number;
    purpose: string;
    date: string;
    timeLeft: string;
    status: string;
}


export default function Invoice() {
    const t = useTranslations("dinza");
    const [isModalOpen, setIsModalOpen] = React.useState(false);
    const [selectedInvoice, setSelectedInvoice] = React.useState<Invoice | null>(null);
    const activeInvoices = useMemo<Invoice[]>(
        () => [
            {
                demandant: "Б.Сүхбаатар",
                amount: 800000,
                purpose: "Нийлүүлэлтийн төлбөр",
                date: "2023-10-01",
                timeLeft: "2 өдөр",
                status: "Хүлээгдэж байна",
                
            },
            {
                demandant: "Б.Нарантуяа",
                amount: 100000,
                purpose: "Үйлчилгээний хөлс",
                date: "2023-10-02",
                timeLeft: "1 өдөр",
                status: "Хүлээгдэж байна",
                
            },
            {
                demandant: "Б.Энхбаяр",
                amount: 390000,
                purpose: "Худалдааны төлбөр",
                date: "2026.03.30",
                timeLeft: "-",
                status: "Зөвшөөрсөн",
                
            },
        ],
        []
    );

    return (
        <>

            <InvoiceTable>
                <TableBody>
                    {activeInvoices.map((invoice) => (
                        <InvoiceRow
                            demandant={invoice.demandant}
                            amount={invoice.amount} 
                            purpose={invoice.purpose}
                            date={invoice.date}
                            timeLeft={invoice.timeLeft}
                            status={invoice.status}
                        />
                    ))}
                </TableBody>
            </InvoiceTable>
        </>
    );
}
