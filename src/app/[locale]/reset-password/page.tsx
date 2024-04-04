import ResetPasswordForm from "@/components/page/security/reset-password-form";
import withTranslationsProvider from "@/components/atom/with-translations-provider";

export default function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: any;
}) {
  const TranslatedResetPasswordForm = withTranslationsProvider(
    ResetPasswordForm,
    ["global", "security"]
  );
  return (
    <main className="flex items-center justify-center md:h-screen">
      <div className="relative mx-auto flex w-full max-w-[400px] flex-col space-y-2.5 p-4 md:-mt-32">
        <TranslatedResetPasswordForm searchParams={searchParams} />
      </div>
    </main>
  );
}
