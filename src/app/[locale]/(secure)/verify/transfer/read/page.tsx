import ReadTransactions from "@/components/page/transfer/read/list";
import { Suspense } from "react";

export default async function Page() {
  return (
    <div>
      <Suspense fallback="loading...">
        <ReadTransactions />
      </Suspense>
    </div>
  );
}

//GET_TRANSACTIONS_LIST
