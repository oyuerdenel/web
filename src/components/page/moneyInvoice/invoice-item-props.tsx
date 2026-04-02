import React, { useEffect, useState } from "react";
import { camIban } from "@/actions/transfer";
import { useBanks } from "@/components/context/banks";
import { confirmIban } from "@/lib/utils";
import { Bank, Invoices } from "@/lib/data/types";
import InvoiceRow from "./invoice-row";
import TableCell from "@/components/atom/table-cell";
import AcceptInvoiceDetails from "./accept-invoice-details";
import { TableRow } from "@/components/ui/table";

interface InvoiceItemProps {
  invoice: Invoices;
  isOpen: boolean;
  onClick: () => void;
  dynamicTimeLeft: string;
  renderStatus: (status: string) => React.ReactNode;
  type?: 'received' | 'sent';
}

 export default function InvoiceItem({ invoice, isOpen, onClick, dynamicTimeLeft, renderStatus, type }: InvoiceItemProps) {
  const { banks } = useBanks();
  const [receiverInfo, setReceiverInfo] = useState<{ name: string; bankName: string; bicCode:string }>({
    name: "Ачаалж байна...",
    bankName: "...",
    bicCode:""
  });
 const acc = type === "received" ? invoice.to_acc : invoice.from_acc;

  useEffect(() => {
    if (!confirmIban(acc)) return;

    if (confirmIban(acc)) {
      camIban(acc).then((rsp) => {
        console.log("rsp", rsp);
        if (rsp) {
          const bank = banks?.find((b) => b.bic_code === rsp.bic_code)
          setReceiverInfo({
            name: rsp.acnt_name,
            bankName: bank?.bank_name || "Тодорхойгүй банк",
            bicCode:bank?.bic_code || "",
          });
        } else {
          setReceiverInfo({ name: "", bankName: "" , bicCode:""});
        }
      }).catch(() => {
        setReceiverInfo({ name: "", bankName: "", bicCode:""});
      });
    }
  }, [acc, banks]);

  return (
 
     <React.Fragment>
      <InvoiceRow
        account={type === "received" ? (invoice.from_acc) : (invoice.to_acc)}
        name={receiverInfo.name}           
        bank={receiverInfo.bankName}       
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
          <TableCell colSpan={10}>
            <div className="w-full p-4 bg-gray-100 rounded-md">
              <AcceptInvoiceDetails
                account={invoice.from_acc}
                name={receiverInfo.name}
                bank={receiverInfo.bankName}
                bicCode={receiverInfo.bicCode}
                invoiceAcc={invoice.to_acc}
                amount={invoice.amount}
                date={invoice.post_date}
                timeLeft={dynamicTimeLeft}
                recieverAccount={invoice.to_acc}
                status={renderStatus(invoice.status)}
                desc={invoice.txn_desc}
                currCode={invoice.currency}
                mode="accept"
              />
            </div>
          </TableCell>
        </TableRow>
      )}
    </React.Fragment>
 
  );
}