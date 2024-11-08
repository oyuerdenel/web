import ApproveTransactions from "@/components/page/transfer/approve/list";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";

export default function Page() {
  const PendingTransactionsWithTranslations = WithTranslationsProvider(
    ApproveTransactions,
    ["global", "transfer"]
  );

  return <PendingTransactionsWithTranslations />;
}

//GET_TRANSACTIONS_LIST
