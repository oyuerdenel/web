"use client";
import React, { useEffect, useMemo, useState } from "react";
import { TableBody } from "@/components/ui/table";

import { useTranslations } from "next-intl";
import InvoiceTable from "../../organism/invoice/invoice-table";
import { fetchInvoiceSent } from "@/actions/transfer/invoice";
import { processResponse } from "@/lib/utils/client";
import { Invoices, InvoiceSentResponse } from "@/lib/data/types";
import InvoiceItem from "./invoice-item-props";
import StatusChip from "../../molecules/invoice/status-chip";
import TimeLeft from "../../molecules/invoice/time-left";

export default function SentInvoice() {
    const t = useTranslations("paymentRequest");
    const [currentTime, setCurrentTime] = React.useState(new Date());
    const [openRow, setOpenRow] = React.useState<number | null>(null);
    const [isMounted, setIsMounted] = useState(false);
    const [invoices, setInvoices] = useState([] as Invoices[]);
    const handleToggle = (index: number) => {
        setOpenRow(prev => (prev === index ? null : index));
    };

    useEffect(() => {
        setIsMounted(true);
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        fetchInvoiceSent().then((resp) => {
            try {
                var sent = processResponse(resp) as InvoiceSentResponse;
                const invoiceList = sent?.invoices || [];
                setInvoices(invoiceList);
            } catch (error) {
                setInvoices([]);
            }
        }).catch((error) => {
            setInvoices([]);
        });

    }, []);

    const sortedInvoices = useMemo(() => {
        return [...invoices].sort((a, b) =>
            new Date(b.post_date).getTime() - new Date(a.post_date).getTime()
        );
    }, [invoices]);


    if (!isMounted) return null;
    return (
        <>
            <InvoiceTable type="sent">
                <TableBody>
                    {sortedInvoices.map((invoice, index) => (
                        <InvoiceItem
                            key={index}
                            invoice={invoice}
                            isOpen={openRow === index}
                            onClick={() => handleToggle(index)}
                            dynamicTimeLeft={
                                invoice.status === "PENDING"
                                    ? <TimeLeft date={invoice.post_date} />
                                    : "-"
                            }
                            renderStatus={(status) => <StatusChip status={status} />}
                            type="sent"
                        />
                    ))}
                </TableBody>
            </InvoiceTable>
        </>
    );
}
