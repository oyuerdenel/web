import { authOptions } from "@/app/auth.config";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import TransfersTab from "@/components/page/transfer/transfers-tab";
import corpTransVerifyMenuLinks from "@/lib/corp-trans-verify-menu-links";
import { isCorporate } from "@/lib/utils/server";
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
      <h1 className="font-bold mb-md">{t("verify-transfer")}</h1>
      <TransfersTabWithTranslations
        links={corpTransVerifyMenuLinks({
          session,
          isCorporate: isCorporate(session),
        })}
      />
      {children}
    </div>
  );
}
