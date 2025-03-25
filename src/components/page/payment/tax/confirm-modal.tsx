"use client";
import { Account } from "@/lib/data/types";
import { ReactNode, useState } from "react";
import ConfirmOtpModal from "../../invoice/confirm-otp-modal";
import { InvoiceData, InvoicePaymentBody } from "@/lib/data/etax.types";
import { payInvoice } from "@/actions/etax";
import { processResponse } from "@/lib/utils/client";
import { toast } from "sonner";

/**
 * @todo incomplete do not use
 */
export default function ConfirmModal({
  onClose = () => { },
  children,
  fromAccount,
  title = "",
  body = undefined,
  ...props
}: {
  onClose?: () => void;
  isOpen: boolean;
  children?: ReactNode;
  title?: ReactNode;
  fromAccount?: Account;
  amount?: number;
  body: InvoicePaymentBody | undefined
}) {
  const [sending, setSending] = useState(false);

  const handleSubmit = (password: string, otp?: string) => {
    setSending(true);
    console.log("handleSubmit", password, otp)
    const invoicePaymentBody = { ...body, password: password || otp };
    // @ts-ignore
    payInvoice(invoicePaymentBody)
      .then(rsp => {
        return Promise.resolve(processResponse(rsp));
      })
      .then((resp: any) => {
        console.log('resp', resp);
      })
      .catch((e) => {
        if (e instanceof Error) {
          toast.error(e.message);
        } else if (!!e) {
          toast.error(e as string);
        }
      })
      .finally(() => {
        setSending(false);
        onClose();
      });
  }


  return (
    <ConfirmOtpModal
      header={title}
      onClose={onClose}
      onSubmit={handleSubmit}
      sending={sending}
      {...props}
    >
      {children}
    </ConfirmOtpModal>
  );
}
