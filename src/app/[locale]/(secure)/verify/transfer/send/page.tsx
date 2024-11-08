import TransactionsList from "@/components/page/transfer/corp-transactions/list";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";

export default function Page() {
  const TransactionsWithTranslations = WithTranslationsProvider(
    TransactionsList,
    ["global", "transfer"]
  );

  return <TransactionsWithTranslations listType={"transfer"} />;
}

//GET_TRANSACTIONS_LIST
