"use client";
import React, { useEffect, useMemo, useState } from "react";
import { camIban } from "@/actions/transfer";
import { useBanks } from "@/components/context/banks";
import { confirmIban } from "@/lib/utils";
import { CamIbanResponse, Invoices, InvoiceType } from "@/lib/data/types";
import InvoiceRow from "../../organism/invoice/invoice-row";
import TableCell from "@/components/atom/table-cell";
import AcceptInvoiceDetails from "./accept-invoice-details";
import { TableRow } from "@/components/ui/table";
import { useAccounts } from "@/components/context/account";
import { processResponse } from "@/lib/utils/client";
import StatusChip from "@/components/molecules/invoice/status-chip";

interface InvoiceItemProps {
  invoice: Invoices;
  isOpen: boolean;
  onClick: () => void;
  dynamicTimeLeft: React.ReactNode;
  type: string;
  prefetchedData?: any;
}

export default function InvoiceItem({ invoice, isOpen, onClick, dynamicTimeLeft, type, prefetchedData }: InvoiceItemProps) {
  const { banks } = useBanks();
  // const [receiverInfo, setReceiverInfo] = useState<{ name: string; bankName: string; logo: string | undefined }>({
  //   name: "Ачаалж байна...",
  //   bankName: "...",
  //   logo: undefined
  // });
  const { accounts } = useAccounts();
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

  // const acc = type === InvoiceType.RECEIVED ? invoice.to_acc : invoice.from_acc;
  const acc = useMemo(() => {
    if (type === InvoiceType.RECEIVED) return invoice.to_acc;
    if (type === InvoiceType.SENT) return invoice.from_acc;
    if (type === InvoiceType.HISTORY) {
      return invoice.type === "IN" ? invoice.from_acc : invoice.to_acc;
    }
    return "";
  }, [type, invoice]);

  // useEffect(() => {
  //   if (!confirmIban(acc)) return;

  //   if (confirmIban(acc)) {
  //     camIban(acc).then((rsp) => {
  //       const resp = processResponse(rsp) as CamIbanResponse;
  //       if (resp) {
  //         const bank = banks?.find((b) => b.bic_code === resp.bic_code)
  //         setReceiverInfo({
  //           name: resp.acnt_name,
  //           bankName: bank?.bank_name || "Тодорхойгүй банк",
  //           logo: bank?.logo_url
  //         });
  //       } else {
  //         setReceiverInfo({ name: "", bankName: "", logo: undefined });
  //       }
  //     }).catch(() => {
  //       setReceiverInfo({ name: "", bankName: "", logo: undefined });
  //     });
  //   }
  // }, [prefetchedData, banks]);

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

  return (
    <>
      <InvoiceRow
        // account={type === InvoiceType.RECEIVED ? invoice.from_acc : invoice.to_acc}
        account={mainAcc}
        accountName={myAccountData?.account_name}
        name={receiverInfo.name}
        bank={receiverInfo.bankName}
        logo={receiverInfo.logo}
        // invoiceAcc={type === InvoiceType.RECEIVED ? invoice.to_acc : invoice.from_acc}
        invoiceAcc={counterAcc}
        amount={invoice.amount}
        date={invoice.post_date}
        timeLeft={dynamicTimeLeft}
        status={<StatusChip status={invoice.status} />}
        invoiceType={invoice.type}
        onClick={onClick}
        isOpen={isOpen}
        type={type}
        desc={invoice.txn_desc}
      />
      {isOpen && type === InvoiceType.RECEIVED && (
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
              />
            </div>
          </TableCell>
        </TableRow>
      )}
    </>
  );
}