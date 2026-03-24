"use client";
import { useState, ReactNode, createContext, useContext, useEffect } from "react";
import { QRCodeResponse } from "@/lib/data/types";
import { processResponse } from "@/lib/utils/client";
import { toast } from "sonner";
import { fetchQRCode } from "@/actions/two-fa-auth";

type QRContextType = {
   qr: QRCodeResponse | null;
   setQr: (qr: QRCodeResponse) => void;
   loadingQR: boolean,
  loadQR: () => Promise<void>;
};

const QRContext = createContext<QRContextType>({
  qr: null,
  setQr: () => {},
  loadingQR: false,
  loadQR: async () => {}
});

export const useQR = () => useContext(QRContext);

export const QRProvider = ({ children }: { children: ReactNode }) => {
  const [qr, setQr] = useState<QRCodeResponse | null>(null);
  const [loadingQR, setLoadingQR] = useState(true);

  const loadQR = async () : Promise<void> => {
    setLoadingQR(true);
    try {
      const rsp = await fetchQRCode();
      const resp = processResponse(rsp) as QRCodeResponse;
      setQr(resp);
    } catch (e) {
      if (e instanceof Error) {
        toast.error(e.message);
      } else if (e) {
        toast.error(String(e));
      }
    } finally {
      setLoadingQR(false);
    }
  };

  useEffect(() => {
    if (!!qr) {
      return;
    }
    loadQR();
  }, []);

  return (
    <QRContext.Provider value={{ qr, setQr, loadingQR, loadQR }}>
      {children}
    </QRContext.Provider>
  );
};