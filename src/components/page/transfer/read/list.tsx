"use client";
import { TransactionListResponse } from "@/lib/data/types";
import { AuthError, setTransactionStatuses } from "@/lib/utils";
import FilteredTransactions from "@/components/page/transfer/read/filtered-transactions";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { getCorpTransactionsList } from "@/actions/transfer";
import { BogdResponse } from "@/types";
import { processResponse } from "@/lib/utils/client";
import { toast } from "sonner";

export default function ReadTransactionsList() {
  const t = useTranslations("global");
  const router = useRouter();

  const [transactions, setTransactions] = useState(
    null as TransactionListResponse | null
  );
  useEffect(() => {
    getCorpTransactionsList("read")
      .then((rsp: BogdResponse<TransactionListResponse>) => {
        return Promise.resolve(processResponse(rsp));
      })
      .then((resp) => {
        setTransactionStatuses(resp.list);
        setTransactions(resp);
      })
      .catch((e) => {
        if (e instanceof Error) {
          toast.error(e.message);
        } else if (e instanceof AuthError) {
          router.push("/login?callbackUrl=/verify/transfer/read");
        } else if (!!e) {
          toast.error(e as string);
        }
      });
  }, []);

  if (!transactions?.list?.length) {
    return <span>{t("list-empty")}</span>;
  }

  return <FilteredTransactions data={transactions?.list} />;
}
