"use client";
import React, { useEffect, useMemo, useState } from "react";
import { camIban } from "@/actions/transfer";
import { useBanks } from "@/components/context/banks";
import { confirmIban } from "@/lib/utils";
import { Account, Bank, CamIbanResponse, Invoices } from "@/lib/data/types";
import InvoiceRow from "../../organism/invoice/invoice-row";
import TableCell from "@/components/atom/table-cell";
import AcceptInvoiceDetails from "./accept-invoice-details";
import { TableRow } from "@/components/ui/table";
import { useAccounts } from "@/components/context/account";
import { processResponse } from "@/lib/utils/client";

interface InvoiceItemProps {
  invoice: Invoices;
  isOpen: boolean;
  onClick: () => void;
  dynamicTimeLeft: React.ReactNode;
  renderStatus: (status: string) => React.ReactNode;
  type?: 'received' | 'sent';
}

export default function InvoiceItem({ invoice, isOpen, onClick, dynamicTimeLeft, renderStatus, type }: InvoiceItemProps) {
  const { banks } = useBanks();
  const [selectedAcct, setSelectedAcct] = useState(undefined as Account | undefined);
  const [receiverInfo, setReceiverInfo] = useState<{ name: string; bankName: string; logo: string | undefined }>({
    name: "Ачаалж байна...",
    bankName: "...",
    logo: undefined
  });
  const { accounts, load: loadAccounts } = useAccounts();

  const myAccountData = useMemo(() => {
    const targetAcc = type === "received"
      ? invoice?.from_acc
      : invoice?.to_acc;

    const found = accounts?.find(a => {
      return a.account_no === targetAcc;
    });
    return found;
  }, [accounts, invoice.from_acc, invoice.to_acc, type]);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  const acc = type === "received" ? invoice.to_acc : invoice.from_acc;
  useEffect(() => {
    if (!confirmIban(acc)) return;

    if (confirmIban(acc)) {
      camIban(acc).then((rsp) => {
        const resp = processResponse(rsp) as CamIbanResponse;
        if (resp) {
          const bank = banks?.find((b) => b.bic_code === resp.bic_code)
          setReceiverInfo({
            name: resp.acnt_name,
            bankName: bank?.bank_name || "Тодорхойгүй банк",
            logo: bank?.logo_url
          });
        } else {
          setReceiverInfo({ name: "", bankName: "", logo: undefined });
        }
      }).catch(() => {
        setReceiverInfo({ name: "", bankName: "", logo: undefined });
      });
    }
  }, [acc, banks]);

  return (

    <React.Fragment>
      <InvoiceRow

        account={type === "received" ? (invoice.from_acc) : (invoice.to_acc)}
        accountName={myAccountData?.account_name}
        name={receiverInfo.name}
        bank={receiverInfo.bankName}
        logo={receiverInfo.logo}
        invoiceAcc={type === "received" ? (invoice.to_acc) : (invoice.from_acc)}
        amount={invoice.amount}
        date={invoice.post_date}
        timeLeft={dynamicTimeLeft}
        status={renderStatus(invoice.status)}
        onClick={onClick}
        isOpen={isOpen}
        type={type}
        desc={invoice.txn_desc}
      />
      {isOpen && type === "received" && (
        <TableRow className="w-full">
          <TableCell colSpan={8}>
            <div className="w-full p-4 bg-gray-100 rounded-md">
              <AcceptInvoiceDetails
                account={invoice.from_acc}
                name={receiverInfo.name}
                bank={receiverInfo.bankName}
                invoiceAcc={invoice.to_acc}
                txnNo={invoice.txn_no}
                amount={invoice.amount}
                date={invoice.post_date}
                timeLeft={dynamicTimeLeft}
                recieverAccount={invoice.to_acc}
                status={renderStatus(invoice.status)}
                desc={invoice.txn_desc}
                currCode={invoice.currency}
                availableBalance={myAccountData?.avail_balance}
                mode="accept"
              />
            </div>
          </TableCell>
        </TableRow>
      )}
    </React.Fragment>

  );
}