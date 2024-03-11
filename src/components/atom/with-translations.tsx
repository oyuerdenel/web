import pick from 'lodash/pick';
import { NextIntlClientProvider, useMessages } from 'next-intl';

// CLient component wrapper for translations

export default (WrappedComponent: any, translations: string[]) => {
  const messages = useMessages();

  return ((props: any) =>
    <NextIntlClientProvider
      messages={
        // … and provide the relevant messages
        pick(messages, translations)
      }
    >
      <WrappedComponent {...props} />
    </NextIntlClientProvider>
  );
}