"use client";
import { useState, ReactNode, createContext, useContext, useEffect } from "react";
import { isEnabled } from "@/actions/two-fa-auth";
import { processResponse } from "@/lib/utils/client";
import { IsEnabled } from "@/lib/data/types";

type TwoFaContextType = {
  isEnable: IsEnabled;
  setIsEnable: (v: IsEnabled) => void;
  refreshIsEnable: () => Promise<IsEnabled>;
};

const TwoFaContext = createContext<TwoFaContextType>({
  isEnable: null,
  setIsEnable: () => {},
  refreshIsEnable: async () => null,
});

export const useTwoFa = () => useContext(TwoFaContext);

export const TwoFaProvider = ({ children }: { children: ReactNode }) => {
  const [isEnable, setIsEnable] = useState<IsEnabled>(null);

  const refreshIsEnable = async (): Promise<IsEnabled> => {
    try {
      const rsp = await isEnabled();
      const value = processResponse(rsp) as IsEnabled;
      console.log("value:",value)
      setIsEnable(value);
      return value;
    } catch {
      setIsEnable(null);
      return null;
    }
  };
  useEffect(() => {
    if (isEnable === null) refreshIsEnable();
    }, [isEnable]);

  return (
    <TwoFaContext.Provider value={{ isEnable, setIsEnable, refreshIsEnable }}>
      {children}
    </TwoFaContext.Provider>
  );
};