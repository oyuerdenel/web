import LoginForm from "@/components/page/security/login-form";
import { ThemeSwitcher } from "@/components";

import Logo from "@/components/atom/logo";
import LocaleSwitcher from "@/components/locale-switcher";
import withTranslationsProvider from "@/components/atom/with-translations-provider";

export default function AccountsPage({ searchParams }: { searchParams: any }) {
  const LoginFormClient = withTranslationsProvider(LoginForm, [
    "global",
    "security",
  ]);
  return (
    <main className="flex items-center justify-center md:h-screen">
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-default-100 p-4">
          <Logo />
          <span className="float-right mt-5">
            <LocaleSwitcher />
          </span>
          <span className="float-right mt-5">
            <ThemeSwitcher />
          </span>
          <LoginFormClient searchParams={searchParams} />
        </div>
        <div className="bg-default-100 p-4">Slider 8</div>
      </div>
    </main>
  );
}
