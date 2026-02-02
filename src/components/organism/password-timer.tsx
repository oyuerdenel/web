"use client";

import { useEffect, useState } from "react";

const TOTAL_TIME = 5 * 60;

export default function PasswordTimer({
  onExpire,
}: {
  onExpire?: () => void;
}) {
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          onExpire?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <span className="text-sm font-mono text-primary-500">
      {formatTime(timeLeft)}
    </span>
  );
}