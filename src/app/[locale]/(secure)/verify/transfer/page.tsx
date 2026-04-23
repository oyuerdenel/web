import { authOptions } from "@/app/auth.config";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import TransactionsList from "@/components/page/transfer/corp-transactions/list";
import { ROLES } from "@/global";
import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";

export default async function Page(props: any) {
  const session = await getServerSession(authOptions);
  if (!session?.roles?.includes(ROLES.VERIFY_TRANSFER)) {
    redirect("/verify/transfer/send");
  }

  const TransactionsWithTranslations = WithTranslationsProvider(
    TransactionsList,
    ["global", "transfer"]
  );

  return <TransactionsWithTranslations listType={"verify"} />;
}
