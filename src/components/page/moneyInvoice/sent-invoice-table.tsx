"use client";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";

import { useTranslations } from "next-intl";
import InvoiceRow from "./invoice-row";
import InvoiceTable from "./invoice-table";
import AcceptInvoiceDetails from "./accept-invoice-details";
import { Chip } from "@heroui/react";


type Invoice = {
    name: string;
    amount: number;
    purpose: string;
    date: string;
    timeLeft: string;
    status: string;
    bank: string;
    account: string;
    recieverAccount: string;
    onClick?: () => void;
}


export default function SentInvoice() {
    const t = useTranslations("paymentRequest");
    const [currentTime, setCurrentTime] = React.useState(new Date());
    const [openRow, setOpenRow] = React.useState<number | null>(null);
    const [isMounted, setIsMounted] = useState(false);
    const handleToggle = (index: number) => {
        setOpenRow(prev => (prev === index ? null : index));
    };

    useEffect(() => {
        setIsMounted(true);
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);
    const activeInvoices = useMemo<Invoice[]>(
        () => [
            {
                name: "Б.Бат-Эрдэнэ",
                amount: 800000,
                purpose: "Нийлүүлэлтийн төлбөр",
                date: "2026-03-30 13:00:00",
                timeLeft: "",
                status: "PENDING",
                bank: "Татварын банк",
                account: "MN1234567890",
                recieverAccount: "MN0987654321",

            },
        ],
        []
    );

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
            <InvoiceTable>
                <TableBody>
                    {activeInvoices.map((invoice, index) => {
                        const dynamicTimeLeft = invoice.status === "PENDING"
                            ? getTimeLeftDisplay(invoice.date)
                            : "-";
                        return (
                            <React.Fragment key={index}>
                                <InvoiceRow
                                    {...invoice}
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
                                                    {...invoice}
                                                    timeLeft={dynamicTimeLeft}
                                                    mode="sent"
                                                />
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </React.Fragment>
                        );
                    })}
                </TableBody>
            </InvoiceTable>
        </>
    );
}
