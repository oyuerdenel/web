import PendingTransactions from "@/components/page/transfer/pending/list";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";

export default function Page() {
  const PendingTransactionsWithTranslations = WithTranslationsProvider(
    PendingTransactions,
    ["global", "transfer"]
  );

  return <PendingTransactionsWithTranslations />;
}
