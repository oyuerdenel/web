"use client";

import { fetchBills, addBill, createInvoice } from "@/actions/bpay";
import BillPagination from "@/components/page/bpay/bill-group-pagination";
import CreateInvoiceModal from "@/components/page/bpay/create-invoice-modal";
import Payments from "@/components/page/bpay/payments";
import Search from "@/components/page/bpay/search-button";
import { Payment, BpayResponse, Bill, Invoice } from "@/lib/bpay/types";
import { processResponse } from "@/lib/utils/client";
import { Card, CardBody } from "@nextui-org/react";
import { Rosario } from "next/font/google";
import { useRouter } from "next/navigation";
import { ReactNode, useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

export default function Page({
  params,
  searchParams,
}: {
  searchParams: any;
  params: { groupId: number };
}) {
  const [payments, setPayments] = useState(undefined as Payment[] | undefined);
  const [billsToPay, setBillsToPay] = useState(undefined as Bill[] | undefined);

  const groupName = searchParams?.groupName ?? "";
  useEffect(() => {
    fetchBills(+params.groupId)
      .then((rsp) => {
        return Promise.resolve(processResponse(rsp));
      })
      .then((resp: BpayResponse<Payment[] | undefined>) => {
        setPayments(resp.data);
      })
      .catch((e) => {
        if (e instanceof Error) {
          toast.error(e.message);
        } else if (!!e) {
          toast.error(e as string);
        }
      });
    // eslint-disable-next-line
  }, []);
  const handleSelectBill = useCallback((bill: Bill) => {
    if (params.groupId) {
      addBill(params.groupId, +bill.id)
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

  var list: ReactNode;
  if (!Array.isArray(payments) || payments.length === 0) {
    list = "Жагсаалт хоосон";
  } else {
    list = (
      <>
        <Payments payments={payments} onPayBills={handlePayBills} />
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
  return (
    <div>
      <h1>{groupName}</h1>
      <div>
        <Search onSelectBill={handleSelectBill} />
      </div>
      <div>{list}</div>
    </div>
  );
}
