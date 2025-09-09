
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { redirect } from "next/navigation";
import withTranslationsProvider from "@/components/atom/with-translations-provider";
import { Suspense } from "react";
import GoogleAuth from "./google-auth";

export default async function Auth() {
  const session = await getServerSession(authOptions);
  const QRCode = withTranslationsProvider(GoogleAuth, [
    "global",
    "transfer",
  ]);
  if (!session) redirect("/login?callbackUrl=/transfer");
  return (
    <Suspense fallback="loading...">
      <QRCode/>
    </Suspense>
  );
}
