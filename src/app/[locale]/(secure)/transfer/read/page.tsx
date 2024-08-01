import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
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
