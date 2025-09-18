
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { redirect } from "next/navigation";
import withTranslationsProvider from "@/components/atom/with-translations-provider";
import { Suspense } from "react";
import GoogleAuth from "./google-auth";
import { canVerify } from "@/lib/utils/server";
import First from "./first";
import { Switch } from "@heroui/react";

export default async function Auth() {
  const session = await getServerSession(authOptions);
  // const isVerify = canVerify(session)
  // const QRCode = withTranslationsProvider(GoogleAuth, [
  //   "settings",
  // ]);
  if (!session) redirect("/login");
  return (
    <First />
  );
}
