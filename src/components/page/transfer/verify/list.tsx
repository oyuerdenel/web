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

export default function PendingVerificationTransactionsList() {
  const { setHeader } = useContext(LayoutContext);

  const t = useTranslations("global");
  const [transactions, setTransactions] = useState(
    null as unknown as TransactionListResponse
  );

  useEffect(() => {
    setHeader();
    getCorpTransactionsList("verify")
      .then((resp: BogdResponse<TransactionListResponse>) =>
        Promise.resolve(processResponse(resp))
      )
      .then((resp: TransactionListResponse) => {
        setTransactionStatuses(resp.list, "verify");
        setTransactions(resp);
      })
      .catch((e) => {
        if (e instanceof AuthError) {
          redirect("/login?callbackUrl=/transfer/pending");
        } else {
          throw e;
        }
      });
  }, []);

  if (!transactions?.list?.length) {
    return <span>{t("list-empty")}</span>;
  }

  return (
    <CorpTransactionsTable hasActions>
      <TransactionsBody isVerify skipIntlWrap>{transactions.list}</TransactionsBody>
    </CorpTransactionsTable>
  );
}
