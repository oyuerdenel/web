import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { redirect } from "next/navigation";
import First from "./first";
import { canVerify } from "@/lib/utils/server";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";

export default async function Auth() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");
  const QRCode = WithTranslationsProvider(First, [
    "settings",
  ]);
  return canVerify(session) ? <QRCode isEnabled /> : null;
}
