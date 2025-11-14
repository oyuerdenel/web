"use client";
import Countdown from "react-countdown";
import { useAuth } from "@/components/context/auth";
import { usePathname, useSearchParams } from "next/navigation";
import { LuRefreshCw } from "react-icons/lu";
import { ReactNode, useCallback } from "react";

//import { Button } from "../atom";
import { Tooltip } from "@heroui/react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/tailwindUtils";
import HeaderButton from "./header-button";

export default function TokenTimer({
  onComplete,
  disableRefresh = false,
  ...props
}: {
  onComplete?: () => void;
  disableRefresh?: boolean;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const {
    onOpenAuthRequiredModal,
    countdownDate,
    refreshTokenTimer,
  } = useAuth();

  const callbackUrl =
    pathname + (searchParams.size > 0 ? `?${searchParams}` : "");

  const handleRefreshToken = useCallback(() => {
    refreshTokenTimer();
  }, [refreshTokenTimer]);

  const t = useTranslations("security");

  var content: ReactNode;
  if (!countdownDate) {
    content = renderer({
      formatted: { minutes: "--", seconds: "--" },
      completed: false,
    });
  } else {
    content = (
      <Countdown
        key={`timer_${countdownDate}`}
        date={countdownDate}
        onComplete={() => {
          if (onComplete) {
            onComplete();
          } else {
            onOpenAuthRequiredModal(callbackUrl);
          }
        }}
        renderer={renderer}
      />
    );
  }

  return (
    <div
      {...props}
      className="flex gap-1 items-center font-semibold text-default-500 mx-2"
    >
      {!disableRefresh && (
        <Tooltip showArrow={true} content={t("refresh-session")}>
          <HeaderButton
            onPress={handleRefreshToken}
            isDisabled={!countdownDate}
          >
            <LuRefreshCw className="text-base text-default-500 pointer-events-none" />
          </HeaderButton>
        </Tooltip>
      )}
      {content}
    </div>
  );
}

const renderer = ({
  formatted: { days, hours, minutes, seconds },
  completed,
}: {
  formatted: { days?: string, hours?: string, minutes: string; seconds: string };
  completed: boolean;
}) => {
  if (completed) {
    days = undefined;
    hours = undefined;
    minutes = "00";
    seconds = "00";
  }
  return (
    <div
      suppressHydrationWarning
      className={cn(
        "align-middle text-center mb-1 sm:text-medium",
        {
          "text-danger": days && +days === 0 && hours && +hours ===0 && +minutes == 0,
        }
      )}
    >
      {days && +days > 0 ? days + "ө " : ""}{hours && +hours > 0 ? hours + ":" : days && +days > 0 ? "00:" : ""}{minutes}:{seconds}
    </div>
  );
};
