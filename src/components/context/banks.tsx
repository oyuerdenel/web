import { fetchBanks } from "@/actions/public";
import { Bank } from "@/lib/data/types";
import { processResponse } from "@/lib/utils/client";
import { BogdResponse } from "@/types";
import { createContext, useContext, useEffect, useState } from "react";

type BanksContextType = {
  banks: Bank[] | null;
  loading: boolean;
  error: any;
};

const BanksContext = createContext<BanksContextType>({
  banks: null,
  loading: true,
  error: null,
});

export const useBanks = () => useContext(BanksContext);

export const BanksProvider = ({ children }: { children: React.ReactNode }) => {
  const [banks, setBanks] = useState<Bank[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<any>(null);

  useEffect(() => {
    (fetchBanks() as Promise<BogdResponse<Bank[]>>)
      .then((data) => {
        const banks = processResponse(data) as Bank[];
        setBanks(banks);
      })
      .catch((e) => {
        setError(e);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <BanksContext.Provider value={{ banks, loading, error }}>
      {children}
    </BanksContext.Provider>
  );
};