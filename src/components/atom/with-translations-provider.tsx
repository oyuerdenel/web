import pick from "lodash/pick";
import { NextIntlClientProvider, useMessages } from "next-intl";

// CLient component wrapper for translations

export default (WrappedComponent: any, translations: string[]) => {
  return (props: any) => {
    const messages = useMessages();
    return (
      <NextIntlClientProvider
        messages={
          // … and provide the relevant messages
          pick(messages, translations)
        }
      >
        <WrappedComponent {...props} />
      </NextIntlClientProvider>
    );
  };
};
