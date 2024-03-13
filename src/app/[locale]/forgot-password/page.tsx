import ForgotPasswordForm from '@/components/page/security/forgot-password-form';
import withTranslations from '@/components/atom/with-translations';

export default function ForgotPasswordPage({ searchParams }) {
  const TranslatedForgotPasswordForm = withTranslations(ForgotPasswordForm, ['global', 'security']);
  return (
    <main className="flex items-center justify-center md:h-screen">
      <div className="relative mx-auto flex w-full max-w-[400px] flex-col space-y-2.5 p-4 md:-mt-32">
        <TranslatedForgotPasswordForm searchParams={searchParams} />
      </div>
    </main>
  );
}