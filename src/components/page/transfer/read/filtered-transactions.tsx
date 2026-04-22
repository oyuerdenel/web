"use client";
import { Suspense, useContext, useEffect, useMemo, useState } from "react";
import { TransactionsByType } from "@/lib/data/types";
import { useTranslations } from "next-intl";
import CorpTransactionsTable from "../corp-transactions/table";
import TransactionsBody from "../corp-transactions/table-body";
import { LayoutContext } from "@/app/[locale]/(secure)/verify/transfer/client-layout";
import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import Filter, { FilterValue } from "./filter";
import MainSkeleton from "@/components/atom/skeleton";

export default function FilteredTransactions({
  data,
}: {
  data?: TransactionsByType[];
}) {
  const { data: session } = useSession();
  if (!session) redirect("/login?callbackUrl=/verify/transfer/read");

  const t = useTranslations("transfer");
  const { setHeader } = useContext(LayoutContext);
  const [loading, setLoading] = useState(true);
  const [filterValue, setFilterValue] = useState(FilterValue.ALL);

  useEffect(() => {
    setHeader(<Filter onChange={setFilterValue} />);
  }, [setHeader]);

  useEffect(() => {
    if (data === undefined || data === null) {
      setLoading(true);
    } else {
      setLoading(false);
    }
  }, [data]);

  const filtered: TransactionsByType[] = useMemo(() => {
    if (!data) return [];
    switch (filterValue) {
      case FilterValue.SUCCESS:
        return data.filter((obj) =>
          obj.transactions.every((item) => !item.success)
        );
      case FilterValue.FAILURE:
        return data.filter((obj) =>
          obj.transactions.some((item) => item.success)
        );
      case FilterValue.ALL:
      default:
        return data;
    }
  }, [data, filterValue]);


  if (loading) {
    return (<MainSkeleton />);
  }

  if (!filtered.length) {
    return <span>{t("list-empty")}</span>;
  }

  return (
    <CorpTransactionsTable>
      <TransactionsBody skipIntlWrap>{filtered}</TransactionsBody>
    </CorpTransactionsTable>
  );
}
