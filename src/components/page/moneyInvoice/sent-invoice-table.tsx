"use client";
import React, { useEffect, useMemo, useState } from "react";
import { TableBody } from "@/components/ui/table";
import { useTranslations } from "next-intl";
import InvoiceTable from "../../organism/invoice/invoice-table";
import { fetchInvoiceSent } from "@/actions/transfer/invoice";
import { processResponse } from "@/lib/utils/client";
import { Invoices, InvoiceSentResponse, InvoiceStatus } from "@/lib/data/types";
import InvoiceItem from "./invoice-item-props";
import StatusChip from "../../molecules/invoice/status-chip";
import TimeLeft from "../../../lib/utils/time-left";

export default function SentInvoice() {
    const [openRow, setOpenRow] = React.useState<number | null>(null);
    const [isMounted, setIsMounted] = useState(false);
    const [invoices, setInvoices] = useState([] as Invoices[]);
    const sent_type = true;

    useEffect(() => {
        setIsMounted(true);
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

    const handleToggle = (index: number) => {
        setOpenRow(prev => (prev === index ? null : index));
    };

    if (!isMounted) return null;
    return (
        <>
            <InvoiceTable type={sent_type}>
                <TableBody>
                    {sortedInvoices.map((invoice, index) => (
                        <InvoiceItem
                            key={index}
                            invoice={invoice}
                            isOpen={openRow === index}
                            onClick={() => handleToggle(index)}
                            dynamicTimeLeft={
                                invoice.status === InvoiceStatus.PENDING
                                    ? <TimeLeft date={invoice.post_date} />
                                    : "-"
                            }
                            type={sent_type}
                            renderStatus={(status) => <StatusChip status={status} />}
                        />
                    ))}
                </TableBody>
            </InvoiceTable>
        </>
    );
}
