const WithTranslations = (
  WrappedComponent: any,
  translations: {
    [key: string]: any; //indexable болгов
  }
) => {
  const t = (key: string): string => {
    if (Object.prototype.hasOwnProperty.call(translations, key)) {
      return translations[key];
    }

    return key;
  };
  const WithTranslationsHOC = (props: any) => (
    <WrappedComponent t={t} {...props} />
  );
  return WithTranslationsHOC;
};

export default WithTranslations;
