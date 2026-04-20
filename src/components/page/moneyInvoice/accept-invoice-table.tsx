"use client";
import React, { useEffect, useMemo, useState } from "react";
import { TableBody } from "@/components/ui/table";
import InvoiceTable from "../../organism/invoice/invoice-table";
import { fetchInvoiceReceived } from "@/actions/transfer/invoice";
import { InvoiceReceivedResponse, Invoices, InvoiceStatus, InvoiceType } from "@/lib/data/types";
import { processResponse } from "@/lib/utils/client";
import InvoiceItem from "./invoice-item-props";
import TimeLeft from "../../../lib/utils/time-left";
import { camIban } from "@/actions/transfer";
import { confirmIban } from "@/lib/utils";
import { useAccounts } from "@/components/context/account";

export default function ReceivedInvoice() {
    const [openRow, setOpenRow] = React.useState<number | null>(null);
    const [isMounted, setIsMounted] = useState(false);
    const [invoices, setInvoices] = useState([] as Invoices[]);
    const [receiverDataMap, setReceiverDataMap] = useState<Record<string, any>>({});
    const { load: loadAccounts } = useAccounts();

    useEffect(() => {
        
        loadAccounts();
        setIsMounted(true);
        fetchInvoiceReceived().then(async (resp) => {
            try {
                var received = processResponse(resp) as InvoiceReceivedResponse;
                const invoiceReceivedList = received?.invoices || [];
                console.log("Loading received invoices...", invoiceReceivedList);
                setInvoices(invoiceReceivedList);
                const receivedAccounts = Array.from(new Set(invoiceReceivedList.map(inv => inv.to_acc).filter(acc => confirmIban(acc))));
                const receivedResults = await Promise.all(
                    receivedAccounts.map(acc => camIban(acc).then(res => ({ acc, res })).catch(() => ({ acc, res: null })))
                );
                const dataMap: Record<string, any> = {};
                receivedResults.forEach(item => {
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
    }, [loadAccounts]);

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
            <InvoiceTable type={InvoiceType.RECEIVED}>
                <TableBody>
                    {sortedInvoices.map((invoice, index) => (
                        <InvoiceItem
                            key={index}
                            invoice={invoice}
                            isOpen={openRow === index}
                            onClick={() => handleToggle(index)}
                            prefetchedData={receiverDataMap[invoice.to_acc]}
                            dynamicTimeLeft={
                                invoice.status === InvoiceStatus.PENDING
                                    ? <TimeLeft date={invoice.post_date} />
                                    : "-"
                            }
                            type={InvoiceType.RECEIVED}
                        />
                    ))}
                </TableBody>
            </InvoiceTable>
        </>
    );
}


