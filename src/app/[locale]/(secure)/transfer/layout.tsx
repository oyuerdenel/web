import { authOptions } from "@/app/auth.config";
import PageTitle from "@/components/atom/page-title";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import TransfersTab from "@/components/page/transfer/transfers-tab";
import transMenuLinks from "@/lib/trans-menu-links";
import { isCorporateSession } from "@/lib/utils/server";
import { getServerSession } from "next-auth";
import { getTranslations } from "next-intl/server";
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

  const t = await getTranslations("transfer");
  return (
    <div>
      <PageTitle>{t("transfer")}</PageTitle>
      <TransfersTabWithTranslations
        links={transMenuLinks({ session, isCorporate: isCorporateSession(session) })}
      />
      {children}
    </div>
  );
}
