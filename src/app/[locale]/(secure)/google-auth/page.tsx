
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { redirect } from "next/navigation";
import withTranslationsProvider from "@/components/atom/with-translations-provider";
import { Suspense } from "react";
import GoogleAuth from "./google-auth";

export default async function Auth() {
  const session = await getServerSession(authOptions);
  const QRCode = withTranslationsProvider(GoogleAuth, [
    "settings",
  ]);
  if (!session) redirect("/login");
  return (
    <Suspense fallback="loading...">
      <QRCode/>
    </Suspense>
  );
}
