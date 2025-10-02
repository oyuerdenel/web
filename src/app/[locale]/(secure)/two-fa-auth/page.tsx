import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { redirect } from "next/navigation";
import { canVerify } from "@/lib/utils/server";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import GoogleAuth from "./enable-2fa";
import AuthOff from "./disable-2fa";

export default async function Auth() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");
  const TranslatedAuthOff = WithTranslationsProvider(AuthOff, [
    "global",
  ]);
  const TranslatedGoogleAuth = WithTranslationsProvider(GoogleAuth, [
    "settings", "accounts", "global"
  ]);
  const enable = canVerify(session)
  return enable ? <TranslatedGoogleAuth /> : <TranslatedAuthOff />;
}
