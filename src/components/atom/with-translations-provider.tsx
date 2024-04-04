const pick = require("lodash/pick");
import { NextIntlClientProvider, useMessages } from "next-intl";

// CLient component wrapper for translations
const WithTranslationsProvider = (
  WrappedComponent: any,
  translations: string[]
) => {
  const WithTranslationsProviderHOC = (props: any) => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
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
  return WithTranslationsProviderHOC;
};

export default WithTranslationsProvider;
