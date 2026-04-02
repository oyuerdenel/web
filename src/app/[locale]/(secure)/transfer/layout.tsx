import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import { authOptions } from "@/app/auth.config";
import { isCorporateSession } from "@/lib/utils/server";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import TransfersTab from "@/components/page/transfer/transfers-tab";
import transMenuLinks from "@/lib/trans-menu-links";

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
        links={transMenuLinks({
          session,
          isCorporate: isCorporateSession(session),
        })}
      />
      {children}
    </div>
  );
}
