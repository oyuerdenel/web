import { fetchBillGroups, login } from "@/actions/bpay";
import { BillGroup, BillGroupListResponse } from "@/lib/bpay/types";
import { processResponse } from "@/lib/utils/client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import BillGroupPagination from "./bill-group-pagination";
import { useRouter } from "next/navigation";
import { Card, CardBody, Skeleton } from "@nextui-org/react";

export default function GroupList({ searchParams, hook }: { searchParams: any, hook: number }) {
  const [billGroups, setBillGroups] = useState(
    undefined as BillGroup[] | undefined
  );

  useEffect(() => {
    login()
      .then((ret) => {
        return Promise.resolve(processResponse(ret));
      })
      .then((resp) => {
        if (resp?.code) {
          toast.info(resp?.message, { description: resp?.code });
        }
        return fetchBillGroups();
      })
      .then((ret) => {
        return Promise.resolve(processResponse(ret));
      })
      .then((resp: BillGroupListResponse) => {
        setBillGroups(resp.data);
      })
      .catch((e) => {
        if (e instanceof Error) {
          toast.error(e.message);
        } else if (!!e) {
          toast.error(e as string);
        }
      });
  }, [hook]);

  const skeleton = (
    <>
      <BillGroupCardSkeleton />
      <BillGroupCardSkeleton />
    </>
  );

  return (
    <>
      {!Array.isArray(billGroups) && skeleton}
      {billGroups?.map((g) => (
        <BillGroupCard key={`bpay_group_${g.id}`} group={g} />
      ))}
      <BillGroupPagination searchParams={searchParams} />
    </>
  );
}

const BillGroupCardSkeleton = () => {
  return (
    <Card className="w-60">
      <CardBody>
        <Skeleton className="w-24 h-6" />
      </CardBody>
    </Card>
  );
};

const BillGroupCard = ({ group }: { group: BillGroup }) => {
  const router = useRouter();
  return (
    <Card
      isPressable
      className="min-w-60"
      onPress={() => {
        router.push(`/bpay/${group.id}?groupName=${group.name}`);
      }}
    >
      <CardBody>{group.name}</CardBody>
    </Card>
  );
};
