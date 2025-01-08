import { authOptions } from "@/app/auth.config";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import { isCorporateSession } from "@/lib/utils/server";
import { getServerSession } from "next-auth";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import ClientLayout from "./client-layout";

export default async function TransferLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  const ClientLayoutWithTranslations = WithTranslationsProvider(ClientLayout, [
    "global",
    "transfer",
  ]);
  if (!session) redirect("/login?callbackUrl=/transfer");

  const t = await getTranslations("transfer");
  return (
    <ClientLayoutWithTranslations isCorporate={isCorporateSession(session)}>
      {children}
    </ClientLayoutWithTranslations>
  );
}
