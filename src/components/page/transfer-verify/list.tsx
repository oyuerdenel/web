import { Button, CancelButton } from "@/components/atom";
import { APIS, callApi } from "@/lib/data/api.server";
import {
  ApiResponse,
  TransactionListResponse,
  TransactionsByType,
} from "@/lib/data/types";
import { AuthError } from "@/lib/utils";
import { redirect } from "next/navigation";
import TransactionVerification from "./transaction-verification";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";

export default async function PendingVerificationTransactionsList() {
  var verificationPendingTransactions: ApiResponse<TransactionListResponse>;
  const TransactionVerificationWithTranslations = WithTranslationsProvider(
    TransactionVerification,
    ["global", "transfer"]
  );
  try {
    verificationPendingTransactions = (await callApi(
      APIS.GET_TRANSACTIONS_LIST,
      { list_type: "VERIFY" }
    )) as ApiResponse<TransactionListResponse>;
  } catch (e) {
    if (e instanceof AuthError) {
      redirect("/?callbackUrl=/verify-transfer");
    } else {
      throw e;
    }
  }


  if (!verificationPendingTransactions.data?.list?.length ) {
    return <span>empty list</span>;
  }

  return verificationPendingTransactions.data?.list?.map((type) => (
    <TransactionVerificationWithTranslations key={type.trans_id} type={type} />
  ));
}
