export default (WrappedComponent: any, translations: object) => {
  const t = (key: string): string => {
    if (Object.prototype.hasOwnProperty.call(translations, key)) {
      return translations[key];
    }

    return key;
  };
  return (props: any) => <WrappedComponent t={t} {...props} />;
};
