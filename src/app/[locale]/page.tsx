import LoginForm from '@/components/page/security/login-form';
import { ThemeSwitcher } from '@/components';
<<<<<<< HEAD
import Logo from '@/components/atom/Logo';
import LocaleSwitcher from '@/components/locale-switcher';
=======
import withTranslations from '@/components/atom/with-translations';
>>>>>>> refs/remotes/origin/master

export default function AccountsPage({ searchParams }) {
  const LoginFormClient = withTranslations(LoginForm, ['global', 'security']);
  return (
    <main className="flex items-center justify-center md:h-screen">
<<<<<<< HEAD
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gray-200 p-4">
          <Logo />
          <span className='float-right'><LocaleSwitcher /></span>
          <span className='float-right'><ThemeSwitcher /></span>
          <LoginForm searchParams={searchParams} />
        </div>
        <div className="bg-gray-200 p-4">
          Slider 8
        </div>
=======
      <div className="relative mx-auto flex w-full max-w-[400px] flex-col space-y-2.5 p-4 md:-mt-32">
        <ThemeSwitcher />
        <LoginFormClient searchParams={searchParams} />
>>>>>>> refs/remotes/origin/master
      </div>
    </main>
  );
}