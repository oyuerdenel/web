import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import BillList from "@/components/page/bpay/group/list";
import PaymentsSkeleton from "@/components/page/bpay/payments-skeleton";
import { Suspense } from "react";

export default function Page({
  params,
  searchParams,
}: {
  searchParams: any;
  params: { groupId: number };
}) {
  const groupName = searchParams?.groupName ?? "";

  const TranslatedBillList = WithTranslationsProvider(BillList, [
    "bpay",
    "global",
  ]);

  return (
    <div>
      <h1>{groupName}</h1>
      <Suspense fallback={<PaymentsSkeleton rows={8} />}>
        <TranslatedBillList groupId={+params.groupId} />
      </Suspense>
    </div>
  );
}
