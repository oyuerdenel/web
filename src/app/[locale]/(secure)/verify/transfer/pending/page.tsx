import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import TransactionsList from "@/components/page/transfer/corp-transactions/list";

export default function Page(props: any) {
  const TransactionsWithTranslations = WithTranslationsProvider(
    TransactionsList,
    ["global", "transfer"]
  );

  return <TransactionsWithTranslations listType={"pending"} />;
}
