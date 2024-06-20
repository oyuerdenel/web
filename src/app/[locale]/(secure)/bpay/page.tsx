"use client";

import { login, fetchBillGroups } from "@/actions/bpay";
import AddBillGroupButton from "@/components/page/bpay/add-bill-group-button";
import BillGroupPagination from "@/components/page/bpay/bill-group-pagination";
import Search from "@/components/page/bpay/search-button";
import { BillGroup, BillGroupListResponse } from "@/lib/bpay/types";
import { processResponse } from "@/lib/utils/client";
import { ButtonGroup, Card, CardBody } from "@nextui-org/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function Page({ searchParams }: { searchParams: any }) {
  const [billGroups, setBillGroups] = useState(
    undefined as BillGroup[] | undefined
  );

  useEffect(() => {
    login()
      .then((ret) => {
        const resp = processResponse(ret);
        if (resp?.code) {
          toast.info(resp?.message, { description: resp?.code });
        }

        fetchBillGroups()
          .then((rsp) => {
            const resp = processResponse(rsp) as BillGroupListResponse;
            setBillGroups(resp.data);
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
  return (
    <div>
      <h1>B-Pay</h1>
      <div>
        <AddBillGroupButton />
      </div>
      <div>
        {billGroups?.map((g) => (
          <BillGroupCard key={`bpay_group_${g.id}`} group={g} />
        ))}
        <BillGroupPagination searchParams={searchParams} />
      </div>
    </div>
  );
}

const BillGroupCard = ({ group }: { group: BillGroup }) => {
  const router = useRouter();
  return (
    <Card
      isPressable
      onPress={() => {
        router.push(`/bpay/${group.id}?groupName=${group.name}`);
      }}
    >
      <CardBody>{group.name}</CardBody>
    </Card>
  );
};
