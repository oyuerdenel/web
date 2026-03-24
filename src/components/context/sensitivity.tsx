"use client";

import { createContext, useContext, useEffect, useState } from "react";

import { CookiesProvider, useCookies } from "react-cookie";

export const SensitivityContext = createContext({
  isBlurred: false,
  setIsBlurred: (val: boolean) => {},
});
// export const AppConsumer = AuthContext.Consumer;

export const SensitivityProvider = ({
  children,
}: {
  children?: React.ReactNode;
}) => {
  const [cookies, setCookie] = useCookies(["blurred"]);
  const [isBlurred, setIsBlurred] = useState(false);

  useEffect(() => {
    setIsBlurred(cookies.blurred);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSetIsBlurred = (val: boolean) => {
    setIsBlurred(val);
    setCookie("blurred", val, { path: "/", sameSite: "strict" });
  };

  return (
    <CookiesProvider>
      <SensitivityContext.Provider
        value={{
          isBlurred,
          setIsBlurred: handleSetIsBlurred,
        }}
      >
        {children}
      </SensitivityContext.Provider>
    </CookiesProvider>
  );
};

export const useSensitivity: () => {
  isBlurred: boolean;
  setIsBlurred: Function;
} = () => useContext(SensitivityContext);
