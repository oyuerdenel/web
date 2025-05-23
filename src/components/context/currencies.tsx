import { createContext, useContext, useState } from "react";
import { fetchCurrencies } from "@/actions/public";
import { processResponse } from "@/lib/utils/client";

type CurrencyItem = {
  code: string;
};

type CurrencyContextType = {
  currencies: CurrencyItem[] | undefined;
  load: (value?: string) => Promise<void>;
  loading: boolean;
};

const CurrencyContext = createContext<CurrencyContextType>({
  currencies: undefined,
  load: async () => { },
  loading: false,
});

export const useCurrencies = () => useContext(CurrencyContext);

export const CurrencyProvider = ({ children }: { children: React.ReactNode }) => {
  const [currencies, setCurrencies] = useState<CurrencyItem[] | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const load = async (value?: string) => {
    if (loaded || loading) return;

    setLoading(true);
    try {
      const rsp = await fetchCurrencies();
      const raw = processResponse(rsp) as string[];
      const resp: CurrencyItem[] = raw.map((code) => ({ code }));

      setCurrencies(resp);
      setLoaded(true);
    } catch (err) {
    } finally {
      setLoading(false);
    }
  };

  return (
    <CurrencyContext.Provider value={{ currencies, load, loading }}>
      {children}
    </CurrencyContext.Provider>
  );
};