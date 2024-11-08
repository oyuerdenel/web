"use client";
import { useContext, useEffect, useState } from "react";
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
  data: TransactionsByType[];
}) {
  const { data: session } = useSession();
  if (!session) redirect("/login?callbackUrl=/verify/transfer/read");

  const t = useTranslations("transfer");
  const [filtered, setFiltered] = useState(data);

  const { setHeader } = useContext(LayoutContext);

  const handleFilterChange = (filter: string) => {
    switch (filter) {
      case "success":
        setFiltered(
          data.filter((obj) => obj.transactions.every((item) => !item.success))
        );
        break;
      case "failure":
        setFiltered(
          data.filter((obj) => obj.transactions.some((item) => item.success))
        );
        break;
      default:
      case "all":
        setFiltered(data);
        break;
    }
  };

  useEffect(() => {
    setHeader(<Filter onChange={handleFilterChange} />);
  }, []);

  return (
    <div>
      <CorpTransactionsTable>
        <TransactionsBody skipIntlWrap>{filtered}</TransactionsBody>
      </CorpTransactionsTable>
    </div>
  );
}
