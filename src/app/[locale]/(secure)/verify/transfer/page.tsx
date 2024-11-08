import PendingVerificationTransactions from "@/components/page/transfer/verify/list";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";

export default function Page() {
  const PendingVerificationTransactionsWithTranslations =
    WithTranslationsProvider(PendingVerificationTransactions, [
      "global",
      "transfer",
    ]);

  return <PendingVerificationTransactionsWithTranslations />;
}

//GET_TRANSACTIONS_LIST
