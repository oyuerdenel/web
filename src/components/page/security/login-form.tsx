import pick from 'lodash/pick';
import { NextIntlClientProvider, useMessages } from 'next-intl';
import LoginFormClient from './login-form-client';

export default function LoginForm(props) {
  // Receive messages provided in `i18n.ts` …
  const messages = useMessages();

  return (
    <NextIntlClientProvider
      messages={
        // … and provide the relevant messages
        pick(messages, ['global', 'security'])
      }
    >
      <LoginFormClient {...props} />
    </NextIntlClientProvider>
  );
}