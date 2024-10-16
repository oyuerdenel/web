import { APIS, callApi } from "@/lib/data/api.server";
import { ApiResponse, TransactionListResponse } from "@/lib/data/types";
import { AuthError, setTransactionStatuses } from "@/lib/utils";
import { redirect } from "next/navigation";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import { getTranslations } from "next-intl/server";
import FilteredTransactions from "@/components/page/transfer/read/filtered-transactions";

export default async function PendingVerificationTransactionsList() {
  var verificationPendingTransactions: ApiResponse<TransactionListResponse>;
  const ReadTransactionWithTranslations = WithTranslationsProvider(
    FilteredTransactions,
    ["global", "transfer"]
  );
  try {
    verificationPendingTransactions = (await callApi(
      APIS.GET_TRANSACTIONS_LIST,
      { list_type: "read" }
    )) as ApiResponse<TransactionListResponse>;
  } catch (e) {
    if (e instanceof AuthError) {
      redirect("/login?callbackUrl=/transfer/read");
    } else {
      throw e;
    }
  }

  if (!verificationPendingTransactions.data?.list?.length) {
    const t = await getTranslations("global");
    return <span>{t("list-empty")}</span>;
  }

  setTransactionStatuses(verificationPendingTransactions.data.list);

  return (
    <div>
      <ReadTransactionWithTranslations
        data={verificationPendingTransactions.data?.list}
      />
    </div>
  );
}
