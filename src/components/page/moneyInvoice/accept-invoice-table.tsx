"use client";
import React, { useEffect, useMemo, useState } from "react";
import { TableBody } from "@/components/ui/table";
import { useTranslations } from "next-intl";
import InvoiceTable from "../../organism/invoice/invoice-table";
import { Chip } from "@heroui/react";
import { fetchInvoiceReceived } from "@/actions/transfer/invoice";
import { InvoiceReceivedResponse, Invoices } from "@/lib/data/types";
import { processResponse } from "@/lib/utils/client";
import InvoiceItem from "./invoice-item-props";
import StatusChip from "../../molecules/invoice/status-chip";
import TimeLeft from "../../molecules/invoice/time-left";

export default function AcceptInvoice() {
    const t = useTranslations("paymentRequest");
    const [openRow, setOpenRow] = React.useState<number | null>(null);
    const [currentTime, setCurrentTime] = React.useState(new Date());
    const [isMounted, setIsMounted] = useState(false);
    const [invoices, setInvoices] = useState([] as Invoices[]);

    useEffect(() => {
        setIsMounted(true);
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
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
            <InvoiceTable type="received">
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
                            type="received"

                        />
                    ))}
                </TableBody>
            </InvoiceTable>
        </>
    );
}


