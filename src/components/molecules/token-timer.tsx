"use client";
import Countdown from "react-countdown";
import { useAuth } from "@/components/context/auth";
import { usePathname, useSearchParams } from "next/navigation";
import { LuRefreshCw } from "react-icons/lu";

//import { Button } from "../atom";
import { Tooltip, Button } from "@nextui-org/react";

export default function TokenTimer({ ...props }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { onOpenAuthRequiredModal, countdownDate } = useAuth();

  const callbackUrl =
    pathname + (searchParams.size > 0 ? `?${searchParams}` : "");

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
      <Tooltip showArrow={true} content="Цаг шинэчлэх">
        <Button
          color="default"
          variant="ghost"
          radius="full"
          size="sm"
          isIconOnly
          onPress={() => {
            // console.log("Reset token timer");
          }}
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
function resetTimer() {
  throw new Error("Function not implemented.");
}
