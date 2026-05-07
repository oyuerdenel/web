import { fetchFees, fetchPurpose } from "@/actions/transfer/swift";
import { PurposeItem, SwiftFee, SwiftFeeResponse, SwiftPurposeResponse } from "@/lib/data/types";
import { processResponse } from "@/lib/utils/client";
import { useLocale } from "next-intl";
import { createContext, useContext, useEffect, useState } from "react";

type SwiftContextType = {
  purposes: PurposeItem[] | undefined,
  fees: SwiftFee[] | undefined,
  load: () => Promise<void>
  loading: boolean
};

const SwiftContext = createContext<SwiftContextType>({
  purposes: undefined,
  fees: undefined,
  load: async () => { },
  loading: false
});

export const useSwiftData = () => useContext(SwiftContext);

export const SwiftDataProvider = ({ children }: { children: React.ReactNode }) => {
  const [purposes, setPurposes] = useState<PurposeItem[] | undefined>(undefined);
  const [fees, setFees] = useState<SwiftFee[] | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const locale = useLocale();

  /**
   * reload on locale change,
   * гэхдээ өмнө нь load хийсэн үед л
   */
  useEffect(() => {
    if(loaded) {
      load();
    }
  }, [locale]);

  const load = async () => {
    if (loaded || loading) return;
    setLoading(true);

    try {
      const [purposeRsp, feeRsp] = await Promise.all([fetchPurpose(), fetchFees()]);

      const purpose = processResponse(purposeRsp) as SwiftPurposeResponse;
      setPurposes(purpose.purpose_list);

      const fee = processResponse(feeRsp) as SwiftFeeResponse;
      setFees(fee.charge_types);

      setLoaded(true);
    } catch (err) {
    } finally {
      setLoading(false);
    }
  };

  return (
    <SwiftContext.Provider value={{ purposes, fees, load, loading }}>
      {children}
    </SwiftContext.Provider>
  );
};