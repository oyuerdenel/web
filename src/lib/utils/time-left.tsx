"use client";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

type Props = {
  date: string;
};

export default function TimeLeft({ date }: Props) {
  const t = useTranslations("paymentRequest");
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const InvoiceTotalMS = 5 * 24 * 60 * 60 * 1000;
  const InvoiceExpiry = new Date(date).getTime() + InvoiceTotalMS;
  const InvoiceDiff = InvoiceExpiry - currentTime.getTime();

  if (InvoiceDiff <= 0) return <>{t("expired")}</>;

  const d = Math.floor(InvoiceDiff / (1000 * 60 * 60 * 24));
  const h = Math.floor((InvoiceDiff / (1000 * 60 * 60)) % 24);
  const m = Math.floor((InvoiceDiff / 1000 / 60) % 60);
  const s = Math.floor((InvoiceDiff / 1000) % 60);

  const hh = String(h).padStart(2, "0");
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");

  if (d > 0) {
    return <>{`${d} өдөр ${hh}:${mm}:${ss}`}</>;
  }

  return <>{`${hh}:${mm}:${ss}`}</>;
}