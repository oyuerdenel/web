// export default function Page({}) {
//   return <div>international 1234</div>;
// }

import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import SwiftForm from "@/components/page/transfer/swift/swift-form";
import withTranslationsProvider from "@/components/atom/with-translations-provider";
import { Suspense } from "react";
import Details from "@/components/page/transfer/details";

export default async function Page() {
  const session = await getServerSession(authOptions);
  
  const TranslatedSwiftForm = withTranslationsProvider(SwiftForm, [
    "global",
    "transfer",
  ]);

  if (!session) redirect("/login?callbackUrl=/transfer");

  return (
  
    <Suspense fallback="loading...">
      <TranslatedSwiftForm/>
    </Suspense>
  );
}

