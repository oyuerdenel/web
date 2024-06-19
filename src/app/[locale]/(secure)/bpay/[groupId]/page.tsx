"use client";

import { login, fetchBills, addBill } from "@/actions/bpay";
import AddBillButton from "@/components/page/bpay/add-bill-group-button";
import BillPagination from "@/components/page/bpay/bill-group-pagination";
import Search from "@/components/page/bpay/search-button";
import { Bill, BillResult, BpayResponse } from "@/lib/bpay/types";
import { processResponse } from "@/lib/utils/client";
import { BogdResponse } from "@/types";
import { Button, Card, CardBody, CardHeader } from "@nextui-org/react";
import { Router } from "lucide-react";
import { SearchParamsContext } from "next/dist/shared/lib/hooks-client-context.shared-runtime";
import { useRouter } from "next/navigation";
import { ReactNode, useCallback, useEffect, useState } from "react";
import { TbPlus } from "react-icons/tb";
import { toast } from "sonner";

export default function Page({
  params,
  searchParams,
}: {
  searchParams: any;
  params: { groupId: number };
}) {
  const [bills, setBills] = useState(undefined as Bill[] | undefined);

  useEffect(() => {
    login()
      .then((ret) => {
        const resp = processResponse(ret);
        if (resp?.code) {
          toast.info(resp?.message, { description: resp?.code });
        }

        fetchBills(+params.groupId)
          .then((rsp) => {
            const resp = processResponse(rsp) as BpayResponse<
              Bill[] | undefined
            >;
            setBills(resp.data);
          })
          .catch((e) => {
            if (e instanceof Error) {
              toast.error(e.message);
            } else if (!!e) {
              toast.error(e as string);
            }
          });
      })
      .catch((e) => {
        if (e instanceof Error) {
          toast.error(e.message);
        } else if (!!e) {
          toast.error(e as string);
        }
      });
  }, []);
  const handleSelectBill = useCallback((bill: BillResult) => {
    if (params.groupId) {
      addBill(params.groupId, +bill.cid)
        .then((bResponse) => {
          const resp = processResponse(bResponse) as BpayResponse<any>;
          console.log(resp);
        })
        .catch((e) => {
          if (e instanceof Error) {
            toast.error(e.message);
          } else if (!!e) {
            toast.error(e as string);
          }
        });
    }
  }, []);

  var list: ReactNode;
  if (!Array.isArray(bills) || bills.length === 0) {
    list = "Жагсаалт хоосон";
  } else {
    list = (
      <>
        {bills?.map((bill) => (
          <BillCard bill={bill} />
        ))}
        <BillPagination searchParams={searchParams} />
      </>
    );
  }
  return (
    <div>
      <h1>{}</h1>
      <div>
        <Search onSelectBill={handleSelectBill} />
      </div>
      <div>{list}</div>
    </div>
  );
}

const BillCard = ({ bill }: { bill: Bill }) => {
  const router = useRouter();
  return (
    <Card
      isPressable
      onPress={() => {
        router.push(`/bpay/${bill.id}`);
      }}
    >
      <CardBody>{bill.name}</CardBody>
    </Card>
  );
};
