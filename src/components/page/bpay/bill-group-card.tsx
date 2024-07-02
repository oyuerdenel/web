"use client";

import { BillGroup } from "@/lib/bpay/types";
import { Card, CardBody } from "@nextui-org/react";
import { useRouter } from "next/navigation";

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

export default BillGroupCard;