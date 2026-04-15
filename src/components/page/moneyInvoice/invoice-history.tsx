"use client";
import React, { useEffect, useMemo, useState } from "react";
import { TableBody } from "@/components/ui/table";
import InvoiceTable from "../../organism/invoice/invoice-table";
import { fetchInvoiceHistory } from "@/actions/transfer/invoice";
import { InvoiceHistoryResponse, Invoices, InvoiceStatus, InvoiceType } from "@/lib/data/types";
import { processResponse } from "@/lib/utils/client";
import InvoiceItem from "./invoice-item-props";
import TimeLeft from "../../../lib/utils/time-left";
import { camIban } from "@/actions/transfer";
import { confirmIban } from "@/lib/utils";

export default function InvoiceHistory() {
    const [openRow, setOpenRow] = React.useState<number | null>(null);
    const [isMounted, setIsMounted] = useState(false);
    const [invoices, setInvoices] = useState([] as Invoices[]);
    const [receiverDataMap, setReceiverDataMap] = useState<Record<string, any>>({});

    useEffect(() => {
        setIsMounted(true);
        fetchInvoiceHistory().then(async (resp) => {
            try {
                var history = processResponse(resp) as InvoiceHistoryResponse;
                const invoiceList = history.invoices || [];
                setInvoices(invoiceList);
                const invoiceHistoryAccounts = Array.from(new Set(invoiceList.map(inv => inv.type === "IN" ? inv.from_acc : inv.to_acc).filter(acc => confirmIban(acc))));
                const historyResults = await Promise.all(
                    invoiceHistoryAccounts.map(acc => camIban(acc).then(res => ({ acc, res })).catch(() => ({ acc, res: null })))
                );
                const dataMap: Record<string, any> = {};
                historyResults.forEach(item => {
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
            <InvoiceTable type={InvoiceType.HISTORY}>
                <TableBody>
                    {sortedInvoices.map((invoice, index) => (
                        <InvoiceItem
                            key={index}
                            invoice={invoice}
                            isOpen={openRow === index}
                            onClick={() => handleToggle(index)}
                            prefetchedData={receiverDataMap[invoice.type === "IN" ? invoice.from_acc : invoice.to_acc]}
                            dynamicTimeLeft={
                                invoice.status === InvoiceStatus.PENDING
                                    ? <TimeLeft date={invoice.post_date} />
                                    : "-"
                            }
                            type={InvoiceType.HISTORY}
                        />
                    ))}
                </TableBody>
            </InvoiceTable>
        </>
    );
}


