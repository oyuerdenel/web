import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import TransactionForm, {
  TransactionFormProps,
} from "@/components/page/transfer/form";
import withTranslationsProvider from "@/components/atom/with-translations-provider";
import { Suspense } from "react";

export default async function Page({
  searchParams,
}: {
  searchParams?: { from_account?: string };
}) {
  const session = await getServerSession(authOptions);
  // const t = useTranslations("transaction");
  const t = await getTranslations("transfer");
  const TranslatedTransactionForm = withTranslationsProvider(TransactionForm, [
    "global",
    "transfer",
  ]);

  if (!session) redirect("/login?callbackUrl=/transfer");

  return (
    <Suspense fallback="loading...">
      <div className="flex flex-row">
        <div className="w-[25rem]">
          <TranslatedTransactionForm defaultAccount={searchParams?.from_account} />
        </div>
      </div>
    </Suspense>
  );
}
