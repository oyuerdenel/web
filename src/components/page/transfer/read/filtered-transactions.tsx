"use client";
import { Suspense, useContext, useEffect, useState } from "react";
import { TransactionsByType } from "@/lib/data/types";
import { useTranslations } from "next-intl";
import CorpTransactionsTable from "../corp-transactions/table";
import TransactionsBody from "../corp-transactions/table-body";
import { LayoutContext } from "@/app/[locale]/(secure)/verify/transfer/client-layout";
import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import Filter from "./filter";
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

  const [filtered, setFiltered] = useState<TransactionsByType[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterValue, setFilterValue] = useState("all");

  useEffect(() => {
    const filterData = async () => {
      if (!data) return;
      setLoading(true);
      const result = await new Promise<TransactionsByType[]>((resolve) => {
        let filteredData = data;
        switch (filterValue) {
          case "success":
            filteredData = data.filter((obj) =>
              obj.transactions.every((item) => !item.success)
            );
            break;
          case "failure":
            filteredData = data.filter((obj) =>
              obj.transactions.some((item) => item.success)
            );
            break;
          case "all":
          default:
            filteredData = data;
        }
        resolve(filteredData);
      });

      setFiltered(result);
      setLoading(false);
    };

    filterData();
  }, [data, filterValue]);

  useEffect(() => {
    setHeader(<Filter onChange={setFilterValue} />);
  }, [setHeader]);

  if (loading) {
    return( <MainSkeleton /> );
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
