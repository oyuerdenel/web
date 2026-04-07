"use client";
import React, { useEffect, useMemo, useState } from "react";
import { TableBody } from "@/components/ui/table";
import { useTranslations } from "next-intl";
import InvoiceTable from "./invoice-table";
import { Chip } from "@heroui/react";
import { fetchInvoiceReceived } from "@/actions/transfer/invoice";
import { InvoiceReceivedResponse, Invoices } from "@/lib/data/types";
import { processResponse } from "@/lib/utils/client";
import InvoiceItem from "./invoice-item-props";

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

    const getTimeLeftDisplay = (dateStr: string) => {
        const TOTAL_MS = 5 * 24 * 60 * 60 * 1000;
        const expiry = new Date(dateStr).getTime() + TOTAL_MS;
        const diff = expiry - currentTime.getTime();

        if (diff <= 0) return "Дууссан";

        const d = Math.floor(diff / (1000 * 60 * 60 * 24));
        const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const m = Math.floor((diff / 1000 / 60) % 60);
        const s = Math.floor((diff / 1000) % 60);


        const hh = String(h).padStart(2, '0');
        const mm = String(m).padStart(2, '0');
        const ss = String(s).padStart(2, '0');

        if (d > 0) {
            return `${d} өдөр ${hh}:${mm}:${ss}`;
        }

        return `${hh}:${mm}:${ss}`;

    };

    const renderStatus = (status: string) => {
        if (status === "PENDING") {
            return (
                <Chip
                    variant="flat"
                    color="warning"
                    className="font-bold border-1 border-warning-200 text-[10px]"
                >
                    {t("pending")}
                </Chip>
            );
        }
        return (
            <Chip
                variant="flat"
                color="success"
                className="font-bold border-1 border-success-200 text-[10px]"
            >
                {t("accepted")}
            </Chip>
        );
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
                                    ? getTimeLeftDisplay(invoice.post_date)
                                    : "-"
                            }
                            renderStatus={renderStatus}
                            type="received"

                        />
                    ))}
                </TableBody>
            </InvoiceTable>
        </>
    );
}


