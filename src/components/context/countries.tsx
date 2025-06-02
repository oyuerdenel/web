import { createContext, useContext, useState } from "react";
import { fetchCountry } from "@/actions/transfer/swift";
import { processResponse } from "@/lib/utils/client";
import { CountryItem, CountryResponse } from "@/lib/data/types";

type CountryContextType = {
  countries: CountryItem[] | undefined;
  load: () => Promise<void>;
  loading: boolean;
};

const CountryContext = createContext<CountryContextType>({
  countries: undefined,
  load: async () => { },
  loading: false,
});

export const useCountries = () => useContext(CountryContext);

export const CountryProvider = ({ children }: { children: React.ReactNode }) => {
  const [countries, setCountries] = useState<CountryItem[] | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const load = async () => {
    if (loading || loaded) return;

    setLoading(true);
    try {
      const rsp = await fetchCountry();
      const response = processResponse(rsp) as CountryResponse;
      setCountries(response.country_list);
      setLoaded(true);
    } catch (err) {
    } finally {
      setLoading(false);
    }
  };

  return (
    <CountryContext.Provider value={{ countries, load, loading }}>
      {children}
    </CountryContext.Provider>
  );
};
