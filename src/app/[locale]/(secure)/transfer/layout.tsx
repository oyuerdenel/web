import { authOptions } from "@/app/auth.config";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import CorporateTab from "@/components/page/transfer/corporate-tab";
import { isCorporate } from "@/lib/utils/server";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

export default async function TransferLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  const CorporateTabsWithTranslations = WithTranslationsProvider(CorporateTab, [
    "global",
    "transfer",
  ]);
  if (!session) redirect("/?callbackUrl=/transfer");

  console.log("session", session);
  if (isCorporate(session)) {
    return (
      <div>
        <CorporateTabsWithTranslations roles={session?.roles} />
        {children}
      </div>
    );
  }

  return <div>{children}</div>;
}
