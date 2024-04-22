import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import ReadTransactions from "@/components/page/transfer/read/list";

export default async function Page() {
  const session = await getServerSession(authOptions);

  return (
    <div>
      <ReadTransactions />
    </div>
  );
}

//GET_TRANSACTIONS_LIST
