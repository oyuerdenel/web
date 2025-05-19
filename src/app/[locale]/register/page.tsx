import withTranslationsProvider from "@/components/atom/with-translations-provider";
import RegistrationForm from "@/components/page/register/form";

export default function Register({ }: {
}) {
  const TranslatedRegistrationForm = withTranslationsProvider(RegistrationForm, ['global', 'registration']);
  return (
    <main className="flex items-center justify-center md:h-screen">
      <div className="relative mx-auto flex w-full max-w-[400px] flex-col space-y-2.5 p-4 md:-mt-32">
        <TranslatedRegistrationForm />
      </div>
    </main>
  );
}