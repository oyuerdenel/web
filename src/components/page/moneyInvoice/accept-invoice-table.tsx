"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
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

    // CACHE (stale closure-аас бүрэн хамгаална)
    const cacheRef = useRef<Record<string, any>>({});

    const fetchInvoices = useCallback(async () => {
        try {
            const resp = await fetchInvoiceReceived();
            const received = processResponse(resp) as InvoiceReceivedResponse;
            const invoiceReceivedList = received?.invoices || [];
            setInvoices(invoiceReceivedList);

            const uniqueIbans = Array.from(new Set(
                invoiceReceivedList
                    .map(inv => inv.to_acc)
                    .filter(acc => confirmIban(acc) && !cacheRef.current[acc])
            )
            );
            if (uniqueIbans.length === 0) return;

            const results = await Promise.allSettled(
                uniqueIbans.map(acc => camIban(acc))
            );

            const newData: Record<string, any> = {};

            results.forEach((res, idx) => {
                const acc = uniqueIbans[idx];

                if (res.status === "fulfilled") {
                    const processed = processResponse(res.value);
                    if (processed) {
                        cacheRef.current[acc] = processed;
                        newData[acc] = processed;
                    }
                }
            });

            if (Object.keys(newData).length > 0) {
                setReceiverDataMap(prev => ({ ...prev, ...newData }));
            }


        } catch (error) {
            setInvoices([]);
        }
    }, []);

    useEffect(() => {
        setIsMounted(true);
        loadAccounts();
        fetchInvoices();
    }, [loadAccounts, fetchInvoices]);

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
                    {sortedInvoices.map((invoice) => {
                        const uniqueKey = `${invoice.to_acc}-${invoice.post_date}-${invoice.amount}`;
                        return (
                            <InvoiceItem
                                key={uniqueKey}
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
                        )
                    })}
                </TableBody>
            </InvoiceTable>
        </>
    );
}


