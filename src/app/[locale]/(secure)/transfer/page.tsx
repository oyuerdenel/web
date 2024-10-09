import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import TransactionForm from "@/components/page/transfer/form";
import withTranslationsProvider from "@/components/atom/with-translations-provider";
import { Suspense } from "react";
import Details from "@/components/page/transfer/details";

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
  // const t = useTranslations("transaction");
  const t = await getTranslations("transfer");
  const TranslatedTransactionForm = withTranslationsProvider(TransactionForm, [
    "global",
    "transfer",
  ]);
  const TranslatedDetails = withTranslationsProvider(Details, [
    "global",
    "transfer",
  ]);

  if (!session) redirect("/login?callbackUrl=/transfer");

  return (
    <Suspense fallback="loading...">
      <TranslatedTransactionForm
        defaultAccount={searchParams?.from_account}
        defaultToAccountNo={searchParams?.to_account}
        defaultToBank={searchParams?.to_bank}
      />
    </Suspense>
  );
}
