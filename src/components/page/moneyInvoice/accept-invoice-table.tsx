"use client";
import React, { useEffect, useMemo, useState } from "react";
import { TableBody } from "@/components/ui/table";
import InvoiceTable from "../../organism/invoice/invoice-table";
import { fetchInvoiceReceived } from "@/actions/transfer/invoice";
import { InvoiceReceivedResponse, Invoices, InvoiceStatus } from "@/lib/data/types";
import { processResponse } from "@/lib/utils/client";
import InvoiceItem from "./invoice-item-props";
import StatusChip from "../../molecules/invoice/status-chip";
import TimeLeft from "../../../lib/utils/time-left";

export default function ReceivedInvoice() {
    const [openRow, setOpenRow] = React.useState<number | null>(null);
    const [isMounted, setIsMounted] = useState(false);
    const [invoices, setInvoices] = useState([] as Invoices[]);
    const received_type = false;

    useEffect(() => {
        setIsMounted(true);
        fetchInvoiceReceived().then((resp) => {
            try {
                var received = processResponse(resp) as InvoiceReceivedResponse;
                const invoiceList = received?.invoices || [];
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
            <InvoiceTable type={received_type}>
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
                            type={received_type}
                            renderStatus={(status) => <StatusChip status={status} />}
                        />
                    ))}
                </TableBody>
            </InvoiceTable>
        </>
    );
}


