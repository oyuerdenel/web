
import React, { createContext, useContext, useEffect, useState } from "react";
import { processResponse } from "@/lib/utils/client";
import { BogdResponse } from "@/types";
import { ExchangeRate } from "@/lib/data/types";
import { fetchExchangeRates } from "@/actions/public";
import { LOCAL_CURR } from "@/global";

interface ExchangeRateContextType {
  rates: ExchangeRate[] | null;
  convertSell: (amount: number, from: string, to: string) => number | undefined;
  convertBuy: (amount: number, from: string, to: string) => number | undefined;
}

const ExchangeRateContext = createContext<ExchangeRateContextType | undefined>(undefined);

/**
 * const { convertSell } = useExchangeRates();
 * convertSell(5000, "USD", "MNT");
 * convertBuy(5000, "USD", "MNT")
 */
export const ExchangeRateProvider: React.FC<{ children: React.ReactNode; exrates?: ExchangeRate[] }> = ({ children, exrates }) => {
  const [rates, setRates] = useState<ExchangeRate[] | null>(null);

  useEffect(() => {
    if (!exrates) {
      fetchExchangeRates()
        .then((rsp: BogdResponse<ExchangeRate[]>) => {
          setRates(processResponse(rsp));
        })
        .catch((e) => {

        });
    } else {
      setRates(exrates);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const convertSell = (amount: number, from: string, to: string): number | undefined => {
    if (!rates) return undefined;
    if (from === to) return amount;

    var rate = 1 as number | undefined;
    if (from == LOCAL_CURR) {
      rate = rates.find(rate => rate.curr_code.toUpperCase() == to.toUpperCase())?.trans_sell;
      if (!rate) return undefined;
      rate = 1 / rate;
    } else if (to == LOCAL_CURR) {
      rate = rates.find(rate => rate.curr_code.toUpperCase() == from.toUpperCase())?.trans_buy;
    } else {
      const sellRate = rates.find(rate => rate.curr_code.toUpperCase() == from.toUpperCase())?.trans_buy;
      if (!sellRate) return undefined;
      const buyRate = rates.find(rate => rate.curr_code.toUpperCase() == to.toUpperCase())?.trans_sell;
      if (!buyRate) return undefined;
      rate = sellRate / buyRate;
    }

    if (!rate) {
      return undefined;
    }

    const result = amount * rate;

    return result;
  };

  const convertBuy = (amount: number, from: string, to: string): number | undefined => {

    if (!rates) return undefined;
    if (from === to) return amount;

    var rate = 1 as number | undefined;
    if (from == LOCAL_CURR) {
      rate = rates.find(rate => rate.curr_code.toUpperCase() == to.toUpperCase())?.trans_buy;
      if (!rate) return undefined;
      rate = 1 / rate;
    } else if (to == LOCAL_CURR) {
      rate = rates.find(rate => rate.curr_code.toUpperCase() == from.toUpperCase())?.trans_sell;
    } else {
      const sellRate = rates.find(rate => rate.curr_code.toUpperCase() == from.toUpperCase())?.trans_sell;
      if (!sellRate) return undefined;
      const buyRate = rates.find(rate => rate.curr_code.toUpperCase() == to.toUpperCase())?.trans_buy;
      if (!buyRate) return undefined;
      rate = sellRate / buyRate;
    }

    if (!rate) {
      return undefined;
    }

    const result = amount * rate;

    return result;
  }

  return (
    <ExchangeRateContext.Provider value={{ rates, convertSell, convertBuy }}>
      {children}
    </ExchangeRateContext.Provider>
  );
};

export const useExchangeRates = () => {
  const context = useContext(ExchangeRateContext);
  if (!context) {
    throw new Error("useExchangeRates must be used within an ExchangeRateProvider");
  }
  return context;
};