"use client";
import { Account } from "@/lib/data/types";
import { ReactNode, useState } from "react";
import ConfirmOtpModal from "../../invoice/confirm-otp-modal";
import { InvoiceData, InvoicePaymentBody, Payment, PaymentResponseBody } from "@/lib/data/etax.types";
import { payInvoice } from "@/actions/etax";
import { processResponse } from "@/lib/utils/client";
import { toast } from "sonner";
import { BogdResponse } from "@/types";

/**
 * @todo incomplete do not use
 */
export default function ConfirmModal({
  onClose = () => { },
  children,
  fromAccount,
  title = "",
  body = undefined,
  onFinished = (success: boolean, payments?: Payment[], errorMessage?: string) => { },
  ...props
}: {
  onClose?: () => void;
  isOpen: boolean;
  children?: ReactNode;
  title?: ReactNode;
  fromAccount?: Account;
  amount?: number;
  body: InvoicePaymentBody | undefined,
  onFinished: (success: boolean, payments?: Payment[], errorMessage?: string) => void
}) {
  const [sending, setSending] = useState(false);

  const handleSubmit = (password: string, otp?: string) => {
    setSending(true);
    const invoicePaymentBody = { ...body, password: password || otp };
    // @ts-ignore
    payInvoice(invoicePaymentBody)
      .then(rsp => {
        return Promise.resolve(processResponse(rsp));
      })
      .then((resp: PaymentResponseBody) => {
        console.log('resp', resp);
        onFinished(true, resp.payments);
      })
      .catch((e) => {
        if (e instanceof Error) {
          toast.error(e.message);
          onFinished(false, undefined, e.message);
        } else if (!!e) {
          onFinished(false, undefined, e as string);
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
