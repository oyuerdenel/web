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
  searchParams?: object;
}) {
  const session = await getServerSession(authOptions);
  // const t = useTranslations("transaction");
  const t = await getTranslations("transaction");

  if (!session) redirect("/?callbackUrl=/transaction");

  return (
    <div>
      <ul>
        {session.roles.map((role) => (
          <li key={`role_${role}`}>{role}</li>
        ))}
      </ul>
      <NonAsyncWrapperComponent defaultAccount={searchParams?.from_account} />
    </div>
  );
}

function NonAsyncWrapperComponent(props: TransactionFormProps) {
  const TranslatedTransactionForm = withTranslationsProvider(TransactionForm, [
    "global",
    "transaction",
  ]);
  return <TranslatedTransactionForm {...props} />;
}
