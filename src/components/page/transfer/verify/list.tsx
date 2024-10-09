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
import { getTranslations } from "next-intl/server";
import CorpTransactionsTable from "../corp-transactions/table";
import AccountData from "@/components/molecules/account-data";
import { Fragment } from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/auth.config";
import TransactionsBody from "../corp-transactions/table-body";

export default async function PendingVerificationTransactionsList() {
  const session = await getServerSession(authOptions);
  const t = await getTranslations("transfer");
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
    const t0 = await getTranslations("global");
    return <span>{t0("list-empty")}</span>;
  }

  return (
    <CorpTransactionsTable>
      <TransactionsBody>{verificationPendingTransactions.data.list}</TransactionsBody>
    </CorpTransactionsTable>
  );

  return verificationPendingTransactions.data?.list?.map((type) => (
    <TransactionVerificationWithTranslations key={type.trans_id} type={type} />
  ));
}
