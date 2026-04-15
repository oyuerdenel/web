"use client";
import React, { useEffect, useMemo, useState } from "react";
import { TableBody } from "@/components/ui/table";
import InvoiceTable from "../../organism/invoice/invoice-table";
import { fetchInvoiceSent } from "@/actions/transfer/invoice";
import { processResponse } from "@/lib/utils/client";
import { Invoices, InvoiceSentResponse, InvoiceStatus, InvoiceType } from "@/lib/data/types";
import InvoiceItem from "./invoice-item-props";
import TimeLeft from "../../../lib/utils/time-left";
import { camIban } from "@/actions/transfer";
import { confirmIban } from "@/lib/utils";

export default function SentInvoice() {
    const [openRow, setOpenRow] = React.useState<number | null>(null);
    const [isMounted, setIsMounted] = useState(false);
    const [invoices, setInvoices] = useState([] as Invoices[]);
    const [receiverDataMap, setReceiverDataMap] = useState<Record<string, any>>({});

    useEffect(() => {
        setIsMounted(true);
        fetchInvoiceSent().then(async (resp) => {
            try {
                var sent = processResponse(resp) as InvoiceSentResponse;
                const invoiceList = sent?.invoices || [];
                setInvoices(invoiceList);
                const invoiceSentAccounts = Array.from(new Set(invoiceList.map(inv => inv.from_acc).filter(acc => confirmIban(acc))));
                const invoiceResults = await Promise.all(
                    invoiceSentAccounts.map(acc => camIban(acc).then(res => ({ acc, res })).catch(() => ({ acc, res: null })))
                );
                const dataMap: Record<string, any> = {};
                invoiceResults.forEach(item => {
                    if (item.res) {
                        const processed = processResponse(item.res);
                        if (processed) dataMap[item.acc] = processed;
                    }
                });
                setReceiverDataMap(dataMap);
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
            <InvoiceTable type={InvoiceType.SENT}>
                <TableBody>
                    {sortedInvoices.map((invoice, index) => (
                        <InvoiceItem
                            key={index}
                            invoice={invoice}
                            isOpen={openRow === index}
                            onClick={() => handleToggle(index)}
                            prefetchedData={receiverDataMap[invoice.from_acc]}
                            dynamicTimeLeft={
                                invoice.status === InvoiceStatus.PENDING
                                    ? <TimeLeft date={invoice.post_date} />
                                    : "-"
                            }
                            type={InvoiceType.SENT}
                        />
                    ))}
                </TableBody>
            </InvoiceTable>
        </>
    );
}
