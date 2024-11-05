import ApproveTransactions from "@/components/page/transfer/approve/list";
import { Suspense } from "react";

export default async function Page() {
  return (
    <div>
      <Suspense fallback="loading...">
        <ApproveTransactions />
      </Suspense>
    </div>
  );
}

//GET_TRANSACTIONS_LIST
