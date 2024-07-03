import GroupList from "@/components/page/bpay/list";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";

export default async function Page({ searchParams }: { searchParams: any }) {
  const TranslatedGroupList = WithTranslationsProvider(GroupList, [
    "bpay",
    "global",
  ]);

  return (
    <div>
      <h1>B-Pay</h1>
      <TranslatedGroupList searchParams={searchParams} />
    </div>
  );
}
