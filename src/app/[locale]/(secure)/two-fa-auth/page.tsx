import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import Auth from "./page-client";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/auth.config";

export default async function Page() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");
  const TranslatedTwoFa = WithTranslationsProvider(Auth, [
    "global",
    "transfer",
    "settings"
  ]);
  return (
    <TranslatedTwoFa />
  );
}