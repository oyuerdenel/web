import LoginForm from '@/components/page/security/login-form';
import { ThemeSwitcher } from '@/components';

import Logo from '@/components/atom/logo';
import LocaleSwitcher from '@/components/locale-switcher';
import withTranslations from '@/components/atom/with-translations';

export default function AccountsPage({ searchParams }) {
  const LoginFormClient = withTranslations(LoginForm, ['global', 'security']);
  return (
    <main className="flex items-center justify-center md:h-screen">
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-default-100 p-4">
          <Logo />
          <span className='float-right mt-5 '><LocaleSwitcher /></span>
          <span className='float-right mt-5'><ThemeSwitcher /></span>
          <LoginFormClient searchParams={searchParams} />
        </div>
        <div className="bg-default-100 p-4">
          Slider 8
        </div>
      </div>
    </main>
  );
}