import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import PendingVerificationTransactions from "@/components/page/transfer-verify/list";

export default async function Page() {
  const session = await getServerSession(authOptions);

  return (
    <div>
      <ul>
        {session?.roles.map((role) => (
          <li key={`role_${role}`}>{role}</li>
        ))}
      </ul>
      <PendingVerificationTransactions />
    </div>
  );
}

//GET_TRANSACTIONS_LIST
