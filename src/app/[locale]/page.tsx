import LoginForm from '@/components/page/security/login-form';
import { ThemeSwitcher } from '@/components';
import Logo from '@/components/atom/Logo';
import LocaleSwitcher from '@/components/locale-switcher';

export default function AccountsPage({ searchParams }) {

  return (
    <main className="flex items-center justify-center md:h-screen">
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
      </div>
    </main>
  );
}