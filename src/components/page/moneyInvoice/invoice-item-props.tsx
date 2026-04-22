"use client";
import React, { useEffect, useMemo, useState } from "react";
import { useBanks } from "@/components/context/banks";
import { Invoices, InvoiceType } from "@/lib/data/types";
import InvoiceRow from "../../organism/invoice/invoice-row";
import TableCell from "@/components/atom/table-cell";
import AcceptInvoiceDetails from "./accept-invoice-details";
import { TableRow } from "@/components/ui/table";
import { useAccounts } from "@/components/context/account";
import StatusChip from "@/components/molecules/invoice/status-chip";

interface InvoiceItemProps {
  invoice: Invoices;
  dynamicTimeLeft: React.ReactNode;
  type: string;
  prefetchedData?: any;
  onActionConflict?: () => void;
}

export default function InvoiceItem({ invoice, dynamicTimeLeft, type, prefetchedData, onActionConflict }: InvoiceItemProps) {
  const { banks } = useBanks();
  const { accounts } = useAccounts();
  const [isRowOpen, setIsRowOpen] = useState(false);

  const myAccountData = useMemo(() => {
    if (!accounts || accounts.length === 0) return undefined;
    let targetAcc = "";

    if (type === InvoiceType.RECEIVED) {
      targetAcc = invoice?.from_acc;
    } else if (type === InvoiceType.SENT) {
      targetAcc = invoice?.to_acc;
    } else if (type === InvoiceType.HISTORY) {
      const isIn = invoice.type === "IN";
      targetAcc = isIn ? invoice?.to_acc : invoice?.from_acc;
    }

    const invoiceFoundAcc = accounts?.find(a => {
      return a.account_no === targetAcc;
    });

    return invoiceFoundAcc;
  }, [accounts, invoice.from_acc, invoice.to_acc, invoice.type, type]);

  const acc = useMemo(() => {
    if (type === InvoiceType.RECEIVED) return invoice.to_acc;
    if (type === InvoiceType.SENT) return invoice.from_acc;
    if (type === InvoiceType.HISTORY) {
      return invoice.type === "IN" ? invoice.from_acc : invoice.to_acc;
    }
    return "";
  }, [type, invoice]);

  const receiverInfo = useMemo(() => {
    if (prefetchedData) {
      const bank = banks?.find((b) => b.bic_code === prefetchedData.bic_code);
      return {
        name: prefetchedData.acnt_name,
        bankName: bank?.bank_name || "Тодорхойгүй банк",
        logo: bank?.logo_url
      };
    }
    return { name: "...", bankName: "...", logo: undefined };
  }, [prefetchedData, banks]);

  const { mainAcc, counterAcc } = useMemo(() => {
    if (type === InvoiceType.RECEIVED) {
      return {
        mainAcc: invoice.from_acc,
        counterAcc: invoice.to_acc,
      };
    }
    if (type === InvoiceType.SENT) {
      return {
        mainAcc: invoice.to_acc,
        counterAcc: invoice.from_acc,
      };
    }
    if (type === InvoiceType.HISTORY) {
      const isIn = invoice.type === "IN";
      return {
        mainAcc: isIn ? invoice.to_acc : invoice.from_acc,
        counterAcc: isIn ? invoice.from_acc : invoice.to_acc,
      };
    }

    return { mainAcc: "", counterAcc: "" };
  }, [type, invoice]);

  const handleToggle = () => {
    setIsRowOpen((prev) => !prev);
  };

  return (
    <>
      <InvoiceRow
        account={mainAcc}
        accountName={myAccountData?.account_name}
        name={receiverInfo.name}
        bank={receiverInfo.bankName}
        logo={receiverInfo.logo}
        invoiceAcc={counterAcc}
        amount={invoice.amount}
        date={invoice.post_date}
        timeLeft={dynamicTimeLeft}
        status={<StatusChip status={invoice.status} />}
        invoiceType={invoice.type}
        onClick={handleToggle}
        isOpen={isRowOpen}
        type={type}
        desc={invoice.txn_desc}
      />
      {isRowOpen && type === InvoiceType.RECEIVED && (
        <TableRow className="w-full">
          <TableCell colSpan={8}>
            <div className="w-full p-4 bg-gray-100 rounded-md">
              <AcceptInvoiceDetails
                account={invoice.from_acc}
                name={receiverInfo.name}
                bank={receiverInfo.bankName}
                txnNo={invoice.txn_no}
                amount={invoice.amount}
                timeLeft={dynamicTimeLeft}
                recieverAccount={invoice.to_acc}
                availableBalance={myAccountData?.avail_balance}
                onActionConflict={onActionConflict}
              />
            </div>
          </TableCell>
        </TableRow>
      )}
    </>
  );
}