"use client";
import { useState, ReactNode, createContext, useContext, useEffect } from "react";
import { isEnabled } from "@/actions/two-fa-auth";
import { IsEnabled } from "@/lib/data/types";
import { processResponse } from "@/lib/utils/client";
import { toast } from "sonner";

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
  const [isEnable, setIsEnable] = useState(null as IsEnabled);
  const refreshIsEnable = async (): Promise<IsEnabled> => {
    try {
      const rsp = await isEnabled();
      const value = processResponse(rsp) as IsEnabled;
      setIsEnable(value);
      return value;
    } catch (e) {
      toast.error((e as Error).message)
      setIsEnable(null);
      return null;
    };
  }
  useEffect(() => {
    refreshIsEnable();
  }, []);
  return (
    <TwoFaContext.Provider value={{ isEnable, setIsEnable, refreshIsEnable }}>
      {children}
    </TwoFaContext.Provider>
  );
};