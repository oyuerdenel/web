import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import PendingVerificationTransactions from "@/components/page/transfer/verify/list";
import { Suspense } from "react";

export default async function Page() {
  const session = await getServerSession(authOptions);

  return (
    <div>
      <Suspense fallback={"loading..."}>
        <PendingVerificationTransactions />
      </Suspense>
    </div>
  );
}

//GET_TRANSACTIONS_LIST
