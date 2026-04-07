"use client";
import { useEffect, useState } from "react";

type Props = {
  date: string;
};

export default function TimeLeft({ date }: Props) {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const TOTAL_MS = 5 * 24 * 60 * 60 * 1000;
  const expiry = new Date(date).getTime() + TOTAL_MS;
  const diff = expiry - currentTime.getTime();

  if (diff <= 0) return <>Дууссан</>;

  const d = Math.floor(diff / (1000 * 60 * 60 * 24));
  const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const m = Math.floor((diff / 1000 / 60) % 60);
  const s = Math.floor((diff / 1000) % 60);

  const hh = String(h).padStart(2, "0");
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");

  if (d > 0) {
    return <>{`${d} өдөр ${hh}:${mm}:${ss}`}</>;
  }

  return <>{`${hh}:${mm}:${ss}`}</>;
}