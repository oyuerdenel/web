import { Suspense } from "react";
import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";

import { authOptions } from "@/app/auth.config";
import withTranslationsProvider from "@/components/atom/with-translations-provider";
import TransactionForm from "@/components/page/transfer/form";
import TransactionFormSkeleton from "@/components/page/transfer/form-skeleton";

export default async function Page({
  searchParams,
}: {
  searchParams?: {
    from_account?: string;
    to_account?: string;
    to_bank?: string;
  };
}) {
  const session = await getServerSession(authOptions);
  const TranslatedTransactionForm = withTranslationsProvider(TransactionForm, [
    "global",
    "transfer",
  ]);

  if (!session) redirect("/login?callbackUrl=/transfer");

  return (
    <Suspense fallback={<TransactionFormSkeleton />}>
      <TranslatedTransactionForm
        defaultAccount={searchParams?.from_account}
        defaultToAccountNo={searchParams?.to_account}
        defaultToBank={searchParams?.to_bank}
      />
    </Suspense>
  );
}
