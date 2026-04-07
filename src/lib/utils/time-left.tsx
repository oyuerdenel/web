"use client";
<<<<<<< HEAD
import { useTranslations } from "next-intl";
=======
>>>>>>> cbd69915 (fix: translate and type)
import { useEffect, useState } from "react";

type Props = {
  date: string;
};

const ONE_SECOND_MS = 1000;
const ONE_MINUTE_MS = 60 * ONE_SECOND_MS;
const ONE_HOUR_MS = 60 * ONE_MINUTE_MS;
const ONE_DAY_MS = 24 * ONE_HOUR_MS;

const INVOICE_EXPIRY_DURATION_MS = 5 * ONE_DAY_MS;

export default function TimeLeft({ date }: Props) {
  const t = useTranslations("paymentRequest");
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(
      () => setCurrentTime(new Date()),
      ONE_SECOND_MS
    );
    return () => clearInterval(timer);
  }, []);

  const invoiceCreatedTime = new Date(date).getTime();
  const invoiceExpiryTime = invoiceCreatedTime + INVOICE_EXPIRY_DURATION_MS;
  const timeLeftMs = invoiceExpiryTime - currentTime.getTime();

  if (timeLeftMs <= 0) return <>{t("expired")}</>;

  const days = Math.floor(timeLeftMs / ONE_DAY_MS);
  const hours = Math.floor((timeLeftMs / ONE_HOUR_MS) % 24);
  const minutes = Math.floor((timeLeftMs / ONE_MINUTE_MS) % 60);
  const seconds = Math.floor((timeLeftMs / ONE_SECOND_MS) % 60);

  const formattedHours = String(hours).padStart(2, "0");
  const formattedMinutes = String(minutes).padStart(2, "0");
  const formattedSeconds = String(seconds).padStart(2, "0");

  if (days > 0) {
    return <>{`${days} ${t("day")} ${formattedHours}:${formattedMinutes}:${formattedSeconds}`}</>;
  }

  return <>{`${formattedHours}:${formattedMinutes}:${formattedSeconds}`}</>;
}