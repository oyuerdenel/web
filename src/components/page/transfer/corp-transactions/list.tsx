"use client";
import { TransactionListResponse } from "@/lib/data/types";
import { AuthError, BogdError, setTransactionStatuses } from "@/lib/utils";
import { redirect } from "next/navigation";
import CorpTransactionsTable from "../corp-transactions/table";
import TransactionsBody from "../corp-transactions/table-body";
import { useCallback, useContext, useEffect, useState } from "react";
import { LayoutContext } from "@/app/[locale]/(secure)/verify/transfer/client-layout";
import { useTranslations } from "next-intl";
import { cancelTransaction, getCorpTransactionsList, processTransaction, signTransaction } from "@/actions/transfer";
import { BogdResponse } from "@/types";
import { processResponse } from "@/lib/utils/client";
import MainSkeleton from "@/components/atom/skeleton";
import { toast } from "sonner";
import { useAuth } from "@/components/context/auth";

export default function TransactionsList({
  listType,
}: {
  listType: string | "read" | "verify" | "transfer" | "pending";
}) {
  const { setHeader } = useContext(LayoutContext);
  const t = useTranslations("global");

  const [transactions, setTransactions] = useState<TransactionListResponse | null>(null);
  const [loading, setLoading] = useState(false);

  // const removeTransaction = (id: string) => {
  //   const updated = {
  //     ...transactions!,
  //     list: transactions!.list.filter(txn => txn.trans_id !== id),
  //   };
  //   setTransactions(updated);
  //   getCorpTransactionsList(listType)
  //     .then((resp: BogdResponse<TransactionListResponse>) =>
  //       Promise.resolve(processResponse(resp))
  //     )
  //     .then((resp: TransactionListResponse) => {
  //       setTransactionStatuses(resp.list, listType);
  //       setTransactions(resp);
  //     })
  //     .catch((e) => {
  //       if (e instanceof AuthError) {
  //         redirect("/login?callbackUrl=/verify/transfer");
  //       } else {
  //         throw e;
  //       }
  //     })
  //     .finally(() => {
  //       setLoading(false);
  //     });
  // };

  const { onOpenAuthRequiredModal } = useAuth();
  const approve = async (transactionId:string) => {
    try {
      const response = await signTransaction(transactionId) as BogdResponse<any>;

      const listResponse = await getCorpTransactionsList(listType);
      const processedList = processResponse(listResponse);
      setTransactionStatuses(processedList.list, listType);
      setTimeout(() => {
        setTransactions(processedList);
      }, 100000);

    } catch (e) {
      // console.log("handleApprove.catch: ", e);
      if (e instanceof AuthError) {
        onOpenAuthRequiredModal("/verify/transfer");
      } else if (e instanceof BogdError) {
        toast.error(e.message);
      } else {
        toast.error(e as string);
      }
    }
  };

  const cancel = async (transactionId:string) => {
    try {
      const response = (await cancelTransaction(transactionId)) as BogdResponse<any>;
      const processedResponse = processResponse(response);
      toast.success(t("success-cancel"));
    } catch (e) {
      // console.log("handleApprove.catch: ", e);
      if (e instanceof AuthError) {
        onOpenAuthRequiredModal("/verify/transfer");
      } else if (e instanceof BogdError) {
        toast.error(e.message);
      } else {
        toast.error(e as string);
      }
    }
  };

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
        approve={approve}
        cancel={cancel}
      >
        {transactions.list}
      </TransactionsBody>
    </CorpTransactionsTable>
  );
}
