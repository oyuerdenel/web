"use client";
import { useCallback, useContext, useEffect, useState } from "react";
import { TransactionsByType } from "@/lib/data/types";
import { useTranslations } from "next-intl";
import CorpTransactionsTable from "../corp-transactions/table";
import TransactionsBody from "../corp-transactions/table-body";
import { LayoutContext } from "@/app/[locale]/(secure)/verify/transfer/client-layout";
import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import Filter from "./filter";
export default function FilteredTransactions({
  data,
}: {
  data?: TransactionsByType[];
}) {
  const { data: session } = useSession();
  if (!session) redirect("/login?callbackUrl=/verify/transfer/read");

  const t = useTranslations("transfer");
  const [filtered, setFiltered] = useState(data);

  const { setHeader } = useContext(LayoutContext);

  const handleFilterChange = useCallback(
    (filter: string) => {
      console.log("filter", filter);
      if (data) {
        switch (filter) {
          case "success":
            setFiltered(
              data.filter((obj) =>
                obj.transactions.every((item) => !item.success)
              )
            );
            break;
          case "failure":
            setFiltered(
              data.filter((obj) =>
                obj.transactions.some((item) => item.success)
              )
            );
            break;
          default:
          case "all":
            setFiltered(data);
            break;
        }
      }
    },
    [data]
  );

  useEffect(() => {
    setHeader(<Filter onChange={handleFilterChange} />);
    setFiltered(data);
  }, [data]);

  if (!filtered || !filtered?.length) {
    return <span>{t("list-empty")}</span>;
  }

  return (
    <CorpTransactionsTable>
      <TransactionsBody skipIntlWrap>{filtered}</TransactionsBody>
    </CorpTransactionsTable>
  );
}
