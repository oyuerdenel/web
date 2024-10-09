import { Button, CancelButton } from "@/components/atom";
import { APIS, callApi } from "@/lib/data/api.server";
import {
  ApiResponse,
  TransactionListResponse,
  TransactionsByType,
} from "@/lib/data/types";
import { AuthError } from "@/lib/utils";
import { redirect } from "next/navigation";
import CorporateTransaction from "../corp-transaction";
import { getTranslations } from "next-intl/server";
import CorpTransactionsTable from "../corp-transactions/table";
import TransactionsBody from "../corp-transactions/table-body";

export default async function PendingTransactionsList() {

  var verificationPendingTransactions: ApiResponse<TransactionListResponse>;
  try {
    verificationPendingTransactions = (await callApi(
      APIS.GET_TRANSACTIONS_LIST,
      { list_type: "pending" }
    )) as ApiResponse<TransactionListResponse>;
  } catch (e) {
    if (e instanceof AuthError) {
      redirect("/login?callbackUrl=/transfer/pending");
    } else {
      throw e;
    }
  }

  if (!verificationPendingTransactions.data?.list?.length) {
    const t = await getTranslations("global");
    return <span>{t("list-empty")}</span>;
  }

  return (
    <CorpTransactionsTable>
      <TransactionsBody>{verificationPendingTransactions.data.list}</TransactionsBody>
    </CorpTransactionsTable>
  );

  return verificationPendingTransactions.data?.list?.map((type) => (
    <CorporateTransaction type={type} key={type.trans_id} />
  ));
}
