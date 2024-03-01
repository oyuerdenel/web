import LoginForm from '@/components/page/security/login-form';
import { ThemeSwitcher } from '@/components';

export default function AccountsPage({ searchParams }) {

  return (
    <main className="flex items-center justify-center md:h-screen">
      <div className="relative mx-auto flex w-full max-w-[400px] flex-col space-y-2.5 p-4 md:-mt-32">
        <ThemeSwitcher />
        <LoginForm searchParams={searchParams} />
      </div>
    </main>
  );
}