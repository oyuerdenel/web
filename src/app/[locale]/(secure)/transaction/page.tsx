import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import TransactionForm from "@/components/page/transaction/form";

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
      <TransactionForm
        defaultAccount={searchParams?.from_account}
        translations={{
          "select-account": t("select-account"),
          "receivers-account": t("receivers-account"),
          "receivers-account-name": t("receivers-account-name"),
          amount: t("amount"),
          "choose-bank": t("choose-bank"),
          transfer: t("transfer"),
          "account-name": t("account-name"),
          "transfer-password": t("transfer-password"),
          otp: t("otp"),
          currency: t("currency"),
          "transaction-description": t("transaction-description"),
        }}
      />
    </div>
  );
}
