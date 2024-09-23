import { authOptions } from "@/app/auth.config";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import TransfersTab from "@/components/page/transfer/transfers-tab";
import { isCorporate } from "@/lib/utils/server";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

export default async function TransferLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  const TransfersTabWithTranslations = WithTranslationsProvider(TransfersTab, [
    "global",
    "transfer",
  ]);
  if (!session) redirect("/login?callbackUrl=/transfer");

  return (
    <div>
      <TransfersTabWithTranslations
        session={session}
        isCorporate={isCorporate(session)}
      />
      {children}
    </div>
  );
}
