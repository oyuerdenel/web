import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { redirect } from "next/navigation";
import React, { Suspense } from "react";
import RecentTransactions from "@/components/page/accounts/recent-transactions";
import RecentTransactionsSkeleton from "@/components/page/accounts/recent-transactions-skeleton";
import AccountsList from "@/components/page/accounts/accounts-list";
import AccountListSkeleton from "@/components/page/accounts/account-list-skeleton";

export default async function Page() {
  const session = await getServerSession(authOptions);

  if (!session) redirect("/login");

  return (
    <div className="flex flex-col">
      <Suspense fallback={<AccountListSkeleton/>}>
        <AccountsList/>
      </Suspense>
      <Suspense fallback={<RecentTransactionsSkeleton showFrom />}>
        <RecentTransactions />
      </Suspense>
    </div>
  );
}
