import { APIS, callApi } from "@/lib/data/api.server";
import { ApiResponse, TransactionListResponse } from "@/lib/data/types";
import { AuthError } from "@/lib/utils";
import { redirect } from "next/navigation";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import { getTranslations } from "next-intl/server";
import RadioButton from "@/components/page/transfer/read/radio";

export default async function PendingVerificationTransactionsList() {
  var verificationPendingTransactions: ApiResponse<TransactionListResponse>;
  const ReadTransactionWithTranslations = WithTranslationsProvider(
    RadioButton,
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

  const some_filtered = verificationPendingTransactions.data?.list?.filter((obj) => {
    return obj.transactions.some((item) => {
      return item.success === true;
    })
  })
  const all_filtered = verificationPendingTransactions.data?.list?.filter((obj) => {
    return obj.transactions.every((item) => {
      return item.success === false;
    });
  });
  function changeRadio(value:any) {
    console.log(value);
  };
  return (
    <div>
      <ReadTransactionWithTranslations
        data={verificationPendingTransactions.data?.list}
      />
    </div>
  );
}
