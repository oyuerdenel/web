"use client";
import React, { useCallback, useEffect, useMemo, useState } from "react";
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
    const [isMounted, setIsMounted] = useState(false);
    const [invoices, setInvoices] = useState([] as Invoices[]);
    const [receiverDataMap, setReceiverDataMap] = useState<Record<string, any>>({});
    const { load: loadAccounts } = useAccounts();

    const fetchInvoices = useCallback(async () => {
        try {
            const resp = await fetchInvoiceReceived();
            const received = processResponse(resp) as InvoiceReceivedResponse;
            const invoiceReceivedList = received?.invoices || [];

            setInvoices(invoiceReceivedList);

            const receivedAccounts = Array.from(
                new Set(
                    invoiceReceivedList
                        .map(inv => inv.to_acc)
                        .filter(acc => confirmIban(acc))
                )
            );

            const receivedResults = await Promise.all(
                receivedAccounts.map(acc =>
                    camIban(acc)
                        .then(res => ({ acc, res }))
                        .catch(() => ({ acc, res: null }))
                )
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
    }, []);
    useEffect(() => {
        loadAccounts();
        setIsMounted(true);
        fetchInvoices();
    }, [loadAccounts]);
    const sortedInvoices = useMemo(() => {
        return [...invoices].sort((a, b) =>
            new Date(b.post_date).getTime() - new Date(a.post_date).getTime()
        );
    }, [invoices]);
    if (!isMounted) return null;
    return (
        <>
            <InvoiceTable type={InvoiceType.RECEIVED}>
                <TableBody>
                    {sortedInvoices.map((invoice, index) => (
                        <InvoiceItem
                            key={index}
                            invoice={invoice}
                            prefetchedData={receiverDataMap[invoice.to_acc]}
                            dynamicTimeLeft={
                                invoice.status === InvoiceStatus.PENDING
                                    ? <TimeLeft date={invoice.post_date} />
                                    : "-"
                            }
                            type={InvoiceType.RECEIVED}
                            onActionConflict={fetchInvoices}
                        />
                    ))}
                </TableBody>
            </InvoiceTable>
        </>
    );
}


