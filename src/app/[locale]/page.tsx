import LoginForm from '@/components/page/security/login-form';
import { ThemeSwitcher } from '@/components';
import withTranslations from '@/components/atom/with-translations';

export default function AccountsPage({ searchParams }) {
  const LoginFormClient = withTranslations(LoginForm, ['global', 'security']);
  return (
    <main className="flex items-center justify-center md:h-screen">
      <div className="relative mx-auto flex w-full max-w-[400px] flex-col space-y-2.5 p-4 md:-mt-32">
        <ThemeSwitcher />
        <LoginFormClient searchParams={searchParams} />
      </div>
    </main>
  );
}