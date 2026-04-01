"use client";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";

import { useTranslations } from "next-intl";
import InvoiceRow from "./invoice-row";
import InvoiceTable from "./invoice-table";
import AcceptInvoiceDetails from "./accept-invoice-details";
import { Chip } from "@heroui/react";
import { fetchInvoiceSent } from "@/actions/transfer/invoice";
import { processResponse } from "@/lib/utils/client";
import { InvoiceReceivedResponse, InvoiceSent, InvoiceSentResponse } from "@/lib/data/types";
import InvoiceItem from "./invoice-item-props";
import InvoiceSentItem from "./invoice-sent-props";

export default function SentInvoice() {
    const t = useTranslations("paymentRequest");
    const [currentTime, setCurrentTime] = React.useState(new Date());
    const [openRow, setOpenRow] = React.useState<number | null>(null);
    const [isMounted, setIsMounted] = useState(false);
    const [invoices, setInvoices] = useState([] as InvoiceSent[]);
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

        return `${d}өдөр ${hh}:${mm}:${ss}`;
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
            <InvoiceTable type="sent">
                <TableBody>
                    {/* {invoices.map((invoice, index) => {
                        const dynamicTimeLeft = invoice.status === "PENDING"
                            ? getTimeLeftDisplay(invoice.post_date)
                            : "-";
                        return (
                            <React.Fragment key={index}>
                                <InvoiceRow
                                    account={invoice.to_acc}
                                    amount={invoice.amount}
                                    date={invoice.post_date}
                                    timeLeft={dynamicTimeLeft}
                                    status={renderStatus(invoice.status)}
                                    onClick={() => handleToggle(index)}
                                    isOpen={openRow === index}
                                />

                                {openRow === index && (
                                    <TableRow>
                                        <TableCell colSpan={9}>
                                            <div className="p-4 bg-gray-100 rounded-md">
                                                <AcceptInvoiceDetails
                                                   account={invoice.to_acc}
                                                    amount={invoice.amount}
                                                    date={invoice.post_date}
                                                    timeLeft={dynamicTimeLeft}
                                                    recieverAccount={invoice.to_acc}
                                                    status={renderStatus(invoice.status)}
                                                    mode="sent"
                                                />
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </React.Fragment>
                        );
                    })} */}
                    {invoices.map((invoice, index) => (
                        <InvoiceSentItem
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
                        />
                    ))}
                </TableBody>
            </InvoiceTable>
        </>
    );
}
