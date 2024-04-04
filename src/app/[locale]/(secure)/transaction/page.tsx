import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import TransactionForm, {
  TransactionFormProps,
} from "@/components/page/transaction/form";
import withTranslationsProvider from "@/components/atom/with-translations-provider";

export default async function Page({
  searchParams,
}: {
  searchParams?: { from_account?: string };
}) {
  const session = await getServerSession(authOptions);
  // const t = useTranslations("transaction");
  const t = await getTranslations("transaction");
  const TranslatedTransactionForm = withTranslationsProvider(TransactionForm, [
    "global",
    "transaction",
  ]);

  if (!session) redirect("/?callbackUrl=/transaction");

  return (
    <div>
      <ul>
        {session.roles.map((role) => (
          <li key={`role_${role}`}>{role}</li>
        ))}
      </ul>
      <TranslatedTransactionForm defaultAccount={searchParams?.from_account} />
    </div>
  );
}
