import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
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
