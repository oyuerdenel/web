"use server";

import GroupList from "@/components/page/bpay/list";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";

import { getTranslations } from "next-intl/server";
import { Card, CardBody, Skeleton } from "@nextui-org/react";

export default async function Page({ searchParams }: { searchParams: any }) {
  const t = await getTranslations("bpay");
  const TranslatedGroupList = WithTranslationsProvider(GroupList, [
    "bpay",
    "global",
  ]);

  const skeleton = (
    <>
      <BillGroupCardSkeleton />
      <BillGroupCardSkeleton />
    </>
  );
  return (
    <div>
      <h1>B-Pay</h1>
      <TranslatedGroupList searchParams={searchParams} />
    </div>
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
