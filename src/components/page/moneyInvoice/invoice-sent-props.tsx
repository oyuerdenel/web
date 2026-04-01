import React, { useEffect, useState } from "react";
import { camIban } from "@/actions/transfer";
import { useBanks } from "@/components/context/banks";
import { confirmIban } from "@/lib/utils";
import { Bank, Invoices, InvoiceSent } from "@/lib/data/types";
import InvoiceRow from "./invoice-row";
import TableCell from "@/components/atom/table-cell";
import AcceptInvoiceDetails from "./accept-invoice-details";
import { TableRow } from "@/components/ui/table";

interface InvoiceItemProps {
  invoice: InvoiceSent;
  isOpen: boolean;
  onClick: () => void;
  dynamicTimeLeft: string;
  renderStatus: (status: string) => React.ReactNode;
  type?: 'received' | 'sent';
}

 export default function InvoiceSentItem({ invoice, isOpen, onClick, dynamicTimeLeft, renderStatus, type }: InvoiceItemProps) {
  const { banks } = useBanks();
  const [receiverInfo, setReceiverInfo] = useState<{ name: string; bankName: string }>({
    name: "Ачаалж байна...",
    bankName: "..."
  });
//  const acc = type === "received" ? invoice.to_acc : invoice.from_acc;

  useEffect(() => {
    if (!confirmIban(invoice.from_acc)) return;

    if (confirmIban(invoice.from_acc)) {
      camIban(invoice.from_acc).then((rsp) => {
        
        if (rsp) {
          const bank = banks?.find((b) => b.bic_code === rsp.bic_code)
          setReceiverInfo({
            name: rsp.acnt_name,
            bankName: bank?.bank_name || "Тодорхойгүй банк"
          });
        } else {
          setReceiverInfo({ name: "Мэдээлэл олдсонгүй", bankName: "-" });
        }
      }).catch(() => {
        setReceiverInfo({ name: "Алдаа гарлаа", bankName: "-" });
      });
    }
  }, [invoice.from_acc, banks]);

  return (
 
     <React.Fragment>
      <InvoiceRow
        account={invoice.to_acc}
        name={receiverInfo.name}           
        bank={receiverInfo.bankName}       
        invoiceAcc={invoice.from_acc}
        amount={invoice.amount}
        date={invoice.post_date}
        desc={invoice.txn_desc}
        timeLeft={dynamicTimeLeft}
        status={renderStatus(invoice.status)}
        onClick={onClick}
        isOpen={isOpen}
        type={type}
      />
    </React.Fragment>
 
  );
}