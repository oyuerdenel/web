"use client";
import { useState, ReactNode, createContext, useContext, useEffect } from "react";
import { IsEnabled } from "@/lib/data/types";
import { processResponse } from "@/lib/utils/client";
import { toast } from "sonner";
import { fetchTwoFaStatus } from "@/actions/two-fa-auth";

type TwoFaContextType = {
  isEnabled: IsEnabled;
  refreshIsEnable: () => Promise<IsEnabled>;
};

const TwoFaContext = createContext<TwoFaContextType>({
  isEnabled: null,
  refreshIsEnable: async () => null,
});

export const useTwoFa = () => useContext(TwoFaContext);

export const TwoFaProvider = ({ children }: { children: ReactNode }) => {
  const [isEnabled, setIsEnabled] = useState(null as IsEnabled);
  const refreshIsEnable = async (): Promise<IsEnabled> => {
    try {
      const rsp = await fetchTwoFaStatus();
      const value = processResponse(rsp) as IsEnabled;
      setIsEnabled(value);
      return value;
    } catch (e) {
      toast.error((e as Error).message)
      setIsEnabled(null);
      return null;
    };
  }
  useEffect(() => {
    refreshIsEnable();
  }, []);
  return (
    <TwoFaContext.Provider value={{ isEnabled, refreshIsEnable }}>
      {children}
    </TwoFaContext.Provider>
  );
};