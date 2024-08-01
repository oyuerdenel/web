import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import PendingTransactions from "@/components/page/transfer/pending/list";
import { Suspense } from "react";

export default async function Page() {
  const session = await getServerSession(authOptions);

  return (
    <div>
      <Suspense fallback="loading...">
        <PendingTransactions />
      </Suspense>
    </div>
  );
}

//GET_TRANSACTIONS_LIST
