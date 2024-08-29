import { APIS, callApi } from "@/lib/data/api.server";
import {
  ApiResponse,
  TransactionListResponse,
} from "@/lib/data/types";
import { AuthError } from "@/lib/utils";
import { redirect } from "next/navigation";
import TransactionVerification from "./transaction-verification";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import { getTranslations } from "next-intl/server";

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
      redirect("/login?callbackUrl=/transfer/verify");
    } else {
      throw e;
    }
  }

  if (!verificationPendingTransactions.data?.list?.length) {
    const t = await getTranslations("global");
    return <span>{t("list-empty")}</span>;
  }

  return verificationPendingTransactions.data?.list?.map((type) => (
    <TransactionVerificationWithTranslations key={type.trans_id} type={type} />
  ));
}
