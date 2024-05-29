"use client";
import Countdown from "react-countdown";
import { useAuth } from "@/components/context/auth";
import { usePathname, useSearchParams } from "next/navigation";
import { LuRefreshCw } from "react-icons/lu";
import { useCallback } from "react";

//import { Button } from "../atom";
import { Tooltip, Button } from "@nextui-org/react";
import { useTranslations } from "next-intl";

export default function TokenTimer({ ...props }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { onOpenAuthRequiredModal, countdownDate, setCountdownDate, refreshTokenTimer } = useAuth();

  const callbackUrl =
    pathname + (searchParams.size > 0 ? `?${searchParams}` : "");

  const handleRefreshToken = useCallback(() => {
    refreshTokenTimer();
  }, [refreshTokenTimer]);

  const t = useTranslations("security");

  if (!countdownDate) return null;

  return (
    <span
      {...props}
      className="flex gap-4 items-center font-semibold text-default-500"
    >
      <Countdown
        key={`timer_${countdownDate}`}
        date={countdownDate}
        onComplete={() => {
          onOpenAuthRequiredModal(callbackUrl);
        }}
        renderer={renderer}
      />
      <Tooltip showArrow={true} content={t("refresh-session")}>
        <Button
          color="default"
          variant="ghost"
          radius="full"
          size="sm"
          isIconOnly
          onPress={handleRefreshToken}
        >
          <LuRefreshCw className="text-base text-default-500 pointer-events-none" />
        </Button>
      </Tooltip>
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
