"use client";
import Countdown from "react-countdown";
import { useAuth } from "@/components/context/auth";
import { usePathname, useSearchParams } from "next/navigation";

export default function TokenTimer({ ...props }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { onOpenAuthRequiredModal, countdownDate } = useAuth();

  const callbackUrl =
    pathname + (searchParams.size > 0 ? `?${searchParams}` : "");

  if (!countdownDate) return null;
  return (
    <span {...props}>
      Холболт салах хугацаа{" "}
      <Countdown
        key={`timer_${countdownDate}`}
        date={countdownDate}
        onComplete={() => {
          onOpenAuthRequiredModal(callbackUrl);
        }}
        renderer={renderer}
      />
    </span>
  );
}

const renderer = ({
  formatted: { minutes, seconds },
  completed,
}: {
  formatted: { minutes: string; seconds: string };
  completed: boolean;
}) => {
  if (completed) <span>00:00</span>;
  return (
    <span suppressHydrationWarning>
      {minutes}:{seconds}
    </span>
  );
};
