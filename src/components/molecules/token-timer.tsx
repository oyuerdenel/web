'use client'
import { useEffect, useRef } from 'react';
import Countdown from "react-countdown"
import { useAuth } from "@/components/context/auth"
import { usePathname, useSearchParams } from 'next/navigation'

export default function TokenTimer({ ...props }: { date: string | number | Date | undefined }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { onOpenAuthRequiredModal, countdownDate } = useAuth();
  const timer = useRef();
  console.log('countdownDate', countdownDate);

  const callbackUrl = pathname + (searchParams.size > 0 ? `?${searchParams}` : '');

  // if (!countdownDate)
    return null;
  return (<span {...props}>Холболт салах хугацаа <Countdown key={`timer_${countdownDate}`} ref={timer} date={countdownDate} onComplete={() => {
    onOpenAuthRequiredModal(callbackUrl)
  }} renderer={renderer} /></span>)
}

const renderer = ({ formatted: { minutes, seconds }, completed }) => {
  if (completed) <span>00:00</span>
  return <span suppressHydrationWarning>{minutes}:{seconds}</span>;
};