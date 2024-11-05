import { APIS, callApi } from "@/lib/data/api.server";
import {
  ApiResponse,
  TransactionListResponse,
  TransactionsByType,
} from "@/lib/data/types";
import { AuthError, setTransactionStatuses } from "@/lib/utils";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import CorpTransactionsTable from "../corp-transactions/table";
import TransactionsBody from "../corp-transactions/table-body";

export default async function PendingVerificationTransactionsList() {
  var verificationPendingTransactions: ApiResponse<TransactionListResponse>;
  try {
    verificationPendingTransactions = (await callApi(
      APIS.GET_TRANSACTIONS_LIST,
      { list_type: "transfer" }
    )) as ApiResponse<TransactionListResponse>;
  } catch (e) {
    if (e instanceof AuthError) {
      redirect("/login?callbackUrl=/transfer/verify");
    } else {
      throw e;
    }
  }

  if (!verificationPendingTransactions.data?.list?.length) {
    const t0 = await getTranslations("global");
    return <span>{t0("list-empty")}</span>;
  }
  setTransactionStatuses(verificationPendingTransactions.data.list, "send");

  console.log("list: ", verificationPendingTransactions.data.list);

  return (
    <CorpTransactionsTable hasActions>
      <TransactionsBody isVerify>
        {verificationPendingTransactions.data.list}
      </TransactionsBody>
    </CorpTransactionsTable>
  );
}
