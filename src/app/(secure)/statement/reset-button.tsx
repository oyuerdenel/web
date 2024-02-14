'use client';

import { Button } from "@nextui-org/react";
import { useAuth } from "@/components/context/auth";
export default function ResetButton() {
  const { setCountdownDate } = useAuth();

  return (<Button onPress={() => {
    setCountdownDate(Date.now() + 3000);
  }}>Reset Timer</Button>)
}