import React from "react";
import LoginPage from "@/components/page/security/login-page";
import withTranslationsProvider from "@/components/atom/with-translations-provider";
import Drawer from "@/components/molecules/drawer";

export default function AccountsPage({
  searchParams,
}: {
  searchParams: object;
}) {
  const LoginPageClient = withTranslationsProvider(LoginPage, [
    "global",
    "security",
  ]);

  return (
    <Drawer styles={{mainContent: "bg-default-200"}}>
      <LoginPageClient searchParams={searchParams} />
    </Drawer>
  );
}
