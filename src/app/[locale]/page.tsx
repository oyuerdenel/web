import React from "react";
import LoginPage from "@/components/page/security/login-page";
import withTranslationsProvider from "@/components/atom/with-translations-provider";

export default function AccountsPage({
  searchParams,
}: {
  searchParams: object;
}) {
  const LoginPageClient = withTranslationsProvider(LoginPage, [
    "global",
    "security",
  ]);

  return <LoginPageClient searchParams={searchParams} />;
}
