"use client";

import { fetchBills, addBill, createInvoice } from "@/actions/bpay";
import CreateInvoiceModal from "@/components/page/bpay/create-invoice-modal";
import Payments from "@/components/page/bpay/payments";
import PaymentsSkeleton from "@/components/page/bpay/payments-skeleton";
import Search from "@/components/page/bpay/search-button";
import { Payment, BpayResponse, Bill, Invoice } from "@/lib/bpay/types";
import { processResponse } from "@/lib/utils/client";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

export default function BillList({ groupId }: { groupId: number }) {
  const [payments, setPayments] = useState(undefined as Payment[] | undefined);
  const [billsToPay, setBillsToPay] = useState(undefined as Bill[] | undefined);

  useEffect(() => {
    fetchBills(groupId)
      .then((rsp) => {
        return Promise.resolve(processResponse(rsp));
      })
      .then((resp: BpayResponse<Payment[] | undefined>) => {
        setPayments(resp.data);
      })
      .catch((e) => {
        setPayments([]);
        if (e instanceof Error) {
          toast.error(e.message);
        } else if (!!e) {
          toast.error(e as string);
        }
      });
    // eslint-disable-next-line
  }, []);

  const handlePayBills = (bills: Bill[]) => {
    setBillsToPay(bills);
  };

  const handleApproveInvoiceCreation = (vatNum: undefined | string) => {
    if (!billsToPay) return;
    createInvoice(billsToPay, vatNum)
      .then((bResponse) => {
        return Promise.resolve(
          processResponse(bResponse) as BpayResponse<Invoice>
        );
      })
      .then((rsp) => {})
      .catch((e) => {
        if (e instanceof Error) {
          toast.error(e.message);
        } else if (!!e) {
          toast.error(e as string);
        }
      })
      .finally(() => {
        setBillsToPay(undefined);
      });
  };

  const handleSelectBill = useCallback((bill: Bill) => {
    if (groupId) {
      addBill(groupId, +bill.id)
        .then((bResponse) => {
          return Promise.resolve(processResponse(bResponse));
        })
        .then()
        .catch((e) => {
          if (e instanceof Error) {
            toast.error(e.message);
          } else if (!!e) {
            toast.error(e as string);
          }
        });
    }
    // eslint-disable-next-line
  }, []);

  return (
    <>
      <Search onSelectBill={handleSelectBill} />
      {Array.isArray(payments) && (
        <Payments payments={payments} onPayBills={handlePayBills} />
      )}
      {!Array.isArray(payments) && <PaymentsSkeleton rows={8} />}
      <CreateInvoiceModal
        onDone={handleApproveInvoiceCreation}
        isOpen={Array.isArray(billsToPay)}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setBillsToPay(undefined);
          }
        }}
      />
    </>
  );
}
