// export default function Page({}) {
//   return <div>international 1234</div>;
// }

import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/auth.config";
import { redirect } from "next/navigation";
import SwiftForm from "@/components/page/transfer/swift/form";
import withTranslationsProvider from "@/components/atom/with-translations-provider";
import { Suspense } from "react";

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

