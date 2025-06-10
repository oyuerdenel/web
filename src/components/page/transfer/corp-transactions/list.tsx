"use client";
import { TransactionListResponse } from "@/lib/data/types";
import { AuthError, setTransactionStatuses } from "@/lib/utils";
import { redirect } from "next/navigation";
import CorpTransactionsTable from "../corp-transactions/table";
import TransactionsBody from "../corp-transactions/table-body";
import { useContext, useEffect, useState } from "react";
import { LayoutContext } from "@/app/[locale]/(secure)/verify/transfer/client-layout";
import { useTranslations } from "next-intl";
import { getCorpTransactionsList } from "@/actions/transfer";
import { BogdResponse } from "@/types";
import { processResponse } from "@/lib/utils/client";
import MainSkeleton from "@/components/atom/skeleton";

export default function TransactionsList({
  listType,
}: {
  listType: string | "read" | "verify" | "transfer" | "pending";
}) {
  const { setHeader } = useContext(LayoutContext);
  const t = useTranslations("global");

  const [transactions, setTransactions] = useState<TransactionListResponse | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    setHeader();
    getCorpTransactionsList(listType)
      .then((resp: BogdResponse<TransactionListResponse>) =>
        Promise.resolve(processResponse(resp))
      )
      .then((resp: TransactionListResponse) => {
        setTransactionStatuses(resp.list, listType);
        setTransactions(resp);
      })
      .catch((e) => {
        if (e instanceof AuthError) {
          redirect("/login?callbackUrl=/verify/transfer");
        } else {
          throw e;
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return ( <MainSkeleton /> );
  }

  if (!transactions?.list?.length) {
    return <span>{t("list-empty")}</span>;
  }

  return (
    <CorpTransactionsTable
      hasActions={listType == "verify" || listType == "transfer"}
    >
      <TransactionsBody
        isVerify={listType == "verify" || listType == "transfer"}
        skipIntlWrap
      >
        {transactions.list}
      </TransactionsBody>
    </CorpTransactionsTable>
  );
}
